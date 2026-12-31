import type { Trial } from '@/core/engine/trial'
import type { ArgumentChoices, LanguageDefinition, MethodDefinition } from '@/core/types'
import { displayName } from '@/features/explorer/Behavior'
import { describeValue, shorten } from '@/features/inspector/ValueView'
import { comparable } from '@/features/shell/route'
import { t } from '@/i18n'

/** What is written about a pair, whichever method comes first. */
export function lookUp(language: LanguageDefinition, [a, b]: [MethodDefinition, MethodDefinition]) {
  const found = language.comparisons.find(({ methodIds }) => methodIds.includes(a.id) && methodIds.includes(b.id))
  if (found) {
    const args: ArgumentChoices[] = found.args ? [...found.args] : [{}, {}]
    return { difference: found.difference, source: found.source, args: found.methodIds[0] === a.id ? args : args.reverse() }
  }
  const type = language.types.find(({ id }) => id === a.typeId)!
  const about = (from: MethodDefinition, to: MethodDefinition) => {
    const note = from.content.alternatives.find(({ methodId }) => methodId === to.id)?.note
    return note && `\`${displayName(to)}\` ${note}.`
  }
  return { difference: about(a, b) ?? about(b, a) ?? null, source: type.examples[0]!.source, args: [{}, {}] }
}

/** Keeps the second method when it still fits, and otherwise suggests a related one. */
export function partnerFor(language: LanguageDefinition, first: MethodDefinition, second: MethodDefinition): string {
  const options = comparable(language).filter(({ id, typeId }) => id !== first.id && typeId === first.typeId)
  const known = language.comparisons.find(({ methodIds }) => methodIds.includes(first.id))?.methodIds.find((id) => id !== first.id)
  const related = first.content.alternatives.map(({ methodId }) => methodId)
  return [second.id, known, ...related].find((id) => options.some((option) => option.id === id)) ?? options[0]!.id
}

export interface Fact {
  label: string
  values: [string, string]
  isCode?: boolean
}

/** Measured facts about both runs, in the order they matter. */
export function factsOf(language: LanguageDefinition, trials: [Trial, Trial]): Fact[] {
  const each = (read: (trial: Trial) => string) => trials.map(read) as [string, string]
  const facts: Fact[] = [
    {
      label: t('Returns'), isCode: true,
      values: each(({ result }) => (result.status === 'ok' ? shorten(language.format(result.returned), 80) : result.error.name)),
    },
    { label: t('Kind of result'), values: each(({ result }) => (result.status === 'ok' ? describeValue(result.returned, language) : t('Error'))) },
    { label: t('Original'), values: each(({ result }) => (result.mutated ? t('Changes') : result.stateChange ? t('Gets locked') : t('Stays the same'))) },
  ]
  // Sorting calls its callback as often as the browser likes, so only walks along the array are counted.
  const walks = trials.some(({ operation }) => operation.args.some((arg) => arg.kind === 'callback' && !arg.roles.includes('left')))
  if (walks) {
    facts.push({ label: t('Callback runs'), values: each(({ result }) => result.trace.length === 1 ? t('1 time') : t('{count} times', { count: result.trace.length })) })
  }
  return facts
}
