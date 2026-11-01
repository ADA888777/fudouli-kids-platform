/**
 * طبقة Supabase الاختيارية.
 * النسخة الأولى تعمل بالكامل بدون حساب (وضع الزائر + LocalStorage).
 * إذا أضفت المتغيرين التاليين في ملف .env فستتفعّل المزامنة السحابية تلقائياً:
 *   VITE_SUPABASE_URL=...
 *   VITE_SUPABASE_ANON_KEY=...
 * شغّل supabase/schema.sql ثم supabase/seed.sql في لوحة تحكم Supabase قبل التفعيل.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import type { ProgressState } from '../store/progress'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseEnabled = Boolean(url && anonKey)

let clientPromise: Promise<SupabaseClient> | null = null

/** يُحمّل عميل Supabase عند الحاجة فقط حتى لا يثقل حجم الصفحة الأولى */
export async function getSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseEnabled) return null
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true } }),
    )
  }
  return clientPromise
}

/** يرفع تقدّم الزائر المحفوظ محلياً إلى حساب الطفل بعد تسجيل الدخول */
export async function pushProgress(state: ProgressState): Promise<{ ok: boolean; error?: string }> {
  const supabase = await getSupabase()
  if (!supabase) return { ok: false, error: 'Supabase غير مفعّل' }

  const { data: auth } = await supabase.auth.getUser()
  const profileId = auth.user?.id
  if (!profileId) return { ok: false, error: 'لا يوجد مستخدم مسجّل دخوله' }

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

  // source_key يمنع احتساب نقاط نفس النشاط مرّتين بفضل القيد unique(profile_id, source_key)
  const pointRows = [
    ...Object.entries(state.activities).map(([id, r]) => ({
      profile_id: profileId, amount: r.points, reason: 'activity' as const, source_key: `activity:${id}`,
    })),
    ...Object.entries(state.quizzes).map(([id, r]) => ({
      profile_id: profileId, amount: r.points, reason: 'quiz' as const, source_key: `quiz:${id}`,
    })),
  ].filter((p) => p.amount > 0)

  try {
    if (progressRows.length) {
      const { error } = await supabase.from('child_progress').upsert(progressRows, { onConflict: 'profile_id,activity_id' })
      if (error) throw error
    }
    if (quizRows.length) {
      const { error } = await supabase.from('quiz_results').upsert(quizRows, { onConflict: 'profile_id,quiz_id' })
      if (error) throw error
    }
    if (pointRows.length) {
      const { error } = await supabase.from('points_transactions').upsert(pointRows, { onConflict: 'profile_id,source_key', ignoreDuplicates: true })
      if (error) throw error
    }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'خطأ غير معروف' }
  }
}

/** يجلب تقدّم الطفل من السحابة (للاستخدام المستقبلي عند تفعيل الحسابات) */
export async function pullProgress() {
  const supabase = await getSupabase()
  if (!supabase) return null
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null

  const [progress, quizzes, badges] = await Promise.all([
    supabase.from('child_progress').select('*').eq('profile_id', auth.user.id),
    supabase.from('quiz_results').select('*').eq('profile_id', auth.user.id),
    supabase.from('child_badges').select('*').eq('profile_id', auth.user.id),
  ])
  return { progress: progress.data ?? [], quizzes: quizzes.data ?? [], badges: badges.data ?? [] }
}
