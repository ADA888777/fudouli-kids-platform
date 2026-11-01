import { useEffect, useMemo, useState } from 'react'
import type { FillBlankActivity, McqActivity, TrueFalseActivity } from '../../types/content'
import { FeedbackBox, Instruction, StepHeader, shuffle } from './shared'
import type { ViewProps } from './shared'
import { ChoiceGrid, QuestionPrompt, simplifyOptions } from './BigChoice'
import type { BigOption, OptionState } from './BigChoice'
import { useProgress } from '../../store/progress'
import { speak } from '../../lib/speech'
import { playSound } from '../../lib/sfx'

export interface Step {
  id: string
  prompt: string
  options: BigOption[]
  correctId: string
  explanation: string
}

/**
 * محرّك الأسئلة المصوّرة.
 * في وضع الصغار: خياران فقط، قراءة تلقائية للسؤال، والخيار الخاطئ يختفي
 * ليعيد الطفل المحاولة فوراً بدل أن يُقفل السؤال ويشعر بالإحباط.
 */
export function StepQuestions({
  steps,
  instructions,
  onFinish,
  onAnswer,
}: {
  steps: Step[]
  instructions: string
  onFinish: (r: { correct: number; total: number }) => void
  /** يُستدعى عند حلّ كل سؤال — تستخدمه صفحة الاختبار لبناء المراجعة */
  onAnswer?: (step: Step, firstTry: boolean) => void
}) {
  const { state } = useProgress()
  const kid = state.kidMode

  const [index, setIndex] = useState(0)
  const [eliminated, setEliminated] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const [missed, setMissed] = useState(false)
  const [score, setScore] = useState(0)

  const step = steps[index]
  const isLast = index === steps.length - 1
  const visible = useMemo(
    () => simplifyOptions(step.options, step.correctId, kid),
    [step, kid],
  )

  // يقرأ السؤال تلقائياً لطفل لا يقرأ
  useEffect(() => {
    if (kid && state.sound) {
      const t = window.setTimeout(() => speak(step.prompt, true), 320)
      return () => window.clearTimeout(t)
    }
  }, [step.prompt, kid, state.sound])

  function pick(id: string) {
    if (solved) return
    const right = id === step.correctId

    if (right) {
      setSolved(true)
      if (!missed) setScore((s) => s + 1)
      onAnswer?.(step, !missed)
      playSound('correct', state.sound)
      window.setTimeout(() => speak('أحسنت! إجابة صحيحة', state.sound), 620)
      return
    }

    setMissed(true)
    playSound(kid ? 'retry' : 'wrong', state.sound)
    window.setTimeout(() => speak(kid ? 'جرّب مرة ثانية' : 'ليست صحيحة', state.sound), 420)
    if (kid) {
      // نُخفي الخيار الخاطئ ونترك الطفل يكمل حتى يصل للصحيح
      setEliminated((e) => [...e, id])
    } else {
      setSolved(true)
      setEliminated((e) => [...e, id])
      onAnswer?.(step, false)
    }
  }

  function next() {
    playSound('whoosh', state.sound)
    if (isLast) {
      onFinish({ correct: score, total: steps.length })
    } else {
      setIndex((i) => i + 1)
      setEliminated([])
      setSolved(false)
      setMissed(false)
    }
  }

  function stateOf(id: string): OptionState {
    if (solved) {
      if (id === step.correctId) return 'correct'
      return eliminated.includes(id) ? 'wrong' : 'dimmed'
    }
    return eliminated.includes(id) ? 'wrong' : 'idle'
  }

  // تعليمات الطفل الصغير تُقال بالرسم لا بالقراءة
  const shownInstructions = kid ? 'اسمع السؤال 🔊 ثم اضغط الرسمة الصحيحة.' : instructions

  return (
    <div>
      <Instruction>{shownInstructions}</Instruction>
      <StepHeader current={index + 1} total={steps.length} />
      <QuestionPrompt text={step.prompt} />

      <ChoiceGrid options={visible} stateOf={stateOf} onPick={pick} />

      {!solved && missed && kid && (
        <p className="mt-4 animate-slide-up rounded-2xl bg-[#FFF3D6] p-4 text-center font-extrabold text-[#8A6A00]">
          🤗 قريب! جرّب رسمة ثانية — تقدر!
        </p>
      )}

      {solved && (
        <div className="mt-4 space-y-3">
          <FeedbackBox
            ok={!missed}
            title={missed ? 'وصلت للإجابة الصحيحة! 👏' : 'إجابة صحيحة من أول مرة! 🎉'}
            text={step.explanation}
          />
          <button type="button" className="btn-primary w-full py-4 text-lg" onClick={next}>
            {isLast ? 'شوف نتيجتي 🎯' : 'السؤال التالي ←'}
          </button>
        </div>
      )}
    </div>
  )
}

export function McqView({ activity, onFinish, resetKey }: ViewProps<McqActivity>) {
  const steps = useMemo<Step[]>(
    () =>
      activity.questions.map((q, i) => ({
        id: q.id,
        prompt: q.prompt,
        options: shuffle(q.options, i + 7 + resetKey),
        correctId: q.correctId,
        explanation: q.explanation,
      })),
    [activity, resetKey],
  )
  return <StepQuestions key={resetKey} steps={steps} instructions={activity.instructions} onFinish={onFinish} />
}

export function TrueFalseView({ activity, onFinish, resetKey }: ViewProps<TrueFalseActivity>) {
  const steps = useMemo<Step[]>(
    () =>
      activity.questions.map((q) => ({
        id: q.id,
        prompt: q.statement,
        options: [
          { id: 'true', text: 'صح', emoji: '✅' },
          { id: 'false', text: 'خطأ', emoji: '❌' },
        ],
        correctId: q.answer ? 'true' : 'false',
        explanation: q.explanation,
      })),
    [activity],
  )
  return <StepQuestions key={resetKey} steps={steps} instructions={activity.instructions} onFinish={onFinish} />
}

export function FillBlankView({ activity, onFinish, resetKey }: ViewProps<FillBlankActivity>) {
  const steps = useMemo<Step[]>(
    () =>
      activity.questions.map((q, i) => ({
        id: q.id,
        prompt: `${q.before} ______ ${q.after}`,
        options: shuffle(
          q.options.map((o, k) => ({ id: `${q.id}-${k}`, text: o, emoji: '🔤' })),
          i + 3 + resetKey,
        ),
        correctId: `${q.id}-${q.options.indexOf(q.correct)}`,
        explanation: q.explanation,
      })),
    [activity, resetKey],
  )
  return <StepQuestions key={resetKey} steps={steps} instructions={activity.instructions} onFinish={onFinish} />
}
