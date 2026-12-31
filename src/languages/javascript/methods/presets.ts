import { array, binary, call, literal, log, member, param } from '@/core/expression/build'
import type { BinaryOperator, CallbackPreset, SlotDefinition } from '@/core/types'
import { printValue } from '../codegen/value'
import { elementKind, type ElementKind } from '../parser/detect'

const element = param('element')

/** An empty array accepts every preset: its callback never runs. */
const holds = (...kinds: ElementKind[]) => (target: unknown) => {
  const kind = elementKind(target)
  return kind === 'empty' || kinds.includes(kind)
}

const asArray = (target: unknown) => target as unknown[]
const middle = (target: unknown) => asArray(target)[Math.floor((asArray(target).length - 1) / 2)]

/** Property names shared by every object in the array. */
function sharedKeys(target: unknown): string[] {
  const [first, ...rest] = asArray(target) as Record<string, unknown>[]
  if (!first || typeof first !== 'object') return []
  return Object.keys(first).filter((key) => rest.every((item) => Object.hasOwn(item, key)))
}

const primitiveKeys = (target: unknown) =>
  sharedKeys(target).filter((key) =>
    (asArray(target) as Record<string, unknown>[]).every((item) => typeof item[key] !== 'object' || item[key] === null))

const numericKeys = (target: unknown) =>
  sharedKeys(target).filter((key) =>
    (asArray(target) as Record<string, unknown>[]).every((item) => typeof item[key] === 'number'))

const hasItems = (keys: (target: unknown) => string[]) => (target: unknown) =>
  elementKind(target) === 'object' && keys(target).length > 0

const operatorSlot = (options: BinaryOperator[], initial: BinaryOperator): SlotDefinition => ({
  id: 'operator', label: 'Operator', kind: 'choice', options, initial,
})

const operator = (value: unknown) => value as BinaryOperator

// ── Conditions: filter, find, some, every ────────────────────────────────────

export const conditionPresets: CallbackPreset[] = [
  {
    id: 'compare-number',
    label: 'Compare each number',
    roles: ['element'],
    slots: [
      operatorSlot(['>', '>=', '<', '<=', '===', '!=='], '>'),
      { id: 'amount', label: 'Number', kind: 'literal', accepts: 'number', initial: (t) => printValue(middle(t) ?? 0) },
    ],
    suits: holds('number'),
    build: (s) => binary(element, operator(s.operator), literal(s.amount)),
  },
  {
    id: 'divisible',
    label: 'Divisible by a number',
    roles: ['element'],
    slots: [{ id: 'amount', label: 'Divisor', kind: 'literal', accepts: 'number', initial: '2' }],
    suits: holds('number'),
    build: (s) => binary(binary(element, '%', literal(s.amount)), '===', literal(0)),
  },
  {
    id: 'text-length',
    label: 'Compare text length',
    roles: ['element'],
    slots: [
      operatorSlot(['>', '>=', '<', '<=', '==='] , '>'),
      {
        id: 'amount', label: 'Length', kind: 'literal', accepts: 'number',
        initial: (t) => String((middle(t) as string | undefined)?.length ?? 3),
      },
    ],
    suits: holds('string'),
    build: (s) => binary(member(element, 'length'), operator(s.operator), literal(s.amount)),
  },
  {
    id: 'text-includes',
    label: 'Contains some text',
    roles: ['element'],
    slots: [{ id: 'text', label: 'Text', kind: 'literal', accepts: 'string', initial: '"a"' }],
    suits: holds('string'),
    build: (s) => call(element, 'includes', literal(s.text)),
  },
  {
    id: 'property',
    label: 'Compare a property',
    roles: ['element'],
    slots: [
      { id: 'key', label: 'Property', kind: 'choice', options: primitiveKeys, initial: (t) => numericKeys(t)[0] ?? primitiveKeys(t)[0] ?? '' },
      {
        ...operatorSlot(['===', '!==', '>', '>=', '<', '<='], '==='),
        initial: (t: unknown) => (numericKeys(t).length > 0 ? '>=' : '==='),
      } as SlotDefinition,
      {
        id: 'value', label: 'Value', kind: 'literal', accepts: 'primitive',
        initial: (t) => {
          const key = numericKeys(t)[0] ?? primitiveKeys(t)[0]
          return key ? printValue((middle(t) as Record<string, unknown>)[key]) : '0'
        },
      },
    ],
    suits: hasItems(primitiveKeys),
    build: (s) => binary(member(element, String(s.key)), operator(s.operator), literal(s.value)),
  },
  {
    id: 'equals',
    label: 'Compare with a value',
    roles: ['element'],
    slots: [
      operatorSlot(['===', '!=='], '!=='),
      { id: 'value', label: 'Value', kind: 'literal', accepts: 'primitive', initial: 'null' },
    ],
    build: (s) => binary(element, operator(s.operator), literal(s.value)),
  },
  {
    id: 'position',
    label: 'Compare the position',
    roles: ['element', 'index'],
    slots: [
      operatorSlot(['>', '>=', '<', '<=', '==='], '<'),
      { id: 'amount', label: 'Index', kind: 'literal', accepts: 'number', initial: '2' },
    ],
    build: (s) => binary(param('index'), operator(s.operator), literal(s.amount)),
  },
]

