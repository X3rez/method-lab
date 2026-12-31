import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design/index.css'
import { isLocale, preferredLocale } from './features/preferences/context'
import { Root } from './features/preferences/Root'
import type { Locale } from './i18n'
import { loadLocale } from './i18n/activate'
import { load } from './lib/storage'

const start = (locale: Locale) =>
  createRoot(document.getElementById('root')!).render(<StrictMode><Root initial={locale} /></StrictMode>)

const locale = load('locale', isLocale) ?? preferredLocale()
// Texts that cannot be loaded must not keep the app from opening.
loadLocale(locale).then((apply) => { apply(); start(locale) }, () => start('en'))
