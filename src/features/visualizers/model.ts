import type { LanguageDefinition, MethodDefinition, VisualizerKind } from '@/core/types'
import type { Run } from '@/features/playground/state'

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
    if (visual.startsFromElement) return `There is no initial value, so ${call} starts with the first element, ${show(visual.input[0])}.`
    if (visual.kind === 'accumulate') return `The accumulator starts as ${show(steps[0]!.accumulator)}, the initial value.`
    return `${call} will visit the elements one by one, starting on the left.`
  }
  const element = show(step.element)
  const check = `The test gives ${show(step.returned)}`
  if (visual.kind === 'transform') return `${element} becomes ${show(step.returned)} in the new array.`
  if (visual.kind === 'accumulate') return `The callback returns ${show(step.returned)}, which becomes the new accumulator.`
  if (visual.kind === 'select') return `${check}, so ${element} is ${step.returned ? 'kept' : 'left out'}.`
  if (method.name === 'every') {
    return step.returned ? `${check}, so ${call} keeps checking.` : `${check}, so ${call} stops and returns false.`
  }
  if (!step.returned) return `${check}, so ${call} keeps looking.`
  return `${check}, so ${call} stops and returns ${method.name === 'find' ? element : 'true'}.`
}

function explainNoSteps(visual: Visualization, show: (value: unknown) => string): string {
  const call = `${visual.method.name}()`
  const returned = show(visual.returned)
  return visual.inputLength === 0
    ? `The array is empty, so the callback never runs. ${call} returns ${returned}.`
    : `There is only one element and no initial value, so the callback never runs. ${call} returns ${returned}.`
}

/** What to take away once the last step has been shown. */
export function summarize(visual: Visualization, show: (value: unknown) => string): string {
  const { method, steps, totalSteps, inputLength } = visual
  if (steps.length === 0) return ''
  const returned = show(visual.returned)
  if (isShortened(visual)) {
    return `These are the first ${steps.length} of ${totalSteps} steps. The others work the same way, and ${method.name}() returns ${returned}.`
  }
  const unvisited = inputLength - totalSteps - (visual.startsFromElement ? 1 : 0)
  if (unvisited > 0) {
    return `The answer was already known, so ${unvisited} ${unvisited === 1 ? 'element was' : 'elements were'} never checked.`
  }
  if (visual.kind === 'search') return `Every element was checked. ${method.name}() returns ${returned}.`
  return `Finished. ${method.name}() returns ${returned}.`
}
