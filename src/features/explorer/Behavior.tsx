import { CopyPlus, Eye, Minus, MousePointer2, PencilLine } from 'lucide-react'
import type { MethodDefinition } from '@/core/types'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'

export function describeBehavior(method: MethodDefinition) {
  if (method.mutates) return { label: t('Changes the original'), Icon: PencilLine, className: 'text-mutate' }
  if (method.kind === 'property') return { label: t('Reads a value'), Icon: Eye, className: 'text-muted' }
  if (method.outcome === 'nothing') return { label: t('Returns nothing'), Icon: Minus, className: 'text-muted' }
  if (method.outcome === 'element') return { label: t('Returns an element'), Icon: MousePointer2, className: 'text-fresh' }
  return { label: t('Returns a new value'), Icon: CopyPlus, className: 'text-fresh' }
}

export const describeKind = ({ kind }: MethodDefinition) =>
  kind === 'instance' ? t('Instance method') : kind === 'static' ? t('Static method') : t('Property')

export const categoryName = ({ category, categoryLabel }: MethodDefinition) => categoryLabel ?? category

export function displayName(method: MethodDefinition) {
  const name = method.kind === 'static' ? `${method.owner}.${method.name}` : method.name
  return method.kind === 'property' ? name : `${name}()`
}

export function BehaviorIcon({ method }: { method: MethodDefinition }) {
  const { label, Icon, className } = describeBehavior(method)
  return (
    <span className={cn('shrink-0', className)} title={label}>
      <Icon aria-hidden className="size-3.5" />
      <span className="sr-only">, {label.toLowerCase()}</span>
    </span>
  )
}
