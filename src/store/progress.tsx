import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

const STORAGE_KEY = 'fudouli:progress:v1'

export interface ActivityRecord {
  correct: number
  total: number
  points: number
  done: boolean
  attempts: number
  at: string
}

export interface QuizRecord {
  correct: number
  total: number
  percent: number
  points: number
  attempts: number
  at: string
}

export interface SavingsGoal {
  name: string
  target: number
  saved: number
}

export interface ProgressState {
  version: 1
  name: string
  avatar: string
  /** وضع الصغار: خياران فقط، رسومات أكبر، وقراءة تلقائية للأسئلة */
  kidMode: boolean
  /** تشغيل الصوت والقراءة */
  sound: boolean
  points: number
  activities: Record<string, ActivityRecord>
  quizzes: Record<string, QuizRecord>
  seenBadges: string[]
  savings: SavingsGoal | null
}

let frozen = false

export function replaceStoredProgress(next: Partial<ProgressState> | null) {
  frozen = true
  if (next) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...EMPTY, ...next }))
  else window.localStorage.removeItem(STORAGE_KEY)
}

const EMPTY: ProgressState = {
  version: 1,
  name: '',
  avatar: '🦊',
  kidMode: true,   // المنصة تُفتح افتراضياً بوضع الصغار
  sound: true,
  points: 0,
  activities: {},
  quizzes: {},
  seenBadges: [],
  savings: null,
}

function load(): ProgressState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    if (parsed?.version !== 1) return EMPTY
    return {
      ...EMPTY,
      ...parsed,
      kidMode: parsed.kidMode ?? true,
      sound: parsed.sound ?? true,
      activities: parsed.activities ?? {},
      quizzes: parsed.quizzes ?? {},
      seenBadges: parsed.seenBadges ?? [],
    }
  } catch {
    return EMPTY
  }
}

export interface AwardResult {
  gained: number
  improved: boolean
  firstTime: boolean
}

interface Ctx {
  state: ProgressState
  /** يمنح نقاط النشاط مرّة واحدة، ويمنح الفرق فقط عند تحسّن النتيجة */
  awardActivity: (id: string, correct: number, total: number, maxPoints: number) => AwardResult
  awardQuiz: (id: string, correct: number, total: number, pointsPerQuestion: number) => AwardResult
  setProfile: (p: { name?: string; avatar?: string }) => void
  setKidMode: (on: boolean) => void
  /** يدمج تقدّماً قادماً من السحابة: تُؤخذ أفضل نتيجة لكل نشاط */
  mergeRemote: (remote: {
    activities: Record<string, ActivityRecord>
    quizzes: Record<string, QuizRecord>
    name?: string
    avatar?: string
  }) => void
  markBadgesSeen: (ids: string[]) => void
  setSound: (on: boolean) => void
  setSavings: (goal: SavingsGoal | null) => void
  addToSavings: (amount: number) => void
}

