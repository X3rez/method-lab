import { isSame } from '@/core/engine/equality'
import { tryMethod, type Trial } from '@/core/engine/trial'
import type { ChallengeDefinition, LanguageDefinition, MethodDefinition } from '@/core/types'

/** Reads a value written in the content files. They are checked by the tests. */
export function readValue(language: LanguageDefinition, source: string): unknown {
  const parsed = language.parse(source)
  if (!parsed.ok) throw new Error(`Cannot read ${source}: ${parsed.error.message}`)
  return parsed.value
}

export interface Attempt {
  method: MethodDefinition
  trial: Trial
  isAnswer: boolean
  /** Measured: whether this run really produced what the challenge asks for. */
  works: boolean
  explanation: string
}

/** Runs a choice for real and checks the outcome against the goal. */
export function judge(language: LanguageDefinition, challenge: ChallengeDefinition, methodId: string): Attempt {
  const isAnswer = methodId === challenge.answerId
  const option = challenge.others[methodId]
  const method = language.methods.find(({ id }) => id === methodId)
  const target = readValue(language, challenge.source)
  const trial = method && tryMethod(language, method, target, isAnswer ? challenge.args : option?.args)
  if (!method || !trial) throw new Error(`Challenge ${challenge.id} cannot run ${methodId}`)

  const { result } = trial
  const { returned, original } = challenge.wants
  const works = result.status === 'ok' &&
    (returned === undefined || isSame(result.returned, readValue(language, returned))) &&
    isSame(result.targetAfter, original === undefined ? target : readValue(language, original))
  return { method, trial, isAnswer, works, explanation: isAnswer ? challenge.why : option!.note }
}

/** The choices in catalog order, so their place gives nothing away. */
export function optionsOf(language: LanguageDefinition, challenge: ChallengeDefinition): MethodDefinition[] {
  return language.methods.filter(({ id }) => id === challenge.answerId || id in challenge.others)
}
