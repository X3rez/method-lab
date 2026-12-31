import { lazy, Suspense, useEffect, useReducer, useRef, useState, type RefObject } from 'react'
import { HintProvider } from '@/components/ui/hint'
import type { Trial } from '@/core/engine/trial'
import { duration, enter, gsap, useGSAP } from '@/design/motion'
import { useProgress } from '@/features/challenges/useProgress'
import { displayName } from '@/features/explorer/Behavior'
import { HomeView } from '@/features/home/HomeView'
import { useLibrary } from '@/features/library/useLibrary'
import { Playground } from '@/features/playground/Playground'
import { addressOf, isSession, restoreState, toSession } from '@/features/playground/session'
import { reduce } from '@/features/playground/state'
import { Sidebar } from '@/features/sidebar/Sidebar'
import { currentLanguage } from '@/languages/registry'
import { isBoolean, load, save, useStoredState } from '@/lib/storage'
import { t } from '@/i18n'
import { addressOfRoute, readRoute } from './route'
import { readAddress, useAddress } from './useAddress'

/** Loads right after the page appears, so it never delays the first view. */
const SearchDialog = lazy(() => import('@/features/search/SearchDialog').then((module) => ({ default: module.SearchDialog })))
const CompareView = lazy(() => import('@/features/compare/CompareView').then((module) => ({ default: module.CompareView })))
const ChallengeView = lazy(() => import('@/features/challenges/ChallengeView').then((module) => ({ default: module.ChallengeView })))

const focusHeading = () => document.getElementById('page-title')?.focus({ preventScroll: true })

/** Sits beside a view that may still be loading, so it runs once the title exists. */
function FocusTitleAfterHome({ seenHome }: { seenHome: RefObject<boolean> }) {
  useEffect(() => { if (seenHome.current) focusHeading() }, [seenHome])
  return null
}

export function App() {
  const root = useRef<HTMLDivElement>(null)
  const [state, dispatch] = useReducer(reduce, null, () => {
    const language = currentLanguage()
    return restoreState(language, load(`${language.id}:session`, isSession), readAddress())
  })
  const { language, method } = state
  const library = useLibrary(language)
  const progress = useProgress(language)
  const [route, setRoute] = useState(() => readRoute(language, readAddress(), progress.nextId))
  const { view } = route
  const [searching, setSearching] = useState(false)
  const [navCollapsed, setNavCollapsed] = useStoredState('nav-collapsed', isBoolean, false)
  const [methodsCollapsed, setMethodsCollapsed] = useStoredState('methods-collapsed', isBoolean, false)

  /** Opens anything that has an address: a view, a type or a method. */
  const go = (address: string) => {
    const next = readRoute(language, address, progress.nextId)
    setRoute(next)
    if (next.view === 'playground') dispatch({ type: 'open', target: address })
  }
  const select = (methodId: string) => {
    library.visit(methodId)
    go(methodId)
  }
  const openTrial = ({ method: { id }, operation, drafts }: Trial) => {
    library.visit(id)
    setRoute({ view: 'playground' })
    dispatch({ type: 'try', source: language.format(operation.target), methodId: id, drafts })
  }

  const nameOf = (id: string) => displayName(language.methods.find((candidate) => candidate.id === id)!)
  const title = route.view === 'home' ? null
    : route.view === 'compare' ? t('{a} and {b}', { a: nameOf(route.pair[0]), b: nameOf(route.pair[1]) })
    : route.view === 'challenges' ? language.challenges.find(({ id }) => id === route.challengeId)!.title
    : method ? displayName(method) : language.types.find(({ id }) => id === state.typeId)!.label
  useAddress(addressOfRoute(route) ?? addressOf(state), title, go)

  const saved = JSON.stringify(toSession(state))
  useEffect(() => save(`${language.id}:session`, JSON.parse(saved)), [language, saved])

  const isHome = view === 'home'
  useGSAP(() => {
    if (!isHome) enter(gsap.utils.toArray('[data-enter]', root.current), { y: 6, stagger: 0.04, time: duration.slow })
  }, { scope: root, dependencies: [isHome] })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const withModifier = event.ctrlKey || event.metaKey
      const isTyping = event.target instanceof HTMLElement && !!event.target.closest('input, textarea, [contenteditable="true"]')
      if (withModifier && event.key === 'Enter' && view === 'playground') dispatch({ type: 'run' })
      else if (withModifier && event.key.toLowerCase() === 'k') setSearching((open) => !open)
      else if (event.key === '/' && !withModifier && !isTyping) setSearching(true)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [view])

  // Every view starts at its top. The home page replaces everything, so focus moves along with it.
  const previousView = useRef(view)
  const seenHome = useRef(isHome)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (previousView.current !== view && view === 'home') focusHeading()
    if (view === 'home') seenHome.current = true
    previousView.current = view
  }, [view])

  return (
    <HintProvider delayDuration={300} disableHoverableContent>
      {view === 'home' ? (
        <HomeView
          language={language} progress={progress} unfinished={library.recent.length > 0 ? method : null}
          onOpenView={go} onOpenTrial={openTrial}
        />
      ) : (
        <div
          ref={root} className="workspace min-h-dvh"
          data-nav={navCollapsed ? 'collapsed' : undefined} data-methods={methodsCollapsed ? 'collapsed' : undefined}
          data-solo={method ? undefined : ''} data-page={view === 'playground' ? undefined : ''}
        >
          <a
            href="#page-title"
            onClick={(event) => { event.preventDefault(); document.getElementById('page-title')?.focus() }}
            className="fixed top-2 left-2 z-50 -translate-y-16 rounded-sm bg-accent px-3 py-2 text-sm font-medium text-on-accent focus:translate-y-0"
          >
            {t('Skip to content')}
          </a>
          <Sidebar
            collapsed={navCollapsed} onToggle={() => setNavCollapsed(!navCollapsed)}
            language={language} view={view} onOpenView={go} onHome={() => go('')}
            activeTypeId={view === 'playground' && state.parsed.ok ? state.typeId : null}
            library={library} activeMethodId={view === 'playground' ? method?.id ?? null : null}
            onOpenType={go} onSelect={select} onSearch={() => setSearching(true)}
          />
          <Suspense fallback={<main />}>
            <FocusTitleAfterHome seenHome={seenHome} />
            {route.view === 'playground' && (
              <Playground
                state={state} dispatch={dispatch} library={library} onSelect={select}
                onCompare={(a, b) => go(`compare/${a}/${b}`)}
                methodsCollapsed={methodsCollapsed} onToggleMethods={() => setMethodsCollapsed(!methodsCollapsed)}
              />
            )}
            {route.view === 'compare' && (
              <CompareView
                language={language} pair={route.pair} onOpenTrial={openTrial}
                onChange={([a, b]) => go(`compare/${a}/${b}`)}
              />
            )}
            {route.view === 'challenges' && (
              <ChallengeView
                language={language} challengeId={route.challengeId} progress={progress} onOpenTrial={openTrial}
                onOpen={(id) => go(`challenges/${id}`)} onCompare={(a, b) => go(`compare/${a}/${b}`)}
              />
            )}
          </Suspense>
        </div>
      )}
      <Suspense>
        <SearchDialog
          open={searching} onOpenChange={setSearching} language={language} library={library}
          onSelect={select} onPicked={focusHeading}
        />
      </Suspense>
    </HintProvider>
  )
}
