/**
 * قراءة النصوص بصوت عربي — أساسية لطفل الروضة الذي لا يقرأ بعد.
 * تعتمد على Web Speech API المدمج في المتصفح، وتتجاهل بهدوء إن لم يكن مدعوماً.
 */

let cachedVoice: SpeechSynthesisVoice | null = null
let voicesReady = false

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickArabicVoice(): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  voicesReady = true
  return (
    voices.find((v) => v.lang === 'ar-SA') ??
    voices.find((v) => v.lang?.startsWith('ar')) ??
    null
  )
}

if (speechSupported()) {
  cachedVoice = pickArabicVoice()
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickArabicVoice()
  }
}

/** ينطق النص بالعربية، ويوقف أي نطق سابق */
export function speak(text: string, enabled = true) {
  if (!enabled || !speechSupported() || !text) return
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, ''))
    if (!voicesReady) cachedVoice = pickArabicVoice()
    if (cachedVoice) u.voice = cachedVoice
    u.lang = cachedVoice?.lang ?? 'ar-SA'
    u.rate = 0.85   // أبطأ قليلاً ليفهمها الطفل
    u.pitch = 1.1   // نبرة ودودة
    synth.speak(u)
  } catch {
    /* المتصفح لا يدعم النطق — نتجاهل */
  }
}

export function stopSpeaking() {
  if (!speechSupported()) return
  try { window.speechSynthesis.cancel() } catch { /* تجاهل */ }
}
