import type { ArgumentChoices, ExecutionResult, LanguageDefinition, MethodDefinition, Operation } from '../types'
import { createDrafts, draftForPreset, presetsFor, resolveArguments, type ArgumentDrafts } from './arguments'
import { execute } from './execute'

/** One real run of a method, with everything needed to show it. */
export interface Trial {
  method: MethodDefinition
  operation: Operation
  drafts: ArgumentDrafts
  code: string
  result: ExecutionResult
  /** False when the requested arguments did not suit this value, so defaults were used. */
  asRequested: boolean
}

function applyChoices(method: MethodDefinition, target: unknown, choices: ArgumentChoices): ArgumentDrafts | null {
  const drafts = createDrafts(method, target)
  for (const [id, choice] of Object.entries(choices)) {
    const param = method.params.find((candidate) => candidate.id === id)
    const draft = drafts[id]
    if (!param || !draft) return null
    if (choice === false) drafts[id] = { ...draft, enabled: false }
    else if (typeof choice === 'string') {
      if (draft.kind !== 'literal') return null
      drafts[id] = { ...draft, enabled: true, source: choice }
    } else {
      const preset = param.kind === 'callback' ? presetsFor(param, target).find((option) => option.id === choice.preset) : undefined
      if (!preset) return null
      drafts[id] = {
        kind: 'callback', enabled: true, presetId: preset.id, slots: { ...draftForPreset(preset, target), ...choice.slots },
      }
    }
  }
  return drafts
}

/** Runs a method outside the playground. Null when no arguments suit the value. */
export function tryMethod(
  language: LanguageDefinition, method: MethodDefinition, target: unknown, choices: ArgumentChoices = {},
): Trial | null {
  for (const drafts of [applyChoices(method, target, choices), createDrafts(method, target)]) {
    const resolved = drafts && resolveArguments(language, method, drafts, target)
    if (!drafts || !resolved?.ok) continue
    const operation = { method, target, args: resolved.args }
    return {
      method, operation, drafts, code: language.generate(operation), result: execute(language, operation),
      asRequested: drafts === null ? false : Object.keys(choices).length === 0 || matches(drafts, choices),
    }
  }
  return null
}

const matches = (drafts: ArgumentDrafts, choices: ArgumentChoices) =>
  Object.entries(choices).every(([id, choice]) => {
    const draft = drafts[id]
    if (!draft) return false
    if (choice === false) return !draft.enabled
    if (typeof choice === 'string') return draft.kind === 'literal' && draft.enabled && draft.source === choice
    return draft.kind === 'callback' && draft.presetId === choice.preset &&
      Object.entries(choice.slots ?? {}).every(([slot, source]) => draft.slots[slot] === source)
  })
