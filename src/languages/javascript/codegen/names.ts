import type { Role } from '@/core/types'
import { detectType, elementKind } from '../parser/detect'

const ARRAY_NAMES = {
  number: ['numbers', 'number'],
  string: ['words', 'word'],
  object: ['items', 'item'],
  array: ['lists', 'list'],
  mixed: ['values', 'value'],
  empty: ['values', 'value'],
} as const

const TARGET_NAMES: Record<string, string> = {
  string: 'text', object: 'object', number: 'value', boolean: 'flag', null: 'value',
}

export function nameTarget(value: unknown): string {
  if (Array.isArray(value)) return ARRAY_NAMES[elementKind(value)][0]
  return TARGET_NAMES[detectType(value) ?? ''] ?? 'value'
}

/** Names callback parameters after the array they come from, e.g. numbers → number. */
export function nameRoles(target: unknown): Record<Role, string> {
  return {
    element: ARRAY_NAMES[elementKind(target)][1],
    index: 'index', accumulator: 'accumulator', left: 'a', right: 'b',
  }
}
