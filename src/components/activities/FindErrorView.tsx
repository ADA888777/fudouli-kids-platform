import { useMemo, useState } from 'react'
import type { FindErrorActivity } from '../../types/content'
import { Instruction, shuffle } from './shared'
import type { ViewProps } from './shared'
import { playSound } from '../../lib/sfx'
import { useProgress } from '../../store/progress'

export default function FindErrorView({ activity, onFinish, resetKey }: ViewProps<FindErrorActivity>) {
  const { state: progress } = useProgress()
  const items = useMemo(() => shuffle(activity.items, 29 + resetKey), [activity, resetKey])
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)

  function toggle(id: string) {
    if (checked) return
    playSound('tap', progress.sound)
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  function check() {
    const correct = items.filter((i) => i.isError === picked.includes(i.id)).length
    playSound(correct === items.length ? 'celebrate' : 'complete', progress.sound)
    setChecked(true)
    onFinish({
      correct,
      total: items.length,
      items: items.map((i) => ({
        label: `${i.emoji} ${i.text}`,
        ok: i.isError === picked.includes(i.id),
        why: i.why,
      })),
    })
  }

  return (
    <div>
      <Instruction>{activity.instructions} — اضغط على كل عنصر تظنّ أنه خاطئ، ثم تحقّق.</Instruction>

      <div className="mb-4 rounded-2xl bg-white/70 p-4 ring-2 ring-ink/5">
        <p className="font-display text-base font-extrabold leading-relaxed">🖼️ {activity.scene}</p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {items.map((i) => {
          const sel = picked.includes(i.id)
          const right = checked && i.isError === sel
          return (
            <button
              key={i.id}
              type="button"
              onClick={() => toggle(i.id)}
              aria-pressed={sel}
              className={`tile flex items-start gap-2 border-[3px] text-sm sm:text-base ${
                checked
                  ? right ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]'
                  : sel ? 'border-life bg-life-light' : 'border-ink/10'
              }`}
            >
              <span className="text-3xl" aria-hidden>{i.emoji}</span>
              <span className="flex-1">{i.text}</span>
              <span aria-hidden>{checked ? (i.isError ? '⚠️' : '👌') : sel ? '🔴' : ''}</span>
            </button>
          )
        })}
      </div>

      {!checked && (
        <button type="button" className="btn-primary mt-5 w-full" disabled={picked.length === 0} onClick={check}>
          {picked.length ? `تحقّق (اخترت ${picked.length})` : 'اختر الأخطاء أولاً'}
        </button>
      )}
    </div>
  )
}
