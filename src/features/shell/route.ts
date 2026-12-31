import type { LanguageDefinition } from '@/core/types'

export type View = 'home' | 'playground' | 'compare' | 'challenges'

export type Route =
  | { view: 'home' }
  | { view: 'playground' }
  | { view: 'compare'; pair: [string, string] }
  | { view: 'challenges'; challengeId: string }

/** Methods that can share one value. Some take a different input than the rest of their type. */
export function comparable(language: LanguageDefinition) {
  return language.methods.filter((method, _, all) =>
    !method.requires && all.some((other) => other !== method && !other.requires && other.typeId === method.typeId))
}

/** Turns the part of the URL after # into a view. Anything incomplete or unknown opens a sensible start. */
export function readRoute(language: LanguageDefinition, address: string, nextChallengeId: () => string): Route {
  if (address === '') return { view: 'home' }
  const [view, first, second] = address.split('/')
  if (view === 'compare') {
    const [a, b] = [first, second].map((wanted) => comparable(language).find(({ id }) => id === wanted))
    const valid = a && b && a !== b && a.typeId === b.typeId
    return { view, pair: valid ? [a.id, b.id] : language.comparisons[0]!.methodIds }
  }
  if (view === 'challenges') {
    return { view, challengeId: language.challenges.some(({ id }) => id === first) ? first! : nextChallengeId() }
  }
  return { view: 'playground' }
}

/** Null for the playground, whose address is the open method. */
export function addressOfRoute(route: Route): string | null {
  if (route.view === 'home') return ''
  if (route.view === 'compare') return ['compare', ...route.pair].join('/')
  if (route.view === 'challenges') return `challenges/${route.challengeId}`
  return null
}
