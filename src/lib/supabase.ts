/**
 * ربط Supabase — اختياري بالكامل.
 *
 * بدون متغيّرات البيئة تعمل المنصة بوضع الزائر والحفظ المحلي فقط.
 * عند ضبط VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY (في .env محلياً،
 * أو في Netlify ← Environment variables) يتفعّل الربط تلقائياً:
 *   1. يُنشئ للطفل حساباً مجهولاً (Anonymous sign-in) بلا بريد ولا كلمة مرور
 *   2. يسحب تقدّمه المحفوظ في السحابة ويدمجه مع المحفوظ في الجهاز
 *   3. يرفع كل تقدّم جديد تلقائياً، فينتقل التقدّم بين الأجهزة
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import type { ProgressState } from '../store/progress'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseEnabled = Boolean(url && anonKey)

let switching = false
let sessionPromise: Promise<{ id: string } | null> | null = null
let clientPromise: Promise<SupabaseClient> | null = null

/** يُحمَّل عميل Supabase عند الحاجة فقط حتى لا يُثقل الصفحة الأولى */
export async function getSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseEnabled) return null
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true } }),
    )
  }
  return clientPromise
}

/** يضمن وجود جلسة — ينشئ حساباً مجهولاً للطفل إن لم توجد */
export function ensureSession(): Promise<{ id: string } | null> {
  sessionPromise ??= openSession().finally(() => { sessionPromise = null })
  return sessionPromise
}

async function openSession(): Promise<{ id: string } | null> {
  const supabase = await getSupabase()
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  if (data.session?.user) return { id: data.session.user.id }

  const { data: signed, error } = await supabase.auth.signInAnonymously()
  if (error || !signed.user) return null
  return { id: signed.user.id }
}

export interface RemoteProgress {
  activities: ProgressState['activities']
  quizzes: ProgressState['quizzes']
  points: number
  name?: string
  avatar?: string
}

interface ActivityRow {
  activity_id: string
  correct_count: number
  total_count: number
  best_points: number
  completed: boolean
  attempts: number
  updated_at: string
}

interface QuizRow {
  quiz_id: string
  correct_count: number
  total_count: number
  percent: number
  best_points: number
  attempts: number
  taken_at: string
}

interface SharedRows {
  activities: ActivityRow[]
  quizzes: QuizRow[]
  avatar?: string | null
}

function toRecords(sources: Pick<SharedRows, 'activities' | 'quizzes'>[]) {
  const activities: ProgressState['activities'] = {}
  const quizzes: ProgressState['quizzes'] = {}
  for (const source of sources) {
    for (const r of source.activities) {
      if (activities[r.activity_id] && activities[r.activity_id].points >= r.best_points) continue
      activities[r.activity_id] = {
        correct: r.correct_count, total: r.total_count, points: r.best_points,
        done: r.completed, attempts: r.attempts, at: r.updated_at,
      }
    }
    for (const r of source.quizzes) {
      if (quizzes[r.quiz_id] && quizzes[r.quiz_id].points >= r.best_points) continue
      quizzes[r.quiz_id] = {
        correct: r.correct_count, total: r.total_count, percent: r.percent,
        points: r.best_points, attempts: r.attempts, at: r.taken_at,
      }
    }
  }
  const points = [...Object.values(activities), ...Object.values(quizzes)].reduce((sum, r) => sum + r.points, 0)
  return { activities, quizzes, points }
}

/** يسحب تقدّم الطفل من السحابة */
export async function pullProgress(): Promise<RemoteProgress | null> {
  const supabase = await getSupabase()
  const session = await ensureSession()
  if (!supabase || !session) return null

  const [progress, quizzes, profile] = await Promise.all([
    supabase.from('child_progress').select('*').eq('profile_id', session.id),
    supabase.from('quiz_results').select('*').eq('profile_id', session.id),
    supabase.from('profiles').select('display_name, avatar, total_points').eq('id', session.id).maybeSingle(),
  ])

  const failed = progress.error ?? quizzes.error ?? profile.error
  if (failed) throw failed

  const shared = await supabase.rpc('my_shared_progress')
  const rows = (shared.data ?? null) as SharedRows | null
  const { activities, quizzes: quizMap } = toRecords([
    { activities: progress.data ?? [], quizzes: quizzes.data ?? [] },
    ...(rows ? [rows] : []),
  ])

  return {
    activities,
    quizzes: quizMap,
    points: profile.data?.total_points ?? 0,
    name: profile.data?.display_name && profile.data.display_name !== 'مستكشف' ? profile.data.display_name : undefined,
    avatar: profile.data?.avatar,
  }
}

