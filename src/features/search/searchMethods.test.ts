import { describe, expect, it } from 'vitest'
import { javascript } from '@/languages/javascript'
import { keywords } from '@/languages/javascript/content/keywords'
import { searchMethods } from './searchMethods'

const { methods } = javascript
const top = (query: string, count = 1) => searchMethods(methods, query).slice(0, count).map(({ id }) => id)

it('finds every method by its exact name', () => {
  for (const { name } of methods) {
    expect(searchMethods(methods, name)[0]?.name, name).toBe(name)
    expect(searchMethods(methods, `.${name}()`)[0]?.name, name).toBe(name)
  }
})

describe('by purpose, best match first', () => {
  it.each([
    ['sum', 'array.reduce'], ['last element', 'array.at'], ['how to get the last element', 'array.at'],
    ['remove spaces', 'string.trim'], ['currency', 'number.toLocaleString'], ['money', 'number.toLocaleString'],
    ['round', 'number.round'], ['round down', 'number.floor'], ['leading zeros', 'string.padStart'],
    ['merge objects', 'object.assign'], ['uppercase', 'string.toUpperCase'], ['sorting', 'array.sort'],
    ['group by', 'array.groupBy'], ['loop', 'array.forEach'], ['flatten', 'array.flat'], ['last character', 'string.at'],
    ['biggest', 'number.max'], ['text to number', 'string.parseInt'], ['add element', 'array.push'],
    ['remove last', 'array.pop'], ['remove first', 'array.shift'], ['order', 'array.sort'], ['contains', 'array.includes'],
  ])('%s → %s', (query, id) => {
    expect(top(query)).toEqual([id])
  })
})

it('matches while typing', () => {
  expect(top('fil')).toEqual(['array.filter'])
  expect(top('toup')).toEqual(['string.toUpperCase'])
  expect(top('Object.k')).toEqual(['object.keys'])
})

it('narrows by type', () => {
  expect(top('string includes')).toEqual(['string.includes'])
  expect(top('array includes')).toEqual(['array.includes'])
})

it('returns nothing for blank or unknown text', () => {
  expect(searchMethods(methods, '  ')).toEqual([])
  expect(searchMethods(methods, 'zzzz')).toEqual([])
  expect(searchMethods(methods, 'filter zzzz')).toEqual([])
})

it('has keywords for exactly the methods that exist', () => {
  expect(Object.keys(keywords).sort()).toEqual(methods.map(({ id }) => id).sort())
})
