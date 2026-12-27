import type { CallbackParam, InputRequirement, LiteralParam, MethodContent, MethodDefinition } from '@/core/types'
import { printValue } from '../codegen/value'
import { arrayContent } from '../content/array'
import { arrayMoreContent } from '../content/arrayMore'
import { keywords } from '../content/keywords'
import { booleanContent, numberContent, objectContent } from '../content/other'
import { numberMoreContent, objectMoreContent } from '../content/otherMore'
import { stringContent } from '../content/string'
import { stringMoreContent } from '../content/stringMore'
import {
  comparePresets, conditionPresets, effectPresets, expandPresets, groupPresets, reducePresets, transformPresets,
} from './presets'

type Entry = Omit<MethodDefinition, 'id' | 'typeId' | 'kind' | 'mutates' | 'params' | 'keywords' | 'content'> &
  Partial<Pick<MethodDefinition, 'kind' | 'mutates' | 'params'>>

function defineMethods(typeId: string, content: Record<string, MethodContent>, entries: Entry[]): MethodDefinition[] {
  return entries.map((entry) => {
    const text = content[entry.name]
    if (!text) throw new Error(`Missing explanation for ${typeId}.${entry.name}`)
    return {
      kind: 'instance', mutates: false, params: [],
      ...entry,
      id: `${typeId}.${entry.name}`, typeId, content: text,
      keywords: keywords[`${typeId}.${entry.name}`] ?? '',
    }
  })
}

const text = (target: unknown) => target as string
const list = (target: unknown) => target as unknown[]

/** A new element that fits the array: continues number sequences instead of repeating a value. */
function nextElement(target: unknown): string {
  const last = list(target).at(-1)
  const previous = list(target).at(-2)
  if (typeof last === 'number' && Number.isFinite(last)) {
    const step = typeof previous === 'number' && Number.isFinite(previous) ? last - previous : 1
    return printValue(last + (step || 1))
  }
  if (typeof last === 'string') return '"new"'
  return printValue(last ?? 1)
}

const callback = (presets: CallbackParam['presets'], description: string, extra: Partial<CallbackParam> = {}): CallbackParam => ({
  id: 'callback', kind: 'callback', type: 'function', presets, description, ...extra,
})

/** A literal parameter. The id is also the name shown to the user. */
const value = (
  id: string, accepts: LiteralParam['accepts'], initial: LiteralParam['initial'], description: string,
  extra: Partial<LiteralParam> = {},
): LiteralParam => ({
  id, kind: 'literal', accepts, initial, description,
  type: accepts === 'any' ? (extra.rest ? 'any values' : 'any value') : accepts,
  ...extra,
})

/** Optional, and passed unless the user switches it off. */
const on = { optional: true, startsEnabled: true }
/** Optional, and left out until the user switches it on. */
const off = { optional: true }

const range = (unit: string, endsAt: (target: unknown) => string): LiteralParam[] => [
  value('start', 'number', '0', `Position of the first ${unit} to copy. Negative numbers count from the end.`, on),
  value('end', 'number', endsAt, 'Position to stop before. Leave it out to copy to the end.', on),
]

const half = (length: number) => String(Math.max(1, Math.ceil(length / 2)))
const lastElement = (target: unknown) => printValue(list(target).at(-1) ?? 0)
const middleIndex = (target: unknown) => String(Math.max(0, Math.floor((list(target).length - 1) / 2)))
const firstWord = (target: unknown) => printValue(text(target).trim().split(/\s+/)[0])
const separator = (target: unknown) => {
  const found = [' ', ',', '.'].find((character) => text(target).trim().includes(character))
  return printValue(found ?? text(target)[0] ?? 'a')
}
const longer = (target: unknown) => String(Math.min(200, text(target).length + 5))

const spliceParams = [
  value('start', 'number', middleIndex, 'Position where the edit begins. Negative numbers count from the end.'),
  value('deleteCount', 'number', '1', 'How many elements to remove. Use 0 to only insert.', on),
  value('items', 'any', nextElement, 'Values to insert there, separated by commas.', { optional: true, rest: true }),
]

