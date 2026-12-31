import { ArrowRight } from 'lucide-react'
import { CodeBlock } from '@/components/editor/CodeBlock'
import { t } from '@/i18n'
import type { VisualStep } from './model'

interface StepTestProps {
  step: VisualStep | undefined
  /** Shown before the first step. */
  source: string
  show: (value: unknown) => string
}

/** The callback at work: as written, with real values, and what it gives. */
export function StepTest({ step, source, show }: StepTestProps) {
  const result = step && show(step.returned)
  return (
    <div className="border-y py-3">
      <p className="mb-1 text-xs text-muted">{t('Callback')}</p>
      <CodeBlock code={source} />
      <div className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-base">
        {step && result !== undefined ? (
          <>
            {step.filled !== result && (
              <>
                <span data-filled className="min-w-0 [overflow-wrap:anywhere]"><CodeBlock code={step.filled} /></span>
                <ArrowRight aria-hidden data-verdict className="size-3.5 shrink-0 text-muted" />
              </>
            )}
            <span data-verdict className="min-w-0 font-semibold [overflow-wrap:anywhere]">{result}</span>
          </>
        ) : <span className="font-sans text-sm text-muted">{t('Waiting for the first element')}</span>}
      </div>
    </div>
  )
}
