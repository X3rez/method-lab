import { describe, expect, it } from 'vitest'
import { javascript } from '.'
import { runForReal } from './testing/runForReal'

describe('explanations', () => {
  const ids = new Set(javascript.methods.map(({ id }) => id))
  const examples = [
    ...javascript.methods.map(({ id, content }) => [id, content.example] as const),
    ...javascript.types.flatMap((type) => (type.noMethods ? [[type.id, type.noMethods.example] as const] : [])),
  ]
  it.each(examples)('%s example prints what it claims', (_, example) => {
    expect(runForReal(example.code)).toEqual(example.output)
  })
  it.each(javascript.methods.map((method) => [method.id, method] as const))('%s is complete', (id, { content }) => {
    for (const field of [content.what, content.problem, content.returns, content.mutation]) {
      expect(field.trim()).not.toBe('')
    }
    expect(content.useWhen.length).toBeGreaterThan(0)
    expect(content.avoidWhen.length).toBeGreaterThan(0)
    for (const { methodId } of content.alternatives) {
      expect(ids).toContain(methodId)
      expect(methodId).not.toBe(id)
    }
  })
  it('has unique ids and valid defaults', () => {
    expect(ids.size).toBe(javascript.methods.length)
    for (const type of javascript.types) {
      if (type.defaultMethodId) expect(ids).toContain(type.defaultMethodId)
      else expect(type.noMethods).toBeDefined()
    }
  })
})
