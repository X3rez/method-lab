import type { MethodContent } from '@/core/types'

export const objectContent = {
  keys: {
    what: 'Lists the property names of an object.',
    problem: 'Objects have no `map()` or length, so you need their names as an array.',
    useWhen: ['Counting properties', 'Going through an object whose names you do not know'],
    avoidWhen: ['You also need the values: use `Object.entries()`'],
    returns: 'A new array of strings.',
    mutation: 'The object stays as it was.',
    example: {
      caption: 'Count the selected filters',
      code: 'const filters = { color: "red", size: "M" };\n\nconsole.log(Object.keys(filters).length);',
      output: ['2'],
    },
    alternatives: [
      { methodId: 'object.values', note: 'lists the values' },
      { methodId: 'object.entries', note: 'lists names and values together' },
    ],
    gotcha: 'Names that look like whole numbers come first, in ascending order.',
  },
  values: {
    what: 'Lists the property values of an object.',
    problem: 'You need the data inside an object and not its names.',
    useWhen: ['Adding up amounts stored by name', 'Searching the values'],
    avoidWhen: ['You need to know which property each value came from: use `Object.entries()`'],
    returns: 'A new array of values.',
    mutation: 'The object stays as it was.',
    example: {
      caption: 'Find the highest score',
      code: 'const scores = { ada: 91, linus: 84 };\n\nconsole.log(Math.max(...Object.values(scores)));',
      output: ['91'],
    },
    alternatives: [
      { methodId: 'object.keys', note: 'lists the names' },
      { methodId: 'object.entries', note: 'lists names and values together' },
    ],
  },
  entries: {
    what: 'Lists every property as a [name, value] pair.',
    problem: 'You need to go through an object with both names and values.',
    useWhen: ['Looping over an object', 'Using array methods on an object'],
    avoidWhen: ['You need only names or only values'],
    returns: 'A new array of two-element arrays.',
    mutation: 'The object stays as it was.',
    example: {
      caption: 'Print a price list',
      code: 'const prices = { tea: 3, cake: 5 };\nconst lines = Object.entries(prices).map(([name, price]) => `${name}: ${price}`);\n\nconsole.log(lines);',
      output: ['["tea: 3", "cake: 5"]'],
    },
    alternatives: [
      { methodId: 'object.keys', note: 'lists only the names' },
      { methodId: 'object.values', note: 'lists only the values' },
    ],
  },
  hasOwn: {
    what: 'Tells you whether an object has a property of its own.',
    problem: 'A property can exist and still hold `undefined` or `false`.',
    useWhen: ['Checking optional settings', 'Checking names that come from user input'],
    avoidWhen: ['You only need a fallback for a missing value: use `??`'],
    returns: '`true` or `false`.',
    mutation: 'The object stays as it was.',
    example: {
      caption: 'A setting can exist and be false',
      code: 'const settings = { sound: false };\n\nconsole.log(Object.hasOwn(settings, "sound"));\nconsole.log(Object.hasOwn(settings, "theme"));',
      output: ['true', 'false'],
    },
    alternatives: [{ methodId: 'object.keys', note: 'lists every name' }],
  },
} satisfies Record<string, MethodContent>

const numberUnchanged = 'Numbers can never be changed, so the original stays as it was.'

export const numberContent = {
  toFixed: {
    what: 'Writes a number with a fixed amount of decimals.',
    problem: 'Calculations produce long decimals that people should not see.',
    useWhen: ['Showing prices or measurements'],
    avoidWhen: ['You will keep calculating: the result is text', 'You show money to people in different countries: use `Intl.NumberFormat`'],
    returns: 'A string, not a number.',
    mutation: numberUnchanged,
    example: {
      caption: 'Show a price',
      code: 'const price = 4.5;\n\nconsole.log(`$${price.toFixed(2)}`);',
      output: ['"$4.50"'],
    },
    alternatives: [{ methodId: 'number.toPrecision', note: 'counts all digits, not only decimals' }],
    gotcha: '`(1.005).toFixed(2)` gives "1.00", because 1.005 is stored as slightly less.',
  },
  toPrecision: {
    what: 'Writes a number with a chosen amount of significant digits.',
    problem: 'Measurements should show only the digits you can trust.',
    useWhen: ['Showing scientific or measured values'],
    avoidWhen: ['You need a fixed number of decimals: use `toFixed()`'],
    returns: 'A string, not a number.',
    mutation: numberUnchanged,
    example: {
      caption: 'Round a measurement to three digits',
      code: 'const meters = 12.3456;\n\nconsole.log(meters.toPrecision(3));',
      output: ['"12.3"'],
    },
    alternatives: [{ methodId: 'number.toFixed', note: 'counts only decimals' }],
    gotcha: 'Large numbers can switch to exponent notation, such as "1.2e+5".',
  },
  toString: {
    what: 'Converts a number to text, optionally in another base.',
    problem: 'You need the digits of a number as text, or in binary or hexadecimal.',
    useWhen: ['Writing binary or hexadecimal values', 'Working with individual digits'],
    avoidWhen: ['You are inserting it into a template string: that converts it for you'],
    returns: 'A string.',
    mutation: numberUnchanged,
    example: {
      caption: 'Write a color channel in hexadecimal',
      code: 'const red = 255;\n\nconsole.log(red.toString(16));',
      output: ['"ff"'],
    },
    alternatives: [{ methodId: 'number.toFixed', note: 'controls the decimals' }],
  },
  isInteger: {
    what: 'Tells you whether a value is a whole number.',
    problem: 'Some values, such as quantities, only make sense without decimals.',
    useWhen: ['Validating quantities, pages or ages'],
    avoidWhen: ['The value is still text from a form: convert it with `Number()` first'],
    returns: '`true` or `false`.',
    mutation: numberUnchanged,
    example: {
      caption: 'Validate a quantity',
      code: 'const quantity = 2.5;\n\nconsole.log(Number.isInteger(quantity));',
      output: ['false'],
    },
    alternatives: [],
    gotcha: '5.0 counts as a whole number, because JavaScript stores it as 5.',
  },
} satisfies Record<string, MethodContent>

export const booleanContent = {
  toString: {
    what: 'Converts `true` or `false` to text.',
    problem: 'Some places, such as HTML attributes, only accept text.',
    useWhen: ['Setting an attribute like aria-expanded by hand'],
    avoidWhen: ['You want to test the value: use the boolean directly'],
    returns: 'The text "true" or "false".',
    mutation: 'Booleans can never be changed, so the original stays as it was.',
    example: {
      caption: 'Prepare an attribute value',
      code: 'const isOpen = true;\n\nconsole.log(isOpen.toString());',
      output: ['"true"'],
    },
    alternatives: [],
    gotcha: 'The text "false" counts as `true` in a condition, because it is not empty.',
  },
} satisfies Record<string, MethodContent>
