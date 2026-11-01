import { useMemo, useState } from 'react'
import type { SortActivity } from '../../types/content'
import { Instruction, shuffle } from './shared'
import type { ViewProps } from './shared'
import { playSound } from '../../lib/sfx'
import { useProgress } from '../../store/progress'

export default function SortView({ activity, onFinish, resetKey }: ViewProps<SortActivity>) {
  const { state: progress } = useProgress()
  const items = useMemo(() => shuffle(activity.items, 11 + resetKey), [activity, resetKey])
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const pool = items.filter((i) => !placed[i.id])
  const allPlaced = pool.length === 0

  function place(bucketId: string, itemId?: string) {
    const id = itemId ?? selected
    if (!id || checked) return
    playSound('pop', progress.sound)
    setPlaced((p) => ({ ...p, [id]: bucketId }))
    setSelected(null)
  }

  function takeBack(itemId: string) {
    if (checked) return
    setPlaced((p) => {
      const n = { ...p }
      delete n[itemId]
      return n
    })
  }

  function check() {
    const correct = items.filter((i) => placed[i.id] === i.bucketId).length
    playSound(correct === items.length ? 'celebrate' : 'complete', progress.sound)
    setChecked(true)
    onFinish({
      correct,
      total: items.length,
      items: items.map((i) => ({
        label: `${i.emoji} ${i.label}`,
        ok: placed[i.id] === i.bucketId,
        why: i.why,
      })),
    })
  }

  return (
    <div>
      <Instruction>{activity.instructions} — اضغط العنصر ثم اضغط المجموعة المناسبة (أو اسحبه إليها).</Instruction>

      <div className="mb-5 min-h-[86px] rounded-2xl border-[3px] border-dashed border-ink/15 bg-white/60 p-3">
        <p className="mb-2 text-xs font-extrabold text-ink/50">العناصر المتبقية ({pool.length})</p>
        <div className="flex flex-wrap gap-2">
          {pool.map((i) => (
            <button
              key={i.id}
              type="button"
              draggable={!checked}
              onDragStart={() => setSelected(i.id)}
              onClick={() => setSelected(selected === i.id ? null : i.id)}
              className={`tile w-auto border-[3px] px-3 py-2 ${
                selected === i.id ? 'border-science bg-science-light scale-105' : 'border-ink/10'
              }`}
            >
              <span className="ml-1 block text-4xl" aria-hidden>{i.emoji}</span>
              <span className="text-sm">{i.label}</span>
            </button>
          ))}
          {pool.length === 0 && <p className="py-3 text-sm font-bold text-ink/40">وزّعت كل العناصر 👏</p>}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {activity.buckets.map((b) => {
          const inside = items.filter((i) => placed[i.id] === b.id)
          return (
            <div
              key={b.id}
              onDragOver={(e) => { e.preventDefault(); setHover(b.id) }}
              onDragLeave={() => setHover(null)}
              onDrop={(e) => { e.preventDefault(); setHover(null); place(b.id) }}
              onClick={() => place(b.id)}
              className={`min-h-[140px] rounded-blob border-[3px] bg-white p-3 transition ${
                hover === b.id ? 'border-science drop-active' : selected ? 'border-science/60' : 'border-ink/10'
              }`}
            >
              <p className="mb-2 flex items-center gap-2 font-display text-base font-extrabold">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cream text-3xl" aria-hidden>{b.emoji}</span>
                {b.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {inside.map((i) => {
                  const ok = i.bucketId === b.id
                  return (
                    <button
                      key={i.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); takeBack(i.id) }}
                      className={`rounded-xl border-2 px-2.5 py-1.5 text-sm font-bold ${
                        checked
                          ? ok ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]'
                          : 'border-ink/10 bg-cream'
                      }`}
                    >
                      <span className="ml-1 text-2xl" aria-hidden>{i.emoji}</span>{i.label}
                      {checked && <span aria-hidden> {ok ? '✅' : '❌'}</span>}
                    </button>
                  )
                })}
                {inside.length === 0 && !selected && <span className="text-sm font-bold text-ink/30">— فارغة —</span>}
                {selected && !checked && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); place(b.id) }}
                    className="animate-pop-in rounded-xl border-2 border-dashed border-science bg-science-light px-3 py-1.5 text-sm font-extrabold text-science-dark"
                  >
                    ⬇️ ضع هنا
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {!checked && (
        <button type="button" className="btn-primary mt-5 w-full" disabled={!allPlaced} onClick={check}>
          {allPlaced ? 'تحقّق من إجابتي ✅' : `ضع كل العناصر أولاً (${pool.length} متبقٍ)`}
        </button>
      )}
    </div>
  )
}
