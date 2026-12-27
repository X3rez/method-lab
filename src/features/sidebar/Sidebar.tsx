import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CollapseButton } from '@/components/ui/collapse-button'
import { Hint } from '@/components/ui/hint'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import type { DataTypeDefinition, LanguageDefinition, MethodDefinition } from '@/core/types'
import { displayName } from '@/features/explorer/Behavior'
import type { Library } from '@/features/library/useLibrary'
import { languages } from '@/languages/registry'
import { cn } from '@/lib/cn'
import { isMac } from '@/lib/platform'

interface SidebarProps {
  language: LanguageDefinition
  types: DataTypeDefinition[]
  /** Null while the input cannot be read. */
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

export function Sidebar({ language, types, activeTypeId, activeMethodId, library, onOpenType, onSelect, onSearch, collapsed, onToggle }: SidebarProps) {
  const recent = library.recent.filter(({ id }) => id !== activeMethodId).slice(0, MAX_RECENT_SHOWN)

  return (
    <header id="sidebar" data-enter className="relative min-w-0 border-b md:[grid-area:nav] lg:flex lg:items-center desk:block desk:overflow-x-hidden desk:overflow-y-auto desk:border-r desk:border-b-0 desk:pb-6">
      <div className={cn('flex items-center justify-between gap-3 px-4 py-3 lg:contents desk:block desk:space-y-3 desk:pt-3', collapsed && 'desk:px-2')}>
        <div className={cn('flex items-center lg:px-5 lg:py-3 desk:p-0', collapsed ? 'desk:flex-col desk:gap-2 desk:pt-1.5' : 'desk:-mr-2 desk:justify-between')}>
          <p className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Mark /> <span className={cn(collapsed && 'desk:sr-only')}>MethodLab</span>
          </p>
          <CollapseButton subject="sidebar" controls="sidebar" collapsed={collapsed} onToggle={onToggle} className="max-desk:hidden" />
        </div>
        <div className="flex gap-2 lg:order-last lg:mr-4 lg:ml-auto desk:m-0 desk:flex-col">
          <Hint label="Search" enabled={collapsed} className="max-desk:hidden">
          <Button
            variant="outline" onClick={onSearch} aria-keyshortcuts="Control+K Meta+K /"
            className={cn(
              'w-10 px-0 md:w-28 md:justify-start md:px-2.5 desk:w-full desk:bg-ground desk:font-normal desk:text-muted',
              collapsed && 'desk:h-9 desk:justify-center desk:border-transparent desk:px-0 desk:[&>svg]:size-4',
            )}
          >
            <Search aria-hidden />
            <span className={cn('max-md:sr-only', collapsed && 'desk:sr-only')}>Search<span className="sr-only"> methods</span></span>
            <kbd aria-hidden className={cn('ml-auto font-sans text-xs max-desk:hidden', collapsed && 'desk:hidden')}>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </Button>
          </Hint>
          <div className="w-29 md:w-36 desk:w-full">
            <Select value={language.id}>
              {/* Collapsed, the short label replaces the name and arrow. */}
              <SelectTrigger
                aria-label="Programming language" data-short={language.shortLabel}
                className={cn(collapsed && 'desk:justify-center desk:px-0 desk:font-mono desk:text-xs desk:before:content-[attr(data-short)] desk:[&>*]:hidden')}
              />
              <SelectContent>
                {languages.map(({ id, label, status }) => (
                  <SelectItem key={id} value={id} disabled={status !== 'available'} note={status === 'available' ? undefined : 'Coming soon'}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <nav aria-label="Data types" className="desk:pt-2">
        <p className={cn('px-4 pb-1 text-xs text-muted max-desk:hidden', collapsed && 'desk:hidden')}>Data types</p>
        <ul className="grid grid-cols-6 px-1 pb-1 md:flex md:px-2 md:pb-2 lg:p-0 desk:block desk:px-2">
          {types.map((type) => (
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
                <code aria-hidden className={cn('text-xs', collapsed ? 'desk:text-sm' : 'desk:w-7', type.id === activeTypeId && 'text-accent')}>{type.glyph}</code>
                <span className={cn(collapsed && 'desk:sr-only')}>{type.label}</span>
              </button>
              </Hint>
            </li>
          ))}
        </ul>
      </nav>

      {/* Smaller screens reach these lists through Search. */}
      <div className={cn('max-desk:hidden', collapsed && 'desk:hidden')}>
        <MethodList title="Favorites" methods={library.favorites} activeMethodId={activeMethodId} onSelect={onSelect}>
          {library.favorites.length === 0 && <p className="px-4 text-sm text-muted">Mark a method as a favorite to keep it here.</p>}
        </MethodList>
        {recent.length > 0 && (
          <MethodList
            title="Recently explored" methods={recent} activeMethodId={activeMethodId} onSelect={onSelect}
            action={<button type="button" onClick={library.clearRecent} aria-label="Clear recently explored" className="rounded-sm text-xs text-muted hover:text-ink">Clear</button>}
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

function Mark() {
  return (
    <svg aria-hidden viewBox="3 4 18 16" className="h-4.5 w-5 shrink-0 text-accent">
      <path d="M12.5 6.5c-2.2 3.2-2.2 7.8 0 11M17 6.5c2.2 3.2 2.2 7.8 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="6" cy="16.5" r="1.6" fill="currentColor" />
    </svg>
  )
}
