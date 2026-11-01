import { useState } from 'react'
import { Instruction } from '../shared'
import { playSound } from '../../../lib/sfx'
import { useProgress } from '../../../store/progress'
import { GoalBar } from './common'
import type { SimProps } from './common'

/* ============ الدائرة الكهربائية ============ */
const PARTS = [
  { id: 'battery', name: 'بطارية', emoji: '🔋', needed: true, why: 'البطارية هي مصدر الطاقة الذي يدفع الكهرباء في الدائرة.' },
  { id: 'wire', name: 'أسلاك', emoji: '🧵', needed: true, why: 'الأسلاك هي الطريق الذي تمشي فيه الكهرباء.' },
  { id: 'bulb', name: 'مصباح', emoji: '💡', needed: true, why: 'المصباح يحوّل الكهرباء إلى ضوء.' },
  { id: 'ruler', name: 'مسطرة بلاستيك', emoji: '📏', needed: false, why: 'البلاستيك عازل: لا يسمح للكهرباء بالمرور.' },
  { id: 'paper', name: 'ورقة', emoji: '📄', needed: false, why: 'الورق لا يوصّل الكهرباء، فلا فائدة منه في الدائرة.' },
]

export function CircuitSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [chosen, setChosen] = useState<string[]>([])
  const [closed, setClosed] = useState(false)
  const [done, setDone] = useState(false)

  const hasAll = ['battery', 'wire', 'bulb'].every((p) => chosen.includes(p))
  const hasJunk = chosen.some((c) => !PARTS.find((p) => p.id === c)?.needed)
  const lit = hasAll && !hasJunk && closed

  function toggle(id: string) {
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  }

  function finishIfLit(nextClosed: boolean) {
    if (hasAll && !hasJunk && nextClosed && !done) {
      playSound('celebrate', progress.sound)
      setDone(true)
      onFinish({ correct: 1, total: 1 })
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={lit ? 1 : 0} total={1} />

      <div className={`rounded-blob p-6 text-center transition-colors duration-300 ${lit ? 'bg-[#FFF6D6]' : 'bg-white'} ring-2 ring-ink/5`}>
        <span className={`block text-7xl transition ${lit ? 'animate-pop-in' : 'opacity-40 grayscale'}`} aria-hidden>
          {lit ? '💡' : '🔅'}
        </span>
        <p className="mt-2 font-display text-lg font-extrabold">
          {lit ? 'أضاء المصباح! دائرة مغلقة ✨' : closed ? 'الدائرة مغلقة لكن القطع غير مكتملة' : 'الدائرة مفتوحة — الكهرباء لا تمر'}
        </p>

        <button
          type="button"
          onClick={() => { const n = !closed; setClosed(n); finishIfLit(n) }}
          className={`mt-4 btn ${closed ? 'bg-jobs text-white' : 'bg-ink/10 text-ink'}`}
        >
          {closed ? '🔛 المفتاح مغلق (ON)' : '⭕ المفتاح مفتوح (OFF)'}
        </button>
      </div>

      <p className="mt-5 mb-2 text-xs font-extrabold text-ink/50">اختر القطع التي تدخل في الدائرة:</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {PARTS.map((p) => {
          const sel = chosen.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => { playSound('tap', progress.sound); toggle(p.id) }}
              aria-pressed={sel}
              className={`tile flex items-center gap-2 border-[3px] ${sel ? 'border-build bg-build-light' : 'border-ink/10'}`}
            >
              <span className="text-2xl" aria-hidden>{p.emoji}</span>
              <span className="flex-1">{p.name}</span>
              {sel && <span aria-hidden>➕</span>}
            </button>
          )
        })}
      </div>

      {chosen.length > 0 && (
        <div className="mt-4 space-y-1.5">
          {chosen.map((id) => {
            const p = PARTS.find((x) => x.id === id)!
            return (
              <p key={id} className={`rounded-xl p-2.5 text-sm font-bold ${p.needed ? 'bg-jobs-light' : 'bg-[#FFE4EC]'}`}>
                {p.needed ? '✅' : '⚠️'} {p.name} — {p.why}
              </p>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ============ توجيه الروبوت ============ */
const GRID = 5
type Cmd = 'forward' | 'left' | 'right'
const OBSTACLES = ['1,1', '2,3', '3,1']
const TARGET = { x: 4, y: 4 }
const DIRS = [
  { dx: 1, dy: 0, icon: '▶️' },  // 0 = يمين الشاشة
  { dx: 0, dy: 1, icon: '🔽' },  // 1 = أسفل
  { dx: -1, dy: 0, icon: '◀️' }, // 2 = يسار
  { dx: 0, dy: -1, icon: '🔼' }, // 3 = أعلى
]

export function RobotPathSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [queue, setQueue] = useState<Cmd[]>([])
  const [pos, setPos] = useState({ x: 0, y: 0, dir: 0 })
  const [running, setRunning] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  function reset() {
    setPos({ x: 0, y: 0, dir: 0 })
    setMessage(null)
  }

  async function run() {
    if (running || queue.length === 0) return
    setRunning(true)
    setMessage(null)
    let cur = { x: 0, y: 0, dir: 0 }
    setPos(cur)
    for (const cmd of queue) {
      await new Promise((r) => window.setTimeout(r, 420))
      if (cmd === 'left') cur = { ...cur, dir: (cur.dir + 3) % 4 }
      else if (cmd === 'right') cur = { ...cur, dir: (cur.dir + 1) % 4 }
      else {
        const d = DIRS[cur.dir]
        const nx = cur.x + d.dx
        const ny = cur.y + d.dy
        if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) {
          playSound('wrong', progress.sound)
          setMessage('⛔ اصطدم الروبوت بالحافة! جرّب أوامر أخرى.')
          setRunning(false)
          return
        }
        if (OBSTACLES.includes(`${nx},${ny}`)) {
          playSound('wrong', progress.sound)
          setMessage('🧱 اصطدم الروبوت بصخرة! غيّر المسار.')
          setRunning(false)
          return
        }
        cur = { ...cur, x: nx, y: ny }
        playSound('pop', progress.sound)
      }
      setPos(cur)
    }
    setRunning(false)
    if (cur.x === TARGET.x && cur.y === TARGET.y) {
      playSound('celebrate', progress.sound)
      setMessage('🎉 وصل الروبوت إلى الهدف! برمجة ممتازة.')
      if (!done) { setDone(true); onFinish({ correct: 1, total: 1 }) }
    } else {
      setMessage('🤖 انتهت الأوامر قبل الوصول. أضف أوامر أخرى وحاول مرة ثانية.')
    }
  }

  const cells = []
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const isRobot = pos.x === x && pos.y === y
      const isTarget = TARGET.x === x && TARGET.y === y
      const isRock = OBSTACLES.includes(`${x},${y}`)
      cells.push(
        <div
          key={`${x},${y}`}
          className={`grid aspect-square place-items-center rounded-xl text-xl sm:text-2xl ${
            isRobot ? 'bg-build text-white' : isTarget ? 'bg-jobs-light' : isRock ? 'bg-ink/15' : 'bg-white'
          }`}
        >
          {isRobot ? DIRS[pos.dir].icon : isTarget ? '🎯' : isRock ? '🪨' : ''}
        </div>,
      )
    }
  }

  const labels: Record<Cmd, string> = { forward: '⬆️ تقدّم', left: '↩️ استدر يساراً', right: '↪️ استدر يميناً' }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={done ? 1 : 0} total={1} />

      <div dir="ltr" className="mx-auto grid max-w-[340px] grid-cols-5 gap-1.5 rounded-blob bg-build-light p-3">{cells}</div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {(['forward', 'left', 'right'] as Cmd[]).map((c) => (
          <button key={c} type="button" disabled={running || queue.length >= 14}
            className="btn-ghost text-sm" onClick={() => setQueue((q) => [...q, c])}>
            {labels[c]}
          </button>
        ))}
      </div>

      <div className="mt-3 min-h-[52px] rounded-2xl border-[3px] border-dashed border-ink/15 bg-white/60 p-2">
        <div className="flex flex-wrap gap-1.5">
          {queue.map((c, i) => (
            <button key={i} type="button" disabled={running}
              onClick={() => setQueue((q) => q.filter((_, k) => k !== i))}
              className="chip bg-ink/5 text-ink/80" title="اضغط للحذف">
              {i + 1}. {labels[c]} ✕
            </button>
          ))}
          {queue.length === 0 && <p className="p-1.5 text-sm font-bold text-ink/40">أضف أوامر للروبوت هنا…</p>}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button type="button" className="btn-primary flex-1" disabled={running || !queue.length} onClick={run}>
          {running ? 'يعمل…' : '▶️ شغّل البرنامج'}
        </button>
        <button type="button" className="btn-ghost" disabled={running} onClick={() => { setQueue([]); reset() }}>🧹 مسح</button>
      </div>

      {message && <p className="mt-3 animate-slide-up rounded-2xl bg-white p-3 text-center font-bold ring-2 ring-ink/10">{message}</p>}
    </div>
  )
}

/* ============ تحدي البرج المتوازن ============ */
const BLOCKS = [
  { id: 'b1', name: 'قاعدة عريضة', emoji: '🟫', width: 100 },
  { id: 'b2', name: 'كتلة كبيرة', emoji: '🟧', width: 82 },
  { id: 'b3', name: 'كتلة متوسطة', emoji: '🟨', width: 64 },
  { id: 'b4', name: 'كتلة صغيرة', emoji: '🟩', width: 46 },
  { id: 'b5', name: 'قمة', emoji: '🔺', width: 30 },
]

export function TowerSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [stack, setStack] = useState<typeof BLOCKS>([])
  const [collapsed, setCollapsed] = useState(false)
  const [done, setDone] = useState(false)

  const available = BLOCKS.filter((b) => !stack.find((s) => s.id === b.id))

  function place(b: (typeof BLOCKS)[number]) {
    if (collapsed) return
    const top = stack[stack.length - 1]
    const next = [...stack, b]
    setStack(next)
    if (top && b.width > top.width) {
      playSound('wrong', progress.sound)
      setCollapsed(true)
      return
    }
    playSound('pop', progress.sound)
    if (next.length === BLOCKS.length && !done) {
      playSound('celebrate', progress.sound)
      setDone(true)
      onFinish({ correct: 1, total: 1 })
    }
  }

  function restart() {
    setStack([])
    setCollapsed(false)
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={stack.length} total={BLOCKS.length} />

      <div className="flex min-h-[220px] flex-col-reverse items-center justify-start gap-1 rounded-blob bg-gradient-to-b from-white to-build-light p-4">
        {stack.map((b, i) => (
          <div
            key={b.id}
            className={`grid h-10 place-items-center rounded-xl bg-build text-sm font-extrabold text-white shadow-pop-sm ${
              collapsed && i === stack.length - 1 ? 'animate-shake bg-[#FF5D8F]' : 'animate-pop-in'
            }`}
            style={{ width: `${b.width}%` }}
          >
            {b.emoji} {b.name}
          </div>
        ))}
        {stack.length === 0 && <p className="self-center py-10 font-bold text-ink/40">ابدأ بوضع القاعدة 👇</p>}
      </div>

      {collapsed ? (
        <div className="mt-4 rounded-2xl border-[3px] border-[#FF5D8F] bg-[#FFE4EC] p-4">
          <p className="font-extrabold">💥 انهار البرج!</p>
          <p className="mt-1 text-sm font-bold text-ink/75">
            القاعدة يجب أن تكون دائماً أعرض مما فوقها. إذا وضعت كتلة عريضة فوق كتلة أضيق يختل التوازن ويسقط البرج.
          </p>
          <button type="button" className="btn-primary mt-3 w-full" onClick={restart}>أعد البناء 🔁</button>
        </div>
      ) : done ? (
        <p className="mt-4 rounded-2xl border-[3px] border-jobs bg-jobs-light p-4 font-extrabold">
          🏗️ برج متوازن وثابت! رتّبت الكتل من الأعرض للأضيق، وهذا ما يفعله المهندسون في الأبراج الحقيقية.
        </p>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {available.map((b) => (
            <button key={b.id} type="button" className="tile border-[3px] border-ink/10" onClick={() => place(b)}>
              <span className="ml-1 text-xl" aria-hidden>{b.emoji}</span> {b.name} — عرض {b.width}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ============ اختبار الجسر ============ */
const MATERIALS = [
  { id: 'paper', name: 'ورق', emoji: '📄', strength: 1, note: 'الورق خفيف جداً لكنه ضعيف ولا يتحمّل وزناً.' },
  { id: 'wood', name: 'خشب', emoji: '🪵', strength: 2, note: 'الخشب متوسط القوة ويُستخدم في الجسور الصغيرة.' },
  { id: 'steel', name: 'حديد', emoji: '🔩', strength: 3, note: 'الحديد أقوى المواد هنا ويتحمّل أوزاناً كبيرة.' },
]
const SHAPES = [
  { id: 'flat', name: 'لوح مسطّح', emoji: '▬', bonus: 0, note: 'اللوح المسطّح ينثني بسهولة في المنتصف.' },
  { id: 'arch', name: 'قوس', emoji: '🌉', bonus: 1, note: 'القوس يوزّع الوزن على الجانبين فيقوى الجسر.' },
  { id: 'truss', name: 'مثلثات', emoji: '🔺', bonus: 2, note: 'المثلثات أقوى شكل هندسي لأنها لا تتغيّر تحت الضغط.' },
]

export function BridgeTestSim({ goal, instructions, onFinish, resetKey }: SimProps) {
  const { state: progress } = useProgress()
  const [mat, setMat] = useState<string | null>(null)
  const [shape, setShape] = useState<string | null>(null)
  const [result, setResult] = useState<'pass' | 'fail' | null>(null)
  const [done, setDone] = useState(false)

  const m = MATERIALS.find((x) => x.id === mat)
  const s = SHAPES.find((x) => x.id === shape)
  const score = (m?.strength ?? 0) + (s?.bonus ?? 0)

  function test() {
    if (!m || !s) return
    const pass = score >= 4
    playSound(pass ? 'celebrate' : 'wrong', progress.sound)
    setResult(pass ? 'pass' : 'fail')
    if (pass && !done) {
      setDone(true)
      onFinish({ correct: 1, total: 1 })
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{instructions}</Instruction>
      <GoalBar goal={goal} done={done ? 1 : 0} total={1} />

      <div className="rounded-blob bg-white p-5 ring-2 ring-ink/5">
        <p className="mb-2 text-sm font-extrabold text-ink/60">١. اختر مادة البناء</p>
        <div className="grid grid-cols-3 gap-2">
          {MATERIALS.map((x) => (
            <button key={x.id} type="button" onClick={() => { setMat(x.id); setResult(null) }}
              className={`tile border-[3px] text-sm ${mat === x.id ? 'border-build bg-build-light' : 'border-ink/10'}`}>
              <span className="block text-2xl" aria-hidden>{x.emoji}</span>{x.name}
            </button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-sm font-extrabold text-ink/60">٢. اختر شكل الجسر</p>
        <div className="grid grid-cols-3 gap-2">
          {SHAPES.map((x) => (
            <button key={x.id} type="button" onClick={() => { setShape(x.id); setResult(null) }}
              className={`tile border-[3px] text-sm ${shape === x.id ? 'border-build bg-build-light' : 'border-ink/10'}`}>
              <span className="block text-2xl" aria-hidden>{x.emoji}</span>{x.name}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-end justify-center gap-1 rounded-2xl bg-build-light p-4">
          <span className="text-3xl" aria-hidden>🏔️</span>
          <div className={`h-3 flex-1 rounded ${result === 'fail' ? 'animate-shake bg-[#FF5D8F]' : 'bg-build'}`} />
          <span className="text-3xl" aria-hidden>🏔️</span>
        </div>
        <p className="mt-2 text-center text-3xl" aria-hidden>{result === 'fail' ? '🚚💥' : '🚚'}</p>

        <button type="button" className="btn-primary mt-4 w-full" disabled={!mat || !shape} onClick={test}>
          🚚 جرّب الجسر بالشاحنة
        </button>
      </div>

      {result && (
        <div className={`mt-4 rounded-2xl border-[3px] p-4 ${result === 'pass' ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]'}`}>
          <p className="font-extrabold">{result === 'pass' ? '🎉 الجسر صمد وعبرت الشاحنة!' : '💥 الجسر لم يتحمّل الوزن.'}</p>
          <p className="mt-1 text-sm font-bold text-ink/75">{m?.note} {s?.note}</p>
          {result === 'fail' && <p className="mt-1 text-sm font-bold text-ink/75">جرّب مادة أقوى أو شكلاً يوزّع الوزن بشكل أفضل.</p>}
        </div>
      )}
    </div>
  )
}
