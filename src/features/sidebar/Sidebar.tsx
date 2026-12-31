import { Columns2, Search, SquareTerminal, Target } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CollapseButton } from '@/components/ui/collapse-button'
import { Hint } from '@/components/ui/hint'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { displayName } from '@/features/explorer/Behavior'
import { PreferencesMenu } from '@/features/preferences/controls'
import type { Library } from '@/features/library/useLibrary'
import { Mark } from '@/features/shell/Mark'
import type { View } from '@/features/shell/route'
import { languages } from '@/languages/registry'
import { cn } from '@/lib/cn'
import { isMac } from '@/lib/platform'
import { msg, t, translate } from '@/i18n'

interface SidebarProps {
  language: LanguageDefinition
  view: View
  onOpenView: (view: View) => void
  onHome: () => void
  /** Null while the input cannot be read, and outside the playground. */
  activeTypeId: string | null
  activeMethodId: string | null
  library: Library
  onOpenType: (typeId: string) => void
  onSelect: (methodId: string) => void
  onSearch: () => void
  /** Only the left sidebar of large screens collapses. The top bar is already small. */
  collapsed: boolean
  onToggle: () => void
}

const MAX_RECENT_SHOWN = 5

const views = [
  { id: 'playground', label: msg('Playground'), Icon: SquareTerminal },
  { id: 'compare', label: msg('Compare'), Icon: Columns2 },
  { id: 'challenges', label: msg('Challenges'), Icon: Target },
] as const

