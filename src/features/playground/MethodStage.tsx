import { Play, RotateCcw, Star } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Prose } from '@/components/Prose'
import { CopyButton } from '@/components/CopyButton'
import { CodeBlock } from '@/components/editor/CodeBlock'
import { Button } from '@/components/ui/button'
import type { ArgumentDrafts } from '@/core/engine/arguments'
import type { MethodDefinition } from '@/core/types'
import { enter, gsap, useGSAP } from '@/design/motion'
import { describeBehavior, describeKind, displayName } from '@/features/explorer/Behavior'
import { cn } from '@/lib/cn'
import { isMac } from '@/lib/platform'
import { t } from '@/i18n'
import { ArgumentControls } from './ArgumentControls'
import type { PlaygroundState, Preparation } from './state'

interface MethodStageProps {
  state: PlaygroundState
  method: MethodDefinition
  /** Null when the method cannot take the current value. */
  prepared: Preparation | null
  onChangeArguments: (drafts: ArgumentDrafts) => void
  onLoad: (source: string, methodId: string) => void
  onReset: () => void
  onRun: () => void
  isFavorite: boolean
  onToggleFavorite: () => void
  /** Shown below the code. */
  children?: ReactNode
}

export function MethodStage({ state, method, prepared, onChangeArguments, onLoad, onReset, onRun, isFavorite, onToggleFavorite, children }: MethodStageProps) {
  const root = useRef<HTMLElement>(null)
  const { label, Icon, className } = describeBehavior(method)

  useGSAP(() => {
    enter(gsap.utils.toArray('[data-part]', root.current), { stagger: 0.03 })
  }, { scope: root, dependencies: [method.id] })

  return (
    <section ref={root} id="stage" data-enter aria-labelledby="page-title" inert={!state.parsed.ok} className={cn('relative min-w-0 border-b transition-opacity md:[grid-area:stage] lg:overflow-y-auto lg:border-b-0', !state.parsed.ok && 'opacity-40')}>
      <div className="max-w-5xl space-y-5 p-5 max-md:p-4">
        <header data-part>
          <div className="flex items-start justify-between gap-3">
            {/* Focused after a search, so keyboard and screen reader users land here. */}
            <h1 id="page-title" tabIndex={-1} className="min-w-0 font-mono text-xl font-semibold tracking-tight break-words outline-none">{displayName(method)}</h1>
            <Button size="small" className="-mt-0.5" aria-pressed={isFavorite} onClick={onToggleFavorite}>
              <Star aria-hidden fill={isFavorite ? 'currentColor' : 'none'} className={cn(isFavorite && 'text-mark')} /> {t('Favorite')}
            </Button>
          </div>
          <p className="mt-1 max-w-[60ch] text-pretty"><Prose>{method.content.what}</Prose></p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className={cn('inline-flex items-center gap-1.5', className)}><Icon aria-hidden className="size-3.5" />{label}</span>
            <span className="text-muted">{describeKind(method)}</span>
            <code className="text-muted">{method.syntax}</code>
          </p>
          {!state.language.supports(method) && (
            <p className="mt-3 border-l-2 border-mutate pl-3 text-sm">{t('This browser does not have this method yet. Update it to run the example.')}</p>
          )}
        </header>

        {!prepared && method.requires && (
          <div data-part className="border-l-2 border-mark pl-4">
            <p className="max-w-[60ch]"><Prose>{method.requires.message}</Prose></p>
            <Button variant="primary" className="mt-3" onClick={() => onLoad(method.requires!.suggestion.source(state.value), method.id)}>
              {method.requires.suggestion.label}
            </Button>
          </div>
        )}

        {prepared && method.params.length > 0 && (
          <div data-part>
            <div className="flex min-h-8 items-center justify-between">
              <h2 className="text-sm font-medium">{t('Arguments')}</h2>
              {state.touched && <Button size="small" onClick={onReset}><RotateCcw aria-hidden /> {t('Reset')}</Button>}
            </div>
            <ArgumentControls
              params={method.params} drafts={state.drafts} target={state.value}
              errors={prepared.resolved.ok ? {} : prepared.resolved.errors} onChange={onChangeArguments} onSubmit={onRun}
            />
          </div>
        )}

        {prepared && <div data-part>
          <div className="flex min-h-8 items-center gap-1 pb-2">
            <h2 className="mr-auto text-sm font-medium">{t('Code')}</h2>
            {prepared.code && <CopyButton text={prepared.code} label={t('Copy the code')} />}
            <Button variant="primary" className="max-lg:hidden" onClick={onRun} disabled={!prepared.code || !state.parsed.ok} aria-keyshortcuts="Control+Enter Meta+Enter">
              <Play aria-hidden fill="currentColor" /> {t('Run')}
              <kbd className="font-sans text-xs font-normal opacity-75">{isMac ? '⌘ ↵' : 'Ctrl ↵'}</kbd>
            </Button>
          </div>
          <div className="rounded-md border bg-panel p-4">
            {prepared.code
              ? <CodeBlock code={prepared.code} />
              : <p className="text-sm text-muted">{t('Correct the highlighted argument to see the code.')}</p>}
          </div>
        </div>}

        {children}
      </div>
    </section>
  )
}
