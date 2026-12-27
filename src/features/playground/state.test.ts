import { describe, expect, it } from 'vitest'
import { javascript } from '@/languages/javascript'
import { createState, listMethods, needsOtherInput, prepare, reduce, type PlaygroundAction } from './state'

const start = (source = '[10, 20, 30, 40]') => createState({ language: javascript, source })
const after = (state: ReturnType<typeof start>, ...actions: PlaygroundAction[]) => actions.reduce(reduce, state)
const returned = (state: ReturnType<typeof start>) =>
  state.run?.result.status === 'ok' ? state.run.result.returned : undefined

describe('playground state', () => {
  it('runs the default method on start', () => {
    expect(returned(start())).toEqual([20, 40, 60, 80])
  })
  it('switches methods when the type changes', () => {
    const state = after(start(), { type: 'edit', source: '"hi"' })
    expect(state.method?.id).toBe('string.toUpperCase')
    expect(returned(state)).toBe('HI')
  })
  it('waits for Run after an edit of the same type', () => {
    const edited = after(start(), { type: 'edit', source: '[1, 2]' })
    expect(prepare(edited)?.code).not.toBe(edited.run?.code)
    expect(returned(after(edited, { type: 'run' }))).toEqual([2, 4])
  })
  it('keeps the last value while the input is broken, and refuses to run', () => {
    const broken = after(start(), { type: 'edit', source: '[10, 20' })
    expect(broken.parsed.ok).toBe(false)
    expect(broken.value).toEqual([10, 20, 30, 40])
    expect(after(broken, { type: 'run' }).run).toBe(broken.run)
  })
  it('keeps edited arguments only while they still fit', () => {
    const changed = after(start(), {
      type: 'change-arguments',
      drafts: { callback: { kind: 'callback', enabled: true, presetId: 'arithmetic', slots: { operator: '+', amount: '5' } } },
    })
    expect(returned(after(changed, { type: 'load', source: '[1]' }))).toEqual([6])
    expect(returned(after(changed, { type: 'load', source: '["a"]' }))).toEqual(['A'])
  })
  it('has no method or result for null, and recovers', () => {
    const empty = after(start(), { type: 'load', source: 'null' })
    expect(empty).toMatchObject({ method: null, run: null, typeId: 'null' })
    expect(returned(after(empty, { type: 'load', source: '[1]' }))).toEqual([2])
  })
  it('offers fromEntries() for pairs, and explains what it needs otherwise', () => {
    const asObject = after(start('{ a: 1 }'), { type: 'open', target: 'object.fromEntries' })
    expect(asObject).toMatchObject({ run: null, method: { id: 'object.fromEntries' } })
    expect(needsOtherInput(asObject)).toBe(true)
    const source = asObject.method!.requires!.suggestion.source(asObject.value)
    const converted = after(asObject, { type: 'load', source, methodId: 'object.fromEntries' })
    expect(returned(converted)).toEqual({ a: 1 })
    expect(listMethods(start()).some(({ id }) => id === 'object.fromEntries')).toBe(false)
    const broken = after(converted, { type: 'edit', source: '[1]' })
    expect(needsOtherInput(broken)).toBe(true)
    expect(returned(after(broken, { type: 'edit', source: '[["b", 2]]' }))).toEqual({ b: 2 })
  })
  it('loads an example when a method of another type is chosen', () => {
    const state = after(start(), { type: 'open', target: 'string.split' })
    expect(state).toMatchObject({ typeId: 'string', source: '"Hello World"', method: { id: 'string.split' } })
    expect(returned(state)).toEqual(['Hello', 'World'])
  })
  it('ignores unknown methods', () => {
    const state = start()
    expect(after(state, { type: 'open', target: 'nope' })).toBe(state)
  })
})
