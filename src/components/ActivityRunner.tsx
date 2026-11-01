import { useState } from 'react'
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react'
import type { Activity } from '../types/content'
import type { ActivityResult } from './activities/shared'
import { FillBlankView, McqView, TrueFalseView } from './activities/ChoiceQuestions'
import SortView from './activities/SortView'
import MatchView from './activities/MatchView'
import OrderView from './activities/OrderView'
import FindErrorView from './activities/FindErrorView'
import ScenarioView from './activities/ScenarioView'
import SimView from './activities/SimView'
import Confetti from './Confetti'
import Speak from './Speak'
import { useProgress } from '../store/progress'
import { speak } from '../lib/speech'
import { playSound } from '../lib/sfx'

const TYPE_LABEL: Record<Activity['type'], string> = {
  mcq: 'اختيار من متعدد',
  truefalse: 'صح أو خطأ',
  fillblank: 'إكمال الفراغ',
  sort: 'سحب وتصنيف',
  match: 'توصيل',
  order: 'ترتيب',
  finderror: 'اكتشاف الأخطاء',
  scenario: 'موقف حياتي',
  sim: 'محاكاة تفاعلية',
}

const DIFF_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'تحدٍّ' } as const

function praise(percent: number) {
  if (percent === 100) return 'ممتاز! إجابات كاملة 🌟'
  if (percent >= 70) return 'أحسنت! أداء رائع 👏'
  if (percent >= 40) return 'جيد، وتستطيع تحسينه بالمحاولة مرة أخرى 💪'
  return 'لا بأس، التعلّم يحتاج محاولة ثانية 🙂'
}

export default function ActivityRunner({
  activity,
  themeHex,
  onNext,
  nextLabel,
}: {
  activity: Activity
  themeHex: string
  onNext?: () => void
  nextLabel?: string
}) {
  const { awardActivity, state } = useProgress()
  const [result, setResult] = useState<(ActivityResult & { gained: number }) | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [confetti, setConfetti] = useState(0)

  function handleFinish(r: ActivityResult) {
    if (result) return // لا نحتسب النتيجة مرّتين لنفس المحاولة
    const award = awardActivity(activity.id, r.correct, r.total, activity.points)
    setResult({ ...r, gained: award.gained })
    const percent = Math.round((r.correct / Math.max(1, r.total)) * 100)
    if (percent >= 70) {
      setConfetti((c) => c + 1)
      playSound('celebrate', state.sound)
    } else {
      playSound('complete', state.sound)
    }
    if (award.gained > 0) window.setTimeout(() => playSound('points', state.sound), 700)
    window.setTimeout(() => speak(praise(percent), state.sound), 1100)
  }

  function retry() {
    playSound('whoosh', state.sound)
    setResult(null)
    setResetKey((k) => k + 1)
  }

  const percent = result ? Math.round((result.correct / Math.max(1, result.total)) * 100) : 0
  const props = { onFinish: handleFinish, resetKey }

  return (
    <div className="card-surface overflow-hidden">
      <Confetti fire={confetti} />

      <div className="border-b-2 border-ink/5 p-5" style={{ background: `${themeHex}12` }}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="chip text-white" style={{ background: themeHex }}>{TYPE_LABEL[activity.type]}</span>
          <span className="chip bg-ink/5 text-ink/70">{DIFF_LABEL[activity.difficulty]}</span>
          <span className="chip bg-[#FFD233] text-ink"><Sparkles size={14} aria-hidden /> {activity.points} نقطة</span>
        </div>
        <div className="flex items-center gap-3">
          <h2 className="flex-1 font-display text-xl font-extrabold sm:text-2xl">{activity.title}</h2>
          {!state.kidMode && <Speak text={`${activity.title}. ${activity.description}`} label="اسمع عنوان النشاط" />}
        </div>
        <p className="mt-1 text-sm font-bold leading-relaxed text-ink/70">{activity.description}</p>
      </div>

      <div className="p-5">
        {!result ? (
          <>
            {activity.type === 'mcq' && <McqView activity={activity} {...props} />}
            {activity.type === 'truefalse' && <TrueFalseView activity={activity} {...props} />}
            {activity.type === 'fillblank' && <FillBlankView activity={activity} {...props} />}
            {activity.type === 'sort' && <SortView activity={activity} {...props} />}
            {activity.type === 'match' && <MatchView activity={activity} {...props} />}
            {activity.type === 'order' && <OrderView activity={activity} {...props} />}
            {activity.type === 'finderror' && <FindErrorView activity={activity} {...props} />}
            {activity.type === 'scenario' && <ScenarioView activity={activity} {...props} />}
            {activity.type === 'sim' && <SimView activity={activity} {...props} />}
          </>
        ) : (
          <div className="animate-pop-in text-center">
            <span className="block text-7xl" aria-hidden>{percent >= 70 ? '🎉' : percent >= 40 ? '💪' : '🙂'}</span>
            <div className="mt-2 flex items-center justify-center gap-2">
              <Speak text={praise(percent)} size="lg" label="اسمع النتيجة" />
              <h3 className="font-display text-2xl font-extrabold">{praise(percent)}</h3>
            </div>
            <p className="mt-1 font-bold text-ink/70">
              نتيجتك: {result.correct} من {result.total} ({percent}%)
            </p>
            <p className="mt-2 inline-flex chip bg-[#FFD233] text-ink">
              <Sparkles size={14} aria-hidden />
              {result.gained > 0 ? `+${result.gained} نقطة جديدة` : 'لا نقاط إضافية هذه المرة (احتُسبت سابقاً)'}
            </p>

            {result.items && result.items.length > 0 && (
              <ul className="mt-4 space-y-2 text-right">
                {result.items.map((it, i) => (
                  <li key={i} className={`rounded-2xl p-3 text-sm font-bold ${it.ok ? 'bg-jobs-light' : 'bg-[#FFE4EC]'}`}>
                    <span className="ml-1" aria-hidden>{it.ok ? '✅' : '❌'}</span>
                    {it.label}
                    <span className="mt-1 block font-bold text-ink/70">💡 {it.why}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn-ghost flex-1 py-4 text-lg" onClick={retry}>
                <RotateCcw size={18} aria-hidden /> إعادة المحاولة
              </button>
              {onNext && (
                <button type="button" className="btn-primary flex-1 py-4 text-lg" onClick={onNext}>
                  {nextLabel ?? 'النشاط التالي'} <ArrowLeft size={18} aria-hidden />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
