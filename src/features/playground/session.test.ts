import { describe, expect, it } from 'vitest'
import { javascript } from '@/languages/javascript'
import { addressOf, isSession, restoreState, toSession } from './session'
import { reduce, type PlaygroundAction, type PlaygroundState } from './state'

const fresh = () => restoreState(javascript, null, '')
const after = (state: PlaygroundState, ...actions: PlaygroundAction[]) => actions.reduce(reduce, state)
/** Saves and restores the way the browser does, through JSON. */
const reload = (state: PlaygroundState, address = '') => {
  const saved: unknown = JSON.parse(JSON.stringify(toSession(state)))
  if (!isSession(saved)) throw new Error('Session was rejected')
  return restoreState(javascript, saved, address)
}
const returned = ({ run }: PlaygroundState) => (run?.result.status === 'ok' ? run.result.returned : undefined)

describe('values per type', () => {
  it('brings back what you wrote when you return to a type', () => {
    const state = after(fresh(), { type: 'edit', source: '[7, 8]' }, { type: 'open', target: 'string.trim' })
    expect(state.source).toBe('"Hello World"')
    expect(after(state, { type: 'open', target: 'array' }).source).toBe('[7, 8]')
    expect(after(state, { type: 'open', target: 'array.filter' })).toMatchObject({ source: '[7, 8]', method: { id: 'array.filter' } })
  })
  it('leaves your value alone when the type is already open', () => {
    const state = after(fresh(), { type: 'edit', source: '[7, 8]' })
    expect(after(state, { type: 'open', target: 'array' })).toBe(state)
  })
  it('recovers the last readable value from a broken input', () => {
    const state = after(fresh(), { type: 'edit', source: '[7' }, { type: 'open', target: 'array' })
    expect(state).toMatchObject({ source: '[10, 20, 30, 40]', parsed: { ok: true } })
  })
  it('returns to pairs for fromEntries()', () => {
    const state = after(fresh(), { type: 'load', source: '[["a", 1]]' }, { type: 'open', target: 'number.abs' })
    expect(returned(after(state, { type: 'open', target: 'object.fromEntries' }))).toEqual({ a: 1 })
  })
})

describe('between visits', () => {
  it('restores the value, method, arguments and result', () => {
    const before = after(fresh(),
      { type: 'edit', source: '[1, 2, 3]' }, { type: 'open', target: 'array.map' },
      { type: 'change-arguments', drafts: { callback: { kind: 'callback', enabled: true, presetId: 'arithmetic', slots: { operator: '+', amount: '5' } } } })
    const restored = reload(before)
    expect(restored).toMatchObject({ source: '[1, 2, 3]', touched: true, method: { id: 'array.map' } })
    expect(returned(restored)).toEqual([6, 7, 8])
  })
  it('restores null, which has no method', () => {
    const restored = reload(after(fresh(), { type: 'open', target: 'null' }))
    expect(restored).toMatchObject({ typeId: 'null', method: null, run: null })
    expect(addressOf(restored)).toBe('null')
  })
  it('lets the address choose the method', () => {
    const restored = reload(after(fresh(), { type: 'edit', source: '[5]' }), 'string.split')
    expect(restored).toMatchObject({ typeId: 'string', method: { id: 'string.split' } })
    expect(after(restored, { type: 'open', target: 'array' }).source).toBe('[5]')
  })
  it('ignores an unknown address', () => {
    expect(restoreState(javascript, null, 'nope').method?.id).toBe('array.map')
  })
  it('ignores damaged data', () => {
    for (const value of [null, 1, [], {}, { typeId: 'array' }, { typeId: 'array', methodId: 'x', sources: { array: 1 }, drafts: null }]) {
      expect(isSession(value)).toBe(false)
    }
    const odd = restoreState(javascript, {
      typeId: 'array', methodId: 'array.gone', sources: { array: '[1, ', string: '5' }, drafts: { callback: 'x' as never },
    }, '')
    expect(odd).toMatchObject({ source: '[10, 20, 30, 40]', method: { id: 'array.map' } })
    expect(odd.sources).not.toHaveProperty('string')
  })
  it('falls back to defaults when saved arguments no longer fit', () => {
    const restored = restoreState(javascript, {
      typeId: 'array', methodId: 'array.map', sources: { array: '[1]' },
      drafts: { callback: { kind: 'callback', enabled: true, presetId: 'removed', slots: {} } },
    }, '')
    expect(restored.touched).toBe(false)
    expect(returned(restored)).toEqual([2])
  })
})
