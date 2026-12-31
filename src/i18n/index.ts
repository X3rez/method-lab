export type Locale = 'en' | 'es'

export const locales: { id: Locale; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
]

let current: Locale = 'en'
let messages: Record<string, string> = {}

export const getLocale = () => current

/** Used by `loadLocale`, which fetches the messages first. */
export function setMessages(locale: Locale, next: Record<string, string>) {
  current = locale
  messages = next
}

type Values = Record<string, string | number>

/**
 * The English text is the key, and `{name}` marks a value. Pass a literal, so
 * the test suite can check that every text has a translation.
 */
export function t(text: string, values: Values = {}): string {
  return translate(text).replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole))
}

/** For text held in a variable. Wrap the original in `msg()`, or keep it in a language definition. */
export const translate = (text: string): string => messages[text] ?? text

/** Marks a text that is translated later, when it is shown. */
export const msg = <T extends string>(text: T): T => text
