import type { Trial } from '@/core/engine/trial'
import type { LanguageDefinition } from '@/core/types'
import { createVisualization, statusAt } from '@/features/visualizers/model'
import { msg } from '@/i18n'

export interface Link {
  /** Position in the original array. */
  from: number
  /** Position in the result. */
  to: number
}

export interface TraceMap {
  input: unknown[]
  /** Why an element does not lead to the result, or null when it does. */
  notes: (string | null)[]
  output: unknown[]
  /** False when the method gives back a single value. */
  isList: boolean
  links: Link[]
}

/** Connects every part of a result to the elements it came from, using the recorded run. */
export function mapTrace(trial: Trial, language: LanguageDefinition): TraceMap | null {
  const { result, operation } = trial
  if (result.status !== 'ok' || !Array.isArray(operation.target)) return null
  // The engine works on a copy, so this is the value before the run.
  const input: unknown[] = operation.target
  const isList = Array.isArray(result.returned)
  const output = isList ? (result.returned as unknown[]) : [result.returned]
  const map = (links: Link[], noteFor: (index: number) => string) => ({
    input, output, isList, links,
    notes: input.map((_, index) => (links.some(({ from }) => from === index) ? null : noteFor(index))),
  })

  const visual = createVisualization(trial, language)
  // Methods that only rearrange: each value is found again at its new place.
  if (!visual) return map(output.flatMap((value, to) => (input.includes(value) ? [{ from: input.indexOf(value), to }] : [])), () => msg('left out'))

  const { kind, steps } = visual
  if (kind === 'transform') return map(steps.map(({ index }) => ({ from: index, to: index })), () => msg('skipped'))
  if (kind === 'accumulate') return map(input.map((_, from) => ({ from, to: 0 })), () => msg('skipped'))
  if (kind === 'select') return map(steps.filter(({ returned }) => returned).map(({ index }, to) => ({ from: index, to })), () => msg('left out'))
  const match = steps.find(({ returned }) => returned)
  return map(match ? [{ from: match.index, to: 0 }] : [], (index) =>
    statusAt(visual, steps.length, index) === 'skipped' ? msg('not checked') : msg('no match'))
}
