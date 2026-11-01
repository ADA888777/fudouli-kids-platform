import { Volume2 } from 'lucide-react'
import { speak } from '../lib/speech'
import { useProgress } from '../store/progress'

/** زر سمّاعة: يقرأ النص للطفل الذي لا يقرأ بعد */
export default function Speak({
  text,
  size = 'md',
  label = 'اسمع',
}: {
  text: string
  size?: 'sm' | 'md' | 'lg'
  label?: string
}) {
  const { state } = useProgress()
  const px = size === 'sm' ? 16 : size === 'lg' ? 26 : 20
  const box = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10'

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        speak(text, state.sound)
      }}
      className={`${box} grid shrink-0 place-items-center rounded-full bg-[#FFD233] text-ink shadow-pop-sm transition active:translate-y-[2px] active:shadow-none`}
    >
      <Volume2 size={px} aria-hidden />
    </button>
  )
}
