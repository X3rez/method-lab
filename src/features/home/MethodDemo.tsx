import { useMemo, useState } from 'react'
import { CodeBlock } from '@/components/editor/CodeBlock'
import { Prose } from '@/components/Prose'
import { Button } from '@/components/ui/button'
import { tryMethod, type Trial } from '@/core/engine/trial'
import type { LanguageDefinition } from '@/core/types'
import { displayName } from '@/features/explorer/Behavior'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { mapTrace } from './trace'
import { TraceStage } from './TraceStage'

/** Runs every method of the demo for real. */
export function runDemo(language: LanguageDefinition) {
  const parsed = language.parse(language.demo.source)
  if (!parsed.ok) return []
  return language.demo.runs.flatMap(({ methodId, args }) => {
    const method = language.methods.find(({ id }) => id === methodId)
    const trial = method && tryMethod(language, method, parsed.value, args)
    const trace = trial && mapTrace(trial, language)
    return trial && trace ? [{ trial, trace }] : []
  })
}

interface MethodDemoProps {
  language: LanguageDefinition
  onOpenTrial: (trial: Trial) => void
}

export function MethodDemo({ language, onOpenTrial }: MethodDemoProps) {
  const runs = useMemo(() => runDemo(language), [language])
  const [selected, setSelected] = useState(0)
  const run = runs[selected]
  if (!run) return null
  const { trial, trace } = run
  const { method, result, code } = trial

  return (
    <div className="grid gap-x-10 gap-y-6 md:grid-cols-[9rem_minmax(0,1fr)] desk:grid-cols-[8rem_minmax(0,1fr)_28.5rem]">
      <div role="group" aria-label={t('Method to run')} className="grid grid-cols-3 content-start gap-1 md:grid-cols-1">
        {runs.map(({ trial: { method: option } }, index) => (
          <button
            key={option.id} type="button" onClick={() => setSelected(index)} aria-pressed={index === selected}
            className={cn(
              'h-11 rounded-sm px-3 font-mono text-base transition-colors max-md:px-1 max-md:text-center md:h-10 md:text-left pointer-coarse:h-11',
              index === selected ? 'bg-accent font-medium text-on-accent' : 'text-muted hover:bg-hover hover:text-ink',
            )}
          >
            <span aria-hidden className={cn(index !== selected && 'opacity-60')}>.</span>{displayName(option)}
          </button>
        ))}
      </div>

      <div className="mx-auto w-full max-w-md min-w-0">
        <TraceStage key={method.id} trial={trial} trace={trace} language={language} />
      </div>

      <div className="flex min-w-0 flex-col gap-4 md:max-desk:col-span-2 desk:border-l desk:pl-10">
        <div aria-live="polite">
          <p className="min-h-12 text-lg text-pretty md:max-desk:min-h-0"><Prose>{method.content.what}</Prose></p>
          <p className={cn('mt-1 text-sm', result.mutated ? 'text-mutate' : 'text-muted')}>
            {result.mutated ? t('The original array changed.') : t('The original array stayed the same.')}
          </p>
        </div>
        {/* Room for the longest program, so nothing below moves. */}
        <div className="min-h-40 max-md:min-h-46"><CodeBlock code={code} className="text-sm" /></div>
        <Button variant="outline" className="self-start desk:mt-auto" onClick={() => onOpenTrial(trial)}>{t('Try it with your own values')}</Button>
      </div>
    </div>
  )
}
