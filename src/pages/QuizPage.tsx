import { useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react'
import { THEME, WORLDS, getTopic } from '../data'
import { useProgress } from '../store/progress'
import Confetti from '../components/Confetti'
import Speak from '../components/Speak'
import { shuffle } from '../components/activities/shared'
import { StepQuestions } from '../components/activities/ChoiceQuestions'
import type { Step } from '../components/activities/ChoiceQuestions'

export default function QuizPage() {
  const { worldId, topicId } = useParams()
  const { state, awardQuiz } = useProgress()
  const topic = getTopic(topicId)
  const world = WORLDS.find((w) => w.id === worldId)

  const [attempt, setAttempt] = useState(0)
  const [finished, setFinished] = useState<{ correct: number; total: number; gained: number } | null>(null)
  const [confetti, setConfetti] = useState(0)
  const review = useRef<{ prompt: string; ok: boolean; explanation: string }[]>([])

  const steps = useMemo<Step[]>(() => {
    if (!topic) return []
    return topic.quiz.questions.map((q, i) =>
      q.kind === 'mcq'
        ? {
            id: q.id,
            prompt: q.prompt,
            options: shuffle(q.options, i + 13 + attempt),
            correctId: q.correctId,
            explanation: q.explanation,
          }
        : {
            id: q.id,
            prompt: q.statement,
            options: [
              { id: 'true', text: 'صح', emoji: '✅' },
              { id: 'false', text: 'خطأ', emoji: '❌' },
            ],
            correctId: q.answer ? 'true' : 'false',
            explanation: q.explanation,
          },
    )
  }, [topic, attempt])

  if (!topic || !world || topic.worldId !== world.id) return <Navigate to="/" replace />

  const t = THEME[world.theme]
  const previous = state.quizzes[topic.quiz.id]

  function handleFinish(r: { correct: number; total: number }) {
    const award = awardQuiz(topic!.quiz.id, r.correct, r.total, topic!.quiz.pointsPerQuestion)
    setFinished({ ...r, gained: award.gained })
    if ((r.correct / Math.max(1, r.total)) * 100 >= 60) setConfetti((c) => c + 1)
  }

  function restart() {
    review.current = []
    setAttempt((a) => a + 1)
    setFinished(null)
  }

  const percent = finished ? Math.round((finished.correct / Math.max(1, finished.total)) * 100) : 0

  return (
    <div className="space-y-5">
      <Confetti fire={confetti} />
      <Link to={`/world/${world.id}/${topic.id}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-ink/60 hover:text-ink">
        <ArrowRight size={16} aria-hidden /> {topic.emoji} {topic.title}
      </Link>

      <div className="card-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b-2 border-ink/5 p-5" style={{ background: `${t.hex}12` }}>
          <span className="text-4xl" aria-hidden>📝</span>
          <div className="flex-1">
            <h1 className="font-display text-xl font-extrabold sm:text-2xl">{topic.quiz.title}</h1>
            <p className="mt-1 text-sm font-bold text-ink/65">
              {steps.length} أسئلة · {topic.quiz.pointsPerQuestion} نقاط لكل إجابة
              {previous && !finished && ` · أفضل نتيجة سابقة: ${previous.percent}%`}
            </p>
          </div>
          <Speak text={`اختبار ${topic.title}. ${steps.length} أسئلة.`} />
        </div>

        <div className="p-5">
          {!finished ? (
            <StepQuestions
              key={attempt}
              steps={steps}
              instructions="اسمع السؤال واختر الرسمة الصحيحة."
              onAnswer={(step, firstTry) =>
                review.current.push({ prompt: step.prompt, ok: firstTry, explanation: step.explanation })
              }
              onFinish={handleFinish}
            />
          ) : (
            <div className="animate-pop-in">
              <div className="text-center">
                <span className="block text-7xl" aria-hidden>{percent >= 80 ? '🏆' : percent >= 60 ? '🎉' : '💪'}</span>
                <h2 className="mt-2 font-display text-2xl font-extrabold">
                  نتيجتك {finished.correct} من {finished.total}
                </h2>
                <p className="font-display text-5xl font-extrabold" style={{ color: t.hex }}>{percent}%</p>
                <p className="mt-2 inline-flex chip bg-[#FFD233] text-ink">
                  <Sparkles size={14} aria-hidden />
                  {finished.gained > 0 ? `+${finished.gained} نقطة` : 'نتيجتك السابقة كانت أفضل أو مساوية'}
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Speak
                    text={
                      percent === 100 ? 'ممتاز! كل إجاباتك صحيحة.'
                        : percent >= 60 ? 'أحسنت! نتيجة جميلة.'
                        : 'لا بأس، جرّب مرة ثانية وستتحسن.'
                    }
                  />
                  <p className="font-bold text-ink/70">
                    {percent === 100 ? 'كل إجاباتك صحيحة من أول مرة!' :
                     percent >= 60 ? 'أحسنت! راجع ما أخطأت فيه وستتقنه.' :
                     'لا بأس — شاهد البطاقات مرة أخرى ثم أعد الاختبار.'}
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-2">
                {review.current.map((a, i) => (
                  <li key={i} className={`rounded-2xl p-3 text-sm font-bold ${a.ok ? 'bg-jobs-light' : 'bg-[#FFF3D6]'}`}>
                    <span className="ml-1" aria-hidden>{a.ok ? '✅' : '💡'}</span>
                    {i + 1}. {a.prompt}
                    <span className="mt-1 block text-ink/70">{a.explanation}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button type="button" className="btn-ghost flex-1 py-4" onClick={restart}>
                  <RotateCcw size={18} aria-hidden /> أعد الاختبار
                </button>
                <Link to={`/world/${world.id}`} className="btn-primary flex-1 py-4">عُد إلى {world.title}</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
