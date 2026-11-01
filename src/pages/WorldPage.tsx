import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import type { WorldId } from '../types/content'
import { THEME, TOPICS_BY_WORLD, WORLDS } from '../data'
import { useProgress } from '../store/progress'
import { topicStats, worldStats } from '../lib/progressSelectors'
import ProgressBar from '../components/ProgressBar'
import { WorldArt } from '../components/Illustration'
import Speak from '../components/Speak'

export default function WorldPage() {
  const { worldId } = useParams()
  const { state } = useProgress()
  const world = WORLDS.find((w) => w.id === worldId)
  if (!world) return <Navigate to="/" replace />

  const t = THEME[world.theme]
  const topics = TOPICS_BY_WORLD[world.id as WorldId]
  const st = worldStats(state, world.id)

  return (
    <div className="space-y-7">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-extrabold text-ink/60 hover:text-ink">
        <ArrowRight size={16} aria-hidden /> الرئيسية
      </Link>

      <header className={`card-surface overflow-hidden bg-gradient-to-l ${t.grad} p-6 text-white sm:p-8`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <WorldArt world={world.id} className="h-28 w-full rounded-blob sm:h-32 sm:w-56" />
          <div className="flex items-center gap-3">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-blob bg-white/25 text-4xl" aria-hidden>{world.emoji}</span>
            <div>
              <h1 className="font-display text-2xl font-extrabold sm:text-4xl">{world.title}</h1>
              <p className="font-extrabold opacity-90">{world.tagline}</p>
            </div>
            <span className="mr-auto"><Speak text={`${world.title}. ${world.description}`} size="lg" label="اسمع وصف العالم" /></span>
          </div>
        </div>
        <p className="mt-4 max-w-2xl font-bold leading-relaxed opacity-95">{world.description}</p>
        <div className="mt-5 rounded-2xl bg-white/20 p-4">
          <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
            <span>أكملتَ {st.done} من {st.total} نشاطاً</span>
            <span>{st.percent}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/35">
            <div className="bar-fill h-full rounded-full bg-white" style={{ width: `${st.percent}%` }} />
          </div>
        </div>
      </header>

      <section>
        <h2 className="mb-4 font-display text-xl font-extrabold">
          موضوعات هذا العالم ({topics.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const ts = topicStats(state, topic)
            const complete = ts.done === ts.total
            return (
              <Link
                key={topic.id}
                to={`/world/${world.id}/${topic.id}`}
                className="group card-surface flex flex-col p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_34px_-16px_rgba(43,34,80,.4)]"
              >
                <div className="flex items-center gap-3">
                  <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-blob ${t.bgSoft} text-5xl`} aria-hidden>
                    {topic.emoji}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-extrabold sm:text-xl">{topic.title}</h3>
                    <p className="truncate text-sm font-bold text-ink/55">{topic.subtitle}</p>
                  </div>
                  {complete && <CheckCircle2 className="mr-auto shrink-0 text-jobs" size={22} aria-label="مكتمل" />}
                </div>

                <p className="mt-3 line-clamp-3 flex-1 text-sm font-bold leading-relaxed text-ink/70">{topic.intro}</p>

                <div className="mt-4">
                  <ProgressBar percent={ts.percent} color={t.hex} size="sm" />
                  <div className="mt-2 flex items-center justify-between text-xs font-extrabold text-ink/55">
                    <span>{topic.activities.length} أنشطة + اختبار</span>
                    <span className={`inline-flex items-center gap-1 ${t.text}`}>
                      ادخل <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" aria-hidden />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
