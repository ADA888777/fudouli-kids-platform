import { Link } from 'react-router-dom'
import { ArrowLeft, Medal, Sparkles, Target } from 'lucide-react'
import { THEME, WORLDS, TOPICS_BY_WORLD } from '../data'
import { useProgress } from '../store/progress'
import { earnedBadges, overallStats, worldStats } from '../lib/progressSelectors'
import ProgressBar from '../components/ProgressBar'
import { WorldArt } from '../components/Illustration'
import Speak from '../components/Speak'
import { isSupabaseEnabled } from '../lib/supabase'

const HOW = [
  { emoji: '🧭', title: 'اختر عالماً', text: 'أربعة عوالم مختلفة، لكل واحد لونه وشخصيته وتحدياته.' },
  { emoji: '🧪', title: 'جرّب بنفسك', text: 'لا شرح طويل: تسحب، وتركّب، وتجرّب، وتشاهد النتيجة فوراً.' },
  { emoji: '💡', title: 'افهم السبب', text: 'بعد كل إجابة يظهر لك تفسير بسيط يشرح لماذا هذه هي الإجابة.' },
  { emoji: '🏅', title: 'اجمع واصعد', text: 'نقاط وشارات وتقدّم محفوظ، حتى لو أغلقت الصفحة وعدت لاحقاً.' },
]

