import { describe, expect, it } from 'vitest'
import { tryMethod, type Trial } from '@/core/engine/trial'
import { judge, optionsOf, readValue } from '@/features/challenges/judge'
import { javascript } from '.'
import { printValue } from './codegen/value'
import { runForReal } from './testing/runForReal'

const find = (id: string) => {
  const method = javascript.methods.find((candidate) => candidate.id === id)
  if (!method) throw new Error(`Unknown method ${id}`)
  return method
}

/** The shown code must print the shown result when it runs as real JavaScript. */
function expectHonest({ code, result, method, asRequested }: Trial) {
  expect(asRequested, code).toBe(true)
  if (result.status === 'error') throw new Error(result.error.message)
  const expected = [...result.logs.map((values) => values.map((value) => printValue(value)).join(' ')), printValue(result.returned)]
  if (method.mutates) expected.push(printValue(result.targetAfter))
  expect(runForReal(code), code).toEqual(expected)
}

describe('comparisons', () => {
  it('run as written', () => {
    const seen = new Set<string>()
    for (const { methodIds, source, args } of javascript.comparisons) {
      const [a, b] = methodIds.map(find)
      expect(a!.typeId).toBe(b!.typeId)
      seen.add([...methodIds].sort().join())
      methodIds.forEach((id, i) => expectHonest(tryMethod(javascript, find(id), readValue(javascript, source), args?.[i])!))
    }
    expect(seen.size).toBe(javascript.comparisons.length)
  })

  // Written out so the explanations can be checked against real results.
  it('show the difference they describe', () => {
    const outcomes = javascript.comparisons.map(({ methodIds, source, args }) => methodIds.map((id, i) => {
      const { result } = tryMethod(javascript, find(id), readValue(javascript, source), args?.[i])!
      return `${id} → ${result.status === 'ok' ? printValue(result.returned) : 'error'}${result.mutated ? `, original ${printValue(result.targetAfter)}` : ''}${result.trace.length ? `, ${result.trace.length} calls` : ''}`
    }).join(' | '))
    expect(outcomes).toMatchSnapshot()
  })
})

it('home page demo runs as written', () => {
  const { source, runs } = javascript.demo
  for (const { methodId, args } of runs) expectHonest(tryMethod(javascript, find(methodId), readValue(javascript, source), args)!)
})

describe('challenges', () => {
  it('have unique ids and four choices of the same type', () => {
    expect(new Set(javascript.challenges.map(({ id }) => id)).size).toBe(javascript.challenges.length)
    for (const challenge of javascript.challenges) {
      const options = optionsOf(javascript, challenge)
      expect(options, challenge.id).toHaveLength(4)
      expect(Object.keys(challenge.others)).not.toContain(challenge.answerId)
      expect(new Set(options.map(({ typeId }) => typeId)).size, challenge.id).toBe(1)
    }
  })

  it.each(javascript.challenges.map((challenge) => [challenge.id, challenge] as const))('%s has a right answer', (_, challenge) => {
    const attempt = judge(javascript, challenge, challenge.answerId)
    expect(attempt.works).toBe(true)
    expectHonest(attempt.trial)
    for (const id of Object.keys(challenge.others)) expectHonest(judge(javascript, challenge, id).trial)
  })

  it('only lists these as working but less fitting', () => {
    const alsoWork = javascript.challenges.flatMap((challenge) =>
      Object.keys(challenge.others).filter((id) => judge(javascript, challenge, id).works).map((id) => `${challenge.id}: ${id}`))
    expect(alsoWork).toEqual([
      'position-in-line: array.findIndex', 'order-number: string.replace', 'is-png: string.includes', 'show-price: number.toPrecision',
    ])
  })

  it('do not favor one position for the answer', () => {
    const places = [0, 0, 0, 0]
    for (const challenge of javascript.challenges) {
      places[optionsOf(javascript, challenge).findIndex(({ id }) => id === challenge.answerId)]! += 1
    }
    expect(Math.max(...places)).toBeLessThanOrEqual(javascript.challenges.length / 2)
  })
})
