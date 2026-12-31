import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { CallbackParam } from '@/core/types'
import { describeBehavior } from '@/features/explorer/Behavior'
import { searchMethods } from '@/features/search/searchMethods'
import { javascript } from '@/languages/javascript'
import { javascriptInSpanish, texts } from '@/languages/javascript/es'
import { phrases } from '@/languages/javascript/es/phrases'
import { messages } from './es'
import { setMessages, t } from '.'

afterEach(() => setMessages('en', {}))

const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((path) => /\.tsx?$/.test(path) && !/\.test\.|i18n/.test(path))
  .map((path) => readFileSync(join('src', path), 'utf8'))

/** Every literal passed to `t()` or `msg()`. */
const used = new Set(files.flatMap((code) =>
  [...code.matchAll(/\b(?:t|msg)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map((match) => match[2]!.replace(/\\(.)/g, '$1'))))

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
const codeIn = (text: string) => (text.match(/`[^`]+`/g) ?? []).sort()

describe('messages', () => {
  it('cover the interface, without leftovers', () => {
    expect(used.size).toBeGreaterThan(200)
    expect([...used].filter((text) => !(text in messages))).toEqual([])
    expect(Object.keys(messages).filter((text) => !used.has(text))).toEqual([])
  })

  it('keep the same values', () => {
    for (const [english, spanish] of Object.entries(messages)) expect(placeholders(spanish), english).toEqual(placeholders(english))
  })

  it('fill in values, and leave braces of examples alone', () => {
    expect(t('{count} methods', { count: 3 })).toBe('3 methods')
    expect(t('Use an object, like { a: 1 }')).toBe('Use an object, like { a: 1 }')
    setMessages('es', messages)
    expect(t('{count} methods', { count: 3 })).toBe('3 métodos')
    expect(describeBehavior(javascript.methods.find(({ id }) => id === 'array.sort')!).label).toBe('Cambia el original')
    expect(javascript.parse('[1, 2')).toMatchObject({ error: { message: 'A este array le falta el ] de cierre' } })
  })
})

describe('JavaScript in Spanish', () => {
  const spanish = javascriptInSpanish

  it('explains every method completely, with the same code', () => {
    const count = Object.values(texts).reduce((sum, group) => sum + Object.keys(group).length, 0)
    expect(count).toBe(javascript.methods.length)
    spanish.methods.forEach(({ id, content }, i) => {
      const original = javascript.methods[i]!.content
      for (const field of ['what', 'problem', 'returns', 'mutation'] as const) {
        expect(content[field], `${id} ${field}`).not.toBe(original[field])
        expect(codeIn(content[field]), `${id} ${field}`).toEqual(codeIn(original[field]))
      }
      for (const field of ['useWhen', 'avoidWhen'] as const) {
        expect(content[field].map(codeIn), `${id} ${field}`).toEqual(original[field].map(codeIn))
      }
      expect(content.alternatives.map(({ methodId, note }) => [methodId, codeIn(note)]), id)
        .toEqual(original.alternatives.map(({ methodId, note }) => [methodId, codeIn(note)]))
      expect(codeIn(content.gotcha ?? ''), id).toEqual(codeIn(original.gotcha ?? ''))
      expect(!!content.gotcha, id).toBe(!!original.gotcha)
      expect({ ...content.example, caption: '' }).toEqual({ ...original.example, caption: '' })
      expect(texts[javascript.methods[i]!.typeId]![javascript.methods[i]!.name]!.notes, id).toHaveLength(original.alternatives.length)
    })
  })

  it('keeps callbacks working and translates their labels', () => {
    spanish.methods.forEach((method, i) => method.params.forEach((param, j) => {
      const original = javascript.methods[i]!.params[j]!
      expect(param.id).toBe(original.id)
      if (param.kind !== 'callback') return
      param.presets.forEach((preset, k) => expect(preset.build).toBe((original as CallbackParam).presets[k]!.build))
    }))
    for (const [english, text] of Object.entries(phrases)) expect(codeIn(text), english).toEqual(codeIn(english))
  })

  it('keeps comparisons and challenges the same apart from their words', () => {
    spanish.comparisons.forEach(({ difference, ...rest }, i) => {
      const { difference: original, ...same } = javascript.comparisons[i]!
      expect(rest).toEqual(same)
      expect(new Set(codeIn(difference)), original).toEqual(new Set(codeIn(original)))
    })
    spanish.challenges.forEach((challenge, i) => {
      const original = javascript.challenges[i]!
      expect([challenge.source, challenge.wants, challenge.answerId, challenge.args]).toEqual([original.source, original.wants, original.answerId, original.args])
      expect(codeIn(challenge.why), challenge.id).toEqual(codeIn(original.why))
      for (const [id, option] of Object.entries(challenge.others)) {
        expect(option.args).toEqual(original.others[id]!.args)
        expect(option.note).not.toBe(original.others[id]!.note)
        expect(codeIn(option.note), `${challenge.id} ${id}`).toEqual(codeIn(original.others[id]!.note))
      }
    })
  })

  const top = (query: string) => {
    setMessages('es', messages)
    return searchMethods(spanish.methods, query)[0]?.id
  }

  it('finds every method by its exact name', () => {
    setMessages('es', messages)
    for (const { name } of spanish.methods) expect(searchMethods(spanish.methods, name)[0]?.name, name).toBe(name)
  })

  it.each([
    ['sumar', 'array.reduce'], ['último elemento', 'array.at'], ['cómo obtener el último elemento', 'array.at'],
    ['quitar espacios', 'string.trim'], ['moneda', 'number.toLocaleString'], ['dinero', 'number.toLocaleString'],
    ['redondear', 'number.round'], ['redondear hacia abajo', 'number.floor'], ['ceros a la izquierda', 'string.padStart'],
    ['fusionar objetos', 'object.assign'], ['mayúsculas', 'string.toUpperCase'], ['ordenar', 'array.sort'],
    ['agrupar', 'array.groupBy'], ['recorrer', 'array.forEach'], ['aplanar', 'array.flat'], ['último caracter', 'string.at'],
    ['mayor', 'number.max'], ['texto a número', 'string.parseInt'], ['agregar elemento', 'array.push'],
    ['quitar el último', 'array.pop'], ['quitar el primero', 'array.shift'], ['contiene', 'array.includes'],
    ['filtrar', 'array.filter'], ['buscar', 'array.find'], ['dividir texto', 'string.split'], ['invertir', 'array.reverse'],
    ['raíz cuadrada', 'number.sqrt'], ['remove spaces', 'string.trim'],
  ])('%s → %s', (query, id) => {
    expect(top(query)).toBe(id)
  })
})
