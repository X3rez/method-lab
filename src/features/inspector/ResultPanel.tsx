import { useRef } from 'react'
import type { LanguageDefinition } from '@/core/types'
import { duration, enter, gsap, useGSAP } from '@/design/motion'
import type { Run } from '@/features/playground/state'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { changedCells, countLines, Heading } from './parts'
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

  return (
    <section ref={root} id="result" aria-labelledby="result-title" className="border-b p-5 max-md:p-4">
      <div role="status">
        {stale && (
          <p className="mb-3 border-l-2 border-mark pl-3 text-sm">{t('The code changed. Press Run to update this result.')}</p>
        )}
        <span className="sr-only">
          {!stale && (result.status === 'ok' ? t('Returned {value}', { value: shorten(language.format(result.returned), 300) }) : `${result.error.name}: ${result.error.message}`)}
        </span>
      </div>

      <div className={cn('space-y-5 transition-opacity', stale && 'opacity-50')}>
        {result.status === 'ok' ? (
          <div>
            <Heading id="result-title" title={t('Returned')} note={describeValue(result.returned, language)} />
            <ValueView value={result.returned} language={language} tone={result.returnedIsTarget ? 'plain' : 'fresh'} />
            {result.returnedIsTarget && (
              <p className="mt-2 text-sm text-muted">{Array.isArray(result.returned) ? t('This is the original array itself, not a copy.') : t('This is the original object itself, not a copy.')}</p>
            )}
          </div>
        ) : (
          <div>
            <Heading id="result-title" title={t('Error')} note={result.error.name} />
            <p className="border-l-2 border-mutate pl-3 font-mono text-sm [overflow-wrap:anywhere]">{result.error.message}</p>
            {result.error.explanation && <p className="mt-2 text-sm text-muted">{result.error.explanation}</p>}
          </div>
        )}

        {result.logs.length > 0 && (
          <div>
            <Heading title={t('Logged by the callback')} note={countLines(result.logs.length)} />
            <ol className="rounded-sm border bg-panel px-2.5 py-1.5 font-mono text-sm">
              {result.logs.slice(0, 60).map((values, index) => (
                <li key={index} data-cell className="[overflow-wrap:anywhere] whitespace-pre-wrap">{values.map(language.format).join(' ')}</li>
              ))}
              {result.logs.length > 60 && <li className="text-muted">{t('and {count} more', { count: result.logs.length - 60 })}</li>}
            </ol>
          </div>
        )}

        {result.mutated ? (
          <>
            <div>
              <Heading title={t('Original before')} note={describeValue(result.original, language)} />
              <ValueView value={result.original} language={language} />
            </div>
            <div>
              <Heading title={t('Original after')} note={t('Changed')} noteClass="text-mutate" />
              <ValueView value={result.targetAfter} language={language} tone={changedCells(result)} />
            </div>
          </>
        ) : (
          <div>
            <Heading title={t('Original')} note={result.stateChange ? t('Same contents') : method.mutates ? t('Unchanged this time') : t('Unchanged')} />
            <ValueView value={result.original} language={language} />
            {result.stateChange && <p className="mt-2 border-l-2 border-mutate pl-3 text-sm">{result.stateChange}</p>}
          </div>
        )}
      </div>
    </section>
  )
}
