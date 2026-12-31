import { Moon, Settings2, Sun } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Hint } from '@/components/ui/hint'
import { locales, t, type Locale } from '@/i18n'
import { cn } from '@/lib/cn'
import { usePreferences, type Theme } from './context'

const iconButton = 'flex shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-hover hover:text-ink data-[state=open]:bg-hover data-[state=open]:text-ink'

/** Language and theme behind one button, for the narrow places inside the app. */
export function PreferencesMenu({ className }: { className?: string }) {
  const { theme, setTheme, locale, setLocale } = usePreferences()
  return (
    <DropdownMenu>
      <Hint label={t('Preferences')} className="max-desk:hidden">
        <DropdownMenuTrigger data-locale-control aria-label={t('Preferences')} className={cn(iconButton, 'size-8 pointer-coarse:size-10', className)}>
          <Settings2 aria-hidden className="size-4" />
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent className="w-48">
        <DropdownMenuLabel>{t('Language')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup aria-label={t('Language')} value={locale} onValueChange={(id) => setLocale(id as Locale)}>
          {locales.map(({ id, label }) => <DropdownMenuRadioItem key={id} value={id} lang={id}>{label}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
        <DropdownMenuLabel>{t('Theme')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup aria-label={t('Theme')} value={theme} onValueChange={(id) => setTheme(id as Theme)}>
          <DropdownMenuRadioItem value="dark">{t('Dark')}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="light">{t('Light')}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The same two choices in the open, for the home page. */
export function PreferenceButtons() {
  const { theme, setTheme, locale, setLocale } = usePreferences()
  const Icon = theme === 'dark' ? Sun : Moon
  const label = theme === 'dark' ? t('Use the light theme') : t('Use the dark theme')
  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label={t('Language')} className="flex">
        {locales.map((option) => (
          <button
            key={option.id} type="button" lang={option.id} aria-label={`${option.id.toUpperCase()}, ${option.label}`} aria-pressed={option.id === locale}
            data-locale-control={option.id === locale ? '' : undefined} onClick={() => setLocale(option.id)}
            className={cn(
              'h-9 min-w-9 rounded-sm px-2 text-sm font-medium uppercase transition-colors pointer-coarse:h-11 pointer-coarse:min-w-11',
              option.id === locale ? 'bg-raised text-ink' : 'text-muted hover:text-ink',
            )}
          >
            {option.id}
          </button>
        ))}
      </div>
      <button type="button" aria-label={label} title={label} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={cn(iconButton, 'size-9 pointer-coarse:size-11')}>
        <Icon aria-hidden className="size-4.5" />
      </button>
    </div>
  )
}
