import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { t } from '@/i18n'
import { printStep } from './codegen/expression'
import { nameRoles } from './codegen/names'
import { generateProgram } from './codegen/program'
import { printValue } from './codegen/value'
import { challenges } from './content/challenges'
import { comparisons } from './content/comparisons'
import { demo } from './content/demo'
import { explainError } from './errors'
import { methods } from './methods'
import { parse, parseList } from './parser/parse'
import { types } from './types'

const OWNERS: Record<string, unknown> = { Object, Number, Array, Math }

/** Calls the real built-in. Names come only from the method registry. */
function invoke(method: MethodDefinition, target: unknown, args: unknown[]): unknown {
  if (method.kind === 'property') return (target as Record<string, unknown>)[method.name]
  const host = method.kind === 'static' ? OWNERS[method.owner ?? ''] : target
  const callable = (host as Record<string, (...args: unknown[]) => unknown>)[method.name]
  if (typeof callable !== 'function') {
    throw new TypeError(t('{method}() is not available in this browser', { method: method.name }))
  }
  return callable.apply(host, method.kind === 'static' ? [target, ...args] : args)
}

const PROTOTYPES: Record<string, object> = {
  array: Array.prototype, string: String.prototype, number: Number.prototype, boolean: Boolean.prototype,
}

function supports(method: MethodDefinition): boolean {
  const host = method.kind === 'static' ? OWNERS[method.owner ?? ''] : PROTOTYPES[method.typeId]
  return !!host && method.name in (host as object)
}

function inspect(value: unknown): string | null {
  if (typeof value !== 'object' || value === null) return null
  if (Object.isFrozen(value)) return t('Frozen: its properties can no longer be added, removed or changed.')
  if (Object.isSealed(value)) return t('Sealed: its values can change, but no properties can be added or removed.')
  return null
}

export const javascript: LanguageDefinition = {
  id: 'javascript', label: 'JavaScript', shortLabel: 'JS', status: 'available',
  types, methods, comparisons, challenges, demo, parse, parseList, invoke, supports, inspect, explainError,
  format: (value) => printValue(value),
  generate: generateProgram,
  describeStep: ({ args, target }, step) => {
    const callback = args.find((arg) => arg.kind === 'callback')
    return callback ? printStep(callback, nameRoles(target), step) : { source: '', filled: '' }
  },
}
