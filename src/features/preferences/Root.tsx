import { useEffect, useRef, useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { App } from '@/features/shell/App'
import { loadLocale } from '@/i18n/activate'
import type { Locale } from '@/i18n'
import { useStoredState } from '@/lib/storage'
import { applyTheme, isLocale, isTheme, PreferencesContext } from './context'

/** Holds the theme and the interface language. `initial` is already loaded. */
export function Root({ initial }: { initial: Locale }) {
  const [theme, setTheme] = useStoredState('theme', isTheme, 'dark')
  const [locale, setLocale] = useStoredState<Locale>('locale', isLocale, initial)
  /** The locale on screen. It follows once its texts have arrived. */
  const [shown, setShown] = useState(initial)

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    if (locale === shown) return
    let isCurrent = true
    loadLocale(locale).then(
      (apply) => {
        // Another choice may have been made while this one was loading.
        if (!isCurrent) return
        apply()
        setShown(locale)
      },
      // Offline, for example. Keep what works.
      () => { if (isCurrent) setLocale(shown) },
    )
    return () => { isCurrent = false }
  }, [locale, shown])

  // Everything is drawn again in the new language, so give the focus back to the control that was used.
  const previous = useRef(shown)
  useEffect(() => {
    if (previous.current === shown) return
    previous.current = shown
    const controls = [...document.querySelectorAll<HTMLElement>('[data-locale-control]')]
    controls.find((control) => control.offsetParent)?.focus()
  }, [shown])

  return (
    <PreferencesContext value={{ theme, setTheme, locale, setLocale }}>
      <ErrorBoundary>
        <App key={shown} />
      </ErrorBoundary>
    </PreferencesContext>
  )
}
