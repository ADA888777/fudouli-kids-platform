import { useEffect, useRef, useState } from 'react'
import { Cloud, CloudOff, RefreshCw } from 'lucide-react'
import { useProgress } from '../store/progress'
import { isSupabaseEnabled, pullProgress, pushBadges, pushProgress } from '../lib/supabase'
import { earnedBadges } from '../lib/progressSelectors'

type Status = 'off' | 'connecting' | 'synced' | 'syncing' | 'error'

/**
 * يزامن تقدّم الطفل مع Supabase تلقائياً عندما يكون الربط مفعّلاً.
 * الحفظ المحلي يبقى المصدر الأساسي، فالمنصة تعمل كاملة حتى لو انقطع الإنترنت.
 */
export default function CloudSync() {
  const { state, mergeRemote } = useProgress()
  const [status, setStatus] = useState<Status>(isSupabaseEnabled ? 'connecting' : 'off')
  const pulled = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const lastPushed = useRef('')

  // أول تشغيل: اسحب من السحابة وادمج
  useEffect(() => {
    if (!isSupabaseEnabled || pulled.current) return
    pulled.current = true
    ;(async () => {
      try {
        const remote = await pullProgress()
        if (remote) {
          mergeRemote({ activities: remote.activities, quizzes: remote.quizzes, name: remote.name, avatar: remote.avatar })
          setStatus('synced')
        } else {
          setStatus('error')
        }
      } catch {
        setStatus('error')
      }
    })()
  }, [mergeRemote])

  // أي تغيّر في التقدّم يُرفع بعد ثانيتين من الهدوء
  useEffect(() => {
    if (!isSupabaseEnabled || !pulled.current) return
    const snapshot = JSON.stringify({ a: state.activities, q: state.quizzes, n: state.name, v: state.avatar })
    if (snapshot === lastPushed.current) return
    if (!Object.keys(state.activities).length && !Object.keys(state.quizzes).length) return

    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(async () => {
      setStatus('syncing')
      const res = await pushProgress(state)
      if (res.ok) {
        lastPushed.current = snapshot
        await pushBadges(earnedBadges(state).filter((b) => b.earned).map((b) => b.badge.id))
        setStatus('synced')
      } else {
        setStatus('error')
      }
    }, 2000)
    return () => window.clearTimeout(timer.current)
  }, [state])

  if (status === 'off') return null

  const look = {
    connecting: { icon: <RefreshCw size={14} className="animate-spin" aria-hidden />, text: 'جارٍ الاتصال', cls: 'bg-ink/5 text-ink/60' },
    syncing:    { icon: <RefreshCw size={14} className="animate-spin" aria-hidden />, text: 'جارٍ الحفظ', cls: 'bg-science-light text-science-dark' },
    synced:     { icon: <Cloud size={14} aria-hidden />,    text: 'محفوظ',       cls: 'bg-jobs-light text-jobs-dark' },
    error:      { icon: <CloudOff size={14} aria-hidden />, text: 'بلا اتصال',   cls: 'bg-[#FFF3D6] text-[#8A6A00]' },
  }[status]

  return (
    <span className={`chip ${look.cls}`} title="مزامنة التقدّم مع قاعدة البيانات">
      {look.icon} <span className="hidden sm:inline">{look.text}</span>
    </span>
  )
}
