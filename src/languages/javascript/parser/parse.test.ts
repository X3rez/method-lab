import { describe, expect, it } from 'vitest'
import { parse, parseList } from './parse'

const valueOf = (source: string) => {
  const result = parse(source)
  if (!result.ok) throw new Error(result.error.message)
  return result.value
}
const errorOf = (source: string) => {
  const result = parse(source)
  if (result.ok) throw new Error(`Expected "${source}" to be rejected`)
  return result.error
}

describe('type detection', () => {
  it.each([
    ['"Hello World"', 'string'], ["'x'", 'string'], ['`x`', 'string'],
    ['[10, 20, 30, 40]', 'array'], ['[]', 'array'],
    ['{ "name": "Christopher", "age": 27 }', 'object'], ['{}', 'object'],
    ['125.567', 'number'], ['-3', 'number'], ['NaN', 'number'],
    ['true', 'boolean'], ['false', 'boolean'], ['null', 'null'],
  ])('reads %s as %s', (source, typeId) => {
    expect(parse(source)).toMatchObject({ ok: true, typeId })
  })
})

describe('values match what JavaScript itself reads', () => {
  // These sources are fixed test data, so evaluating them here is safe.
  it.each([
    '"a\\n\\t\\"b\\u0041\\x41\\u{1F44B}"', "'it\\'s'", '1_000.5e-2', '.5', '5.', '0xFF', '0b101', '0o17',
    '-0', '-Infinity', '[1, [2, [3]], ]', '{ a: 1, "b c": [true, null], 3: undefined, }', '{a:{b:{c:"d"}}}',
  ])('%s', (source) => {
    expect(valueOf(source)).toStrictEqual((0, eval)(`(${source})`))
  })
})

describe('helpful errors', () => {
  it('offers to quote plain text', () => {
    expect(errorOf('Hello World').fix?.source).toBe('"Hello World"')
    expect(errorOf('10 apples').fix?.source).toBe('"10 apples"')
    expect(errorOf("it's fine").fix?.source).toBe('"it\'s fine"')
  })
  it('offers to quote a word inside an array', () => {
    expect(errorOf('[apple, 2]')).toMatchObject({ from: 1, to: 6, fix: { source: '["apple", 2]' } })
  })
  it('recognizes spellings from other languages', () => {
    expect(errorOf('True').fix?.source).toBe('true')
    expect(errorOf('[None]').fix?.source).toBe('[null]')
  })
  it('strips a method call', () => {
    expect(errorOf('[1, 2].map(x)').fix?.source).toBe('[1, 2]')
  })
  it('closes a quote', () => {
    expect(errorOf('"abc').fix?.source).toBe('"abc"')
  })
  it('treats blank input as empty, not wrong', () => {
    expect(errorOf('  \n').reason).toBe('empty')
  })
  it.each([
    '[1, 2', '{ a: 1', '{ a }', '[1,,2]', '[1 2]', '{ a: 1 b: 2 }', '012', '10n', '1 + 2', 'undefined', '.', '-',
    '`${1}`', 'alert(1)', '() => 1', 'new Date()', '[...x]', '{ [a]: 1 }', '"\\u12"', '/x/', '}',
  ])('rejects %s with a located message', (source) => {
    const error = errorOf(source)
    expect(error.message).not.toBe('')
    expect(error.from).toBeLessThanOrEqual(source.length)
    expect(error.to).toBeGreaterThanOrEqual(error.from)
  })
  it('limits nesting and size', () => {
    expect(errorOf('['.repeat(5000)).message).toMatch(/Nesting/)
    expect(errorOf(`"${'a'.repeat(20_001)}"`).message).toMatch(/limited/)
  })
})

it('keeps __proto__ as data without touching the prototype', () => {
  const value = valueOf('{ "__proto__": { "admin": true } }') as object
  expect(Object.getPrototypeOf(value)).toBe(Object.prototype)
  expect(Object.keys(value)).toEqual(['__proto__'])
})

it('reads argument lists', () => {
  expect(parseList('50, "a", [1, 2]')).toEqual({ ok: true, values: [50, 'a', [1, 2]] })
  expect(parseList('50,').ok).toBe(false)
  expect(parseList('').ok).toBe(false)
})
