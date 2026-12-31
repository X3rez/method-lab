import { expect, it } from 'vitest'
import { tryMethod } from '@/core/engine/trial'
import { factsOf, lookUp, partnerFor } from '@/features/compare/compare'
import { restoreState } from '@/features/playground/session'
import { reduce } from '@/features/playground/state'
import { javascript } from '@/languages/javascript'
import { addressOfRoute, comparable, readRoute } from './route'

const read = (address: string) => readRoute(javascript, address, () => 'undo')
const method = (id: string) => javascript.methods.find((candidate) => candidate.id === id)!

it('reads every view from its address and writes it back', () => {
  for (const address of ['', 'compare/array.find/array.filter', 'challenges/boxes']) expect(addressOfRoute(read(address))).toBe(address)
  expect(read('array.map')).toEqual({ view: 'playground' })
  expect(addressOfRoute(read('array.map'))).toBeNull()
  expect(read('')).toEqual({ view: 'home' })
})

it('opens a sensible start when the address is incomplete or wrong', () => {
  const first = { view: 'compare', pair: ['array.map', 'array.forEach'] }
  for (const address of ['compare', 'compare/array.map', 'compare/array.map/array.map', 'compare/array.map/string.trim', 'compare/x/y', 'compare/object.fromEntries/object.keys']) {
    expect(read(address), address).toEqual(first)
  }
  expect(read('challenges/nope')).toEqual({ view: 'challenges', challengeId: 'undo' })
})

it('compares every possible pair', () => {
  const methods = comparable(javascript)
  let pairs = 0
  for (const a of methods) {
    for (const b of methods) {
      if (a === b || a.typeId !== b.typeId) continue
      const { source, args } = lookUp(javascript, [a, b])
      const parsed = javascript.parse(source)
      if (!parsed.ok) throw new Error(source)
      const trials = [a, b].map((one, i) => tryMethod(javascript, one, parsed.value, args[i])!) as [NonNullable<ReturnType<typeof tryMethod>>, NonNullable<ReturnType<typeof tryMethod>>]
      expect(trials.every((trial) => trial?.asRequested), `${a.id} ${b.id}`).toBe(true)
      expect(factsOf(javascript, trials).length).toBeGreaterThanOrEqual(3)
      pairs += 1
    }
  }
  expect(pairs).toBeGreaterThan(1500)
})

it('keeps the arguments with their method when the order is swapped', () => {
  const straight = lookUp(javascript, [method('array.slice'), method('array.splice')])
  const swapped = lookUp(javascript, [method('array.splice'), method('array.slice')])
  expect(swapped.args).toEqual([...straight.args].reverse())
  // Looking a pair up must not reorder the catalog.
  expect(lookUp(javascript, [method('array.slice'), method('array.splice')])).toEqual(straight)
})

it('suggests a partner of the same type', () => {
  expect(partnerFor(javascript, method('string.replace'), method('array.map'))).toBe('string.replaceAll')
  expect(partnerFor(javascript, method('array.map'), method('array.filter'))).toBe('array.filter')
  for (const one of comparable(javascript)) expect(partnerFor(javascript, one, one)).not.toBe(one.id)
})

it('opens a run in the playground with the same arguments', () => {
  const trial = tryMethod(javascript, method('array.slice'), [1, 2, 3], { start: '1', end: false })!
  const state = reduce(restoreState(javascript, null, 'string.trim'), {
    type: 'try', source: javascript.format([1, 2, 3]), methodId: 'array.slice', drafts: trial.drafts,
  })
  expect(state.method?.id).toBe('array.slice')
  expect(state.run?.code).toBe(trial.code)
  expect(state.run?.result).toMatchObject({ returned: [2, 3] })
})
