import type { ReactNode } from 'react'
import { cellClass, tones, type Tone } from '@/components/valueCell'
import { cn } from '@/lib/cn'

/** A titled row of cells. Keeps its height while empty, so nothing jumps. */
export function Lane({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 flex items-baseline gap-2 text-xs text-muted">{title}{note && <span className="font-mono">{note}</span>}</p>
      <div className="min-h-8">{children}</div>
    </div>
  )
}

interface CellProps {
  children: string
  tone?: Tone
  /** Marks where a moving value starts or lands. */
  fly?: 'result' | 'element' | 'accumulator'
  className?: string
}

export function Cell({ children, tone = 'plain', fly, className }: CellProps) {
  return <span data-fly={fly} className={cn(cellClass, 'w-fit max-w-full', fly && 'relative z-10', tones[tone], className)}>{children}</span>
}

/** A place that is waiting for a value. */
export function EmptyCell({ label }: { label: string }) {
  return <span className={cn(cellClass, 'w-fit border-dashed border-edge text-muted')}><span aria-hidden>?</span><span className="sr-only">{label}</span></span>
}
