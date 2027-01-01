import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Baby, Save, Trash2, Volume2 } from 'lucide-react'
import { replaceStoredProgress, useProgress } from '../store/progress'
import { forgetSession, isSupabaseEnabled } from '../lib/supabase'
import MyCode from '../components/MyCode'
import { earnedBadges, overallStats } from '../lib/progressSelectors'

const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐨', '🐵', '🦉', '🐙', '🦄', '🐝', '🐳', '🤖']

export default function Profile() {
  const { state, setProfile, setKidMode, setSound } = useProgress()
  const [name, setName] = useState(state.name)
  const [saved, setSaved] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [clearing, setClearing] = useState(false)
  const stats = overallStats(state)
  const badges = earnedBadges(state).filter((b) => b.earned)

  function save() {
    setProfile({ name: name.trim() })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  async function clearAll() {
    setClearing(true)
    await forgetSession()
    replaceStoredProgress(null)
    window.location.assign('/')
  }

  return (
    <div className="space-y-6">
      <header className="card-surface p-6 text-center">
        <span className="mx-auto grid h-24 w-24 place-items-center rounded-blob bg-science-light text-5xl" aria-hidden>{state.avatar}</span>
        <h1 className="mt-3 font-display text-2xl font-extrabold">{state.name || 'مستكشف بلا اسم'}</h1>
        <p className="font-bold text-ink/60">{state.points} نقطة · {badges.length} شارة · {stats.percent}% من المنصة</p>
      </header>

      <section className="card-surface p-6">
        <h2 className="mb-3 font-display text-lg font-extrabold">ما اسمك؟</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="اكتب اسمك هنا"
            aria-label="الاسم"
            className="flex-1 rounded-2xl border-[3px] border-ink/10 bg-white px-4 py-3 font-bold outline-none focus:border-science"
          />
          <button type="button" className="btn-primary" onClick={save}>
            <Save size={18} aria-hidden /> {saved ? 'حُفظ ✓' : 'حفظ'}
          </button>
        </div>

        <h2 className="mb-3 mt-6 font-display text-lg font-extrabold">اختر شخصيتك</h2>
        <div className="grid grid-cols-6 gap-2">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setProfile({ avatar: a })}
              aria-label={`اختيار ${a}`}
              className={`grid aspect-square place-items-center rounded-2xl border-[3px] text-2xl transition ${
                state.avatar === a ? 'border-science bg-science-light scale-105' : 'border-ink/10 bg-white'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </section>

      <MyCode />

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-extrabold">إعدادات التعلّم</h2>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-life-light p-4">
          <input
            type="checkbox"
            checked={state.kidMode}
            onChange={(e) => setKidMode(e.target.checked)}
            className="mt-1 h-6 w-6 shrink-0 accent-[#FF8A3D]"
          />
          <span>
            <span className="flex items-center gap-2 font-display text-base font-extrabold text-life-dark">
              <Baby size={18} aria-hidden /> وضع الصغار (مناسب للروضة)
            </span>
            <span className="mt-1 block text-sm font-bold leading-relaxed text-ink/70">
              خياران فقط في كل سؤال، وقراءة السؤال تلقائياً بصوت عالٍ، والإجابة الخاطئة لا تُنهي السؤال
              بل تُخفى ليحاول الطفل مرة أخرى حتى يصل للإجابة الصحيحة.
            </span>
          </span>
        </label>

        <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl bg-science-light p-4">
          <input
            type="checkbox"
            checked={state.sound}
            onChange={(e) => setSound(e.target.checked)}
            className="mt-1 h-6 w-6 shrink-0 accent-[#6C4CF1]"
          />
          <span>
            <span className="flex items-center gap-2 font-display text-base font-extrabold text-science-dark">
              <Volume2 size={18} aria-hidden /> الصوت والقراءة
            </span>
            <span className="mt-1 block text-sm font-bold leading-relaxed text-ink/70">
              يقرأ المتصفح الأسئلة والخيارات بالعربية عند الضغط على زر السمّاعة 🔊.
            </span>
          </span>
        </label>
      </section>

      {state.savings && (
        <section className="card-surface p-6">
          <h2 className="font-display text-lg font-extrabold">🐷 هدف الادخار</h2>
          <p className="mt-1 font-bold text-ink/70">
            {state.savings.name} — جمعت {state.savings.saved} من {state.savings.target} ريال
          </p>
        </section>
      )}

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-extrabold">بياناتك</h2>
        <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65">
          {isSupabaseEnabled
            ? 'الاسم والشخصية والنتائج محفوظة على هذا الجهاز وفي قاعدة بيانات المنصة، بدون بريد ولا كلمة مرور. زر المسح يبدأ من جديد على هذا الجهاز، والنتائج القديمة ترجع بالرمز السري فقط.'
            : 'كل تقدّمك محفوظ داخل متصفح هذا الجهاز فقط، بدون حساب وبدون إرسال أي بيانات. يمكنك مسحه متى شئت.'}
        </p>
        {!confirming ? (
          <button type="button" className="btn-ghost mt-4 text-[#A32448]" onClick={() => setConfirming(true)}>
            <Trash2 size={18} aria-hidden /> مسح تقدّمي
          </button>
        ) : (
          <div className="mt-4 rounded-2xl bg-[#FFE4EC] p-4">
            <p className="font-extrabold">متأكد؟ ستبدأ من الصفر على هذا الجهاز.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn bg-[#C62828] text-white" disabled={clearing} onClick={clearAll}>
                نعم، امسح الكل
              </button>
              <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>تراجع</button>
            </div>
          </div>
        )}
      </section>

      <Link to="/" className="btn-primary w-full">عُد للعوالم 🌍</Link>
    </div>
  )
}
