import { useState } from 'react'
import { Instruction } from '../shared'
import { playSound } from '../../../lib/sfx'
import { useProgress } from '../../../store/progress'
import { GoalBar } from './common'
import type { SimProps } from './common'

/* ============ المجموعة الشمسية ============ */
const PLANETS = [
  { id: 'mercury', name: 'عطارد', emoji: '🪨', color: '#B0A48F', fact: 'أقرب كوكب للشمس، وسنته ٨٨ يوماً فقط!' },
  { id: 'venus', name: 'الزهرة', emoji: '🌕', color: '#E6B35A', fact: 'أحرّ كوكب في المجموعة بسبب غلافه الجوي السميك.' },
  { id: 'earth', name: 'الأرض', emoji: '🌍', color: '#2E8BC0', fact: 'الكوكب الوحيد المعروف بوجود حياة وماء سائل عليه.' },
  { id: 'mars', name: 'المريخ', emoji: '🔴', color: '#C1440E', fact: 'يُسمّى الكوكب الأحمر بسبب تربته الغنية بالحديد الصدئ.' },
  { id: 'jupiter', name: 'المشتري', emoji: '🟠', color: '#D8A47F', fact: 'أكبر الكواكب، وفيه عاصفة أكبر من الأرض اسمها البقعة الحمراء.' },
  { id: 'saturn', name: 'زحل', emoji: '🪐', color: '#E3C16F', fact: 'حلقاته مكوّنة من قطع جليد وصخور صغيرة.' },
  { id: 'uranus', name: 'أورانوس', emoji: '🔵', color: '#7FD8E8', fact: 'يدور وهو مائل على جنبه تقريباً!' },
  { id: 'neptune', name: 'نبتون', emoji: '🔷', color: '#3A5BA0', fact: 'أبعد كوكب، ورياحه أسرع رياح في المجموعة الشمسية.' },
]

