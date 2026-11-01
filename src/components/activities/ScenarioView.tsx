import { useState } from 'react'
import type { ScenarioActivity } from '../../types/content'
import { FeedbackBox, Instruction, StepHeader } from './shared'
import type { ViewProps } from './shared'
import Speak from '../Speak'
import { useProgress } from '../../store/progress'
import { speak } from '../../lib/speech'
import { playSound } from '../../lib/sfx'
import { useEffect } from 'react'

export default function ScenarioView({ activity, onFinish, resetKey }: ViewProps<ScenarioActivity>) {
  const { state } = useProgress()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const step = activity.steps[index]
  const isLast = index === activity.steps.length - 1
  const chosen = step.choices.find((c) => c.id === picked)

  // يقرأ الموقف للطفل تلقائياً في وضع الصغار
  useEffect(() => {
    if (state.kidMode && state.sound) {
      const t = window.setTimeout(() => speak(step.situation, true), 320)
      return () => window.clearTimeout(t)
    }
  }, [step.situation, state.kidMode, state.sound])

  function pick(id: string) {
    if (picked) return
    const best = step.choices.find((c) => c.id === id)?.isBest
    playSound(best ? 'correct' : 'retry', state.sound)
    setPicked(id)
    if (best) setScore((s) => s + 1)
  }

  function next() {
    if (isLast) {
      onFinish({ correct: score, total: activity.steps.length })
    } else {
      setIndex((i) => i + 1)
      setPicked(null)
    }
  }

  return (
    <div key={resetKey}>
      <Instruction>{activity.instructions}</Instruction>
      <StepHeader current={index + 1} total={activity.steps.length} />

      <div className="mb-4 rounded-blob bg-gradient-to-l from-life-light to-white p-5 ring-2 ring-life/20">
        <div className="mb-3 grid place-items-center">
          <span className="grid h-28 w-28 place-items-center rounded-full bg-white text-6xl shadow-pop-sm" aria-hidden>
            {step.emoji}
          </span>
        </div>
        <div className="flex items-start gap-3">
          <Speak text={step.situation} size="lg" label="اسمع الموقف" />
          <p className="flex-1 font-display text-base font-extrabold leading-relaxed sm:text-xl">{step.situation}</p>
        </div>
      </div>

      <div className="space-y-3">
        {step.choices.map((c, ci) => {
          const isPicked = picked === c.id
          const revealed = picked !== null
          return (
            <div key={c.id} className="relative">
              <button
                type="button"
                disabled={revealed}
                onClick={() => pick(c.id)}
                className={`tile flex w-full items-center gap-3 border-[4px] py-4 pl-14 pr-3 text-sm leading-relaxed sm:text-base ${
                  !revealed
                    ? 'border-ink/10 hover:border-life'
                    : c.isBest
                      ? 'border-jobs bg-jobs-light'
                      : isPicked ? 'border-[#FFB020] bg-[#FFF3D6]' : 'border-ink/10 opacity-60'
                }`}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cream text-2xl" aria-hidden>
                  {['1️⃣', '2️⃣', '3️⃣', '4️⃣'][ci] ?? '👉'}
                </span>
                <span className="flex-1">{c.text}</span>
                {revealed && c.isBest && <span className="text-2xl" aria-hidden>🌟</span>}
              </button>
              <span className="absolute left-2 top-1/2 -translate-y-1/2">
                <Speak text={c.text} size="sm" label={`اسمع الخيار ${ci + 1}`} />
              </span>
            </div>
          )
        })}
      </div>

      {chosen && (
        <div className="mt-4 space-y-3">
          <FeedbackBox
            ok={chosen.isBest}
            title={chosen.isBest ? 'قرار ممتاز! 🌟' : 'فكّر معي…'}
            text={chosen.outcome}
          />
          <button type="button" className="btn-primary w-full py-4 text-lg" onClick={next}>
            {isLast ? 'عرض النتيجة 🎯' : 'الموقف التالي ←'}
          </button>
        </div>
      )}
    </div>
  )
}
