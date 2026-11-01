import { useMemo, useState } from 'react'
import type { MatchActivity } from '../../types/content'
import { Instruction, shuffle } from './shared'
import type { ViewProps } from './shared'
import { playSound } from '../../lib/sfx'
import { useProgress } from '../../store/progress'

/** توصيل العناصر: اختر من العمود الأيمن ثم ما يقابله في الأيسر */
export default function MatchView({ activity, onFinish, resetKey }: ViewProps<MatchActivity>) {
  const { state: progress } = useProgress()
  const lefts = useMemo(() => shuffle(activity.pairs, 5 + resetKey), [activity, resetKey])
  const rights = useMemo(() => shuffle(activity.pairs, 23 + resetKey), [activity, resetKey])

  const [activeLeft, setActiveLeft] = useState<string | null>(null)
  const [solved, setSolved] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [lastWhy, setLastWhy] = useState<string | null>(null)

  function pickRight(pairId: string) {
    if (!activeLeft || solved.includes(pairId)) return
    if (activeLeft === pairId) {
      playSound('correct', progress.sound)
      const next = [...solved, pairId]
      setSolved(next)
      setActiveLeft(null)
      setWrong(null)
      setLastWhy(activity.pairs.find((p) => p.id === pairId)?.why ?? null)
      if (next.length === activity.pairs.length) {
        const total = activity.pairs.length
        const correct = Math.max(1, total - mistakes)
        onFinish({
          correct: Math.min(total, correct),
          total,
          items: activity.pairs.map((p) => ({ label: `${p.leftEmoji} ${p.left} ← ${p.right}`, ok: true, why: p.why })),
        })
      }
    } else {
      playSound('retry', progress.sound)
      setMistakes((m) => m + 1)
      setWrong(pairId)
      window.setTimeout(() => setWrong(null), 450)
    }
  }

  return (
    <div>
      <Instruction>{activity.instructions} — اضغط عنصراً من اليمين ثم ما يناسبه من اليسار.</Instruction>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2.5">
          <p className="text-xs font-extrabold text-ink/50">اختر من هنا</p>
          {lefts.map((p) => {
            const done = solved.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => setActiveLeft(p.id)}
                className={`tile border-[3px] text-sm sm:text-base ${
                  done ? 'border-jobs bg-jobs-light opacity-70' : activeLeft === p.id ? 'border-science bg-science-light' : 'border-ink/10'
                }`}
              >
                <span className="ml-1 text-3xl" aria-hidden>{p.leftEmoji}</span>
                {p.left} {done && <span aria-hidden>✅</span>}
              </button>
            )
          })}
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-extrabold text-ink/50">وصّله إلى</p>
          {rights.map((p) => {
            const done = solved.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => pickRight(p.id)}
                className={`tile border-[3px] text-sm sm:text-base ${
                  done
                    ? 'border-jobs bg-jobs-light opacity-70'
                    : wrong === p.id
                      ? 'animate-shake border-[#FF5D8F] bg-[#FFE4EC]'
                      : activeLeft ? 'border-science/50' : 'border-ink/10'
                }`}
              >
                {p.right} {done && <span aria-hidden>✅</span>}
              </button>
            )
          })}
        </div>
      </div>

      {lastWhy && (
        <p className="mt-4 animate-slide-up rounded-2xl bg-jobs-light p-3 text-sm font-bold text-jobs-dark">💡 {lastWhy}</p>
      )}
      <p className="mt-3 text-center text-sm font-bold text-ink/50">
        وصّلت {solved.length} من {activity.pairs.length} — محاولات خاطئة: {mistakes}
      </p>
    </div>
  )
}
