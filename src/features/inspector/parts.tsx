import { isSame } from '@/core/engine/equality'
import type { ExecutionResult } from '@/core/types'
import type { Tone } from '@/components/valueCell'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'

/** Marks the positions or properties that a run changed in place. */
export const changedCells = ({ original, targetAfter }: ExecutionResult) => (key: string | number): Tone => {
  const before = Object(original) as Record<string | number, unknown>
  const after = Object(targetAfter) as Record<string | number, unknown>
  return Object.hasOwn(before, key) && isSame(before[key], after[key]) ? 'plain' : 'mutate'
}

export const countLines = (count: number) => (count === 1 ? t('1 line') : t('{count} lines', { count }))

interface HeadingProps {
  title: string
  note: string
  noteClass?: string
  id?: string
  level?: 2 | 3
}

export function Heading({ title, note, noteClass, id, level = 2 }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <Tag id={id} className="text-sm font-medium">{title}</Tag>
      <span className={cn('text-xs text-muted', noteClass)}>{note}</span>
    </div>
  )
}