export function SolarSystemSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [visited, setVisited] = useState<string[]>([])
  const [active, setActive] = useState<(typeof PLANETS)[number] | null>(null)
  const [done, setDone] = useState(false)

  function visit(p: (typeof PLANETS)[number]) {
    playSound('pop', progress.sound)
    setActive(p)
    setVisited((v) => {
      if (v.includes(p.id)) return v
      const next = [...v, p.id]
      if (next.length === PLANETS.length && !done) {
        playSound('celebrate', progress.sound)
        setDone(true)
        onFinish({ correct: 1, total: 1 })
      }
      return next
    })
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={visited.length} total={PLANETS.length} />

      <div className="overflow-hidden rounded-blob bg-gradient-to-b from-[#1B1446] to-[#3A2693] p-5">
        <div className="mb-4 text-center">
          <span className="inline-block animate-float text-5xl" aria-hidden>☀️</span>
          <p className="font-display font-extrabold text-white">الشمس</p>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {PLANETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => visit(p)}
              className={`rounded-2xl p-2 text-center transition active:scale-95 ${
                visited.includes(p.id) ? 'bg-white/25 ring-2 ring-white' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <span className="block text-2xl" aria-hidden>{p.emoji}</span>
              <span className="block text-[11px] font-bold text-white">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="mt-4 animate-slide-up rounded-2xl border-[3px] bg-white p-4" style={{ borderColor: active.color }}>
          <p className="font-display text-lg font-extrabold">{active.emoji} {active.name}</p>
          <p className="mt-1 text-sm font-bold leading-relaxed text-ink/75">{active.fact}</p>
        </div>
      )}
    </div>
  )
}

/* ============ خلط الألوان ============ */
const PRIMARIES = [
  { id: 'red', name: 'أحمر', hex: '#E53935' },
  { id: 'yellow', name: 'أصفر', hex: '#FDD835' },
  { id: 'blue', name: 'أزرق', hex: '#1E88E5' },
]
const MIXES: Record<string, { name: string; hex: string }> = {
  'red+yellow': { name: 'برتقالي', hex: '#FB8C00' },
  'blue+yellow': { name: 'أخضر', hex: '#43A047' },
  'blue+red': { name: 'بنفسجي', hex: '#8E24AA' },
}
const mixKey = (a: string, b: string) => [a, b].sort().join('+')

export function ColorMixSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [picked, setPicked] = useState<string[]>([])
  const [found, setFound] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const key = picked.length === 2 ? mixKey(picked[0], picked[1]) : null
  const result = key ? MIXES[key] : null

  function toggle(id: string) {
    playSound('tap', progress.sound)
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id)
      const next = p.length >= 2 ? [p[1], id] : [...p, id]
      if (next.length === 2) {
        const k = mixKey(next[0], next[1])
        if (MIXES[k]) {
          setFound((f) => {
            if (f.includes(k)) return f
            const nf = [...f, k]
            playSound('correct', progress.sound)
            if (nf.length === Object.keys(MIXES).length && !done) {
              playSound('celebrate', progress.sound)
              setDone(true)
              onFinish({ correct: 1, total: 1 })
            }
            return nf
          })
        }
      }
      return next
    })
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={found.length} total={Object.keys(MIXES).length} />

      <div className="grid grid-cols-3 gap-3">
        {PRIMARIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={`rounded-blob border-[4px] py-6 font-extrabold text-white shadow-pop-sm transition active:translate-y-[3px] ${
              picked.includes(c.id) ? 'scale-105 border-ink' : 'border-transparent'
            }`}
            style={{ background: c.hex }}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid place-items-center rounded-blob bg-white p-6 ring-2 ring-ink/5">
        <div
          className="h-28 w-28 rounded-full shadow-card transition-all duration-500"
          style={{ background: result ? result.hex : picked.length === 1 ? PRIMARIES.find((p) => p.id === picked[0])!.hex : '#EDE7DD' }}
          aria-hidden
        />
        <p className="mt-3 font-display text-lg font-extrabold">
          {result ? `= ${result.name}! 🎨` : picked.length === 1 ? 'اختر لوناً آخر لخلطه' : 'اختر لونين لتخلطهما'}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {Object.entries(MIXES).map(([k, v]) => (
          <span
            key={k}
            className={`chip ${found.includes(k) ? 'text-white' : 'bg-ink/5 text-ink/40'}`}
            style={found.includes(k) ? { background: v.hex } : undefined}
          >
            {found.includes(k) ? `✅ ${v.name}` : '؟؟؟'}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ============ حالات المادة ============ */
export function StatesMatterSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [temp, setTemp] = useState(20)
  const [seen, setSeen] = useState<string[]>(['سائلة'])
  const [done, setDone] = useState(false)

  const state = temp <= 0 ? 'صلبة' : temp >= 100 ? 'غازية' : 'سائلة'
  const visual = state === 'صلبة' ? '🧊' : state === 'غازية' ? '💨' : '💧'
  const note =
    state === 'صلبة'
      ? 'عند صفر درجة أو أقل يتجمّد الماء ويصبح جليداً: جزيئاته تتقارب وتتوقف عن الحركة الحرة.'
      : state === 'غازية'
        ? 'عند ١٠٠ درجة يغلي الماء ويتحول إلى بخار: الجزيئات تتحرك بسرعة كبيرة وتتباعد.'
        : 'بين صفر و١٠٠ درجة يبقى الماء سائلاً: الجزيئات متقاربة لكنها تنزلق فوق بعضها.'

  function change(v: number) {
    setTemp(v)
    const s = v <= 0 ? 'صلبة' : v >= 100 ? 'غازية' : 'سائلة'
    setSeen((prev) => {
      if (prev.includes(s)) return prev
      const next = [...prev, s]
      playSound('correct', progress.sound)
      if (next.length === 3 && !done) {
        playSound('celebrate', progress.sound)
        setDone(true)
        onFinish({ correct: 1, total: 1 })
      }
      return next
    })
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={seen.length} total={3} />

      <div className="rounded-blob bg-white p-6 text-center ring-2 ring-ink/5">
        <span className="block text-7xl transition-all duration-300" aria-hidden>{visual}</span>
        <p className="mt-2 font-display text-2xl font-extrabold">الحالة: {state}</p>
        <p className="mt-1 text-lg font-bold text-ink/60">{temp}° مئوية</p>
        <input
          type="range"
          min={-20}
          max={120}
          step={5}
          value={temp}
          onChange={(e) => change(Number(e.target.value))}
          className="mt-5 w-full accent-[#1BA7E0]"
          aria-label="درجة الحرارة"
        />
        <div className="flex justify-between text-xs font-bold text-ink/50">
          <span>بارد جداً ❄️</span><span>ساخن جداً 🔥</span>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn-ghost px-4 py-2 text-sm" onClick={() => change(-10)}>❄️ برّد إلى -١٠°</button>
          <button type="button" className="btn-ghost px-4 py-2 text-sm" onClick={() => change(25)}>💧 حرارة الغرفة ٢٥°</button>
          <button type="button" className="btn-ghost px-4 py-2 text-sm" onClick={() => change(110)}>🔥 سخّن إلى ١١٠°</button>
        </div>
      </div>

      <p className="mt-4 rounded-2xl bg-build-light p-4 text-sm font-bold leading-relaxed text-build-dark">💡 {note}</p>
    </div>
  )
}

/* ============ المغناطيس ============ */
const MAGNET_ITEMS = [
  { id: 'nail', name: 'مسمار حديد', emoji: '🔩', magnetic: true, why: 'الحديد من المعادن التي ينجذب إليها المغناطيس.' },
  { id: 'clip', name: 'مشبك ورق', emoji: '📎', magnetic: true, why: 'المشبك مصنوع من سلك حديد رفيع فينجذب بسهولة.' },
  { id: 'paper', name: 'ورقة', emoji: '📄', magnetic: false, why: 'الورق مصنوع من ألياف نباتية ولا ينجذب للمغناطيس.' },
  { id: 'coin', name: 'عملة نحاسية', emoji: '🪙', magnetic: false, why: 'النحاس معدن لكنه غير مغناطيسي، فلا ينجذب.' },
  { id: 'scissors', name: 'مقص معدني', emoji: '✂️', magnetic: true, why: 'شفرات المقص من الحديد الصلب فتنجذب للمغناطيس.' },
  { id: 'wood', name: 'قطعة خشب', emoji: '🪵', magnetic: false, why: 'الخشب مادة غير معدنية ولا تنجذب للمغناطيس.' },
]

export function MagnetSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)

  function answer(id: string, guess: boolean) {
    if (answers[id] !== undefined) return
    const next = { ...answers, [id]: guess }
    const it = MAGNET_ITEMS.find((x) => x.id === id)!
    playSound(guess === it.magnetic ? 'correct' : 'retry', progress.sound)
    setAnswers(next)
    if (Object.keys(next).length === MAGNET_ITEMS.length && !done) {
      setDone(true)
      const correct = MAGNET_ITEMS.filter((it) => next[it.id] === it.magnetic).length
      onFinish({
        correct,
        total: MAGNET_ITEMS.length,
        items: MAGNET_ITEMS.map((it) => ({ label: `${it.emoji} ${it.name}`, ok: next[it.id] === it.magnetic, why: it.why })),
      })
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={Object.keys(answers).length} total={MAGNET_ITEMS.length} />

      <div className="mb-4 grid place-items-center rounded-blob bg-gradient-to-b from-[#FFE4EC] to-white p-5">
        <span className="animate-wiggle text-6xl" aria-hidden>🧲</span>
        <p className="font-display font-extrabold">المغناطيس جاهز!</p>
      </div>

      <div className="space-y-2.5">
        {MAGNET_ITEMS.map((it) => {
          const a = answers[it.id]
          const revealed = a !== undefined
          const ok = a === it.magnetic
          return (
            <div
              key={it.id}
              className={`rounded-2xl border-[3px] bg-white p-3 ${
                revealed ? (ok ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]') : 'border-ink/10'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-2xl" aria-hidden>{it.emoji}</span>
                <span className="flex-1 font-bold">{it.name}</span>
                {!revealed ? (
                  <span className="flex gap-2">
                    <button type="button" className="btn-ghost px-3 py-1.5 text-sm" onClick={() => answer(it.id, true)}>ينجذب</button>
                    <button type="button" className="btn-ghost px-3 py-1.5 text-sm" onClick={() => answer(it.id, false)}>لا ينجذب</button>
                  </span>
                ) : (
                  <span className="font-extrabold">{it.magnetic ? '🧲 انجذب' : '🚫 لم ينجذب'} {ok ? '✅' : '❌'}</span>
                )}
              </div>
              {revealed && <p className="mt-2 text-sm font-bold text-ink/70">💡 {it.why}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============ الماء والهواء ============ */
const FLOAT_ITEMS = [
  { id: 'apple', name: 'تفاحة', emoji: '🍎', floats: true, why: 'التفاحة فيها هواء داخلها فتكون أخف من الماء وتطفو.' },
  { id: 'stone', name: 'حجر', emoji: '🪨', floats: false, why: 'الحجر كثيف وثقيل بالنسبة لحجمه فيغرق.' },
  { id: 'leaf', name: 'ورقة شجر', emoji: '🍃', floats: true, why: 'خفيفة جداً ومسطّحة فتبقى على السطح.' },
  { id: 'key', name: 'مفتاح معدني', emoji: '🔑', floats: false, why: 'المعدن أثقل من الماء بنفس الحجم فيغرق.' },
  { id: 'ball', name: 'كرة بلاستيك', emoji: '⚽', floats: true, why: 'مملوءة بالهواء، والهواء أخف من الماء فتطفو.' },
  { id: 'spoon', name: 'ملعقة معدن', emoji: '🥄', floats: false, why: 'كثافتها أكبر من كثافة الماء فتنزل للقاع.' },
]

export function WaterAirSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const current = FLOAT_ITEMS.find((i) => answers[i.id] === undefined)
  const answered = FLOAT_ITEMS.filter((i) => answers[i.id] !== undefined)

  function answer(guess: boolean) {
    if (!current) return
    const next = { ...answers, [current.id]: guess }
    playSound(guess === current.floats ? 'correct' : 'retry', progress.sound)
    setAnswers(next)
    if (Object.keys(next).length === FLOAT_ITEMS.length && !done) {
      setDone(true)
      const correct = FLOAT_ITEMS.filter((it) => next[it.id] === it.floats).length
      onFinish({
        correct,
        total: FLOAT_ITEMS.length,
        items: FLOAT_ITEMS.map((it) => ({ label: `${it.emoji} ${it.name}`, ok: next[it.id] === it.floats, why: it.why })),
      })
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={answered.length} total={FLOAT_ITEMS.length} />

      <div className="overflow-hidden rounded-blob bg-gradient-to-b from-[#CFF0FF] to-[#1BA7E0] p-5">
        <div className="flex min-h-[92px] flex-wrap items-start justify-center gap-2">
          {answered.filter((i) => i.floats).map((i) => (
            <span key={i.id} className="animate-float text-3xl" aria-hidden title={i.name}>{i.emoji}</span>
          ))}
        </div>
        <div className="my-2 border-t-4 border-dashed border-white/70" aria-hidden />
        <div className="flex min-h-[64px] flex-wrap items-end justify-center gap-2">
          {answered.filter((i) => !i.floats).map((i) => (
            <span key={i.id} className="text-3xl opacity-90" aria-hidden title={i.name}>{i.emoji}</span>
          ))}
        </div>
      </div>

      {current ? (
        <div className="mt-4 rounded-2xl bg-white p-4 text-center ring-2 ring-ink/5">
          <span className="text-5xl" aria-hidden>{current.emoji}</span>
          <p className="mt-2 font-display text-lg font-extrabold">هل ستطفو {current.name} أم تغرق؟</p>
          <div className="mt-3 flex justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => answer(true)}>ستطفو 🫧</button>
            <button type="button" className="btn-ghost" onClick={() => answer(false)}>ستغرق ⬇️</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {FLOAT_ITEMS.map((it) => (
            <p key={it.id} className={`rounded-xl p-2.5 text-sm font-bold ${answers[it.id] === it.floats ? 'bg-jobs-light' : 'bg-[#FFE4EC]'}`}>
              {answers[it.id] === it.floats ? '✅' : '❌'} {it.emoji} {it.name} — {it.why}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
