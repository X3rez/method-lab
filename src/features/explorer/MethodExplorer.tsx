import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MethodDefinition } from '@/core/types'
import { duration, enter, gsap, prefersReducedMotion, useGSAP } from '@/design/motion'
import { CollapseButton } from '@/components/ui/collapse-button'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { BehaviorIcon, categoryName, displayName } from './Behavior'
import { CategoryRail } from './CategoryRail'

interface MethodExplorerProps {
  typeLabel: string
  methods: MethodDefinition[]
  selected: MethodDefinition
  disabled: boolean
  onSelect: (methodId: string) => void
  /** Has no effect on phones, where the list opens and closes above the code. */
  collapsed: boolean
  onToggle: () => void
}

export function MethodExplorer({ typeLabel, methods, selected, disabled, onSelect, collapsed, onToggle }: MethodExplorerProps) {
  const list = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  /** Small screens only: larger ones always show the list. */
  const [open, setOpen] = useState(false)
  const categories = Object.entries(Object.groupBy(methods, (method) => method.category)).map(
    ([category, group = []]): [string, MethodDefinition[]] => [category, group],
  )

  useGSAP(() => {
    enter(gsap.utils.toArray('[data-row]', list.current), { stagger: 0.015, time: duration.fast })
  }, { scope: list, dependencies: [typeLabel] })

  const placeMarker = (time: number) => {
    const row = list.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!row?.offsetHeight || !marker.current) return
    gsap.to(marker.current, {
      y: row.offsetTop, height: row.offsetHeight, opacity: 1, duration: prefersReducedMotion() ? 0 : time,
    })
  }

  useGSAP(() => placeMarker(duration.base), { dependencies: [selected.id] })

  // Methods can also be picked elsewhere, so keep the selected row in view.
  useEffect(() => {
    const box = scroller.current?.getBoundingClientRect()
    const row = list.current?.querySelector('[aria-pressed="true"]')?.getBoundingClientRect()
    if (!box || !row?.height) return
    if (row.top < box.top) scroller.current!.scrollTop -= box.top - row.top + 32
    else if (row.bottom > box.bottom) scroller.current!.scrollTop += row.bottom - box.bottom + 32
  }, [selected.id, collapsed])

  // Row heights change between layouts, and a closed list has no size to measure.
  useEffect(() => {
    const observer = new ResizeObserver(() => placeMarker(0))
    observer.observe(list.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <section data-enter aria-labelledby="methods-title" inert={disabled} className={cn('min-w-0 border-b transition-opacity md:border-r md:[grid-area:methods] lg:min-h-0 lg:border-b-0', disabled && 'opacity-40')}>
      <div ref={scroller} className="md:sticky md:top-0 md:max-h-[calc(100dvh-var(--bar-height))] md:overflow-y-auto lg:static lg:h-full lg:max-h-none">
      <div className={cn('flex items-center pt-3 max-md:hidden', collapsed ? 'justify-center pb-2' : 'justify-between pr-2 pl-5')}>
        <h2 id="methods-title" className={cn('truncate text-sm font-medium', collapsed && 'sr-only')}>
          {t('{type} methods', { type: typeLabel })} <span className="font-normal text-muted">{methods.length}</span>
        </h2>
        <CollapseButton subject="method list" controls="method-list" collapsed={collapsed} onToggle={onToggle} />
      </div>
      {collapsed && <CategoryRail categories={categories} selected={selected} onSelect={onSelect} />}
      <button
        type="button" aria-expanded={open} aria-controls="method-list" onClick={() => setOpen(!open)}
        className="flex h-12 w-full items-center gap-2 px-4 text-sm md:hidden"
      >
        <span className="font-medium">{t('{type} methods', { type: typeLabel })}</span>
        <code className="ml-auto truncate text-muted">{displayName(selected)}</code>
        <ChevronDown aria-hidden className={cn('size-4 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      <div id="method-list" ref={list} className={cn('relative pb-4', !open && 'max-md:hidden', collapsed && 'md:hidden')}>
        <div ref={marker} aria-hidden className="absolute top-0 left-0 w-0.5 bg-mark opacity-0" />
        {categories.map(([category, group]) => (
          <div key={category} role="group" aria-label={categoryName(group[0]!)} className="pt-3">
            <p data-row aria-hidden className="px-5 pb-1 text-xs text-muted max-md:px-4">{categoryName(group[0]!)}</p>
            {group.map((method) => (
              <button
                key={method.id} data-row type="button" aria-pressed={method.id === selected.id}
                onClick={() => { onSelect(method.id); setOpen(false) }}
                className={cn(
                  'flex h-8 w-full items-center justify-between gap-2 pr-3 pl-5 text-left font-mono text-sm transition-colors -outline-offset-2 max-md:h-11 max-md:px-4 pointer-coarse:h-11',
                  method.id === selected.id ? 'bg-raised text-ink' : 'text-muted hover:bg-panel hover:text-ink',
                )}
              >
                <span className="truncate">{displayName(method)}</span>
                <BehaviorIcon method={method} />
              </button>
            ))}
          </div>
        ))}
      </div>
      </div>
    </section>
  )
}