const compare = callback(comparePresets, 'Compares two elements. A negative result puts `a` first.', { id: 'compare', ...on })
const condition = (description: string) => [callback(conditionPresets, description)]
const accumulate = [
  callback(reducePresets, 'Receives the result so far and the next element. Returns the new result.'),
  value('initialValue', 'any', '0', 'The accumulator before the first step. Without it, the first element handled is used.', on),
]

const isPair = (item: unknown) =>
  Array.isArray(item) && item.length === 2 && ['string', 'number'].includes(typeof item[0])

const needsPairs: InputRequirement = {
  typeId: 'array',
  check: (target) => Array.isArray(target) && target.length > 0 && target.every(isPair),
  message: 'This method works in the other direction. It needs an array of pairs, such as `[["name", "Ada"]]`.',
  suggestion: {
    label: 'Use matching pairs',
    source: (target) => {
      const entries = typeof target === 'object' && target !== null && !Array.isArray(target) ? Object.entries(target) : []
      return printValue(entries.length > 0 ? entries : [['name', 'Ada'], ['age', 36]])
    },
  },
}

/** Overwrites the first property and adds one, so both effects are visible. */
function changesFor(target: unknown): string {
  const [first] = Object.entries(target as object)
  if (!first) return '{ active: true }'
  return printValue({ [first[0]]: typeof first[1] === 'number' ? first[1] + 1 : 'updated', active: true })
}