export function Sidebar({ language, view, onOpenView, onHome, activeTypeId, activeMethodId, library, onOpenType, onSelect, onSearch, collapsed, onToggle }: SidebarProps) {
  const recent = library.recent.filter(({ id }) => id !== activeMethodId).slice(0, MAX_RECENT_SHOWN)

  return (
    <header id="sidebar" data-enter className="relative min-w-0 border-b md:flex md:flex-wrap md:items-center md:[grid-area:nav] desk:block desk:overflow-x-hidden desk:overflow-y-auto desk:border-r desk:border-b-0 desk:pb-6">
      <div className={cn('flex items-center justify-between gap-3 px-4 py-3 md:contents desk:block desk:space-y-3 desk:pt-3', collapsed && 'desk:px-2')}>
        <div className={cn('flex items-center md:py-2.5 md:pr-5 md:pl-4 desk:p-0', collapsed ? 'desk:flex-col desk:gap-2 desk:pt-1.5' : 'desk:-mr-2 desk:justify-between')}>
          <Hint label={t('Home page')} enabled={collapsed} className="max-desk:hidden">
            <button type="button" onClick={onHome} className="flex min-h-7 items-center gap-2 rounded-sm text-lg font-semibold tracking-tight pointer-coarse:min-h-11">
              <Mark /> <span className={cn(collapsed && 'desk:sr-only')}>MethodLab<span className="sr-only"> {t('home page')}</span></span>
            </button>
          </Hint>
          <span className={cn('flex max-desk:hidden', collapsed && 'flex-col gap-2')}>
            <PreferencesMenu />
            <CollapseButton subject="sidebar" controls="sidebar" collapsed={collapsed} onToggle={onToggle} />
          </span>
        </div>
        <div className="flex gap-2 md:order-2 md:mr-4 md:ml-auto desk:m-0 desk:flex-col">
          <Hint label={t('Search')} enabled={collapsed} className="max-desk:hidden">
          <Button
            variant="outline" onClick={onSearch} aria-keyshortcuts="Control+K Meta+K /"
            className={cn(
              'w-10 px-0 lg:w-28 lg:justify-start lg:px-2.5 desk:w-full desk:bg-ground desk:font-normal desk:text-muted',
              collapsed && 'desk:h-9 desk:justify-center desk:border-transparent desk:px-0 desk:[&>svg]:size-4',
            )}
          >
            <Search aria-hidden />
            <span className={cn('max-lg:sr-only', collapsed && 'desk:sr-only')}>{t('Search')}<span className="sr-only"> {t('methods')}</span></span>
            <kbd aria-hidden className={cn('ml-auto font-sans text-xs max-desk:hidden', collapsed && 'desk:hidden')}>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </Button>
          </Hint>
          <PreferencesMenu className="max-md:size-10 max-md:order-last desk:hidden" />
          <div className="w-29 max-[23rem]:w-14 md:w-36 desk:w-full">
            <Select value={language.id}>
              {/* Collapsed or very narrow, the short label replaces the name and arrow. */}
              <SelectTrigger
                aria-label={t('Programming language')} data-short={language.shortLabel}
                className={cn(
                  'max-[23rem]:justify-center max-[23rem]:px-0 max-[23rem]:font-mono max-[23rem]:before:content-[attr(data-short)] max-[23rem]:[&>*]:hidden',
                  collapsed && 'desk:justify-center desk:px-0 desk:font-mono desk:text-xs desk:before:content-[attr(data-short)] desk:[&>*]:hidden',
                )}
              />
              <SelectContent>
                {languages.map(({ id, label, status }) => (
                  <SelectItem key={id} value={id} disabled={status !== 'available'} note={status === 'available' ? undefined : t('Coming soon')}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <nav aria-label={t('Views')} className="max-md:border-t md:order-1 desk:pt-3">
        <ul className="grid grid-cols-3 md:flex desk:block desk:px-2">
          {views.map(({ id, label, Icon }) => (
            <li key={id}>
              <Hint label={translate(label)} enabled={collapsed} className="max-desk:hidden">
                <button
                  type="button" onClick={() => onOpenView(id)} aria-current={view === id ? 'page' : undefined}
                  className={cn(
                    'relative flex h-11 w-full items-center justify-center gap-2 text-sm transition-colors -outline-offset-2 md:px-3 desk:h-8 desk:justify-start desk:gap-2.5 desk:rounded-sm desk:px-2',
                    collapsed && 'desk:h-9 desk:justify-center desk:px-0',
                    view === id
                      ? 'font-medium text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-mark desk:bg-raised desk:after:hidden'
                      : 'text-muted hover:text-ink desk:hover:bg-panel',
                  )}
                >
                  <span className={cn('flex justify-center max-[23rem]:hidden md:max-lg:hidden', !collapsed && 'desk:w-7')}><Icon aria-hidden className={cn('size-4', view === id && 'text-mark')} /></span>
                  <span className={cn(collapsed && 'desk:sr-only')}>{translate(label)}</span>
                </button>
              </Hint>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={t('Data types')} className={cn('max-desk:border-t md:order-3 md:w-full desk:pt-4', view !== 'playground' && 'max-desk:hidden')}>
        <p className={cn('px-4 pb-1 text-xs text-muted max-desk:hidden', collapsed && 'desk:hidden')}>{t('Data types')}</p>
        <ul className="grid grid-cols-6 px-1 pb-1 pt-1 md:flex md:px-2 desk:block desk:p-0 desk:px-2">
          {language.types.map((type) => (
            <li key={type.id} className="min-w-0">
              <Hint label={type.label} enabled={collapsed} className="max-desk:hidden">
              <button
                type="button" onClick={() => onOpenType(type.id)} aria-current={type.id === activeTypeId ? 'true' : undefined}
                className={cn(
                  'flex w-full items-center rounded-sm transition-colors -outline-offset-2 max-md:h-13 max-md:flex-col max-md:justify-center max-md:gap-0.5 max-md:text-xs md:h-8 md:gap-2 md:px-2.5 md:text-sm desk:gap-2.5 desk:px-2',
                  collapsed && 'desk:h-9 desk:justify-center desk:px-0',
                  type.id === activeTypeId ? 'bg-raised font-medium text-ink' : 'text-muted hover:bg-panel hover:text-ink',
                )}
              >
                <code aria-hidden className={cn('text-xs', collapsed ? 'desk:text-sm' : 'desk:w-7', type.id === activeTypeId && 'text-mark')}>{type.glyph}</code>
                <span className={cn(collapsed && 'desk:sr-only')}>{type.label}</span>
              </button>
              </Hint>
            </li>
          ))}
        </ul>
      </nav>

      {/* Smaller screens reach these lists through Search. */}
      <div className={cn('max-desk:hidden', collapsed && 'desk:hidden')}>
        <MethodList title={t('Favorites')} methods={library.favorites} activeMethodId={activeMethodId} onSelect={onSelect}>
          {library.favorites.length === 0 && <p className="px-4 text-sm text-muted">{t('Mark a method as a favorite to keep it here.')}</p>}
        </MethodList>
        {recent.length > 0 && (
          <MethodList
            title={t('Recently explored')} methods={recent} activeMethodId={activeMethodId} onSelect={onSelect}
            action={<button type="button" onClick={library.clearRecent} aria-label={t('Clear recently explored')} className="rounded-sm text-xs text-muted hover:text-ink">{t('Clear')}</button>}
          />
        )}
      </div>
    </header>
  )
}

interface MethodListProps {
  title: string
  methods: MethodDefinition[]
  activeMethodId: string | null
  onSelect: (methodId: string) => void
  action?: ReactNode
  children?: ReactNode
}

function MethodList({ title, methods, activeMethodId, onSelect, action, children }: MethodListProps) {
  return (
    <section aria-label={title} className="pt-5">
      <div className="flex items-center justify-between px-4 pb-1">
        <h2 className="text-xs text-muted">{title}</h2>
        {action}
      </div>
      <ul className="px-2">
        {methods.map((method) => (
          <li key={method.id}>
            <button
              type="button" onClick={() => onSelect(method.id)} aria-current={method.id === activeMethodId ? 'true' : undefined}
              className={cn(
                'flex h-7 w-full items-center justify-between gap-2 rounded-sm px-2 text-left text-sm transition-colors -outline-offset-2',
                method.id === activeMethodId ? 'text-ink' : 'text-muted hover:bg-panel hover:text-ink',
              )}
            >
              <code className="truncate">{displayName(method)}</code>
              {method.kind !== 'static' && <span className="shrink-0 text-xs">{method.typeId}</span>}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  )
}
