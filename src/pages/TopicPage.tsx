import { Link, Navigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Lock, Sparkles } from 'lucide-react'
import { THEME, WORLDS, getTopic } from '../data'
import { useProgress } from '../store/progress'
import { topicStats } from '../lib/progressSelectors'
import ProgressBar from '../components/ProgressBar'
import { TopicScene } from '../components/Illustration'
import Speak from '../components/Speak'

const TYPE_EMOJI: Record<string, string> = {
  mcq: '🖐️', truefalse: '✅', fillblank: '🔤',
  sort: '🧺', match: '🔗', order: '🔢',
  finderror: '🔍', scenario: '🎭', sim: '🎮',
}

const TYPE_LABEL: Record<string, string> = {
  mcq: 'اختيار من متعدد', truefalse: 'صح أو خطأ', fillblank: 'إكمال الفراغ',
  sort: 'سحب وتصنيف', match: 'توصيل', order: 'ترتيب',
  finderror: 'اكتشاف الأخطاء', scenario: 'موقف حياتي', sim: 'محاكاة تفاعلية',
}

export default function TopicPage() {
  const { worldId, topicId } = useParams()
  const { state } = useProgress()
  const topic = getTopic(topicId)
  const world = WORLDS.find((w) => w.id === worldId)
  if (!topic || !world || topic.worldId !== world.id) return <Navigate to="/" replace />

  const t = THEME[world.theme]
  const ts = topicStats(state, topic)
  const quizRecord = state.quizzes[topic.quiz.id]

  return (
    <div className="space-y-7">
      <Link to={`/world/${world.id}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-ink/60 hover:text-ink">
        <ArrowRight size={16} aria-hidden /> {world.title}
      </Link>

      <header className="card-surface p-6">
        <TopicScene emoji={topic.emoji} items={topic.lessons.map((l) => l.emoji)} tint={t.hex} />
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1">
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{topic.title}</h1>
            <p className={`font-extrabold ${t.text}`}>{topic.subtitle}</p>
          </div>
          <Speak text={`${topic.title}. ${topic.intro}`} size="lg" label="اسمع التعريف" />
        </div>
        <p className="mt-4 font-bold leading-relaxed text-ink/75">{topic.intro}</p>
        <div className="mt-4"><ProgressBar percent={ts.percent} color={t.hex} label="تقدّمك في هذا الموضوع" /></div>
      </header>

      {/* بطاقة المهنة */}
      {topic.career && (
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="card-surface p-5">
            <h2 className="mb-2 font-display text-lg font-extrabold">🧑‍💼 ماذا يعمل؟</h2>
            <ul className="space-y-1.5 text-sm font-bold text-ink/75">
              {topic.career.whatTheyDo.map((d, i) => <li key={i}>• {d}</li>)}
            </ul>
          </div>
          <div className="card-surface p-5">
            <h2 className="mb-2 font-display text-lg font-extrabold">🧰 أدواته</h2>
            <div className="flex flex-wrap gap-2">
              {topic.career.tools.map((tool) => (
                <span key={tool.name} className={`chip ${t.chip}`}>{tool.emoji} {tool.name}</span>
              ))}
            </div>
          </div>
          <div className="card-surface p-5">
            <h2 className="mb-2 font-display text-lg font-extrabold">⭐ مهارات يحتاجها</h2>
            <ul className="space-y-1.5 text-sm font-bold text-ink/75">
              {topic.career.skills.map((s, i) => <li key={i}>• {s}</li>)}
            </ul>
          </div>
        </section>
      )}

      {/* الدروس */}
      <section>
        <h2 className="mb-4 font-display text-xl font-extrabold">📖 تعرّف أولاً</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {topic.lessons.map((l) => (
            <article key={l.id} className="card-surface p-5">
              <div className="flex items-center gap-3">
                <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-blob ${t.bgSoft} text-5xl`} aria-hidden>
                  {l.emoji}
                </span>
                <h3 className="flex-1 font-display text-lg font-extrabold sm:text-xl">{l.title}</h3>
                <Speak text={`${l.title}. ${l.body}`} label="اسمع الدرس" />
              </div>
              <p className="mt-3 text-sm font-bold leading-relaxed text-ink/75 sm:text-base">{l.body}</p>
              {l.funFact && (
                <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FFF6D6] p-3 text-sm font-bold text-[#8A6A00]">
                  <Lightbulb size={18} className="mt-0.5 shrink-0" aria-hidden /> {l.funFact}
                </p>
              )}
              {l.safetyNote && (
                <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FFE4EC] p-3 text-sm font-bold text-[#A32448]">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden /> {l.safetyNote}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* الأنشطة */}
      <section>
        <h2 className="mb-4 font-display text-xl font-extrabold">🎮 جرّب بنفسك</h2>
        <div className="space-y-3">
          {topic.activities.map((a) => {
            const rec = state.activities[a.id]
            return (
              <Link
                key={a.id}
                to={`/world/${world.id}/${topic.id}/activity/${a.id}`}
                className="group card-surface flex items-center gap-4 p-4 transition hover:-translate-y-0.5"
              >
                <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-blob ${t.bgSoft} text-3xl`} aria-hidden>
                  {TYPE_EMOJI[a.type]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-extrabold sm:text-lg">{a.title}</p>
                  <p className="truncate text-sm font-bold text-ink/60">{a.description}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <span className="chip bg-ink/5 text-xs text-ink/60">{TYPE_LABEL[a.type]}</span>
                    <span className="chip bg-[#FFF6D6] text-xs text-[#8A6A00]">{a.points} نقطة</span>
                    {rec?.done && (
                      <span className="chip bg-jobs-light text-xs text-jobs-dark">
                        أفضل نتيجة {rec.correct}/{rec.total}
                      </span>
                    )}
                  </div>
                </div>
                {rec?.done
                  ? <CheckCircle2 className="shrink-0 text-jobs" size={24} aria-label="مكتمل" />
                  : <ArrowLeft className="shrink-0 text-ink/30 transition-transform group-hover:-translate-x-1" size={22} aria-hidden />}
              </Link>
            )
          })}
        </div>
      </section>

      {/* الاختبار */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-blob bg-[#FFD233] text-2xl" aria-hidden>📝</span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-extrabold">{topic.quiz.title}</h2>
            <p className="text-sm font-bold text-ink/60">
              {topic.quiz.questions.length} أسئلة · {topic.quiz.pointsPerQuestion} نقاط لكل إجابة صحيحة
              {quizRecord && ` · آخر نتيجة ${quizRecord.percent}%`}
            </p>
          </div>
          {ts.done < topic.activities.length ? (
            <span className="chip bg-ink/5 text-ink/60"><Lock size={14} aria-hidden /> أكمل الأنشطة أولاً (اختياري)</span>
          ) : null}
          <Link to={`/world/${world.id}/${topic.id}/quiz`} className="btn-primary py-4 text-lg">
            <Sparkles size={18} aria-hidden /> {quizRecord ? 'أعد الاختبار' : 'ابدأ الاختبار'}
          </Link>
        </div>
      </section>
    </div>
  )
}
