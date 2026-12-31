import { useMemo, useRef, useState } from 'react'
import type { LanguageDefinition } from '@/core/types'
import { gsap, prefersReducedMotion, useGSAP } from '@/design/motion'
import type { Run } from '@/features/playground/state'
import { cn } from '@/lib/cn'
import { useStoredState } from '@/lib/storage'
import { t } from '@/i18n'
import { InputRow } from './InputRow'
import { createVisualization, narrate, summarize, type Visualization } from './model'
import { Outcome } from './Outcome'
import { StepTest } from './StepTest'
import { Transport } from './Transport'
import { isSpeed, useStepper, type Speed } from './useStepper'

interface VisualizerProps {
  run: Run
  language: LanguageDefinition
  stale: boolean
}

/** Replays a finished run one callback call at a time. Renders nothing for methods without a view. */
export function Visualizer({ run, language, stale }: VisualizerProps) {
  const [speed, setSpeed] = useStoredState<Speed>('speed', isSpeed, 1)
  const visual = useMemo(() => createVisualization(run, language), [run, language])
  if (!visual) return null
  return (
    <Player key={run.id} visual={visual} language={language} stale={stale} speed={speed} onSpeed={setSpeed} />
  )
}

/** When each part of a step happens, in seconds at normal speed. */
const timing = { test: 0.2, verdict: 0.6, move: 0.8 }

const MAX_TEXT = 28

interface PlayerProps {
  visual: Visualization
  language: LanguageDefinition
  stale: boolean
  speed: Speed
  onSpeed: (speed: Speed) => void
}

function Player({ visual, language, stale, speed, onSpeed }: PlayerProps) {
  const total = visual.steps.length
  const { watched, position, playing, goTo, toggle } = useStepper(total, speed)
  const [previous, setPrevious] = useState({ position, forward: false })
  // Only a single step forward tells a story. Jumps show their final state at once.
  if (previous.position !== position) setPrevious({ position, forward: position === previous.position + 1 })
  const animated = previous.forward && !prefersReducedMotion()

  const stage = useRef<HTMLDivElement>(null)
  const show = (value: unknown) => {
    const text = language.format(value).replace(/\s*\n\s*/g, ' ')
    return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1)}…` : text
  }
  const step = visual.steps[position - 1]

  useGSAP(() => {
    if (!animated || !stage.current) return
    const find = (selector: string) => stage.current!.querySelector<HTMLElement>(selector)
    const timeline = gsap.timeline().timeScale(speed)

    /** Moves a value from where it came from to where it now belongs. */
    const fly = (target: HTMLElement | null, from: HTMLElement | null, at: number) => {
      if (!target || !from) return
      const start = from.getBoundingClientRect()
      const end = target.getBoundingClientRect()
      timeline.fromTo(target,
        { x: start.left - end.left, y: start.top - end.top },
        { x: 0, y: 0, duration: 0.45, ease: 'power2.inOut' }, at)
      timeline.fromTo(target, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at)
    }

    const input = find(`[data-input="${step?.index}"]`)
    const filled = find('[data-filled]')
    if (filled) timeline.fromTo(filled, { opacity: 0 }, { opacity: 1, duration: 0.2 }, timing.test)
    fly(find('[data-fly="element"]'), input, timing.test)
    timeline.fromTo(gsap.utils.toArray('[data-verdict]', stage.current), { opacity: 0 }, { opacity: 1, duration: 0.2 }, timing.verdict)
    fly(find('[data-fly="result"]'), visual.kind === 'accumulate' ? find('[data-updated]') : input, timing.move)
  }, { scope: stage, dependencies: [position], revertOnUpdate: true })

  return (
    <section data-part aria-labelledby="visualizer-title" className={cn('transition-opacity', stale && 'opacity-50')}>
      <div className="flex min-h-8 items-center justify-between gap-3 pb-2">
        <h2 id="visualizer-title" className="text-sm font-medium">{t('Step by step')}</h2>
        {total > 0 && <span className="text-xs text-muted tabular-nums">{t('Step {position} of {total}', { position, total })}</span>}
      </div>
      <div className="@container rounded-md border bg-panel p-4">
        {total > 0 && <div ref={watched} className="mb-4"><Transport position={position} total={total} playing={playing} speed={speed} onToggle={toggle} onGoTo={goTo} onSpeed={onSpeed} /></div>}
        <div ref={stage} className="space-y-4">
          <InputRow visual={visual} position={position} show={show} revealDelay={animated ? timing.verdict / speed : 0} />
          {total > 0 && (
            <>
              <StepTest step={step} source={visual.steps[0]!.source} show={show} />
              <Outcome visual={visual} position={position} show={show} />
            </>
          )}
          <div aria-live={playing ? 'off' : 'polite'} className="min-h-11 max-w-[65ch] text-sm">
            <p data-verdict={step ? true : undefined}>{narrate(visual, position, show)}</p>
            {position === total && <p data-verdict className="text-muted">{summarize(visual, show)}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