export default function Home() {
  const { state } = useProgress()
  const stats = overallStats(state)
  const badges = earnedBadges(state).filter((b) => b.earned)
  const started = stats.doneSteps > 0

  return (
    <div className="space-y-10">
      {/* الترحيب */}
      <section className="card-surface relative overflow-hidden p-6 sm:p-10">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-life/20 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-12 right-0 h-40 w-40 rounded-full bg-science/20 blur-2xl" aria-hidden />
        <div className="relative">
          <span className="chip bg-science-light text-science-dark">🚀 منصة فُضولي للأطفال</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-snug sm:text-5xl">
            {state.name ? `أهلاً ${state.name}!` : 'أهلاً يا مستكشف!'} <br className="hidden sm:block" />
            جاهز تدخل عالماً جديداً اليوم؟
          </h1>
          <p className="mt-3 max-w-2xl text-base font-bold leading-relaxed text-ink/70 sm:text-lg">
            هنا لا نحفظ الدروس… بل نجرّبها. تبني جسراً، وتوجّه روبوتاً، وتخلط الألوان، وتدير مصروفك،
            وتجرّب ١٢ مهنة بنفسك. كل نشاط تفاعلي، وكل إجابة لها تفسير.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="#worlds" className="btn-primary py-4 text-lg">ابدأ الاستكشاف <ArrowLeft size={18} aria-hidden /></a>
            <Speak
              size="lg"
              label="اسمع الترحيب"
              text={`${state.name ? `أهلاً ${state.name}` : 'أهلاً يا مستكشف'}. اختر عالماً وابدأ اللعب والتعلّم.`}
            />
            <Link to="/achievements" className="btn-ghost"><Medal size={18} aria-hidden /> إنجازاتي</Link>
            {isSupabaseEnabled && !started && (
              <Link to="/code" className="btn-ghost"><span className="text-xl" aria-hidden>🔑</span> عندي رمز</Link>
            )}
          </div>
        </div>
      </section>

      {/* ملخص التقدم */}
      {started && (
        <section className="card-surface p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold">
            <Target size={20} aria-hidden /> تقدّمك حتى الآن
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#FFF6D6] p-4 text-center">
              <p className="font-display text-3xl font-extrabold">{state.points}</p>
              <p className="text-sm font-bold text-ink/60">نقطة</p>
            </div>
            <div className="rounded-2xl bg-jobs-light p-4 text-center">
              <p className="font-display text-3xl font-extrabold">{badges.length}</p>
              <p className="text-sm font-bold text-ink/60">شارة</p>
            </div>
            <div className="rounded-2xl bg-science-light p-4 text-center">
              <p className="font-display text-3xl font-extrabold">{stats.doneSteps}</p>
              <p className="text-sm font-bold text-ink/60">نشاطاً أكملته</p>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar percent={stats.percent} label="إنجاز المنصة كاملة" />
          </div>
          {badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {badges.slice(0, 6).map(({ badge }) => (
                <span key={badge.id} className="chip bg-ink/5 text-ink/75">{badge.emoji} {badge.title}</span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* العوالم */}
      <section id="worlds" className="scroll-mt-20">
        <h2 className="mb-1 font-display text-2xl font-extrabold sm:text-3xl">العوالم الأربعة</h2>
        <p className="mb-5 font-bold text-ink/60">اختر العالم الذي يناسب مزاجك اليوم 🌈</p>

        <div className="grid gap-5 sm:grid-cols-2">
          {WORLDS.map((w) => {
            const t = THEME[w.theme]
            const st = worldStats(state, w.id)
            const topics = TOPICS_BY_WORLD[w.id]
            return (
              <Link
                key={w.id}
                to={`/world/${w.id}`}
                className="group card-surface relative overflow-hidden p-6 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-16px_rgba(43,34,80,.45)]"
              >
                <div className={`pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${t.grad} opacity-20 blur-xl`} aria-hidden />
                <div className="relative">
                  <WorldArt world={w.id} className="mb-4 h-28 w-full rounded-blob object-cover sm:h-32" />
                  <div className="flex items-start gap-4">
                    <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-blob bg-gradient-to-br ${t.grad} text-3xl shadow-pop-sm`} aria-hidden>
                      {w.emoji}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-extrabold sm:text-2xl">{w.title}</h3>
                      <p className={`text-sm font-extrabold ${t.text}`}>{w.tagline}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm font-bold leading-relaxed text-ink/70">{w.description}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {topics.slice(0, 4).map((tp) => (
                      <span key={tp.id} className={`chip ${t.chip} text-xs`}>{tp.emoji} {tp.title}</span>
                    ))}
                    {topics.length > 4 && <span className="chip bg-ink/5 text-xs text-ink/60">+{topics.length - 4}</span>}
                  </div>

                  <div className="mt-4">
                    <ProgressBar percent={st.percent} color={t.hex} size="sm" />
                    <div className="mt-2 flex items-center justify-between text-sm font-bold text-ink/60">
                      <span>{st.done} من {st.total} نشاطاً</span>
                      <span className={`inline-flex items-center gap-1 font-extrabold ${t.text}`}>
                        استكشف العالم <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" aria-hidden />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* كيف يتعلم الطفل */}
      <section>
        <h2 className="mb-1 font-display text-2xl font-extrabold sm:text-3xl">كيف تتعلّم هنا؟</h2>
        <p className="mb-5 font-bold text-ink/60">أربع خطوات بسيطة تتكرر في كل عالم</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((h, i) => (
            <div key={h.title} className="card-surface relative p-5">
              <span className="absolute left-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-ink/5 font-display text-sm font-extrabold text-ink/50" aria-hidden>
                {i + 1}
              </span>
              <span className="text-3xl" aria-hidden>{h.emoji}</span>
              <p className="mt-2 font-display text-lg font-extrabold">{h.title}</p>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/70">{h.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-surface flex flex-col items-center gap-3 p-6 text-center">
        <Sparkles size={28} className="text-[#E8A700]" aria-hidden />
        <h2 className="font-display text-xl font-extrabold">كل نشاط تُكمله يضيف نقاطاً وشارة قد تنتظرك</h2>
        <p className="max-w-xl font-bold text-ink/65">
          تقدّمك محفوظ في جهازك تلقائياً، فلا تخف من إغلاق الصفحة — ستجد نقاطك وشاراتك كما تركتها.
        </p>
        <Link to="/achievements" className="btn-primary">شاهد شاراتي <Medal size={18} aria-hidden /></Link>
      </section>
    </div>
  )
}
