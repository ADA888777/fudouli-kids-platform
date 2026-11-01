import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Baby, Home, Medal, Sparkles, UserRound, Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { useProgress } from '../store/progress'
import { stopSpeaking } from '../lib/speech'
import BadgeToast from './BadgeToast'
import CloudSync from './CloudSync'

function PointsPill() {
  const { state } = useProgress()
  return (
    <Link
      to="/achievements"
      className="chip bg-[#FFD233] text-ink shadow-pop-sm transition active:translate-y-[2px] active:shadow-none"
      aria-label={`نقاطك ${state.points}`}
    >
      <Sparkles size={16} aria-hidden /> {state.points} نقطة
    </Link>
  )
}

const navItems = [
  { to: '/', label: 'الرئيسية', icon: Home },
  { to: '/achievements', label: 'إنجازاتي', icon: Medal },
  { to: '/profile', label: 'ملفي', icon: UserRound },
]

/** مفاتيح سريعة: وضع الصغار وكتم الصوت */
function QuickToggles() {
  const { state, setKidMode, setSound } = useProgress()
  return (
    <>
      <button
        type="button"
        onClick={() => setKidMode(!state.kidMode)}
        aria-pressed={state.kidMode}
        title={state.kidMode ? 'وضع الصغار مفعّل — خياران فقط وقراءة تلقائية' : 'تفعيل وضع الصغار'}
        className={`grid h-10 w-10 place-items-center rounded-2xl border-2 transition ${
          state.kidMode ? 'border-life bg-life-light text-life-dark' : 'border-ink/10 bg-white text-ink/40'
        }`}
      >
        <Baby size={18} aria-hidden />
        <span className="sr-only">وضع الصغار</span>
      </button>
      <button
        type="button"
        onClick={() => { if (state.sound) stopSpeaking(); setSound(!state.sound) }}
        aria-pressed={state.sound}
        title={state.sound ? 'الصوت مفعّل' : 'الصوت مكتوم'}
        className={`grid h-10 w-10 place-items-center rounded-2xl border-2 transition ${
          state.sound ? 'border-science bg-science-light text-science-dark' : 'border-ink/10 bg-white text-ink/40'
        }`}
      >
        {state.sound ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
        <span className="sr-only">الصوت</span>
      </button>
    </>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  const { state } = useProgress()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    stopSpeaking()   // يوقف أي قراءة عند الانتقال لصفحة أخرى
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b-2 border-ink/5 bg-cream/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-science text-xl shadow-pop-sm" aria-hidden>🚀</span>
            <span>فُضولي</span>
          </Link>

          <nav className="mr-auto hidden items-center gap-1 sm:flex">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
                    isActive ? 'bg-ink text-cream' : 'text-ink/70 hover:bg-ink/5'
                  }`
                }
              >
                <Icon size={16} aria-hidden /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="mr-auto flex items-center gap-2 sm:mr-0">
            <CloudSync />
            <QuickToggles />
            <PointsPill />
            <Link
              to="/profile"
              className="hidden h-10 w-10 place-items-center rounded-2xl border-2 border-ink/10 bg-white text-xl sm:grid"
              aria-label="الملف الشخصي"
            >
              {state.avatar}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 sm:pb-12">
        <Outlet />
      </main>

      <BadgeToast />

      {/* شريط تنقل سفلي للجوال */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink/5 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="flex items-stretch justify-around">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-bold ${isActive ? 'text-science' : 'text-ink/55'}`
              }
            >
              <Icon size={20} aria-hidden /> {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <footer className="hidden border-t-2 border-ink/5 bg-white/60 py-6 text-center text-sm font-bold text-ink/55 sm:block">
        فُضولي — نتعلّم بالتجربة والاكتشاف 🌈
      </footer>
    </div>
  )
}
