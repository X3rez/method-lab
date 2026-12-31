import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Hint } from '@/components/ui/hint'
import type { MethodDefinition } from '@/core/types'
import { cn } from '@/lib/cn'
import { BehaviorIcon, categoryName, displayName } from './Behavior'
import { categoryIcons, fallbackIcon } from './categoryIcons'

interface CategoryRailProps {
  categories: [string, MethodDefinition[]][]
  selected: MethodDefinition
  onSelect: (methodId: string) => void
}

/** The collapsed method list: an icon per category that opens its methods. */
export function CategoryRail({ categories, selected, onSelect }: CategoryRailProps) {
  return (
    <ul className="space-y-1 px-2 pb-4 max-md:hidden">
      {categories.map(([category, methods]) => {
        const Icon = categoryIcons[category] ?? fallbackIcon
        const name = categoryName(methods[0]!)
        const isCurrent = category === selected.category
        return (
          <li key={category}>
            <DropdownMenu>
              <Hint label={name}>
                <DropdownMenuTrigger
                  aria-label={name} aria-current={isCurrent ? 'true' : undefined}
                  className={cn(
                    'relative flex h-9 w-full items-center justify-center rounded-sm transition-colors -outline-offset-2 data-[state=open]:bg-hover data-[state=open]:text-ink pointer-coarse:h-11',
                    isCurrent
                      ? 'bg-raised text-ink before:absolute before:inset-y-0 before:-left-2 before:w-0.5 before:bg-mark'
                      : 'text-muted hover:bg-panel hover:text-ink',
                  )}
                >
                  <Icon aria-hidden className="size-4" />
                </DropdownMenuTrigger>
              </Hint>
              <DropdownMenuContent side="right" align="start" sideOffset={12} collisionPadding={8}>
                <DropdownMenuLabel>{name}</DropdownMenuLabel>
                {methods.map((method) => (
                  <DropdownMenuItem
                    key={method.id} onSelect={() => onSelect(method.id)}
                    aria-current={method.id === selected.id ? 'true' : undefined}
                  >
                    <code className={cn('mr-auto truncate', method.id === selected.id && 'text-mark')}>{displayName(method)}</code>
                    <BehaviorIcon method={method} />
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )
      })}
    </ul>
  )
}
