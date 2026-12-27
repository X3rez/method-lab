import type { DataTypeDefinition } from '@/core/types'

export const types: DataTypeDefinition[] = [
  {
    id: 'string', label: 'String', glyph: '""', defaultMethodId: 'string.toUpperCase',
    examples: [
      { label: 'Greeting', source: '"Hello World"' },
      { label: 'Extra spaces', source: '"   needs a trim  "' },
      { label: 'Number with a unit', source: '"42.5kg"' },
      { label: 'Emoji', source: '"Hi 👋"' },
      { label: 'Comma-separated', source: '"red,green,blue"' },
    ],
  },
  {
    id: 'array', label: 'Array', glyph: '[]', defaultMethodId: 'array.map',
    examples: [
      { label: 'Numbers', source: '[10, 20, 30, 40]' },
      { label: 'Words', source: '["banana", "apple", "cherry"]' },
      { label: 'Objects', source: '[\n  { name: "Ada", age: 36 },\n  { name: "Linus", age: 21 },\n  { name: "Grace", age: 45 }\n]' },
      { label: 'Arrays inside an array', source: '[1, [2, 3], [4, [5]]]' },
      { label: 'Pairs', source: '[["name", "Ada"], ["age", 36]]' },
      { label: 'Mixed values', source: '[1, "two", null, true]' },
      { label: 'Empty', source: '[]' },
    ],
  },
  {
    id: 'object', label: 'Object', glyph: '{}', defaultMethodId: 'object.keys',
    examples: [
      { label: 'Person', source: '{ "name": "Christopher", "age": 27 }' },
      { label: 'Settings', source: '{ theme: "dark", sound: false, volume: 0.8 }' },
    ],
  },
  {
    id: 'number', label: 'Number', glyph: '0.', defaultMethodId: 'number.toFixed',
    examples: [
      { label: 'Decimal', source: '125.567' },
      { label: 'Large', source: '1234567.891' },
      { label: 'Negative', source: '-4.7' },
      { label: 'Not a number', source: 'NaN' },
      { label: 'Whole number', source: '255' },
      { label: 'Rounding surprise', source: '1.005' },
    ],
  },
  {
    id: 'boolean', label: 'Boolean', glyph: 't/f', defaultMethodId: 'boolean.toString',
    examples: [{ label: 'True', source: 'true' }, { label: 'False', source: 'false' }],
  },
  {
    id: 'null', label: 'Null', glyph: '∅',
    examples: [{ label: 'Null', source: 'null' }],
    noMethods: {
      title: 'null has no methods',
      body: [
        'null means "intentionally empty". There is nothing inside it, so calling a method on it throws a TypeError.',
        'Two operators help when a value might be null. Optional chaining (?.) stops instead of throwing, and nullish coalescing (??) provides a fallback.',
      ],
      example: {
        caption: 'Handle a user without a name',
        code: 'const name = null;\n\nconsole.log(name?.toUpperCase());\nconsole.log(name ?? "Guest");',
        output: ['undefined', '"Guest"'],
      },
    },
  },
]