/** يرفع التقدّم الحالي إلى السحابة */
export async function pushProgress(state: ProgressState): Promise<{ ok: boolean; error?: string }> {
  if (switching) return { ok: false }
  const supabase = await getSupabase()
  const session = await ensureSession()
  if (!supabase || !session) return { ok: false, error: 'الربط غير مفعّل' }
  const profileId = session.id

  const progressRows = Object.entries(state.activities).map(([activityId, r]) => ({
    profile_id: profileId,
    activity_id: activityId,
    correct_count: r.correct,
    total_count: r.total,
    best_points: r.points,
    attempts: r.attempts,
    completed: r.done,
    completed_at: r.at,
    updated_at: new Date().toISOString(),
  }))

  const quizRows = Object.entries(state.quizzes).map(([quizId, r]) => ({
    profile_id: profileId,
    quiz_id: quizId,
    correct_count: r.correct,
    total_count: r.total,
    percent: r.percent,
    best_points: r.points,
    attempts: r.attempts,
    taken_at: r.at,
  }))

  // source_key مع القيد unique(profile_id, source_key) يمنع احتساب النقاط مرتين
  const pointRows = [
    ...Object.entries(state.activities).map(([id, r]) => ({
      profile_id: profileId, amount: r.points, reason: 'activity' as const, source_key: `activity:${id}`,
    })),
    ...Object.entries(state.quizzes).map(([id, r]) => ({
      profile_id: profileId, amount: r.points, reason: 'quiz' as const, source_key: `quiz:${id}`,
    })),
  ].filter((p) => p.amount > 0)

  try {
    if (state.name || state.avatar) {
      await supabase.from('profiles').upsert(
        { id: profileId, display_name: state.name || 'مستكشف', avatar: state.avatar, updated_at: new Date().toISOString() },
        { onConflict: 'id' },
      )
    }
    if (progressRows.length) {
      const { error } = await supabase.from('child_progress').upsert(progressRows, { onConflict: 'profile_id,activity_id' })
      if (error) throw error
    }
    if (quizRows.length) {
      const { error } = await supabase.from('quiz_results').upsert(quizRows, { onConflict: 'profile_id,quiz_id' })
      if (error) throw error
    }
    if (pointRows.length) {
      const { error } = await supabase
        .from('points_transactions')
        .upsert(pointRows, { onConflict: 'profile_id,source_key' })
      if (error) throw error
    }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'خطأ غير معروف' }
  }
}

/** يرفع الشارات المكتسبة */
export async function pushBadges(badgeIds: string[]): Promise<void> {
  if (!badgeIds.length) return
  const supabase = await getSupabase()
  const session = await ensureSession()
  if (!supabase || !session) return
  await supabase
    .from('child_badges')
    .upsert(badgeIds.map((badge_id) => ({ profile_id: session.id, badge_id })), {
      onConflict: 'profile_id,badge_id',
      ignoreDuplicates: true,
    })
}

export async function myProgressCode(): Promise<string | null> {
  const supabase = await getSupabase()
  const session = await ensureSession()
  if (!supabase || !session) return null
  const { data, error } = await supabase.rpc('my_progress_code')
  return error ? null : (data as string)
}

export type CodeResult =
  | { status: 'ok'; progress: Pick<ProgressState, 'activities' | 'quizzes' | 'points' | 'avatar'> }
  | { status: 'missing' | 'limited' | 'error' }

async function sendCode(code: string, join: boolean): Promise<CodeResult> {
  const supabase = await getSupabase()
  const session = await ensureSession()
  if (!supabase || !session) return { status: 'error' }
  const { data, error } = await supabase.rpc('use_progress_code', { p_code: code, p_join: join })
  if (error) return { status: 'error' }
  const result = data as SharedRows & { status: 'ok' | 'missing' | 'limited' }
  if (result.status !== 'ok') return { status: result.status }
  return { status: 'ok', progress: { ...toRecords([result]), avatar: result.avatar ?? '🦊' } }
}

export const findProgressCode = (code: string) => sendCode(code, false)

export async function forgetSession(): Promise<void> {
  switching = true
  if (!isSupabaseEnabled) return
  const supabase = await getSupabase()
  await supabase?.auth.signOut({ scope: 'local' }).catch(() => undefined)
  Object.keys(window.localStorage)
    .filter((key) => /^sb-.*-auth-token$/.test(key))
    .forEach((key) => window.localStorage.removeItem(key))
  clientPromise = null
}

export async function switchToCode(code: string): Promise<CodeResult> {
  await forgetSession()
  return sendCode(code, true)
}