const arrayMethods = defineMethods('array', { ...arrayContent, ...arrayMoreContent }, [
  {
    name: 'map', visualizer: 'transform', category: 'Transformation', syntax: 'array.map(callback)',
    params: [callback(transformPresets, 'Runs once per element. Its result goes into the new array.')],
  },
  {
    name: 'flatMap', category: 'Transformation', syntax: 'array.flatMap(callback)',
    params: [callback(expandPresets, 'Runs once per element. Returns an array whose elements join the result.')],
  },
  {
    name: 'groupBy', kind: 'static', owner: 'Object', category: 'Transformation', syntax: 'Object.groupBy(array, callback)',
    params: [callback(groupPresets, 'Runs once per element. Returns the name of its group.')],
  },
  {
    name: 'forEach', category: 'Iteration', syntax: 'array.forEach(callback)', outcome: 'nothing',
    params: [callback(effectPresets, 'Runs once per element. Its result is ignored.')],
  },
  {
    name: 'filter', visualizer: 'select', category: 'Filtering', syntax: 'array.filter(callback)',
    params: condition('Runs once per element. Return `true` to keep it.'),
  },
  {
    name: 'find', visualizer: 'search', category: 'Searching', syntax: 'array.find(callback)', outcome: 'element',
    params: condition('Runs per element until it returns `true`.'),
  },
  {
    name: 'findLast', category: 'Searching', syntax: 'array.findLast(callback)', outcome: 'element',
    params: condition('Runs per element, from the end, until it returns `true`.'),
  },
  {
    name: 'findIndex', category: 'Searching', syntax: 'array.findIndex(callback)',
    params: condition('Runs per element until it returns `true`.'),
  },
  {
    name: 'findLastIndex', category: 'Searching', syntax: 'array.findLastIndex(callback)',
    params: condition('Runs per element, from the end, until it returns `true`.'),
  },
  {
    name: 'includes', category: 'Searching', syntax: 'array.includes(value)',
    params: [value('value', 'any', (t) => printValue(list(t)[1] ?? list(t)[0] ?? 0), 'The value to look for.')],
  },
  {
    name: 'indexOf', category: 'Searching', syntax: 'array.indexOf(value)',
    params: [value('value', 'any', lastElement, 'The value to look for.')],
  },
  {
    name: 'lastIndexOf', category: 'Searching', syntax: 'array.lastIndexOf(value)',
    params: [value('value', 'any', (t) => printValue(list(t)[0] ?? 0), 'The value to look for.')],
  },
  {
    name: 'reduce', visualizer: 'accumulate', category: 'Aggregation', syntax: 'array.reduce(callback, initialValue)', params: accumulate,
  },
  {
    name: 'reduceRight', category: 'Aggregation', syntax: 'array.reduceRight(callback, initialValue)', params: accumulate,
  },
  {
    name: 'some', visualizer: 'search', category: 'Validation', syntax: 'array.some(callback)',
    params: condition('Runs per element until it returns `true`.'),
  },
  {
    name: 'every', visualizer: 'search', category: 'Validation', syntax: 'array.every(callback)',
    params: condition('Runs per element until it returns `false`.'),
  },
  { name: 'isArray', kind: 'static', owner: 'Array', category: 'Validation', syntax: 'Array.isArray(value)' },
  {
    name: 'push', category: 'Modification', syntax: 'array.push(...values)', mutates: true,
    params: [value('values', 'any', nextElement, 'One or more values to add, separated by commas.', { rest: true })],
  },
  { name: 'pop', category: 'Modification', syntax: 'array.pop()', mutates: true },
  {
    name: 'unshift', category: 'Modification', syntax: 'array.unshift(...values)', mutates: true,
    params: [value('values', 'any', nextElement, 'One or more values to add, separated by commas.', { rest: true })],
  },
  { name: 'shift', category: 'Modification', syntax: 'array.shift()', mutates: true },
  {
    name: 'splice', category: 'Modification', syntax: 'array.splice(start, deleteCount, ...items)', mutates: true,
    params: spliceParams,
  },
  {
    name: 'toSpliced', category: 'Modification', syntax: 'array.toSpliced(start, deleteCount, ...items)', params: spliceParams,
  },
  {
    name: 'with', category: 'Modification', syntax: 'array.with(index, value)',
    params: [
      value('index', 'number', middleIndex, 'Position to replace. Negative numbers count from the end.'),
      value('value', 'any', nextElement, 'The new element.'),
    ],
  },
  {
    name: 'fill', category: 'Modification', syntax: 'array.fill(value, start, end)', mutates: true,
    params: [
      value('value', 'any', '0', 'The value to put in each position.'),
      value('start', 'number', '1', 'Position of the first element to overwrite. The default is 0.', off),
      value('end', 'number', '2', 'Position to stop before. The default is the end.', off),
    ],
  },
  {
    name: 'slice', category: 'Extraction', syntax: 'array.slice(start, end)', params: range('element', (t) => half(list(t).length)),
  },
  {
    name: 'at', category: 'Extraction', syntax: 'array.at(index)', outcome: 'element',
    params: [value('index', 'number', '-1', 'Position to read. Negative numbers count from the end.')],
  },
  {
    name: 'concat', category: 'Combination', syntax: 'array.concat(...values)',
    params: [value('values', 'any', (t) => `[${nextElement(t)}]`, 'Arrays or single values to add, separated by commas.', { rest: true })],
  },
  {
    name: 'flat', category: 'Combination', syntax: 'array.flat(depth)',
    params: [value('depth', 'number', '1', 'How many levels to flatten. Use `Infinity` for all of them. The default is 1.', on)],
  },
  {
    name: 'join', category: 'Combination', syntax: 'array.join(separator)',
    params: [value('separator', 'string', '", "', 'Text to put between elements. The default is a comma without a space.', on)],
  },
  { name: 'sort', category: 'Ordering', syntax: 'array.sort(compare)', mutates: true, params: [compare] },
  { name: 'toSorted', category: 'Ordering', syntax: 'array.toSorted(compare)', params: [compare] },
  { name: 'reverse', category: 'Ordering', syntax: 'array.reverse()', mutates: true },
  { name: 'toReversed', category: 'Ordering', syntax: 'array.toReversed()' },
  { name: 'length', kind: 'property', category: 'Property', syntax: 'array.length' },
])

const search = (description = 'The text to look for.') => value('search', 'string', firstWord, description)
const padParams = [
  value('targetLength', 'number', longer, 'The final length of the text.', { max: 200 }),
  value('padString', 'string', '"*"', 'The characters to add. The default is a space.', on),
]