// ── Transformations: map ─────────────────────────────────────────────────────

export const transformPresets: CallbackPreset[] = [
  {
    id: 'arithmetic',
    label: 'Calculate with each number',
    roles: ['element'],
    slots: [
      operatorSlot(['*', '+', '-', '/', '%'], '*'),
      { id: 'amount', label: 'Number', kind: 'literal', accepts: 'number', initial: '2' },
    ],
    suits: holds('number'),
    build: (s) => binary(element, operator(s.operator), literal(s.amount)),
  },
  {
    id: 'uppercase',
    label: 'Uppercase each text',
    roles: ['element'],
    slots: [],
    suits: holds('string'),
    build: () => call(element, 'toUpperCase'),
  },
  {
    id: 'length',
    label: 'Measure each text',
    roles: ['element'],
    slots: [],
    suits: holds('string'),
    build: () => member(element, 'length'),
  },
  {
    id: 'pick',
    label: 'Take one property',
    roles: ['element'],
    slots: [{ id: 'key', label: 'Property', kind: 'choice', options: sharedKeys, initial: (t) => sharedKeys(t)[0] ?? '' }],
    suits: hasItems(sharedKeys),
    build: (s) => member(element, String(s.key)),
  },
  {
    id: 'with-index',
    label: 'Pair with its index',
    roles: ['element', 'index'],
    slots: [],
    build: () => array(param('index'), element),
  },
]

// ── One element to many: flatMap ─────────────────────────────────────────────

export const expandPresets: CallbackPreset[] = [
  {
    id: 'open-lists',
    label: 'Open each inner array',
    roles: ['element'],
    slots: [],
    suits: (target) => elementKind(target) === 'array',
    build: () => element,
  },
  {
    id: 'with-calculation',
    label: 'Add a calculated number after each',
    roles: ['element'],
    slots: [
      operatorSlot(['*', '+', '-', '/'], '*'),
      { id: 'amount', label: 'Number', kind: 'literal', accepts: 'number', initial: '2' },
    ],
    suits: holds('number'),
    build: (s) => array(element, binary(element, operator(s.operator), literal(s.amount))),
  },
  {
    id: 'duplicate',
    label: 'Repeat each element',
    roles: ['element'],
    slots: [],
    build: () => array(element, element),
  },
]

// ── Side effects: forEach ────────────────────────────────────────────────────

export const effectPresets: CallbackPreset[] = [
  {
    id: 'log',
    label: 'Log each element',
    roles: ['element'],
    slots: [],
    build: () => log(element),
  },
  {
    id: 'log-index',
    label: 'Log each index and element',
    roles: ['element', 'index'],
    slots: [],
    build: () => log(param('index'), element),
  },
  {
    id: 'log-calculation',
    label: 'Log a calculation',
    roles: ['element'],
    slots: [
      operatorSlot(['*', '+', '-', '/'], '*'),
      { id: 'amount', label: 'Number', kind: 'literal', accepts: 'number', initial: '2' },
    ],
    suits: holds('number'),
    build: (s) => log(binary(element, operator(s.operator), literal(s.amount))),
  },
]

// ── Group names: Object.groupBy ──────────────────────────────────────────────

