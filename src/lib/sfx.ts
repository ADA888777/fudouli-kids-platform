/**
 * محرّك المؤثرات الصوتية — يولّد النغمات داخل المتصفح عبر Web Audio API.
 * لا يعتمد على ملفات صوتية ولا على الإنترنت، فيعمل بنفس الجودة على كل جهاز،
 * وبحجم صفر كيلوبايت. النغمات مبنية على سُلّم موسيقي مريح لأذن الطفل.
 */

type Ctx = AudioContext & { __master?: GainNode }

let ctx: Ctx | null = null
let master: GainNode | null = null
let unlocked = false

function getCtx(): Ctx | null {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try {
    ctx = new AC() as Ctx
    master = ctx.createGain()
    master.gain.value = 0.3            // مستوى لطيف لا يزعج
    master.connect(ctx.destination)
    return ctx
  } catch {
    return null
  }
}

/** متصفحات الجوال تمنع الصوت قبل أول لمسة — نفتح القناة عند أول تفاعل */
export function unlockAudio() {
  const c = getCtx()
  if (!c || unlocked) return
  if (c.state === 'suspended') void c.resume()
  unlocked = true
}

if (typeof window !== 'undefined') {
  const once = () => {
    unlockAudio()
    window.removeEventListener('pointerdown', once)
    window.removeEventListener('keydown', once)
  }
  window.addEventListener('pointerdown', once, { passive: true })
  window.addEventListener('keydown', once)
}

interface ToneOptions {
  freq: number
  start: number
  duration: number
  type?: OscillatorType
  gain?: number
  /** انزلاق النغمة إلى تردد آخر — يعطي إحساس «الصعود» أو «الهبوط» */
  slideTo?: number
}

function tone(c: Ctx, o: ToneOptions) {
  if (!master) return
  const osc = c.createOscillator()
  const g = c.createGain()
  const t0 = c.currentTime + o.start
  const peak = o.gain ?? 0.5

  osc.type = o.type ?? 'triangle'
  osc.frequency.setValueAtTime(o.freq, t0)
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + o.duration)

  // غلاف ناعم: صعود سريع ثم تلاشٍ تدريجي حتى لا يكون الصوت حاداً
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.duration)

  osc.connect(g)
  g.connect(master)
  osc.start(t0)
  osc.stop(t0 + o.duration + 0.05)
}

/** ترددات السُلّم الخماسي — متناغمة دائماً ولا تُنتج نشازاً */
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5,
  G3: 196.0, E3: 164.81, A3: 220.0,
}

export type SoundName =
  | 'tap'        // لمسة خيار
  | 'correct'    // إجابة صحيحة
  | 'wrong'      // إجابة خاطئة (لطيفة وغير مخيفة)
  | 'retry'      // «جرّب مرة ثانية» في وضع الصغار
  | 'points'     // كسب نقاط
  | 'complete'   // إنهاء نشاط
  | 'celebrate'  // نتيجة ممتازة
  | 'badge'      // شارة جديدة
  | 'pop'        // وضع عنصر في مكانه
  | 'whoosh'     // انتقال

const RECIPES: Record<SoundName, (c: Ctx) => void> = {
  tap: (c) => tone(c, { freq: N.A4, start: 0, duration: 0.07, type: 'sine', gain: 0.25 }),

  pop: (c) => tone(c, { freq: N.E4, start: 0, duration: 0.09, type: 'sine', gain: 0.3, slideTo: N.A4 }),

  // ثلاث نغمات صاعدة = شعور بالنجاح
  correct: (c) => {
    tone(c, { freq: N.C5, start: 0, duration: 0.13, gain: 0.4 })
    tone(c, { freq: N.E5, start: 0.09, duration: 0.13, gain: 0.4 })
    tone(c, { freq: N.G5, start: 0.18, duration: 0.26, gain: 0.45 })
  },

  // نغمتان هابطتان بلطف — تقول «ليست صحيحة» دون أن تُفزع الطفل
  wrong: (c) => {
    tone(c, { freq: N.A3, start: 0, duration: 0.16, type: 'sine', gain: 0.3 })
    tone(c, { freq: N.E3, start: 0.12, duration: 0.22, type: 'sine', gain: 0.28 })
  },

  retry: (c) => {
    tone(c, { freq: N.D4, start: 0, duration: 0.12, type: 'sine', gain: 0.3 })
    tone(c, { freq: N.G4, start: 0.1, duration: 0.18, type: 'sine', gain: 0.3 })
  },

  points: (c) => {
    tone(c, { freq: N.G5, start: 0, duration: 0.08, type: 'sine', gain: 0.3 })
    tone(c, { freq: N.C6, start: 0.07, duration: 0.14, type: 'sine', gain: 0.32 })
  },

  complete: (c) => {
    tone(c, { freq: N.C5, start: 0, duration: 0.14, gain: 0.4 })
    tone(c, { freq: N.G5, start: 0.12, duration: 0.14, gain: 0.4 })
    tone(c, { freq: N.C6, start: 0.24, duration: 0.34, gain: 0.45 })
  },

  // لحن احتفالي قصير
  celebrate: (c) => {
    const melody: [number, number][] = [
      [N.C5, 0], [N.E5, 0.1], [N.G5, 0.2], [N.C6, 0.3],
      [N.G5, 0.45], [N.C6, 0.55],
    ]
    melody.forEach(([f, t]) => tone(c, { freq: f, start: t, duration: 0.26, gain: 0.4 }))
    tone(c, { freq: N.C4, start: 0, duration: 0.7, type: 'sine', gain: 0.18 })
  },

  badge: (c) => {
    tone(c, { freq: N.A4, start: 0, duration: 0.12, gain: 0.35 })
    tone(c, { freq: N.D5, start: 0.1, duration: 0.12, gain: 0.35 })
    tone(c, { freq: N.A5, start: 0.2, duration: 0.3, gain: 0.4 })
    tone(c, { freq: N.E5, start: 0.2, duration: 0.3, type: 'sine', gain: 0.2 })
  },

  whoosh: (c) => tone(c, { freq: N.A5, start: 0, duration: 0.18, type: 'sine', gain: 0.14, slideTo: N.D4 }),
}

/** يشغّل مؤثراً صوتياً. enabled يأتي من إعداد الصوت في المنصة. */
export function playSound(name: SoundName, enabled = true) {
  if (!enabled) return
  const c = getCtx()
  if (!c) return
  try {
    if (c.state === 'suspended') void c.resume()
    RECIPES[name]?.(c)
  } catch {
    /* الصوت غير متاح — نتجاهل بهدوء */
  }
}

export function setVolume(v: number) {
  if (master) master.gain.value = Math.max(0, Math.min(1, v))
}
