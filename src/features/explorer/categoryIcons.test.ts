import { expect, it } from 'vitest'
import { javascript } from '@/languages/javascript'
import { categoryIcons } from './categoryIcons'

const categories = [...new Set(javascript.methods.map(({ category }) => category))]

it('gives every category its own icon', () => {
  expect(Object.keys(categoryIcons).sort()).toEqual([...categories].sort())
  expect(new Set(Object.values(categoryIcons)).size).toBe(categories.length)
})