const stringMethods = defineMethods('string', { ...stringContent, ...stringMoreContent }, [
  { name: 'toUpperCase', category: 'Transformation', syntax: 'text.toUpperCase()' },
  { name: 'toLowerCase', category: 'Transformation', syntax: 'text.toLowerCase()' },
  { name: 'trim', category: 'Transformation', syntax: 'text.trim()' },
  { name: 'trimStart', category: 'Transformation', syntax: 'text.trimStart()' },
  { name: 'trimEnd', category: 'Transformation', syntax: 'text.trimEnd()' },
  {
    name: 'includes', category: 'Searching', syntax: 'text.includes(search, position)',
    params: [search(), value('position', 'number', '0', 'Where to start looking.', off)],
  },
  { name: 'startsWith', category: 'Searching', syntax: 'text.startsWith(search)', params: [search()] },
  {
    name: 'endsWith', category: 'Searching', syntax: 'text.endsWith(search)',
    params: [value('search', 'string', (t) => printValue(text(t).slice(-3)), 'The text to look for.')],
  },
  {
    name: 'indexOf', category: 'Searching', syntax: 'text.indexOf(search)',
    params: [value('search', 'string', (t) => printValue(text(t).trim().at(-1) ?? 'a'), 'The text to look for.')],
  },
  {
    name: 'lastIndexOf', category: 'Searching', syntax: 'text.lastIndexOf(search)',
    params: [value('search', 'string', (t) => printValue(text(t).trim().at(-1) ?? 'a'), 'The text to look for.')],
  },
  {
    name: 'slice', category: 'Extraction', syntax: 'text.slice(start, end)', params: range('character', (t) => half(text(t).length)),
  },
  {
    name: 'substring', category: 'Extraction', syntax: 'text.substring(start, end)',
    params: [
      value('start', 'number', '0', 'Position of the first character to copy.'),
      value('end', 'number', (t) => half(text(t).length), 'Position to stop before. Leave it out to copy to the end.', on),
    ],
  },
  {
    name: 'at', category: 'Extraction', syntax: 'text.at(index)',
    params: [value('index', 'number', '-1', 'Position to read. Negative numbers count from the end.')],
  },
  {
    name: 'charAt', category: 'Extraction', syntax: 'text.charAt(index)',
    params: [value('index', 'number', '0', 'Position to read, starting at 0.')],
  },
  {
    name: 'replace', category: 'Replacement', syntax: 'text.replace(search, replacement)',
    params: [
      value('search', 'string', separator, 'The text to replace, the first time it appears.'),
      value('replacement', 'string', '"-"', 'The text to put in its place.'),
    ],
  },
  {
    name: 'replaceAll', category: 'Replacement', syntax: 'text.replaceAll(search, replacement)',
    params: [
      value('search', 'string', separator, 'The text to replace, everywhere it appears.'),
      value('replacement', 'string', '"-"', 'The text to put in its place.'),
    ],
  },
  {
    name: 'split', category: 'Conversion', syntax: 'text.split(separator, limit)',
    params: [
      value('separator', 'string', separator, 'Where to cut. Empty text cuts between every character.'),
      value('limit', 'number', '2', 'The most pieces to return.', off),
    ],
  },
  { name: 'from', kind: 'static', owner: 'Array', category: 'Conversion', syntax: 'Array.from(text)' },
  {
    name: 'parseInt', kind: 'static', owner: 'Number', category: 'Conversion', syntax: 'Number.parseInt(text, radix)',
    params: [value('radix', 'number', '10', 'The base of the number, from 2 to 36. Pass 10 for ordinary numbers.', on)],
  },
  { name: 'parseFloat', kind: 'static', owner: 'Number', category: 'Conversion', syntax: 'Number.parseFloat(text)' },
  {
    name: 'codePointAt', category: 'Conversion', syntax: 'text.codePointAt(index)',
    params: [value('index', 'number', '0', 'Position to read, starting at 0.')],
  },
  { name: 'padStart', category: 'Formatting', syntax: 'text.padStart(targetLength, padString)', params: padParams },
  { name: 'padEnd', category: 'Formatting', syntax: 'text.padEnd(targetLength, padString)', params: padParams },
  {
    name: 'repeat', category: 'Formatting', syntax: 'text.repeat(count)',
    params: [value('count', 'number', '3', 'How many times to repeat the text.', { max: 100 })],
  },
  {
    name: 'localeCompare', category: 'Comparison', syntax: 'text.localeCompare(other)',
    params: [value('other', 'string', '"apple"', 'The text to compare with.')],
  },
  { name: 'length', kind: 'property', category: 'Property', syntax: 'text.length' },
])

