import { expect, it } from 'vitest'
import { createDrafts, derive, draftForPreset, presetsFor, resolveArguments, type ArgumentDrafts } from '@/core/engine/arguments'
import { execute } from '@/core/engine/execute'
import type { MethodDefinition } from '@/core/types'
import { javascript } from '..'
import { printValue } from '../codegen/value'
import { runForReal } from './runForReal'

/** Awkward inputs on top of the examples users can load. */
const EXTRA_INPUTS: Record<string, string[]> = {
  array: ['[3, 1, 2, 10, 9]', '[5]', '[-1, 0, 1.5]', '[[1, 2], [3]]', '[{ a: { b: 1 } }, { a: null }]', '[{}, {}]',
    '["a-long-enough-word", "another-long-enough-word", "yet-another-long-word"]', '[true, false]', '[NaN, 1]',
    '[["a", 1], ["a", 2], ["__proto__", 3]]', '[undefined, null]', '["", ""]'],
  string: ['""', '"👋 hi"', '"a\\nb"', '"0x1F"', '"$& $1"'],
  object: ['{}', '{ "__proto__": 1, "a b": 2, 3: 4 }', '{ a: { b: [1] }, c: undefined }'],
  number: ['0', '-0', '1e21', '-12.5', 'Infinity', '9007199254740993'],
}

/** Every callback preset, every option, and optional arguments both on and off. */
function variations(method: MethodDefinition, target: unknown): ArgumentDrafts[] {
  const base = createDrafts(method, target)
  const all = [base]
  for (const param of method.params) {
    if (param.optional) {
      all.push({ ...base, [param.id]: { ...base[param.id]!, enabled: !base[param.id]!.enabled } })
    }
    if (param.kind !== 'callback') continue
    for (const preset of presetsFor(param, target)) {
      const slots = draftForPreset(preset, target)
      const draft = { kind: 'callback' as const, enabled: true, presetId: preset.id, slots }
      all.push({ ...base, [param.id]: draft })
      for (const slot of preset.slots) {
        if (slot.kind !== 'choice') continue
        for (const option of derive(slot.options, target)) {
          all.push({ ...base, [param.id]: { ...draft, slots: { ...slots, [slot.id]: option } } })
        }
      }
    }
  }
  return all
}

/** Compares the engine with the generated program running as real JavaScript. */
export function checkConformance(typeIds: string[]) {
  for (const method of javascript.methods.filter(({ typeId }) => typeIds.includes(typeId))) {
    it(method.id, () => {
      const type = javascript.types.find(({ id }) => id === (method.requires?.typeId ?? method.typeId))!
      const sources = [...type.examples.map(({ source }) => source), ...(EXTRA_INPUTS[type.id] ?? [])]
      let runs = 0
      for (const source of sources) {
        const parsed = javascript.parse(source)
        if (!parsed.ok) throw new Error(`Bad test input: ${source}`)
        if (method.requires && !method.requires.check(parsed.value)) continue
        for (const drafts of variations(method, parsed.value)) {
          const resolved = resolveArguments(javascript, method, drafts, parsed.value)
          if (!resolved.ok) throw new Error(`${source}: ${JSON.stringify(resolved.errors)}`)
          const operation = { method, target: parsed.value, args: resolved.args }
          const code = javascript.generate(operation)
          const result = execute(javascript, operation)
          runs += 1

          if (result.status === 'error') {
            expect(() => runForReal(code), code).toThrow(result.error.message)
            continue
          }
          const expected = [...result.logs.map((values) => values.map((value) => printValue(value)).join(' ')), printValue(result.returned)]
          if (method.mutates) expected.push(printValue(result.targetAfter))
          expect(runForReal(code), code).toEqual(expected)
          // A method described as safe must never change the original.
          if (!method.mutates) expect(result.mutated || result.stateChange, code).toBeFalsy()
          if (method.outcome === 'nothing') expect(result.returned).toBeUndefined()
        }
      }
      expect(runs).toBeGreaterThan(0)
    })
  }
}
