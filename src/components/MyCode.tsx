import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { isSupabaseEnabled, myProgressCode } from '../lib/supabase'
import { picturesOf } from '../lib/pictureCode'
import Speak from './Speak'

export default function MyCode() {
  const [code, setCode] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseEnabled) return
    let active = true
    myProgressCode().then((c) => active && setCode(c)).catch(() => undefined)
    return () => { active = false }
  }, [])

  if (!code) return null
  const pictures = picturesOf(code)

  return (
    <section className="card-surface p-6">
      <div className="flex items-center gap-3">
        <h2 className="flex-1 font-display text-lg font-extrabold">🔑 رمزي السري</h2>
        <Speak text={`رمزك السري هو: ${pictures.map((p) => p.name).join('، ')}`} label="اسمع الرمز" />
      </div>
      <ol className="mt-4 grid grid-cols-6 gap-2" aria-label="الرمز السري">
        {pictures.map((p, i) => (
          <li key={i} className="grid aspect-square place-items-center rounded-2xl border-[3px] border-life bg-life-light text-3xl sm:text-5xl">
            <span role="img" aria-label={p.name}>{p.emoji}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm font-bold leading-relaxed text-ink/70">
        صوّروا الرمز واحتفظوا به. يرجّع النقاط والشارات على أي جهاز، أو لو انمسح المتصفح. من يعرف الرمز يقدر يشوف النتائج، فلا تنشروه.
      </p>
      <Link to="/code" className="btn-ghost mt-4">عندي رمز ثاني</Link>
    </section>
  )
}