const objectMethods = defineMethods('object', { ...objectContent, ...objectMoreContent }, [
  { name: 'keys', kind: 'static', owner: 'Object', category: 'Extraction', syntax: 'Object.keys(object)' },
  { name: 'values', kind: 'static', owner: 'Object', category: 'Extraction', syntax: 'Object.values(object)' },
  { name: 'entries', kind: 'static', owner: 'Object', category: 'Extraction', syntax: 'Object.entries(object)' },
  {
    name: 'fromEntries', kind: 'static', owner: 'Object', category: 'Conversion', syntax: 'Object.fromEntries(pairs)',
    requires: needsPairs,
  },
  {
    name: 'hasOwn', kind: 'static', owner: 'Object', category: 'Searching', syntax: 'Object.hasOwn(object, name)',
    params: [value('name', 'string', (t) => printValue(Object.keys(t as object)[0] ?? 'name'), 'The property name to look for.')],
  },
  {
    name: 'assign', kind: 'static', owner: 'Object', category: 'Modification', syntax: 'Object.assign(object, ...sources)', mutates: true,
    params: [value('sources', 'object', changesFor, 'One or more objects to copy from, separated by commas. Later ones win.', { rest: true, type: 'objects' })],
  },
  { name: 'freeze', kind: 'static', owner: 'Object', category: 'Protection', syntax: 'Object.freeze(object)', mutates: true },
  { name: 'seal', kind: 'static', owner: 'Object', category: 'Protection', syntax: 'Object.seal(object)', mutates: true },
])

const math = (name: string): Entry => ({
  name, kind: 'static', owner: 'Math', category: 'Rounding', syntax: `Math.${name}(value)`,
})
const others = [value('others', 'number', '100', 'One or more numbers to compare with, separated by commas.', { rest: true, type: 'numbers' })]

const numberMethods = defineMethods('number', { ...numberContent, ...numberMoreContent }, [
  {
    name: 'toFixed', category: 'Formatting', syntax: 'number.toFixed(digits)',
    params: [value('digits', 'number', '2', 'How many decimals to show, from 0 to 100. The default is 0.', on)],
  },
  {
    name: 'toLocaleString', category: 'Formatting', syntax: 'number.toLocaleString(locale, options)',
    params: [
      value('locale', 'string', '"en-US"', 'A language and region, such as "en-US", "de-DE" or "es-CR".'),
      value('options', 'object', '{ style: "currency", currency: "USD" }', 'Formatting details, such as a currency.', off),
    ],
  },
  {
    name: 'toPrecision', category: 'Formatting', syntax: 'number.toPrecision(precision)',
    params: [value('precision', 'number', '4', 'How many significant digits to show, from 1 to 100.', on)],
  },
  {
    name: 'toExponential', category: 'Formatting', syntax: 'number.toExponential(digits)',
    params: [value('digits', 'number', '2', 'How many decimals to show, from 0 to 100. The default is as many as needed.', on)],
  },
  {
    name: 'toString', category: 'Conversion', syntax: 'number.toString(radix)',
    params: [value('radix', 'number', '2', 'The base, from 2 to 36. The default is 10.', off)],
  },
  ...['round', 'floor', 'ceil', 'trunc'].map(math),
  { ...math('abs'), category: 'Calculation' },
  { ...math('sqrt'), category: 'Calculation' },
  { ...math('max'), category: 'Comparison', syntax: 'Math.max(value, ...others)', params: others },
  { ...math('min'), category: 'Comparison', syntax: 'Math.min(value, ...others)', params: others },
  { name: 'isInteger', kind: 'static', owner: 'Number', category: 'Validation', syntax: 'Number.isInteger(value)' },
  { name: 'isFinite', kind: 'static', owner: 'Number', category: 'Validation', syntax: 'Number.isFinite(value)' },
  { name: 'isNaN', kind: 'static', owner: 'Number', category: 'Validation', syntax: 'Number.isNaN(value)' },
  { name: 'isSafeInteger', kind: 'static', owner: 'Number', category: 'Validation', syntax: 'Number.isSafeInteger(value)' },
])

const booleanMethods = defineMethods('boolean', booleanContent, [
  { name: 'toString', category: 'Conversion', syntax: 'boolean.toString()' },
])

export const methods = [...arrayMethods, ...stringMethods, ...objectMethods, ...numberMethods, ...booleanMethods]
