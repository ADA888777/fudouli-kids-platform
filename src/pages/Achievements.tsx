import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { THEME, WORLDS } from '../data'
import { useProgress } from '../store/progress'
import { earnedBadges, overallStats, worldStats } from '../lib/progressSelectors'
import ProgressBar from '../components/ProgressBar'

export default function Achievements() {
  const { state } = useProgress()
  const badges = earnedBadges(state)
  const stats = overallStats(state)
  const quizzes = Object.entries(state.quizzes)

  return (
    <div className="space-y-7">
      <header className="card-surface p-6">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">🏅 إنجازاتي ونقاطي</h1>
        <p className="mt-1 font-bold text-ink/65">كل ما جمعته حتى الآن — محفوظ في جهازك.</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FFF6D6] p-4 text-center">
            <p className="font-display text-4xl font-extrabold">{state.points}</p>
            <p className="text-sm font-bold text-ink/60">نقطة</p>
          </div>
          <div className="rounded-2xl bg-jobs-light p-4 text-center">
            <p className="font-display text-4xl font-extrabold">{badges.filter((b) => b.earned).length}/{badges.length}</p>
            <p className="text-sm font-bold text-ink/60">شارة</p>
          </div>
          <div className="rounded-2xl bg-science-light p-4 text-center">
            <p className="font-display text-4xl font-extrabold">{stats.percent}%</p>
            <p className="text-sm font-bold text-ink/60">من المنصة</p>
          </div>
        </div>
      </header>

      <section>
        <h2 className="mb-4 font-display text-xl font-extrabold">تقدّمك في كل عالم</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {WORLDS.map((w) => {
            const t = THEME[w.theme]
            const st = worldStats(state, w.id)
            return (
              <Link key={w.id} to={`/world/${w.id}`} className="card-surface p-5 transition hover:-translate-y-0.5">
                <div className="mb-3 flex items-center gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${t.bgSoft} text-xl`} aria-hidden>{w.emoji}</span>
                  <div>
                    <p className="font-display text-lg font-extrabold">{w.title}</p>
                    <p className="text-sm font-bold text-ink/55">{st.points} نقطة من هذا العالم</p>
                  </div>
                </div>
                <ProgressBar percent={st.percent} color={t.hex} label={`${st.done} من ${st.total}`} />
              </Link>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-1 font-display text-xl font-extrabold">الشارات</h2>
        <p className="mb-4 font-bold text-ink/60">الشارات الرمادية تنتظرك — أكمل شرطها لتضيء!</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map(({ badge, earned }) => (
            <div
              key={badge.id}
              className={`card-surface flex items-center gap-3 p-4 ${earned ? '' : 'opacity-55 grayscale'}`}
            >
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-blob text-2xl ${earned ? 'bg-[#FFD233]' : 'bg-ink/10'}`} aria-hidden>
                {badge.emoji}
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-extrabold">{badge.title}</p>
                <p className="text-sm font-bold leading-snug text-ink/65">{badge.description}</p>
              </div>
              {earned && <Sparkles className="mr-auto shrink-0 text-[#E8A700]" size={18} aria-label="تم الحصول عليها" />}
            </div>
          ))}
        </div>
      </section>

      {quizzes.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl font-extrabold">نتائج اختباراتي</h2>
          <div className="card-surface divide-y-2 divide-ink/5 overflow-hidden">
            {quizzes.map(([id, q]) => (
              <div key={id} className="flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink/5" aria-hidden>📝</span>
                <span className="flex-1 text-sm font-bold">{id}</span>
                <span className={`chip ${q.percent >= 60 ? 'bg-jobs-light text-jobs-dark' : 'bg-[#FFE4EC] text-[#A32448]'}`}>
                  {q.correct}/{q.total} — {q.percent}%
                </span>
                <span className="hidden text-xs font-bold text-ink/45 sm:block">{q.attempts} محاولة</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {stats.doneSteps === 0 && (
        <div className="card-surface p-8 text-center">
          <span className="text-5xl" aria-hidden>🌱</span>
          <p className="mt-3 font-display text-lg font-extrabold">لم تبدأ بعد!</p>
          <p className="mt-1 font-bold text-ink/60">أكمل أول نشاط وستظهر هنا أول شارة.</p>
          <Link to="/" className="btn-primary mt-4">ابدأ الآن</Link>
        </div>
      )}
    </div>
  )
}
