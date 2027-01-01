import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Delete } from 'lucide-react'
import Speak from '../components/Speak'
import { CODE_LENGTH, PICTURES, picturesOf } from '../lib/pictureCode'
import { findProgressCode, isSupabaseEnabled, switchToCode } from '../lib/supabase'
import type { CodeResult } from '../lib/supabase'
import { playSound } from '../lib/sfx'
import { speak } from '../lib/speech'
import { replaceStoredProgress, useProgress } from '../store/progress'

const MESSAGES = {
  missing: 'ما لقينا هذا الرمز. جرّب مرة ثانية!',
  limited: 'محاولات كثيرة. ارتاح شوي وجرّب بعد ساعة.',
  error: 'ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية.',
}

const INTRO = 'اضغط صور رمزك السري بالترتيب.'

export default function EnterCode() {
  const { state } = useProgress()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [found, setFound] = useState<Extract<CodeResult, { status: 'ok' }> | null>(null)

  useEffect(() => {
    if (state.kidMode) speak(INTRO, state.sound)
  }, [state.kidMode, state.sound])

  if (!isSupabaseEnabled) return <Navigate to="/" replace />

  function fail(status: keyof typeof MESSAGES) {
    setMessage(MESSAGES[status])
    setCode('')
    setFound(null)
    playSound('retry', state.sound)
    speak(MESSAGES[status], state.sound)
  }

  async function press(key: string) {
    if (busy || code.length >= CODE_LENGTH) return
    playSound('pop', state.sound)
    setMessage('')
    const next = code + key
    setCode(next)
    if (next.length < CODE_LENGTH) return
    setBusy(true)
    const result = await findProgressCode(next).catch((): CodeResult => ({ status: 'error' }))
    setBusy(false)
    if (result.status !== 'ok') return fail(result.status)
    setFound(result)
    playSound('correct', state.sound)
    speak('لقينا رمزك! اضغط الزر الأخضر.', state.sound)
  }

  async function confirm() {
    setBusy(true)
    const result = await switchToCode(code).catch((): CodeResult => ({ status: 'error' }))
    if (result.status === 'ok') {
      replaceStoredProgress({ ...result.progress, kidMode: state.kidMode, sound: state.sound })
    }
    window.location.assign(result.status === 'ok' ? '/' : '/code')
  }

  const pictures = picturesOf(code)

  return (
    <div className="card-surface mx-auto max-w-xl p-5 sm:p-8">
      <div className="flex items-center gap-3">
        <h1 className="flex-1 font-display text-2xl font-extrabold">🔑 رمزي السري</h1>
        <Speak text={INTRO} size="lg" />
      </div>

      <div className="mt-5 flex items-center gap-2">
        <div className="grid flex-1 grid-cols-6 gap-2" aria-label="الصور المختارة">
          {Array.from({ length: CODE_LENGTH }, (_, i) => (
            <span
              key={i}
              className={`grid aspect-square place-items-center rounded-2xl border-[3px] text-2xl sm:text-4xl ${
                pictures[i] ? 'border-life bg-life-light' : 'border-dashed border-ink/20 bg-white'
              }`}
            >
              {pictures[i]?.emoji}
            </span>
          ))}
        </div>
        <button
          type="button"
          aria-label="امسح آخر صورة"
          className="btn-ghost h-12 w-12 !p-0"
          disabled={busy || !code}
          onClick={() => { setCode(code.slice(0, -1)); setFound(null) }}
        >
          <Delete size={22} aria-hidden />
        </button>
      </div>

      {message && <p role="alert" className="mt-4 rounded-2xl bg-[#FFF3D6] p-4 text-center font-extrabold text-[#8A6A00]">{message}</p>}

      {found ? (
        <div className="mt-5 rounded-3xl bg-life-light p-5 text-center">
          <span className="text-7xl" aria-hidden>{found.progress.avatar}</span>
          <p className="mt-2 font-display text-2xl font-extrabold">{found.progress.points} نقطة</p>
          {state.points > 0 && (
            <p className="mt-2 text-sm font-bold leading-relaxed text-ink/70">
              التقدّم الموجود على هذا الجهاز الآن سيُستبدل. إذا كان لطفل آخر، احفظوا رمزه من صفحة «ملفي» أولاً.
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" className="btn bg-[#16803C] py-4 text-xl text-white" disabled={busy} onClick={confirm}>
              {busy ? 'لحظة…' : 'هذا أنا! ✅'}
            </button>
            <button type="button" className="btn-ghost" disabled={busy} onClick={() => { setCode(''); setFound(null) }}>مو أنا</button>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
          {PICTURES.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-label={p.name}
              disabled={busy}
              onClick={() => press(p.key)}
              className="grid aspect-square place-items-center rounded-2xl border-[3px] border-ink/10 bg-white text-4xl transition hover:border-science active:scale-95 disabled:opacity-50 sm:text-5xl"
            >
              {p.emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
