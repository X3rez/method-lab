import type {
  CallbackParam, CallbackPreset, Derived, LanguageDefinition, LiteralKind,
  MethodDefinition, ParamDefinition, ResolvedArgument,
} from '../types'
import { t } from '@/i18n'

/** What the user has typed or picked for one parameter. */
export type ArgumentDraft =
  | { kind: 'literal'; enabled: boolean; source: string }
  | { kind: 'callback'; enabled: boolean; presetId: string; slots: Record<string, string> }

export type ArgumentDrafts = Record<string, ArgumentDraft>

export type ResolveResult =
  | { ok: true; args: ResolvedArgument[] }
  /** Keys are `paramId` or `paramId.slotId`. */
  | { ok: false; errors: Record<string, string> }

export function derive<T>(value: Derived<T>, target: unknown): T {
  return typeof value === 'function' ? (value as (target: unknown) => T)(target) : value
}

export function presetsFor(param: CallbackParam, target: unknown): CallbackPreset[] {
  return param.presets.filter((preset) => preset.suits?.(target) ?? true)
}

export function draftForPreset(preset: CallbackPreset, target: unknown): Record<string, string> {
  return Object.fromEntries(preset.slots.map((slot) => [slot.id, derive(slot.initial, target)]))
}

function createDraft(param: ParamDefinition, target: unknown): ArgumentDraft {
  const enabled = !param.optional || (param.startsEnabled ?? false)
  if (param.kind === 'literal') return { kind: 'literal', enabled, source: derive(param.initial, target) }
  const preset = presetsFor(param, target)[0]
  if (!preset) throw new Error(`No callback preset of "${param.id}" suits this value`)
  return { kind: 'callback', enabled, presetId: preset.id, slots: draftForPreset(preset, target) }
}

export function createDrafts(method: MethodDefinition, target: unknown): ArgumentDrafts {
  let drafts = Object.fromEntries(method.params.map((param) => [param.id, createDraft(param, target)]))
  for (const param of method.params) {
    if (param.kind === 'callback') drafts = applyCompanions(drafts, presetsFor(param, target)[0])
  }
  return drafts
}

/** Gives other parameters the starting values a preset depends on. */
export function applyCompanions(drafts: ArgumentDrafts, preset: CallbackPreset | undefined): ArgumentDrafts {
  const next = { ...drafts }
  for (const [id, source] of Object.entries(preset?.companions ?? {})) {
    const draft = next[id]
    if (draft?.kind === 'literal') next[id] = { ...draft, source }
  }
  return next
}

/** Whether drafts written for an earlier input still make sense for this one. */
export function draftsStillSuit(method: MethodDefinition, drafts: ArgumentDrafts, target: unknown): boolean {
  return method.params.every((param) => {
    const draft = drafts[param.id]
    if (param.kind !== 'callback' || draft?.kind !== 'callback') return true
    const preset = presetsFor(param, target).find(({ id }) => id === draft.presetId)
    return !!preset && preset.slots.every(
      (slot) => slot.kind !== 'choice' || derive(slot.options, target).includes(draft.slots[slot.id] ?? ''),
    )
  })
}

function rejectKind(value: unknown, accepts: LiteralKind): string | null {
  if (accepts === 'number' && typeof value !== 'number') return t('Use a number, like 2')
  if (accepts === 'string' && typeof value !== 'string') return t('Use text in quotes, like "a"')
  if (accepts === 'object' && (typeof value !== 'object' || value === null || Array.isArray(value))) {
    return t('Use an object, like { a: 1 }')
  }
  if (accepts === 'primitive' && typeof value === 'object' && value !== null) {
    return t('Use a single value, not an array or object')
  }
  return null
}

function readLiterals(
  language: LanguageDefinition, source: string, accepts: LiteralKind, list: boolean,
): { values: unknown[] } | { error: string } {
  const parsed = language.parseList(source)
  if (!parsed.ok) {
    return { error: parsed.error.reason === 'empty' ? t('Enter a value') : parsed.error.message }
  }
  if (!list && parsed.values.length > 1) return { error: t('Enter only one value') }
  for (const value of parsed.values) {
    const error = rejectKind(value, accepts)
    if (error) return { error }
  }
  return { values: parsed.values }
}

/** Turns drafts into validated arguments, or explains what is wrong with each. */
export function resolveArguments(
  language: LanguageDefinition, method: MethodDefinition, drafts: ArgumentDrafts, target: unknown,
): ResolveResult {
  const errors: Record<string, string> = {}
  const args: ResolvedArgument[] = []
  let skipped = 0

  for (const param of method.params) {
    const draft = drafts[param.id]
    if (!draft?.enabled) {
      skipped += 1
      continue
    }
    // A later argument was provided, so earlier gaps must be passed explicitly.
    for (; skipped > 0; skipped -= 1) args.push({ kind: 'literal', value: undefined })

    if (param.kind === 'literal' && draft.kind === 'literal') {
      const read = readLiterals(language, draft.source, param.accepts, param.rest ?? false)
      const { max } = param
      if ('error' in read) errors[param.id] = read.error
      else if (max !== undefined && read.values.some((value) => Number(value) > max)) {
        errors[param.id] = t('MethodLab stops at {max} to keep the result readable. JavaScript allows more', { max })
      } else args.push(...read.values.map((value) => ({ kind: 'literal' as const, value })))
    } else if (param.kind === 'callback' && draft.kind === 'callback') {
      const preset = presetsFor(param, target).find(({ id }) => id === draft.presetId)
      if (!preset) {
        errors[param.id] = t('Choose a callback')
        continue
      }
      const values: Record<string, unknown> = {}
      for (const slot of preset.slots) {
        const source = draft.slots[slot.id] ?? ''
        if (slot.kind === 'choice') {
          if (derive(slot.options, target).includes(source)) values[slot.id] = source
          else errors[`${param.id}.${slot.id}`] = t('Choose an option')
          continue
        }
        const read = readLiterals(language, source, slot.accepts, false)
        if ('error' in read) errors[`${param.id}.${slot.id}`] = read.error
        else values[slot.id] = read.values[0]
      }
      if (preset.slots.every((slot) => slot.id in values)) {
        args.push({ kind: 'callback', roles: preset.roles, body: preset.build(values) })
      }
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, args }
}
