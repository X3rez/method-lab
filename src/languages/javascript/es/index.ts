import type { LanguageDefinition, MethodContent, MethodDefinition, ParamDefinition } from '@/core/types'
import { javascript } from '..'
import { arrayText } from './array'
import { keywords } from './keywords'
import { booleanText, numberText, objectText } from './other'
import { phrases } from './phrases'
import { challengeTexts, differences } from './practice'
import { stringText } from './string'
import type { MethodText } from './types'

export const texts: Record<string, Record<string, MethodText>> = {
  array: arrayText, string: stringText, object: objectText, number: numberText, boolean: booleanText,
}

/** Fails loudly, and the test suite builds everything here, so nothing stays in English unnoticed. */
function need<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Missing Spanish text: ${what}`)
  return value
}

const phrase = (english: string) => need(phrases[english], english)

function translateContent(content: MethodContent, text: MethodText): MethodContent {
  const { caption, notes, ...rest } = text
  return {
    ...content, ...rest,
    example: { ...content.example, caption },
    alternatives: content.alternatives.map((alternative, i) => ({ ...alternative, note: need(notes[i], alternative.note) })),
  }
}

function translateParam(param: ParamDefinition): ParamDefinition {
  const shared = { description: phrase(param.description), type: phrase(param.type) }
  if (param.kind === 'literal') return { ...param, ...shared }
  return {
    ...param, ...shared,
    presets: param.presets.map((preset) => ({
      ...preset,
      label: phrase(preset.label),
      slots: preset.slots.map((slot) => ({
        ...slot,
        label: phrase(slot.label),
        ...(slot.kind === 'choice' && slot.optionLabels && {
          optionLabels: Object.fromEntries(Object.entries(slot.optionLabels).map(([option, label]) => [option, phrase(label)])),
        }),
      })),
    })),
  }
}

function translateMethod(method: MethodDefinition): MethodDefinition {
  const { requires } = method
  return {
    ...method,
    content: translateContent(method.content, need(texts[method.typeId]?.[method.name], method.id)),
    categoryLabel: phrase(method.category),
    params: method.params.map(translateParam),
    keywords: `${need(keywords[method.id], `keywords of ${method.id}`)} ${phrase(method.category)} ${method.keywords}`,
    ...(requires && {
      requires: {
        ...requires, message: phrase(requires.message),
        suggestion: { ...requires.suggestion, label: phrase(requires.suggestion.label) },
      },
    }),
  }
}

/** The same language with its explanations in Spanish. Code, values and behavior are shared. */
export const javascriptInSpanish: LanguageDefinition = {
  ...javascript,
  methods: javascript.methods.map(translateMethod),
  types: javascript.types.map(({ noMethods, ...type }) => ({
    ...type,
    examples: type.examples.map((example) => ({ ...example, label: phrase(example.label) })),
    ...(noMethods && {
      noMethods: {
        title: phrase(noMethods.title), body: noMethods.body.map(phrase),
        example: { ...noMethods.example, caption: phrase(noMethods.example.caption) },
      },
    }),
  })),
  comparisons: javascript.comparisons.map((comparison) => {
    const pair = comparison.methodIds.join(' ')
    return { ...comparison, difference: need(differences[pair], pair) }
  }),
  challenges: javascript.challenges.map((challenge) => {
    const { notes, ...text } = need(challengeTexts[challenge.id], challenge.id)
    return {
      ...challenge, ...text,
      others: Object.fromEntries(Object.entries(challenge.others).map(([id, option]) =>
        [id, { ...option, note: need(notes[id], `${challenge.id} ${id}`) }])),
    }
  }),
}
