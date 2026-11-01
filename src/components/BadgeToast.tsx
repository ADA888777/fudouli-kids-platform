import { useEffect, useState } from 'react'
import { useProgress } from '../store/progress'
import { earnedBadges } from '../lib/progressSelectors'
import { playSound } from '../lib/sfx'
import { speak } from '../lib/speech'

/** يراقب الشارات الجديدة: صوت احتفالي + بطاقة تهنئة تختفي وحدها */
export default function BadgeToast() {
  const { state, markBadgesSeen } = useProgress()
  const [shown, setShown] = useState<{ emoji: string; title: string } | null>(null)

  useEffect(() => {
    const earned = earnedBadges(state).filter((b) => b.earned).map((b) => b.badge)
    const fresh = earned.filter((b) => !state.seenBadges.includes(b.id))
    if (fresh.length === 0) return

    const b = fresh[0]
    setShown({ emoji: b.emoji, title: b.title })
    playSound('badge', state.sound)
    window.setTimeout(() => speak(`حصلت على شارة ${b.title}`, state.sound), 800)
    markBadgesSeen(fresh.map((x) => x.id))

    const t = window.setTimeout(() => setShown(null), 4200)
    return () => window.clearTimeout(t)
  }, [state, markBadgesSeen])

  if (!shown) return null

  return (
    <div
      role="status"
      className="animate-pop-in fixed inset-x-4 bottom-24 z-[70] mx-auto max-w-sm rounded-blob border-[4px] border-[#FFD233] bg-white p-4 shadow-card sm:bottom-8"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#FFD233] text-4xl" aria-hidden>
          {shown.emoji}
        </span>
        <div>
          <p className="font-display text-sm font-extrabold text-ink/60">🎊 شارة جديدة!</p>
          <p className="font-display text-xl font-extrabold">{shown.title}</p>
        </div>
      </div>
    </div>
  )
}
