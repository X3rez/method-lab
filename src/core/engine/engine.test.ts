import { describe, expect, it } from 'vitest'
import { javascript } from '@/languages/javascript'
import { createDrafts, resolveArguments, type ArgumentDrafts } from './arguments'
import { isSame } from './equality'
import { execute } from './execute'

function run(methodId: string, target: unknown, change: (drafts: ArgumentDrafts) => void = () => {}) {
  const method = javascript.methods.find(({ id }) => id === methodId)!
  const drafts = createDrafts(method, target)
  change(drafts)
  const resolved = resolveArguments(javascript, method, drafts, target)
  if (!resolved.ok) return { errors: resolved.errors }
  const operation = { method, target, args: resolved.args }
  return { code: javascript.generate(operation), result: execute(javascript, operation) }
}

describe('execute', () => {
  it('matches the example in the brief', () => {
    const { code, result } = run('array.map', [10, 20, 30, 40])
    expect(code).toBe(
      'const numbers = [10, 20, 30, 40];\n\nconst result = numbers.map(number => number * 2);\n\nconsole.log(result);',
    )
    expect(result).toMatchObject({ status: 'ok', returned: [20, 40, 60, 80], mutated: false })
  })
  it('never touches the input, even for mutating methods', () => {
    const input = [3, 1, 2]
    const { result } = run('array.sort', input)
    expect(input).toEqual([3, 1, 2])
    expect(result).toMatchObject({ original: [3, 1, 2], targetAfter: [1, 2, 3], mutated: true, returnedIsTarget: true })
  })
  it('reports that nothing changed when sorting a sorted array', () => {
    expect(run('array.sort', [1, 2, 3]).result?.mutated).toBe(false)
  })
  it('records real calls, including early stops', () => {
    const { result } = run('array.find', [10, 20, 30, 40])
    expect(result?.trace.map((step) => step.args.element)).toEqual([10, 20, 30])
    expect(result?.trace.map((step) => step.returned)).toEqual([false, false, true])
  })
  it('records each accumulator', () => {
    const { result } = run('array.reduce', [1, 2, 3])
    expect(result?.trace.map((step) => step.args.accumulator)).toEqual([0, 1, 3])
  })
  it('explains reduce() on an empty array', () => {
    const { result } = run('array.reduce', [], (d) => { d.initialValue!.enabled = false })
    expect(result).toMatchObject({ status: 'error', error: { name: 'TypeError' } })
    expect(result?.status === 'error' && result.error.explanation).toMatch(/initialValue/)
  })
  it('explains a range error', () => {
    const { result } = run('number.toFixed', 1.5, (d) => { d.digits = { kind: 'literal', enabled: true, source: '101' } })
    expect(result).toMatchObject({ status: 'error', error: { name: 'RangeError' } })
  })
})

describe('resolveArguments', () => {
  it('fills a skipped argument with undefined', () => {
    const { code } = run('array.slice', [1, 2, 3, 4], (d) => { d.start!.enabled = false })
    expect(code).toContain('numbers.slice(undefined, 2)')
  })
  it('accepts several values for push()', () => {
    const { result } = run('array.push', [1], (d) => { d.values = { kind: 'literal', enabled: true, source: '2, "x"' } })
    expect(result).toMatchObject({ returned: 3, targetAfter: [1, 2, 'x'] })
  })
  it('names the parameter or slot that is wrong', () => {
    expect(run('array.slice', [1], (d) => { d.start = { kind: 'literal', enabled: true, source: '"a"' } }).errors)
      .toEqual({ start: 'Use a number, like 2' })
    expect(run('array.map', [1], (d) => {
      d.callback = { kind: 'callback', enabled: true, presetId: 'arithmetic', slots: { operator: '*', amount: '' } }
    }).errors).toEqual({ 'callback.amount': 'Enter a value' })
  })
})

it('compares structurally', () => {
  expect(isSame([NaN, { a: [1] }], [NaN, { a: [1] }])).toBe(true)
  expect(isSame([1, 2], [2, 1])).toBe(false)
  expect(isSame([], {})).toBe(false)
  expect(isSame({ a: undefined }, {})).toBe(false)
})

it('suggests a sensible new element for push()', () => {
  expect(run('array.push', [10, 20, 30, 40]).code).toContain('push(50)')
  expect(run('array.push', [5]).code).toContain('push(6)')
  expect(run('array.push', ['a', 'b']).code).toContain('push("new")')
  expect(run('array.push', []).code).toContain('push(1)')
})

describe('catalog behavior', () => {
  it('records what forEach() logs and returns undefined', () => {
    const { result } = run('array.forEach', [1, 2])
    expect(result).toMatchObject({ status: 'ok', returned: undefined, logs: [[1], [2]] })
  })
  it('reports freezing without claiming the contents changed', () => {
    const { result } = run('object.freeze', { a: 1 })
    expect(result).toMatchObject({ mutated: false, returnedIsTarget: true })
    expect(result?.stateChange).toMatch(/^Frozen/)
  })
  it('sees that splice() returns the removed elements', () => {
    expect(run('array.splice', [1, 2, 3]).result).toMatchObject({ returned: [2], targetAfter: [1, 3], mutated: true })
  })
  it('limits very long results', () => {
    const { errors } = run('string.repeat', 'a', (d) => { d.count = { kind: 'literal', enabled: true, source: '1e9' } })
    expect(errors?.count).toMatch(/stops at 100/)
  })
  it('explains a bad locale', () => {
    const { result } = run('number.toLocaleString', 1, (d) => { d.locale = { kind: 'literal', enabled: true, source: '"not a locale"' } })
    expect(result?.status === 'error' && result.error.explanation).toMatch(/en-US/)
  })
  it('starts products at 1', () => {
    const method = javascript.methods.find(({ id }) => id === 'array.reduce')!
    const [callback] = method.params
    const preset = callback?.kind === 'callback' && callback.presets.find(({ id }) => id === 'multiply-numbers')
    expect(preset && preset.companions).toEqual({ initialValue: '1' })
  })
  it('is supported by this runtime', () => {
    expect(javascript.methods.filter((method) => !javascript.supports(method)).map(({ id }) => id)).toEqual([])
  })
})
