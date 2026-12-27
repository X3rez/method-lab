import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { duration, enter, gsap, useGSAP } from '@/design/motion'
import { MethodExplorer } from '@/features/explorer/MethodExplorer'
import { Example, Explanation } from '@/features/inspector/Explanation'
import { ResultPanel } from '@/features/inspector/ResultPanel'
import { useLibrary } from '@/features/library/useLibrary'
import { Sidebar } from '@/features/sidebar/Sidebar'
import { defaultLanguage } from '@/languages/registry'
import { Visualizer } from '@/features/visualizers/Visualizer'
import { HintProvider } from '@/components/ui/hint'
import { cn } from '@/lib/cn'
import { isBoolean, load, save, useStoredState } from '@/lib/storage'
import { InputPanel } from './InputPanel'
import { MethodStage } from './MethodStage'
import { RunBar } from './RunBar'
import { isSession, restoreState, toSession } from './session'
import { listMethods, prepare, reduce } from './state'
import { readAddress, useAddress } from './useAddress'

/** Loads right after the page appears, so it never delays the first view. */
const SearchDialog = lazy(() => import('@/features/search/SearchDialog').then((module) => ({ default: module.SearchDialog })))

export function Playground() {
  const root = useRef<HTMLDivElement>(null)
  const [state, dispatch] = useReducer(reduce, defaultLanguage, (language) =>
    restoreState(language, load(`${language.id}:session`, isSession), readAddress()))
  const { language, method, parsed, run } = state
  const prepared = useMemo(() => prepare(state), [state])
  const type = language.types.find(({ id }) => id === state.typeId)!
  const methods = useMemo(() => listMethods(state), [state])
  const library = useLibrary(language)
  const [searching, setSearching] = useState(false)
  const [navCollapsed, setNavCollapsed] = useStoredState('nav-collapsed', isBoolean, false)
  const [methodsCollapsed, setMethodsCollapsed] = useStoredState('methods-collapsed', isBoolean, false)
  const select = (methodId: string) => {
    library.visit(methodId)
    dispatch({ type: 'open', target: methodId })
  }

  useAddress(state, (target) => dispatch({ type: 'open', target }))

  const session = toSession(state)
  const saved = JSON.stringify(session)
  useEffect(() => save(`${language.id}:session`, JSON.parse(saved)), [language, saved])

  useGSAP(() => {
    enter(gsap.utils.toArray('[data-enter]', root.current), { y: 6, stagger: 0.04, time: duration.slow })
  }, { scope: root })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const withModifier = event.ctrlKey || event.metaKey
      const isTyping = event.target instanceof HTMLElement && !!event.target.closest('input, textarea, [contenteditable="true"]')
      if (withModifier && event.key === 'Enter') dispatch({ type: 'run' })
      else if (withModifier && event.key.toLowerCase() === 'k') setSearching((open) => !open)
      else if (event.key === '/' && !withModifier && !isTyping) setSearching(true)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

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
    <HintProvider delayDuration={300} disableHoverableContent>
    <div
      ref={root} className="workspace min-h-dvh"
      data-nav={navCollapsed ? 'collapsed' : undefined} data-methods={methodsCollapsed ? 'collapsed' : undefined}
      data-solo={method ? undefined : ''}
    >
      <a
        href="#method-title"
        onClick={(event) => { event.preventDefault(); document.getElementById('method-title')?.focus() }}
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-sm bg-accent px-3 py-2 text-sm font-medium text-on-accent focus:translate-y-0"
      >
        Skip to the method
      </a>
      <Sidebar
        collapsed={navCollapsed} onToggle={() => setNavCollapsed(!navCollapsed)}
        language={language} types={language.types} activeTypeId={parsed.ok ? state.typeId : null}
        library={library} activeMethodId={method?.id ?? null}
        onOpenType={(typeId) => dispatch({ type: 'open', target: typeId })} onSelect={select} onSearch={() => setSearching(true)}
      />
      <main className="contents">
        <InputPanel
          source={state.source} parsed={parsed} types={language.types}
          onEdit={(source) => dispatch({ type: 'edit', source })}
          onLoad={(source) => dispatch({ type: 'load', source })}
        />
        {method ? (
          <>
            <MethodExplorer
              typeLabel={type.label} methods={methods} selected={method} disabled={disabled} onSelect={select}
              collapsed={methodsCollapsed} onToggle={() => setMethodsCollapsed(!methodsCollapsed)}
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
              id="inspector" data-enter aria-label="Result and explanation" inert={disabled}
              className={cn('relative min-w-0 transition-opacity md:[grid-area:result] lg:overflow-y-auto lg:border-l', disabled && 'opacity-40')}
            >
              {run && <ResultPanel run={run} language={language} stale={stale} />}
              <Explanation method={method} language={language} onSelect={select} />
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
            <h1 id="method-title" tabIndex={-1} className="outline-none text-xl font-semibold tracking-tight">{type.noMethods.title}</h1>
            {type.noMethods.body.map((text) => <p key={text} className="max-w-[60ch]">{text}</p>)}
            <Example example={type.noMethods.example} />
          </section>
        )}
      </main>
      <Suspense>
        <SearchDialog open={searching} onOpenChange={setSearching} language={language} library={library} onSelect={select} />
      </Suspense>
    </div>
    </HintProvider>
  )
}
