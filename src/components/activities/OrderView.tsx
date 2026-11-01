import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { OrderActivity } from '../../types/content'
import { FeedbackBox, Instruction, shuffle } from './shared'
import type { ViewProps } from './shared'
import { playSound } from '../../lib/sfx'
import { useProgress } from '../../store/progress'

export default function OrderView({ activity, onFinish, resetKey }: ViewProps<OrderActivity>) {
  const { state: progress } = useProgress()
  const correctOrder = activity.items.map((i) => i.id)
  const [list, setList] = useState(() => {
    const s = shuffle(activity.items, 17 + resetKey)
    // نتأكد ألا يبدأ الترتيب صحيحاً
    return s.every((it, i) => it.id === correctOrder[i]) ? [...s].reverse() : s
  })
  const [checked, setChecked] = useState(false)

  function move(from: number, dir: -1 | 1) {
    if (checked) return
    const to = from + dir
    if (to < 0 || to >= list.length) return
    const next = [...list]
    ;[next[from], next[to]] = [next[to], next[from]]
    playSound('pop', progress.sound)
    setList(next)
  }

  function check() {
    const correct = list.filter((it, i) => it.id === correctOrder[i]).length
    playSound(correct === list.length ? 'celebrate' : 'complete', progress.sound)
    setChecked(true)
    onFinish({
      correct,
      total: list.length,
      items: list.map((it, i) => ({
        label: `${i + 1}. ${it.emoji} ${it.label}`,
        ok: it.id === correctOrder[i],
        why: it.id === correctOrder[i] ? 'في مكانه الصحيح.' : `الترتيب الصحيح لهذا العنصر هو رقم ${correctOrder.indexOf(it.id) + 1}.`,
      })),
    })
  }

  return (
    <div>
      <Instruction>{activity.instructions} — استخدم السهمين لتحريك كل عنصر حتى يصبح الترتيب صحيحاً.</Instruction>

      <ol className="space-y-2.5">
        {list.map((it, i) => {
          const ok = it.id === correctOrder[i]
          return (
            <li
              key={it.id}
              className={`flex items-center gap-2 rounded-2xl border-[3px] bg-white px-3 py-2.5 shadow-pop-sm ${
                checked ? (ok ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]') : 'border-ink/10'
              }`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink/5 font-extrabold">{i + 1}</span>
              <span className="text-3xl" aria-hidden>{it.emoji}</span>
              <span className="flex-1 text-sm font-bold sm:text-base">{it.label}</span>
              {checked ? (
                <span aria-hidden>{ok ? '✅' : '❌'}</span>
              ) : (
                <span className="flex flex-col gap-1">
                  <button type="button" aria-label="تحريك لأعلى" onClick={() => move(i, -1)} disabled={i === 0}
                    className="grid h-7 w-7 place-items-center rounded-lg bg-ink/5 disabled:opacity-30">
                    <ChevronUp size={16} />
                  </button>
                  <button type="button" aria-label="تحريك لأسفل" onClick={() => move(i, 1)} disabled={i === list.length - 1}
                    className="grid h-7 w-7 place-items-center rounded-lg bg-ink/5 disabled:opacity-30">
                    <ChevronDown size={16} />
                  </button>
                </span>
              )}
            </li>
          )
        })}
      </ol>

      {!checked ? (
        <button type="button" className="btn-primary mt-5 w-full" onClick={check}>تحقّق من الترتيب ✅</button>
      ) : (
        <div className="mt-4">
          <FeedbackBox
            ok={list.every((it, i) => it.id === correctOrder[i])}
            text={activity.explanation}
            title={list.every((it, i) => it.id === correctOrder[i]) ? 'ترتيب مثالي! 🎉' : 'بعض العناصر في غير مكانها'}
          />
        </div>
      )}
    </div>
  )
}
