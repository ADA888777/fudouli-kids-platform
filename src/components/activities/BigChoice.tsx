import Speak from '../Speak'
import { playSound } from '../../lib/sfx'
import { useProgress } from '../../store/progress'

export interface BigOption {
  id: string
  text: string
  emoji?: string
}

export type OptionState = 'idle' | 'correct' | 'wrong' | 'dimmed'

/**
 * بطاقة خيار تعتمد على الصورة أولاً — لأن طفل الروضة يختار بالرسمة لا بالقراءة.
 * الرسمة كبيرة، والنص تحتها، ومعها زر سمّاعة يقرأ الخيار بصوت عالٍ.
 */
export function ChoiceCard({
  option,
  state,
  onPick,
  layout,
}: {
  option: BigOption
  state: OptionState
  onPick: () => void
  layout: 'picture' | 'row'
}) {
  const ring =
    state === 'correct'
      ? 'border-jobs bg-jobs-light'
      : state === 'wrong'
        ? 'animate-shake border-[#FF5D8F] bg-[#FFE4EC]'
        : state === 'dimmed'
          ? 'border-ink/10 opacity-40 grayscale'
          : 'border-ink/10 hover:border-science hover:-translate-y-0.5'

  const disabled = state === 'correct' || state === 'dimmed' || state === 'wrong'

  if (layout === 'picture') {
    return (
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={onPick}
          className={`tile flex w-full flex-col items-center gap-2 border-[4px] px-3 py-5 text-center transition ${ring}`}
        >
          <span className="grid h-20 w-20 place-items-center rounded-full bg-cream text-5xl sm:h-24 sm:w-24 sm:text-6xl" aria-hidden>
            {option.emoji ?? '❓'}
          </span>
          <span className="text-base font-extrabold leading-snug sm:text-lg">{option.text}</span>
          {state === 'correct' && <span className="text-2xl" aria-hidden>✅</span>}
          {state === 'wrong' && <span className="text-2xl" aria-hidden>❌</span>}
        </button>
        <span className="absolute left-2 top-2">
          <Speak text={option.text} size="sm" label={`اسمع: ${option.text}`} />
        </span>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={onPick}
        className={`tile flex w-full items-center gap-3 border-[4px] py-4 pl-14 pr-3 text-right transition ${ring}`}
      >
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-cream text-4xl" aria-hidden>
          {option.emoji ?? '❓'}
        </span>
        <span className="flex-1 text-base font-extrabold leading-relaxed">{option.text}</span>
        {state === 'correct' && <span className="text-2xl" aria-hidden>✅</span>}
        {state === 'wrong' && <span className="text-2xl" aria-hidden>❌</span>}
      </button>
      <span className="absolute left-2 top-1/2 -translate-y-1/2">
        <Speak text={option.text} size="sm" label={`اسمع: ${option.text}`} />
      </span>
    </div>
  )
}

/** يختار التخطيط المناسب: شبكة صور للخيارات القصيرة، وصفوف للخيارات الطويلة */
export function chooseLayout(options: BigOption[]): 'picture' | 'row' {
  return options.every((o) => o.text.length <= 20) ? 'picture' : 'row'
}

export function ChoiceGrid({
  options,
  stateOf,
  onPick,
}: {
  options: BigOption[]
  stateOf: (id: string) => OptionState
  onPick: (id: string) => void
}) {
  const { state } = useProgress()
  const layout = chooseLayout(options)
  return (
    <div className={layout === 'picture' ? 'grid grid-cols-2 gap-3 sm:gap-4' : 'space-y-3'}>
      {options.map((o) => (
        <ChoiceCard
          key={o.id}
          option={o}
          state={stateOf(o.id)}
          onPick={() => { playSound('tap', state.sound); onPick(o.id) }}
          layout={layout}
        />
      ))}
    </div>
  )
}

/** سؤال معروض بخط كبير مع سمّاعة — الطفل يسمعه بدل أن يقرأه */
export function QuestionPrompt({ text, emoji }: { text: string; emoji?: string }) {
  return (
    <div className="mb-4 flex items-start gap-3 rounded-blob bg-white p-4 ring-2 ring-ink/5">
      <Speak text={text} size="lg" label="اسمع السؤال" />
      <p className="flex-1 font-display text-lg font-extrabold leading-relaxed sm:text-2xl">
        {emoji && <span className="ml-2" aria-hidden>{emoji}</span>}
        {text}
      </p>
    </div>
  )
}

/** في وضع الصغار نعرض خيارين فقط: الصحيح وأقرب خيار قصير */
export function simplifyOptions<T extends BigOption>(options: T[], correctId: string, on: boolean): T[] {
  if (!on || options.length <= 2) return options
  const correct = options.find((o) => o.id === correctId)
  if (!correct) return options
  const others = options.filter((o) => o.id !== correctId).sort((a, b) => a.text.length - b.text.length)
  const picked = [correct, others[0]]
  // نحافظ على ترتيب ظهورها الأصلي حتى لا يكون الصحيح دائماً أولاً
  return options.filter((o) => picked.includes(o))
}
