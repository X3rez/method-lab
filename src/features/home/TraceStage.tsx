import { useRef } from 'react'
import type { Trial } from '@/core/engine/trial'
import type { LanguageDefinition } from '@/core/types'
import { cellClass, tones } from '@/components/valueCell'
import { gsap, prefersReducedMotion, useGSAP } from '@/design/motion'
import { changedCells } from '@/features/inspector/parts'
import { cn } from '@/lib/cn'
import { t, translate } from '@/i18n'
import type { TraceMap } from './trace'

const bigCell = cn(cellClass, 'h-14 text-xl max-md:h-12')

/** Seconds between one element and the next, and for a line to reach the result. */
const timing = { stagger: 0.14, draw: 0.4 }

interface TraceStageProps {
  trial: Trial
  trace: TraceMap
  language: LanguageDefinition
}

/** An array above, what a method made of it below, and a line from each element to where it ended up. */
export function TraceStage({ trial, trace, language }: TraceStageProps) {
  const root = useRef<HTMLDivElement>(null)
  const { input, output, notes, links, isList } = trace
  const { mutated } = trial.result
  const toneAt = mutated ? changedCells(trial.result) : () => 'fresh' as const
  const column = { width: `${100 / input.length}%` }
  /** Middle of a column, in percent. A single value sits in the middle. */
  const x = (index: number) => ((index + 0.5) / input.length) * 100
  const endOf = (to: number) => (isList ? x(to) : 50)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const timeline = gsap.timeline()
    links.forEach(({ from, to }, order) => {
      const start = order * timing.stagger
      timeline.fromTo(`[data-link="${from}"]`, { clipPath: 'inset(0 -5% 100% -5%)' },
        { clipPath: 'inset(0 -5% 0% -5%)', duration: timing.draw, ease: 'power1.inOut' }, start)
      // A shared result appears once its last line arrives.
      if (links.findLast((link) => link.to === to)?.from !== from) return
      timeline.fromTo(`[data-output="${to}"]`, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.18 }, start + timing.draw - 0.06)
    })
  }, { scope: root })

  return (
    <div ref={root} className="-mx-1">
      <p className="mb-2 px-1 text-xs text-muted">{mutated ? t('Original array, before') : t('Original array')}</p>
      <ol className="flex">
        {input.map((value, index) => (
          <li key={index} style={column} className="px-1">
            <span className={cn(bigCell, notes[index] === null ? tones.plain
              : notes[index] === 'not checked' ? 'border-dashed border-edge bg-transparent text-muted' : 'border-line bg-transparent text-muted')}
            >
              {language.format(value)}
            </span>
          </li>
        ))}
      </ol>
      <div className="relative h-28 max-md:h-24">
        {links.map(({ from, to }) => (
          <svg key={from} data-link={from} aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={cn('absolute inset-0 size-full', mutated ? 'text-mutate' : 'text-fresh')}>
            <path
              d={`M ${x(from)} 0 C ${x(from)} 55, ${endOf(to)} 45, ${endOf(to)} 100`}
              fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"
            />
          </svg>
        ))}
        {notes.map((note, index) => note && (
          <span key={index} style={{ ...column, left: `${(index / input.length) * 100}%` }} className="absolute top-1.5 px-1 text-center text-xs text-muted">
            {translate(note)}
          </span>
        ))}
      </div>
      <ol className={cn('flex', !isList && 'justify-center')}>
        {output.map((value, index) => (
          <li key={index} data-output={index} style={column} className="px-1">
            <span className={cn(bigCell, tones[toneAt(index)])}>{language.format(value)}</span>
          </li>
        ))}
      </ol>
      <p className={cn('mt-2 px-1 text-xs text-muted', !isList && 'text-center')}>{mutated ? t('The same array, after') : t('Returned')}</p>
    </div>
  )
}
