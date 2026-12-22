import { useCallback, useEffect, useSyncExternalStore } from 'react'

export type Lang = 'en' | 'te'
export type Text = Record<Lang, string>

const STORAGE_KEY = 'agrimarket-language'
const listeners = new Set<() => void>()
let current: Lang | null = null

function readLang(): Lang {
  if (current) return current
  try {
    current = localStorage.getItem(STORAGE_KEY) === 'te' ? 'te' : 'en'
  } catch {
    current = 'en'
  }
  return current
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setLang(lang: Lang) {
  current = lang
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Private browsing can block storage; the choice still holds for this visit.
  }
  listeners.forEach((listener) => listener())
}

/** The server always renders English; the saved choice applies on hydration. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, readLang, () => 'en' as Lang)
  const t = useCallback((text: Text) => text[lang], [lang])
  return { lang, t }
}

/** Keeps <html lang> right for screen readers and hyphenation. */
export function LangSync() {
  const { lang } = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return null
}
