import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { Trial } from '@/core/engine/trial'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { enter, gsap, useGSAP } from '@/design/motion'
import type { Progress } from '@/features/challenges/useProgress'
import { displayName } from '@/features/explorer/Behavior'
import { Mark } from '@/features/shell/Mark'
import type { View } from '@/features/shell/route'
import { MethodDemo } from './MethodDemo'

interface HomeViewProps {
  language: LanguageDefinition
  progress: Progress
  /** The method left open on an earlier visit. */
  unfinished: MethodDefinition | null
  onOpenView: (view: View) => void
  onOpenTrial: (trial: Trial) => void
}

export function HomeView({ language, progress, unfinished, onOpenView, onOpenTrial }: HomeViewProps) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(() => { enter(gsap.utils.toArray('[data-part]', root.current), { y: 8, stagger: 0.06 }) }, { scope: root })

  const total = language.challenges.length
  const views = [
    {
      id: 'playground', label: 'Playground', note: `${language.methods.length} methods`,
      text: 'Write a value, choose a method and see the code, the result and what changed.',
    },
    {
      id: 'compare', label: 'Compare', note: `${language.comparisons.length} pairs`,
      text: 'Run two methods on the same value and see exactly where they differ.',
    },
    {
      id: 'challenges', label: 'Challenges', note: progress.total > 0 ? `${progress.total} of ${total} solved` : `${total} problems`,
      text: 'Read a small problem and pick the method that solves it best.',
    },
  ] as const
  const width = 'mx-auto max-w-7xl px-4 md:px-8'

  return (
    <div ref={root} className="flex min-h-dvh flex-col">
      <header className={`${width} w-full pt-5`}>
        <p className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Mark /> MethodLab</p>
      </header>

      <main className="flex grow flex-col">
        <div data-part className={`${width} grid w-full items-end gap-x-10 gap-y-5 pt-10 pb-8 md:pt-12 lg:grid-cols-[minmax(0,1fr)_auto]`}>
          <div>
            <h1 id="page-title" tabIndex={-1} className="max-w-[16ch] text-display font-semibold text-balance outline-none">See what a method really does</h1>
            <p className="mt-4 max-w-[52ch] text-lg text-pretty text-muted">
              Every {language.label} method here runs for real, on values you write yourself. Start with one of these.
            </p>
          </div>
          <Button variant="primary" className="h-11 justify-self-start px-5 text-base max-md:h-12" onClick={() => onOpenView('playground')}>
            {unfinished ? <>Continue with <code>{displayName(unfinished)}</code></> : 'Open the playground'}
            <ArrowRight aria-hidden />
          </Button>
        </div>

        <section data-part aria-label="Try a method" className="border-y bg-panel py-8 max-md:py-6">
          <div className={width}><MethodDemo language={language} onOpenTrial={onOpenTrial} /></div>
        </section>

        <nav data-part aria-label="Views" className={`${width} w-full py-4 md:py-6`}>
          <ul className="grid md:grid-cols-3 md:gap-x-10 max-md:divide-y">
            {views.map(({ id, label, note, text }) => (
              <li key={id}>
                <button
                  type="button" onClick={() => onOpenView(id)}
                  className="group flex h-full w-full flex-col rounded-md py-4 text-left transition-colors md:-mx-4 md:w-[calc(100%+2rem)] md:px-4 md:hover:bg-panel"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="flex items-center gap-2 text-lg font-medium">
                      {label}<ArrowRight aria-hidden className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                    </span>
                    <span className="text-xs text-muted">{note}</span>
                  </span>
                  <span className="mt-1 block max-w-[44ch] text-pretty text-muted">{text}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className={`${width} w-full pb-6 text-sm text-muted`}>Everything runs in your browser. Nothing you write is sent anywhere.</footer>
    </div>
  )
}
