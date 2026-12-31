import { useEffect, useMemo, useRef, type Dispatch } from 'react'
import { MethodExplorer } from '@/features/explorer/MethodExplorer'
import { Example, Explanation } from '@/features/inspector/Explanation'
import { ResultPanel } from '@/features/inspector/ResultPanel'
import type { Library } from '@/features/library/useLibrary'
import { Visualizer } from '@/features/visualizers/Visualizer'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { InputPanel } from './InputPanel'
import { MethodStage } from './MethodStage'
import { RunBar } from './RunBar'
import { listMethods, prepare, type PlaygroundAction, type PlaygroundState } from './state'

interface PlaygroundProps {
  state: PlaygroundState
  dispatch: Dispatch<PlaygroundAction>
  library: Library
  onSelect: (methodId: string) => void
  onCompare: (a: string, b: string) => void
  methodsCollapsed: boolean
  onToggleMethods: () => void
}

export function Playground({ state, dispatch, library, onSelect, onCompare, methodsCollapsed, onToggleMethods }: PlaygroundProps) {
  const { language, method, parsed, run } = state
  const prepared = useMemo(() => prepare(state), [state])
  const type = language.types.find(({ id }) => id === state.typeId)!
  const methods = useMemo(() => listMethods(state), [state])

  // A newly chosen method starts at its beginning, wherever the page was scrolled.
  const previousMethod = useRef(method?.id)
  useEffect(() => {
    if (previousMethod.current === method?.id) return
    previousMethod.current = method?.id
    const stage = document.getElementById('stage')
    stage?.scrollTo({ top: 0 })
    document.getElementById('inspector')?.scrollTo({ top: 0 })
    if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView()
  }, [method?.id])

  const disabled = !parsed.ok
  const stale = prepared?.code !== run?.code

  return (
    <main className="contents">
      <InputPanel
        source={state.source} parsed={parsed} types={language.types}
        onEdit={(source) => dispatch({ type: 'edit', source })}
        onLoad={(source) => dispatch({ type: 'load', source })}
      />
      {method ? (
        <>
          <MethodExplorer
            typeLabel={type.label} methods={methods} selected={method} disabled={disabled} onSelect={onSelect}
            collapsed={methodsCollapsed} onToggle={onToggleMethods}
          />
          <MethodStage
            state={state} method={method} prepared={prepared}
            onChangeArguments={(drafts) => dispatch({ type: 'change-arguments', drafts })}
            onLoad={(source, methodId) => dispatch({ type: 'load', source, methodId })}
            onReset={() => dispatch({ type: 'reset-arguments' })}
            onRun={() => dispatch({ type: 'run' })}
            isFavorite={library.isFavorite(method.id)} onToggleFavorite={() => library.toggleFavorite(method.id)}
          >
            {run && <Visualizer run={run} language={language} stale={stale} />}
          </MethodStage>
          <aside
            id="inspector" data-enter aria-label={t('Result and explanation')} inert={disabled}
            className={cn('relative min-w-0 transition-opacity md:[grid-area:result] lg:overflow-y-auto lg:border-l', disabled && 'opacity-40')}
          >
            {run && <ResultPanel run={run} language={language} stale={stale} />}
            <Explanation method={method} language={language} onSelect={onSelect} onCompare={onCompare} />
          </aside>
          {run && <RunBar
            run={run} language={language} stale={stale} disabled={disabled || !prepared?.code}
            onRun={() => dispatch({ type: 'run' })}
          />}
        </>
      ) : type.noMethods && (
        <section
          inert={disabled}
          className={cn('relative space-y-4 p-5 transition-opacity max-md:p-4 md:[grid-column:methods/stage] md:[grid-row:methods] lg:overflow-y-auto', disabled && 'opacity-40')}
        >
          <h1 id="page-title" tabIndex={-1} className="outline-none text-xl font-semibold tracking-tight">{type.noMethods.title}</h1>
          {type.noMethods.body.map((text) => <p key={text} className="max-w-[60ch]">{text}</p>)}
          <Example example={type.noMethods.example} />
        </section>
      )}
    </main>
  )
}
