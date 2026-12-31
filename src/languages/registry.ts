import type { LanguageDefinition, UpcomingLanguage } from '@/core/types'
import type { Locale } from '@/i18n'
import { javascript } from './javascript'

export const languages: (LanguageDefinition | UpcomingLanguage)[] = [
  javascript,
  { id: 'typescript', label: 'TypeScript', status: 'coming-soon' },
  { id: 'python', label: 'Python', status: 'coming-soon' },
  { id: 'java', label: 'Java', status: 'coming-soon' },
]

let current: LanguageDefinition = javascript

/** The open programming language, explained in the current locale. */
export const currentLanguage = () => current

/** Returns a function that makes the loaded language current. */
export async function loadLanguage(locale: Locale) {
  const next = locale === 'es' ? (await import('./javascript/es')).javascriptInSpanish : javascript
  return () => { current = next }
}
