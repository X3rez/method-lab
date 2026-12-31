import type { LanguageDefinition, MethodDefinition, VisualizerKind } from '@/core/types'
import type { Run } from '@/features/playground/state'
import { t } from '@/i18n'

/** Longer runs would take minutes to watch, and every step works the same way. */
export const MAX_STEPS = 24

export interface VisualStep {
  index: number
  element: unknown
  accumulator: unknown
  returned: unknown
  /** The callback body as written, and with this step's values filled in. */
  source: string
  filled: string
}

export interface Visualization {
  kind: VisualizerKind
  method: MethodDefinition
  /** Elements on screen. */
  input: unknown[]
  inputLength: number
  /** Steps on screen, taken from the recorded callback calls. */
  steps: VisualStep[]
  totalSteps: number
  returned: unknown
  /** Accumulate only: the first element became the accumulator. */
  startsFromElement: boolean
}

export type CellStatus = 'waiting' | 'passed' | 'failed' | 'done' | 'start' | 'skipped'

export function createVisualization({ method, operation, result }: Pick<Run, 'method' | 'operation' | 'result'>, language: LanguageDefinition): Visualization | null {
  const { target } = operation
  if (!method.visualizer || result.status !== 'ok' || !Array.isArray(target)) return null
  return {
    kind: method.visualizer,
    method,
    input: target.slice(0, MAX_STEPS),
    inputLength: target.length,
    steps: result.trace.slice(0, MAX_STEPS).flatMap((step) =>
      step.index === null || step.index >= MAX_STEPS ? [] : [{
        index: step.index,
        element: step.args.element,
        accumulator: step.args.accumulator,
        returned: step.returned,
        ...language.describeStep(operation, step),
      }]),
    totalSteps: result.trace.length,
    returned: result.returned,
    startsFromElement: method.visualizer === 'accumulate' && operation.args.length < 2,
  }
}

/** Whether steps were left out to keep the animation short. */
export const isShortened = ({ steps, totalSteps }: Visualization) => steps.length < totalSteps

const isFinished = (visual: Visualization, position: number) =>
  position >= visual.steps.length && !isShortened(visual)

/** How an input element looks after `position` steps. */
export function statusAt(visual: Visualization, position: number, index: number): CellStatus {
  if (visual.startsFromElement && index === 0) return 'start'
  const step = visual.steps.slice(0, position).find((candidate) => candidate.index === index)
  if (!step) return isFinished(visual, position) ? 'skipped' : 'waiting'
  if (visual.kind === 'transform' || visual.kind === 'accumulate') return 'done'
  return step.returned ? 'passed' : 'failed'
}

/** What the method would return, worked out only from the steps shown so far. */
export function outcomeAt(visual: Visualization, position: number): { decided: boolean; value?: unknown } {
  const seen = visual.steps.slice(0, position)
  const finished = isFinished(visual, position)
  if (visual.kind === 'transform') return { decided: finished, value: seen.map((step) => step.returned) }
  if (visual.kind === 'select') {
    return { decided: finished, value: seen.filter((step) => step.returned).map((step) => step.element) }
  }
  if (visual.kind === 'accumulate') {
    const last = seen.at(-1)
    return { decided: finished, value: last ? last.returned : visual.steps[0]?.accumulator ?? visual.returned }
  }
  const { name } = visual.method
  // every() is decided by the first failure, find() and some() by the first match.
  const deciding = seen.find((step) => Boolean(step.returned) !== (name === 'every'))
  if (deciding) return { decided: true, value: name === 'find' ? deciding.element : name === 'some' }
  if (!finished) return { decided: false }
  return { decided: true, value: name === 'find' ? undefined : name === 'every' }
}

/** One sentence about the step that just happened. */
export function narrate(visual: Visualization, position: number, show: (value: unknown) => string): string {
  const { method, steps } = visual
  const call = `${method.name}()`
  const step = steps[position - 1]
  if (!step) {
    if (steps.length === 0) return explainNoSteps(visual, show)
    if (visual.startsFromElement) return t('There is no initial value, so {call} starts with the first element, {element}.', { call, element: show(visual.input[0]) })
    if (visual.kind === 'accumulate') return t('The accumulator starts as {value}, the initial value.', { value: show(steps[0]!.accumulator) })
    return t('{call} will visit the elements one by one, starting on the left.', { call })
  }
  const element = show(step.element)
  const result = show(step.returned)
  if (visual.kind === 'transform') return t('{element} becomes {result} in the new array.', { element, result })
  if (visual.kind === 'accumulate') return t('The callback returns {result}, which becomes the new accumulator.', { result })
  if (visual.kind === 'select') {
    return step.returned
      ? t('The test gives {result}, so {element} is kept.', { result, element })
      : t('The test gives {result}, so {element} is left out.', { result, element })
  }
  if (method.name === 'every') {
    return step.returned
      ? t('The test gives {result}, so {call} keeps checking.', { result, call })
      : t('The test gives {result}, so {call} stops and returns {value}.', { result, call, value: 'false' })
  }
  if (!step.returned) return t('The test gives {result}, so {call} keeps looking.', { result, call })
  return t('The test gives {result}, so {call} stops and returns {value}.', { result, call, value: method.name === 'find' ? element : 'true' })
}

function explainNoSteps(visual: Visualization, show: (value: unknown) => string): string {
  const call = `${visual.method.name}()`
  const returned = show(visual.returned)
  return visual.inputLength === 0
    ? t('The array is empty, so the callback never runs. {call} returns {returned}.', { call, returned })
    : t('There is only one element and no initial value, so the callback never runs. {call} returns {returned}.', { call, returned })
}

/** What to take away once the last step has been shown. */
export function summarize(visual: Visualization, show: (value: unknown) => string): string {
  const { method, steps, totalSteps, inputLength } = visual
  if (steps.length === 0) return ''
  const returned = show(visual.returned)
  const call = `${method.name}()`
  if (isShortened(visual)) {
    return t('These are the first {count} of {total} steps. The others work the same way, and {call} returns {returned}.', { count: steps.length, total: totalSteps, call, returned })
  }
  const unvisited = inputLength - totalSteps - (visual.startsFromElement ? 1 : 0)
  if (unvisited > 0) {
    return unvisited === 1
      ? t('The answer was already known, so 1 element was never checked.')
      : t('The answer was already known, so {count} elements were never checked.', { count: unvisited })
  }
  if (visual.kind === 'search') return t('Every element was checked. {call} returns {returned}.', { call, returned })
  return t('Finished. {call} returns {returned}.', { call, returned })
}
