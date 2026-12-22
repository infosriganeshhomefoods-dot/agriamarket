import type { Lang } from './i18n'

/** Reads text aloud. Returns false when this browser cannot speak. */
export function speak(text: string, lang: Lang, onEnd: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return false
  const locale = lang === 'te' ? 'te-IN' : 'en-IN'
  const voices = window.speechSynthesis.getVoices()
  // Voice lists can load late, so only refuse when a list exists without Telugu.
  if (
    lang === 'te' &&
    voices.length > 0 &&
    !voices.some((voice) => voice.lang.toLowerCase().startsWith('te'))
  )
    return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = locale
  utterance.rate = 0.92
  utterance.onend = onEnd
  utterance.onerror = onEnd
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window)
    window.speechSynthesis.cancel()
}
