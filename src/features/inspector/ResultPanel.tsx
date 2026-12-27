import { useRef } from 'react'
import { isSame } from '@/core/engine/equality'
import type { LanguageDefinition } from '@/core/types'
import { duration, enter, gsap, useGSAP } from '@/design/motion'
import type { Run } from '@/features/playground/state'
import { cn } from '@/lib/cn'
import { describeValue, shorten, ValueView } from './ValueView'

interface ResultPanelProps {
  run: Run
  language: LanguageDefinition
  /** The code on screen no longer matches this result. */
  stale: boolean
}

export function ResultPanel({ run, language, stale }: ResultPanelProps) {
  const root = useRef<HTMLElement>(null)
  const { result, method } = run

  useGSAP(() => {
    enter(gsap.utils.toArray('[data-cell]', root.current).slice(0, 40), { stagger: 0.015, time: duration.fast })
  }, { scope: root, dependencies: [run.id] })

  const changedAt = (key: string | number) => {
    const { original, targetAfter } = result
    const before = Object(original) as Record<string | number, unknown>
    const after = Object(targetAfter) as Record<string | number, unknown>
    return Object.hasOwn(before, key) && isSame(before[key], after[key]) ? 'plain' : 'mutate'
  }

  return (
    <section ref={root} id="result" aria-labelledby="result-title" className="border-b p-5 max-md:p-4">
      <div role="status">
        {stale && (
          <p className="mb-3 border-l-2 border-accent pl-3 text-sm">The code changed. Press Run to update this result.</p>
        )}
        <span className="sr-only">
          {!stale && (result.status === 'ok' ? `Returned ${shorten(language.format(result.returned), 300)}` : `${result.error.name}: ${result.error.message}`)}
        </span>
      </div>

      <div className={cn('space-y-5 transition-opacity', stale && 'opacity-50')}>
        {result.status === 'ok' ? (
          <div>
            <Heading id="result-title" title="Returned" note={describeValue(result.returned, language)} />
            <ValueView value={result.returned} language={language} tone={result.returnedIsTarget ? 'plain' : 'fresh'} />
            {result.returnedIsTarget && (
              <p className="mt-2 text-sm text-muted">This is the original {Array.isArray(result.returned) ? 'array' : 'object'} itself, not a copy.</p>
            )}
          </div>
        ) : (
          <div>
            <Heading id="result-title" title="Error" note={result.error.name} />
            <p className="border-l-2 border-mutate pl-3 font-mono text-sm [overflow-wrap:anywhere]">{result.error.message}</p>
            {result.error.explanation && <p className="mt-2 text-sm text-muted">{result.error.explanation}</p>}
          </div>
        )}

        {result.logs.length > 0 && (
          <div>
            <Heading title="Logged by the callback" note={`${result.logs.length} ${result.logs.length === 1 ? 'line' : 'lines'}`} />
            <ol className="rounded-sm border bg-panel px-2.5 py-1.5 font-mono text-sm">
              {result.logs.slice(0, 60).map((values, index) => (
                <li key={index} data-cell className="[overflow-wrap:anywhere] whitespace-pre-wrap">{values.map(language.format).join(' ')}</li>
              ))}
              {result.logs.length > 60 && <li className="text-muted">and {result.logs.length - 60} more</li>}
            </ol>
          </div>
        )}

        {result.mutated ? (
          <>
            <div>
              <Heading title="Original before" note={describeValue(result.original, language)} />
              <ValueView value={result.original} language={language} />
            </div>
            <div>
              <Heading title="Original after" note="Changed" noteClass="text-mutate" />
              <ValueView value={result.targetAfter} language={language} tone={changedAt} />
            </div>
          </>
        ) : (
          <div>
            <Heading title="Original" note={result.stateChange ? 'Same contents' : method.mutates ? 'Unchanged this time' : 'Unchanged'} />
            <ValueView value={result.original} language={language} />
            {result.stateChange && <p className="mt-2 border-l-2 border-mutate pl-3 text-sm">{result.stateChange}</p>}
          </div>
        )}
      </div>
    </section>
  )
}

function Heading({ title, note, noteClass, id }: { title: string; note: string; noteClass?: string; id?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-sm font-medium">{title}</h2>
      <span className={cn('text-xs text-muted', noteClass)}>{note}</span>
    </div>
  )
}
