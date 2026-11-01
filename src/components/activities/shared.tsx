import type { ReactNode } from 'react'
import { Check, X, Lightbulb } from 'lucide-react'
import Speak from '../Speak'
import { useProgress } from '../../store/progress'

export interface CheckItem { label: string; ok: boolean; why: string }
export interface ActivityResult { correct: number; total: number; items?: CheckItem[] }

export interface ViewProps<T> {
  activity: T
  /** يُستدعى مرّة واحدة عند انتهاء النشاط */
  onFinish: (result: ActivityResult) => void
  /** يتغيّر عند إعادة المحاولة لإعادة ضبط الحالة الداخلية */
  resetKey: number
}

export function FeedbackBox({ ok, text, title }: { ok: boolean; text: string; title?: string }) {
  return (
    <div
      role="status"
      className={`animate-slide-up rounded-2xl border-[3px] p-4 ${
        ok ? 'border-jobs bg-jobs-light' : 'border-[#FF5D8F] bg-[#FFE4EC]'
      }`}
    >
      <p className="flex items-center gap-2 font-extrabold">
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-white ${ok ? 'bg-jobs' : 'bg-[#FF5D8F]'}`}
          aria-hidden
        >
          {ok ? <Check size={16} /> : <X size={16} />}
        </span>
        {title ?? (ok ? 'إجابة صحيحة! 🎉' : 'ليست صحيحة… لا بأس!')}
      </p>
      <div className="mt-2 flex items-start gap-2">
        <Lightbulb size={18} className="mt-1 shrink-0 text-[#E8A700]" aria-hidden />
        <p className="flex-1 text-sm font-bold leading-relaxed text-ink/80 sm:text-base">{text}</p>
        <Speak text={text} size="sm" label="اسمع التفسير" />
      </div>
    </div>
  )
}

export function StepHeader({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="chip bg-ink/5 text-ink/70">
        {current} من {total}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
        <div className="bar-fill h-full rounded-full bg-ink/40" style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  )
}

export function Instruction({ children }: { children: ReactNode }) {
  const { state } = useProgress()
  const text = typeof children === 'string' ? children : ''
  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 ring-2 ring-ink/5">
      {text && !state.kidMode && <Speak text={text} label="اسمع التعليمات" />}
      <p className="flex-1 text-sm font-bold leading-relaxed text-ink/75 sm:text-base">👉 {children}</p>
    </div>
  )
}

/** يخلط مصفوفة بترتيب ثابت لنفس البذرة حتى لا يتغيّر الترتيب مع كل إعادة رسم */
export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  let s = seed || 1
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
