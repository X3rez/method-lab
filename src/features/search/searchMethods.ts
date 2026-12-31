import type { MethodDefinition } from '@/core/types'
import { getLocale } from '@/i18n'

/** Words that carry no meaning in a question such as "how to get the last element". */
const FILLER = {
  en: new Set('a an and by do does from get how i in into is it my of on or some the to with'.split(' ')),
  es: new Set('a al como con de del el en es la las lo los me mi o obtener para por que se su un una uno y'.split(' ')),
}

/** Accents are easy to leave out, so they never decide a match. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Splits camelCase as well, so "case" finds toUpperCase. */
const words = (text: string) =>
  plain(text.replace(/([a-z])([A-Z])/g, '$1 $2')).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

const ENDINGS = {
  en: /(ing|ed|es|s)$/,
  es: /(ando|iendo|ad[ao]s?|id[ao]s?|ar|er|ir|[aeo]s|[aeo])$/,
}

/** Rough word stem: sorting, sorted and sorts all become sort. */
const stem = (word: string) => (word.length > 4 ? word.replace(ENDINGS[getLocale()], '') : word)

/** How strongly one query word matches a list of words, from 0 to 1. */
function closeness(token: string, candidates: string[]): number {
  let best = 0
  for (const word of candidates) {
    if (word === token) return 1
    if (stem(word) === stem(token)) best = Math.max(best, 0.9)
    else if (word.startsWith(token)) best = Math.max(best, token.length > 1 ? 0.7 : 0.4)
  }
  return best
}

function score(method: MethodDefinition, tokens: string[], phrase: string): number {
  const name = method.name.toLowerCase()
  const { what, problem, useWhen } = method.content
  const fields: [string[], number][] = [
    [words(`${method.owner ?? ''} ${method.name}`), 40],
    [words(method.keywords), 24],
    [words(`${method.category} ${method.typeId}`), 14],
    [words(what), 8],
    [words([problem, ...useWhen].join(' ')), 4],
  ]
  let total = 0
  for (const token of tokens) {
    const inName = name.includes(token) && token.length > 1 ? 30 : 0
    const best = Math.max(inName, ...fields.map(([list, weight]) => closeness(token, list) * weight))
    // Every word has to match something.
    if (best === 0) return 0
    total += best
  }
  // "last element" as a phrase says more than its words on their own.
  if (tokens.length > 1 && ` ${plain(method.keywords)} `.includes(` ${tokens.join(' ')} `)) total += 30
  // Keywords start with the most typical one, which settles ties.
  if (closeness(tokens[0]!, words(method.keywords).slice(0, 1)) > 0) total += 5
  if (name === phrase) total += 200
  else if (name.startsWith(phrase)) total += 80
  return total
}

/** Finds methods by name or by what they are for, best match first. */
export function searchMethods(methods: MethodDefinition[], query: string): MethodDefinition[] {
  const all = plain(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const meaningful = all.filter((token) => !FILLER[getLocale()].has(token))
  const tokens = meaningful.length > 0 ? meaningful : all
  if (tokens.length === 0) return []
  // "Array.isArray()" and ".map(" should both work, so the owner is optional.
  const phrase = tokens.join('')
  return methods
    .map((method, order) => ({ method, order, points: score(method, tokens, phrase) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || a.order - b.order)
    .map(({ method }) => method)
}
