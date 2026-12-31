import { loadLanguage } from '@/languages/registry'
import { setMessages, type Locale } from '.'

/**
 * Loads everything written in a locale, and returns a function that makes it
 * current. English is always at hand.
 */
export async function loadLocale(locale: Locale): Promise<() => void> {
  const [messages, useLanguage] = await Promise.all([
    locale === 'es' ? import('./es').then((module) => module.messages) : {},
    loadLanguage(locale),
  ])
  return () => {
    setMessages(locale, messages)
    useLanguage()
    document.documentElement.lang = locale
  }
}