const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)
  const saveTimer = useRef<number | undefined>(undefined)

  // الحفظ في المتصفح حتى لا يفقد الطفل إنجازاته عند تحديث الصفحة
  useEffect(() => {
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      if (frozen) return
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        /* قد تكون مساحة التخزين ممتلئة أو محظورة — نتجاهل بهدوء */
      }
    }, 120)
    return () => window.clearTimeout(saveTimer.current)
  }, [state])

  const awardActivity = useCallback<Ctx['awardActivity']>((id, correct, total, maxPoints) => {
    const safeTotal = Math.max(1, total)
    const ratio = Math.min(1, Math.max(0, correct / safeTotal))
    const earned = Math.round(maxPoints * ratio)
    let result: AwardResult = { gained: 0, improved: false, firstTime: false }

    setState((prev) => {
      const old = prev.activities[id]
      const prevPoints = old?.points ?? 0
      const gained = Math.max(0, earned - prevPoints)
      result = { gained, improved: !!old && earned > prevPoints, firstTime: !old }
      const record: ActivityRecord = {
        correct,
        total: safeTotal,
        points: Math.max(prevPoints, earned),
        done: true,
        attempts: (old?.attempts ?? 0) + 1,
        at: new Date().toISOString(),
      }
      return { ...prev, points: prev.points + gained, activities: { ...prev.activities, [id]: record } }
    })
    return result
  }, [])

  const awardQuiz = useCallback<Ctx['awardQuiz']>((id, correct, total, pointsPerQuestion) => {
    const safeTotal = Math.max(1, total)
    const earned = correct * pointsPerQuestion
    let result: AwardResult = { gained: 0, improved: false, firstTime: false }

    setState((prev) => {
      const old = prev.quizzes[id]
      const prevPoints = old?.points ?? 0
      const gained = Math.max(0, earned - prevPoints)
      result = { gained, improved: !!old && earned > prevPoints, firstTime: !old }
      const record: QuizRecord = {
        correct,
        total: safeTotal,
        percent: Math.round((correct / safeTotal) * 100),
        points: Math.max(prevPoints, earned),
        attempts: (old?.attempts ?? 0) + 1,
        at: new Date().toISOString(),
      }
      return { ...prev, points: prev.points + gained, quizzes: { ...prev.quizzes, [id]: record } }
    })
    return result
  }, [])

  const setProfile = useCallback<Ctx['setProfile']>((p) => {
    setState((prev) => ({ ...prev, ...('name' in p ? { name: p.name ?? '' } : {}), ...(p.avatar ? { avatar: p.avatar } : {}) }))
  }, [])

  const mergeRemote = useCallback<Ctx['mergeRemote']>((remote) => {
    setState((prev) => {
      const activities = { ...prev.activities }
      for (const [id, r] of Object.entries(remote.activities)) {
        const mine = activities[id]
        if (!mine || r.points > mine.points) activities[id] = r
      }
      const quizzes = { ...prev.quizzes }
      for (const [id, r] of Object.entries(remote.quizzes)) {
        const mine = quizzes[id]
        if (!mine || r.points > mine.points) quizzes[id] = r
      }
      const points =
        Object.values(activities).reduce((s, r) => s + r.points, 0) +
        Object.values(quizzes).reduce((s, r) => s + r.points, 0)
      return {
        ...prev,
        activities,
        quizzes,
        points,
        name: prev.name || remote.name || '',
        avatar: prev.avatar !== '🦊' ? prev.avatar : (remote.avatar ?? prev.avatar),
      }
    })
  }, [])

  const markBadgesSeen = useCallback<Ctx['markBadgesSeen']>((ids) => {
    setState((prev) => ({ ...prev, seenBadges: Array.from(new Set([...prev.seenBadges, ...ids])) }))
  }, [])

  const setKidMode = useCallback<Ctx['setKidMode']>((on) => {
    setState((prev) => ({ ...prev, kidMode: on }))
  }, [])

  const setSound = useCallback<Ctx['setSound']>((on) => {
    setState((prev) => ({ ...prev, sound: on }))
  }, [])

  const setSavings = useCallback<Ctx['setSavings']>((goal) => {
    setState((prev) => ({ ...prev, savings: goal }))
  }, [])

  const addToSavings = useCallback<Ctx['addToSavings']>((amount) => {
    setState((prev) =>
      prev.savings
        ? { ...prev, savings: { ...prev.savings, saved: Math.max(0, Math.min(prev.savings.target, prev.savings.saved + amount)) } }
        : prev,
    )
  }, [])

  const value = useMemo<Ctx>(
    () => ({ state, awardActivity, awardQuiz, setProfile, setKidMode, setSound, markBadgesSeen, mergeRemote, setSavings, addToSavings }),
    [state, awardActivity, awardQuiz, setProfile, setKidMode, setSound, markBadgesSeen, mergeRemote, setSavings, addToSavings],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress يجب أن يُستخدم داخل ProgressProvider')
  return ctx
}
