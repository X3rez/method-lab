import type { ComparisonDefinition } from '@/core/types'

/** The most confused pairs come first. The test suite runs every one. */
export const comparisons: ComparisonDefinition[] = [
  {
    methodIds: ['array.map', 'array.forEach'], source: '[10, 20, 30]',
    difference: '`map()` collects what the callback returns into a new array. `forEach()` throws it away and returns `undefined`.',
    args: [{ callback: { preset: 'arithmetic', slots: { operator: '*', amount: '2' } } }, { callback: { preset: 'log-calculation', slots: { operator: '*', amount: '2' } } }],
  },
  {
    methodIds: ['array.filter', 'array.find'], source: '[10, 20, 30, 40]',
    difference: '`filter()` checks every element and returns all matches in an array. `find()` stops at the first match and returns that element itself.',
    args: [{ callback: { preset: 'compare-number', slots: { operator: '>', amount: '15' } } }, { callback: { preset: 'compare-number', slots: { operator: '>', amount: '15' } } }],
  },
  {
    methodIds: ['array.slice', 'array.splice'], source: '[10, 20, 30, 40]',
    difference: '`slice()` copies a section and leaves the original alone. `splice()` cuts the section out of the original. The second argument also differs: `slice()` takes the position to stop before, `splice()` how many to remove.',
    args: [{ start: '1', end: '3' }, { start: '1', deleteCount: '2', items: false }],
  },
  {
    methodIds: ['array.find', 'array.findIndex'], source: '["pen", "book", "lamp"]',
    difference: '`find()` gives you the element. `findIndex()` gives you its position, which you need to replace or remove it.',
    args: [{ callback: { preset: 'text-includes', slots: { text: '"oo"' } } }, { callback: { preset: 'text-includes', slots: { text: '"oo"' } } }],
  },
  {
    methodIds: ['array.some', 'array.every'], source: '[18, 25, 16]',
    difference: '`some()` asks whether at least one element passes and stops at the first that does. `every()` asks whether all pass and stops at the first that does not.',
    args: [{ callback: { preset: 'compare-number', slots: { operator: '>=', amount: '18' } } }, { callback: { preset: 'compare-number', slots: { operator: '>=', amount: '18' } } }],
  },
  {
    methodIds: ['array.sort', 'array.toSorted'], source: '[30, 4, 100]',
    difference: 'Both return the elements in order. `sort()` rearranges the original array, while `toSorted()` returns a sorted copy.',
  },
  {
    methodIds: ['array.push', 'array.concat'], source: '[1, 2]',
    difference: '`push()` adds to the original array and returns its new length. `concat()` returns a longer copy.',
    args: [{ values: '3' }, { values: '3' }],
  },
  {
    methodIds: ['array.map', 'array.flatMap'], source: '["to be", "or not"]',
    difference: '`map()` puts whatever the callback returns in the array, one result per element. `flatMap()` expects arrays and joins them into one flat list.',
    args: [{ callback: { preset: 'uppercase' } }, { callback: { preset: 'duplicate' } }],
  },
  {
    methodIds: ['array.map', 'array.filter'], source: '[10, 20, 30, 40]',
    difference: '`map()` changes each element and keeps the number of elements. `filter()` keeps the elements as they are, but only some of them.',
  },
  {
    methodIds: ['array.includes', 'array.indexOf'], source: '["pen", "book", "lamp"]',
    difference: '`includes()` answers yes or no. `indexOf()` returns the position, or -1 when the value is missing.',
    args: [{ value: '"book"' }, { value: '"book"' }],
  },
  {
    methodIds: ['array.pop', 'array.shift'], source: '["first", "second", "third"]',
    difference: '`pop()` removes the last element and `shift()` the first. Both change the original and return what they removed.',
  },
  {
    methodIds: ['array.push', 'array.unshift'], source: '["second", "third"]',
    difference: '`push()` adds at the end and `unshift()` at the beginning. Both change the original and return its new length.',
    args: [{ values: '"new"' }, { values: '"new"' }],
  },
  {
    methodIds: ['array.splice', 'array.toSpliced'], source: '[10, 20, 30]',
    difference: '`splice()` edits the original and returns the removed elements. `toSpliced()` leaves it alone and returns the edited copy.',
    args: [{ start: '1', deleteCount: '1', items: '99' }, { start: '1', deleteCount: '1', items: '99' }],
  },
  {
    methodIds: ['array.reverse', 'array.toReversed'], source: '["a", "b", "c"]',
    difference: 'Both return the elements in the opposite order. `reverse()` changes the original array, while `toReversed()` returns a copy.',
  },
  {
    methodIds: ['string.replace', 'string.replaceAll'], source: '"2026-01-15"',
    difference: 'With text to look for, `replace()` changes only the first match. `replaceAll()` changes every match.',
    args: [{ search: '"-"', replacement: '"/"' }, { search: '"-"', replacement: '"/"' }],
  },
  {
    methodIds: ['string.slice', 'string.substring'], source: '"JavaScript"',
    difference: '`slice()` counts negative positions from the end. `substring()` treats them as 0, so here it copies everything.',
    args: [{ start: '-6', end: false }, { start: '-6', end: false }],
  },
  {
    methodIds: ['string.at', 'string.charAt'], source: '"Hello"',
    difference: '`at()` accepts negative positions, so -1 is the last character. `charAt()` finds nothing there and returns empty text.',
    args: [{ index: '-1' }, { index: '-1' }],
  },
  {
    methodIds: ['string.parseInt', 'string.parseFloat'], source: '"42.5kg"',
    difference: 'Both read the number at the start of the text. `Number.parseInt()` stops at the decimal point, `Number.parseFloat()` keeps the decimals.',
  },
  {
    methodIds: ['object.keys', 'object.entries'], source: '{ theme: "dark", volume: 8 }',
    difference: '`Object.keys()` lists only the names. `Object.entries()` lists each name together with its value.',
  },
  {
    methodIds: ['object.freeze', 'object.seal'], source: '{ theme: "dark", volume: 8 }',
    difference: '`Object.freeze()` blocks every change. `Object.seal()` blocks adding and removing properties, but existing values can still change.',
  },
  {
    methodIds: ['number.floor', 'number.trunc'], source: '-4.7',
    difference: 'They agree on positive numbers. Below zero, `Math.floor()` goes down to the next integer, while `Math.trunc()` just drops the decimals.',
  },
  {
    methodIds: ['number.round', 'number.toFixed'], source: '4.567',
    difference: '`Math.round()` returns a whole number you can calculate with. `toFixed()` returns text with the decimals you ask for.',
  },
]
