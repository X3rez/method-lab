import { createContext, use } from 'react'
import type { Locale } from '@/i18n'

export type Theme = 'dark' | 'light'

export const isTheme = (value: unknown): value is Theme => value === 'dark' || value === 'light'
export const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'es'

interface Preferences {
  theme: Theme
  setTheme: (theme: Theme) => void
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const PreferencesContext = createContext<Preferences>({
  theme: 'dark', setTheme: () => {}, locale: 'en', setLocale: () => {},
})

export const usePreferences = () => use(PreferencesContext)

/** The browser's language decides until the user does. */
export const preferredLocale = (): Locale => (navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en')

const groundColors: Record<Theme, string> = { dark: '#121413', light: '#f5f7f6' }

/** `index.html` does the same before the first paint. Colors are in `design/index.css`. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', groundColors[theme])
}
