import { useState } from 'react'
import { Instruction } from '../shared'
import { GoalBar } from './common'
import type { SimProps } from './common'
import { useProgress } from '../../../store/progress'
import { playSound } from '../../../lib/sfx'

/* ============ الحصالة وهدف الادخار ============ */
const GOAL_IDEAS = [
  { name: 'دراجة هوائية', emoji: '🚲', price: 300 },
  { name: 'لعبة تركيب', emoji: '🧩', price: 120 },
  { name: 'كتاب قصص', emoji: '📚', price: 60 },
  { name: 'هدية لأمي', emoji: '🎁', price: 100 },
]
const COINS = [1, 5, 10, 20]

export function PiggyBankSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state, setSavings, addToSavings } = useProgress()
  const [done, setDone] = useState(false)
  const savings = state.savings
  const reached = !!savings && savings.saved >= savings.target

  function choose(idea: (typeof GOAL_IDEAS)[number]) {
    setSavings({ name: `${idea.emoji} ${idea.name}`, target: idea.price, saved: 0 })
  }

  function add(amount: number) {
    addToSavings(amount)
    const reachedNow = savings && savings.saved + amount >= savings.target
    playSound(reachedNow ? 'celebrate' : 'points', state.sound)
    if (reachedNow && !done) {
      setDone(true)
      onFinish({ correct: 1, total: 1 })
    }
  }

  const percent = savings ? Math.min(100, Math.round((savings.saved / savings.target) * 100)) : 0

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={reached ? 1 : 0} total={1} />

      {!savings ? (
        <>
          <p className="mb-3 font-display text-lg font-extrabold">ما الهدف الذي تريد الادخار من أجله؟</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {GOAL_IDEAS.map((g) => (
              <button key={g.name} type="button" className="tile border-[3px] border-ink/10" onClick={() => choose(g)}>
                <span className="ml-1 text-2xl" aria-hidden>{g.emoji}</span> {g.name} — {g.price} ريال
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-blob bg-white p-5 text-center ring-2 ring-ink/5">
          <span className="block text-6xl" aria-hidden>{reached ? '🎉' : '🐷'}</span>
          <p className="mt-2 font-display text-lg font-extrabold">هدفي: {savings.name}</p>
          <p className="text-sm font-bold text-ink/60">{savings.saved} من {savings.target} ريال</p>

          <div className="mt-4 h-6 overflow-hidden rounded-full bg-ink/10">
            <div className="bar-fill grid h-full place-items-center rounded-full bg-life text-xs font-extrabold text-white" style={{ width: `${percent}%` }}>
              {percent > 12 ? `${percent}%` : ''}
            </div>
          </div>

          {reached ? (
            <p className="mt-4 rounded-2xl bg-jobs-light p-4 font-bold text-jobs-dark">
              وصلت لهدفك! الادخار يعني أن تترك جزءاً من مالك اليوم لتحصل على شيء أكبر لاحقاً. 🏆
            </p>
          ) : (
            <>
              <p className="mt-4 text-sm font-extrabold text-ink/60">أضف من مصروفك:</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {COINS.map((c) => (
                  <button key={c} type="button" className="btn-ghost px-4 py-2" onClick={() => add(c)}>
                    + {c} ريال
                  </button>
                ))}
              </div>
            </>
          )}

          <button type="button" className="mt-4 text-sm font-bold text-ink/50 underline" onClick={() => setSavings(null)}>
            تغيير الهدف
          </button>
        </div>
      )}
    </div>
  )
}

/* ============ متجر المصروف ============ */
const SHOP_ITEMS = [
  { id: 'bread', name: 'خبز', emoji: '🍞', price: 5, need: true },
  { id: 'milk', name: 'حليب', emoji: '🥛', price: 7, need: true },
  { id: 'pen', name: 'قلم للمدرسة', emoji: '✏️', price: 3, need: true },
  { id: 'candy', name: 'حلوى', emoji: '🍬', price: 6, need: false },
  { id: 'toy', name: 'لعبة صغيرة', emoji: '🧸', price: 12, need: false },
  { id: 'chips', name: 'كيس رقائق', emoji: '🍟', price: 4, need: false },
]
const BUDGET = 20

export function ShopSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [cart, setCart] = useState<string[]>([])
  const [paid, setPaid] = useState(false)
  const [done, setDone] = useState(false)

  const total = cart.reduce((s, id) => s + (SHOP_ITEMS.find((i) => i.id === id)?.price ?? 0), 0)
  const needs = SHOP_ITEMS.filter((i) => i.need)
  const boughtNeeds = needs.filter((n) => cart.includes(n.id)).length
  const overBudget = total > BUDGET

  function toggle(id: string) {
    if (paid) return
    playSound('tap', progress.sound)
    setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  }

  function pay() {
    setPaid(true)
    const success = boughtNeeds === needs.length && !overBudget
    playSound(success ? 'celebrate' : 'complete', progress.sound)
    if (!done) {
      setDone(true)
      onFinish({
        correct: success ? 1 : 0,
        total: 1,
        items: [
          { label: `اشتريت كل الاحتياجات (${boughtNeeds}/${needs.length})`, ok: boughtNeeds === needs.length, why: 'الاحتياجات تأتي أولاً: الخبز والحليب والقلم أشياء نحتاجها فعلاً.' },
          { label: `بقيت داخل الميزانية (${total} من ${BUDGET} ريال)`, ok: !overBudget, why: 'الميزانية هي الحد الذي لا نتجاوزه، ومن الجميل أن يتبقّى شيء للادخار.' },
        ],
      })
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={paid && boughtNeeds === needs.length && !overBudget ? 1 : 0} total={1} />

      <div className="mb-3 flex items-center justify-between rounded-2xl bg-life-light px-4 py-3 font-extrabold text-life-dark">
        <span>💰 معك {BUDGET} ريال</span>
        <span className={overBudget ? 'text-[#C62828]' : ''}>السلة: {total} ريال</span>
      </div>

      <p className="mb-2 text-sm font-bold text-ink/60">📝 قائمة أمي: خبز، حليب، قلم للمدرسة.</p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {SHOP_ITEMS.map((i) => {
          const inCart = cart.includes(i.id)
          return (
            <button key={i.id} type="button" onClick={() => toggle(i.id)} aria-pressed={inCart}
              className={`tile flex items-center gap-2 border-[3px] ${
                paid ? (inCart ? (i.need ? 'border-jobs bg-jobs-light' : 'border-[#FFB020] bg-[#FFF3D6]') : 'border-ink/10 opacity-60')
                     : inCart ? 'border-life bg-life-light' : 'border-ink/10'
              }`}>
              <span className="text-2xl" aria-hidden>{i.emoji}</span>
              <span className="flex-1">{i.name}</span>
              <span className="font-extrabold">{i.price} ريال</span>
            </button>
          )
        })}
      </div>

      {!paid ? (
        <button type="button" className="btn-primary mt-4 w-full" disabled={cart.length === 0} onClick={pay}>
          🧾 ادفع الحساب
        </button>
      ) : (
        <div className={`mt-4 rounded-2xl border-[3px] p-4 ${boughtNeeds === needs.length && !overBudget ? 'border-jobs bg-jobs-light' : 'border-[#FFB020] bg-[#FFF3D6]'}`}>
          <p className="font-extrabold">
            {overBudget
              ? `💸 تجاوزت الميزانية بـ ${total - BUDGET} ريال.`
              : boughtNeeds < needs.length
                ? '🤔 نسيت شيئاً من قائمة الاحتياجات.'
                : `🎉 أحسنت! اشتريت الاحتياجات وبقي معك ${BUDGET - total} ريال للادخار.`}
          </p>
          <p className="mt-1 text-sm font-bold text-ink/75">
            القاعدة: نشتري الاحتياجات أولاً، ثم نرى إن بقي مال للرغبات، ولا نتجاوز الميزانية أبداً.
          </p>
        </div>
      )}
    </div>
  )
}

/* ============ مخطط اليوم ============ */
const SLOTS = [
  { id: 'morning', label: 'الصباح', emoji: '🌅' },
  { id: 'afternoon', label: 'بعد الظهر', emoji: '🌤️' },
  { id: 'evening', label: 'المساء', emoji: '🌙' },
]
const TASKS = [
  { id: 'school', name: 'المدرسة', emoji: '🏫', slot: 'morning', why: 'الدوام المدرسي يكون في الصباح.' },
  { id: 'breakfast', name: 'الإفطار', emoji: '🥣', slot: 'morning', why: 'الإفطار يعطيك طاقة لبداية اليوم.' },
  { id: 'homework', name: 'الواجبات', emoji: '📓', slot: 'afternoon', why: 'الواجب بعد الراحة من المدرسة وقبل أن تتعب.' },
  { id: 'play', name: 'اللعب مع الأصدقاء', emoji: '⚽', slot: 'afternoon', why: 'اللعب مكافأة بعد إنهاء الواجب.' },
  { id: 'family', name: 'وقت العائلة', emoji: '👨‍👩‍👧', slot: 'evening', why: 'المساء وقت مناسب للجلوس مع العائلة.' },
  { id: 'sleep', name: 'النوم مبكراً', emoji: '😴', slot: 'evening', why: 'النوم المبكر يجعلك نشيطاً في اليوم التالي.' },
]

export function DayPlannerSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const pool = TASKS.filter((t) => !placed[t.id])

  function place(slotId: string) {
    if (!selected || checked) return
    playSound('pop', progress.sound)
    setPlaced((p) => ({ ...p, [selected]: slotId }))
    setSelected(null)
  }

  function check() {
    setChecked(true)
    const correct = TASKS.filter((t) => placed[t.id] === t.slot).length
    playSound(correct === TASKS.length ? 'celebrate' : 'complete', progress.sound)
    onFinish({
      correct,
      total: TASKS.length,
      items: TASKS.map((t) => ({ label: `${t.emoji} ${t.name}`, ok: placed[t.id] === t.slot, why: t.why })),
    })
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions} — اضغط المهمة ثم اضغط الوقت المناسب لها.</Instruction>
      <GoalBar goal={goal} done={TASKS.length - pool.length} total={TASKS.length} />

      <div className="mb-4 flex flex-wrap gap-2 rounded-2xl border-[3px] border-dashed border-ink/15 bg-white/60 p-3">
        {pool.map((t) => (
          <button key={t.id} type="button" onClick={() => setSelected(selected === t.id ? null : t.id)}
            className={`tile w-auto border-[3px] px-3 py-2 ${selected === t.id ? 'scale-105 border-life bg-life-light' : 'border-ink/10'}`}>
            <span className="ml-1 text-xl" aria-hidden>{t.emoji}</span> {t.name}
          </button>
        ))}
        {pool.length === 0 && <p className="py-2 text-sm font-bold text-ink/40">وزّعت كل المهام 👏</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {SLOTS.map((s) => (
          <div key={s.id} onClick={() => place(s.id)}
            className={`min-h-[120px] rounded-blob border-[3px] bg-white p-3 ${selected ? 'border-life/60' : 'border-ink/10'}`}>
            <p className="mb-2 font-display font-extrabold"><span className="ml-1" aria-hidden>{s.emoji}</span>{s.label}</p>
            <div className="space-y-1.5">
              {TASKS.filter((t) => placed[t.id] === s.id).map((t) => {
                const ok = t.slot === s.id
                return (
                  <p key={t.id} className={`rounded-xl px-2 py-1.5 text-sm font-bold ${
                    checked ? (ok ? 'bg-jobs-light' : 'bg-[#FFE4EC]') : 'bg-cream'
                  }`}>
                    {t.emoji} {t.name} {checked && (ok ? '✅' : '❌')}
                  </p>
                )
              })}
              {selected && !checked && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); place(s.id) }}
                  className="animate-pop-in w-full rounded-xl border-2 border-dashed border-life bg-life-light px-2 py-1.5 text-sm font-extrabold text-life-dark"
                >
                  ⬇️ ضع هنا
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {!checked && (
        <button type="button" className="btn-primary mt-4 w-full" disabled={pool.length > 0} onClick={check}>
          {pool.length ? `وزّع كل المهام (${pool.length} متبقٍ)` : 'تحقّق من جدولي ✅'}
        </button>
      )}
    </div>
  )
}
