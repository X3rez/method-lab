import { describe, expect, it } from 'vitest'
import { createDrafts, draftForPreset, presetsFor } from '@/core/engine/arguments'
import { createState, reduce, type Run } from '@/features/playground/state'
import { javascript } from '@/languages/javascript'
import { createVisualization, isShortened, MAX_STEPS, narrate, outcomeAt, statusAt, summarize } from './model'

const show = javascript.format
const visualized = javascript.methods.filter((method) => method.visualizer)

function runMethod(source: string, methodId: string, change?: { presetId?: string; initial?: string | null }): Run | null {
  let state = createState({ language: javascript, source })
  state = reduce(state, { type: 'open', target: methodId })
  const method = state.method!
  const drafts = createDrafts(method, state.value)
  const param = method.params[0]!
  if (change?.presetId && param.kind === 'callback') {
    const preset = presetsFor(param, state.value).find(({ id }) => id === change.presetId)!
    drafts.callback = { kind: 'callback', enabled: true, presetId: preset.id, slots: draftForPreset(preset, state.value) }
  }
  if (change?.initial !== undefined) {
    drafts.initialValue = { kind: 'literal', enabled: change.initial !== null, source: change.initial ?? '' }
  }
  return reduce(reduce(state, { type: 'change-arguments', drafts }), { type: 'run' }).run
}

const visualize = (...args: Parameters<typeof runMethod>) => createVisualization(runMethod(...args)!, javascript)!

it('covers the methods the plan prioritized', () => {
  expect(visualized.map(({ name }) => name).sort()).toEqual(['every', 'filter', 'find', 'map', 'reduce', 'some'])
})

describe('the last frame always equals the real result', () => {
  const sources = [
    ...javascript.types.find(({ id }) => id === 'array')!.examples.map(({ source }) => source),
    '[5]', '[3, 1, 2]', '["", "a"]', `[${Array.from({ length: MAX_STEPS }, (_, i) => i).join(', ')}]`,
  ]
  for (const method of visualized) {
    it(method.name, () => {
      for (const source of sources) {
        const parsed = javascript.parse(source)
        const param = method.params[0]!
        if (!parsed.ok || param.kind !== 'callback') throw new Error('Bad test input')
        for (const { id } of presetsFor(param, parsed.value)) {
          for (const initial of method.name === 'reduce' ? [undefined, null] : [undefined]) {
            const run = runMethod(source, method.id, { presetId: id, initial })!
            if (run.result.status === 'error') {
              expect(createVisualization(run, javascript)).toBeNull()
              continue
            }
            const visual = createVisualization(run, javascript)!
            expect(outcomeAt(visual, visual.steps.length), `${method.name} ${source} ${id}`)
              .toEqual({ decided: true, value: run.result.returned })
            for (let position = 0; position <= visual.steps.length; position += 1) {
              expect(narrate(visual, position, show)).not.toMatch(/undefined\(|NaN\(/)
            }
          }
        }
      }
    })
  }
})

describe('steps', () => {
  it('fills in the real values', () => {
    const visual = visualize('[10, 20, 30, 40]', 'array.filter')
    expect(visual.steps.map(({ source, filled, returned }) => [source, filled, returned])).toEqual([
      ['number > 20', '10 > 20', false], ['number > 20', '20 > 20', false],
      ['number > 20', '30 > 20', true], ['number > 20', '40 > 20', true],
    ])
    expect(narrate(visual, 1, show)).toBe('The test gives false, so 10 is left out.')
    expect(narrate(visual, 3, show)).toBe('The test gives true, so 30 is kept.')
  })
  it('reads object properties and keeps text calls visible', () => {
    expect(visualize('[{ name: "Ada", age: 36 }]', 'array.filter').steps[0]).toMatchObject({ source: 'item.age >= 36', filled: '36 >= 36' })
    expect(visualize('["pear"]', 'array.map').steps[0]).toMatchObject({ filled: '"pear".toUpperCase()' })
  })
  it('shows where find() stops', () => {
    const visual = visualize('[10, 20, 30, 40]', 'array.find')
    expect(visual.steps).toHaveLength(3)
    expect([0, 1, 2, 3].map((i) => statusAt(visual, 3, i))).toEqual(['failed', 'failed', 'passed', 'skipped'])
    expect([0, 1, 2, 3].map((i) => statusAt(visual, 1, i))).toEqual(['failed', 'waiting', 'waiting', 'waiting'])
    expect(outcomeAt(visual, 2)).toEqual({ decided: false })
    expect(summarize(visual, show)).toBe('The answer was already known, so 1 element was never checked.')
  })
  it('tracks each accumulator', () => {
    const visual = visualize('[10, 20, 30]', 'array.reduce')
    expect(visual.steps.map(({ accumulator, element, returned }) => [accumulator, element, returned]))
      .toEqual([[0, 10, 10], [10, 20, 30], [30, 30, 60]])
  })
  it('starts from the first element without an initial value', () => {
    const visual = visualize('[10, 20, 30]', 'array.reduce', { initial: null })
    expect(visual).toMatchObject({ startsFromElement: true, steps: [{ index: 1 }, { index: 2 }] })
    expect(statusAt(visual, 0, 0)).toBe('start')
    expect(summarize(visual, show)).toBe('Finished. reduce() returns 60.')
  })
  it('explains runs without any callback call', () => {
    expect(narrate(visualize('[]', 'array.every'), 0, show)).toBe('The array is empty, so the callback never runs. every() returns true.')
    expect(narrate(visualize('[7]', 'array.reduce', { initial: null }), 0, show)).toMatch(/only one element.*returns 7/)
  })
  it('shortens long runs and says so', () => {
    const visual = visualize(`[${Array.from({ length: 100 }, (_, i) => i).join(', ')}]`, 'array.find')
    expect(visual.steps).toHaveLength(MAX_STEPS)
    expect(isShortened(visual)).toBe(true)
    expect(outcomeAt(visual, MAX_STEPS)).toEqual({ decided: false })
    expect(summarize(visual, show)).toBe('These are the first 24 of 51 steps. The others work the same way, and find() returns 50.')
  })
})