export const groupPresets: CallbackPreset[] = [
  {
    id: 'group-compare',
    label: 'By a comparison',
    roles: ['element'],
    slots: [
      operatorSlot(['>', '>=', '<', '<='], '>'),
      { id: 'amount', label: 'Number', kind: 'literal', accepts: 'number', initial: (t) => printValue(middle(t) ?? 0) },
    ],
    suits: holds('number'),
    build: (s) => binary(element, operator(s.operator), literal(s.amount)),
  },
  {
    id: 'group-remainder',
    label: 'By remainder',
    roles: ['element'],
    slots: [{ id: 'amount', label: 'Divisor', kind: 'literal', accepts: 'number', initial: '3' }],
    suits: holds('number'),
    build: (s) => binary(element, '%', literal(s.amount)),
  },
  {
    id: 'group-length',
    label: 'By text length',
    roles: ['element'],
    slots: [],
    suits: holds('string'),
    build: () => member(element, 'length'),
  },
  {
    id: 'group-property',
    label: 'By a property',
    roles: ['element'],
    slots: [{ id: 'key', label: 'Property', kind: 'choice', options: primitiveKeys, initial: (t) => primitiveKeys(t)[0] ?? '' }],
    suits: hasItems(primitiveKeys),
    build: (s) => member(element, String(s.key)),
  },
  {
    id: 'group-position',
    label: 'By position',
    roles: ['element', 'index'],
    slots: [{ id: 'amount', label: 'Number of groups', kind: 'literal', accepts: 'number', initial: '2' }],
    build: (s) => binary(param('index'), '%', literal(s.amount)),
  },
]

// ── Accumulation: reduce ─────────────────────────────────────────────────────

const accumulator = param('accumulator')

export const reducePresets: CallbackPreset[] = [
  {
    id: 'combine-numbers',
    label: 'Add or subtract numbers',
    roles: ['accumulator', 'element'],
    slots: [operatorSlot(['+', '-'], '+')],
    companions: { initialValue: '0' },
    suits: holds('number'),
    build: (s) => binary(accumulator, operator(s.operator), element),
  },
  {
    id: 'multiply-numbers',
    label: 'Multiply numbers',
    roles: ['accumulator', 'element'],
    slots: [],
    // Starting at 0 would make every product 0.
    companions: { initialValue: '1' },
    suits: holds('number'),
    build: () => binary(accumulator, '*', element),
  },
  {
    id: 'join-text',
    label: 'Join text',
    roles: ['accumulator', 'element'],
    slots: [],
    companions: { initialValue: '""' },
    suits: (target) => elementKind(target) === 'string',
    build: () => binary(accumulator, '+', element),
  },
  {
    id: 'add-property',
    label: 'Add up a property',
    roles: ['accumulator', 'element'],
    companions: { initialValue: '0' },
    slots: [{ id: 'key', label: 'Property', kind: 'choice', options: numericKeys, initial: (t) => numericKeys(t)[0] ?? '' }],
    suits: hasItems(numericKeys),
    build: (s) => binary(accumulator, '+', member(element, String(s.key))),
  },
  {
    id: 'add-length',
    label: 'Add up text lengths',
    roles: ['accumulator', 'element'],
    companions: { initialValue: '0' },
    slots: [],
    suits: holds('string'),
    build: () => binary(accumulator, '+', member(element, 'length')),
  },
  {
    id: 'count',
    label: 'Count the elements',
    roles: ['accumulator', 'element'],
    companions: { initialValue: '0' },
    slots: [],
    build: () => binary(accumulator, '+', literal(1)),
  },
]

// ── Comparison: sort, toSorted ───────────────────────────────────────────────

const left = param('left')
const right = param('right')
const directionSlot: SlotDefinition = {
  id: 'direction', label: 'Direction', kind: 'choice', options: ['Ascending', 'Descending'], initial: 'Ascending',
  optionLabels: { Ascending: 'Ascending', Descending: 'Descending' },
}

export const comparePresets: CallbackPreset[] = [
  {
    id: 'numeric',
    label: 'By number',
    roles: ['left', 'right'],
    slots: [directionSlot],
    suits: holds('number'),
    build: (s) => (s.direction === 'Ascending' ? binary(left, '-', right) : binary(right, '-', left)),
  },
  {
    id: 'alphabetical',
    label: 'Alphabetically',
    roles: ['left', 'right'],
    slots: [directionSlot],
    suits: holds('string'),
    build: (s) => (s.direction === 'Ascending' ? call(left, 'localeCompare', right) : call(right, 'localeCompare', left)),
  },
  {
    id: 'by-property',
    label: 'By a numeric property',
    roles: ['left', 'right'],
    slots: [
      { id: 'key', label: 'Property', kind: 'choice', options: numericKeys, initial: (t) => numericKeys(t)[0] ?? '' },
      directionSlot,
    ],
    suits: hasItems(numericKeys),
    build: (s) => {
      const a = member(left, String(s.key))
      const b = member(right, String(s.key))
      return s.direction === 'Ascending' ? binary(a, '-', b) : binary(b, '-', a)
    },
  },
  {
    id: 'keep-order',
    label: 'Treat all as equal',
    roles: ['left', 'right'],
    slots: [],
    build: () => literal(0),
  },
]
