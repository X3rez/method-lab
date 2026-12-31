import { Play } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { LanguageDefinition } from '@/core/types'
import { duration, enter, prefersReducedMotion, useGSAP } from '@/design/motion'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import type { Run } from './state'

interface RunBarProps {
  run: Run
  language: LanguageDefinition
  stale: boolean
  disabled: boolean
  onRun: () => void
}

/** Phones and tablets: keeps Run and the latest result in reach wherever the page is scrolled. */
export function RunBar({ run, language, stale, disabled, onRun }: RunBarProps) {
  const summary = useRef<HTMLElement>(null)
  const { result } = run
  const text = result.status === 'ok' ? language.format(result.returned).slice(0, 300).replace(/\s*\n\s*/g, ' ') : result.error.message

  useGSAP(() => enter(summary.current, { time: duration.fast }), { dependencies: [run.id] })

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex h-(--bar-height) items-center gap-3 border-t bg-raised pr-3 pb-[env(safe-area-inset-bottom)] pl-4 lg:hidden">
      <button
        type="button" className="h-full min-w-0 flex-1 text-left -outline-offset-2"
        onClick={() => document.getElementById('result')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
      >
        <span className="block text-xs text-muted">
          {stale ? t('Changed. Press Run to update') : result.status === 'ok' ? t('Returned') : result.error.name}
        </span>
        <code ref={summary} className={cn('block truncate text-sm', stale ? 'text-muted' : result.status === 'ok' ? 'text-fresh' : 'text-mutate')}>
          {text}
        </code>
        <span className="sr-only">. {t('Go to the result')}</span>
      </button>
      <Button variant="primary" className="h-11 px-5 max-md:h-11" disabled={disabled} onClick={onRun}>
        <Play aria-hidden fill="currentColor" /> {t('Run')}
      </Button>
    </div>
  )
}
