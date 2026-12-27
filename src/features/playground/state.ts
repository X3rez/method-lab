import {
  createDrafts, draftsStillSuit, resolveArguments, type ArgumentDrafts, type ResolveResult,
} from '@/core/engine/arguments'
import { execute } from '@/core/engine/execute'
import type { ExecutionResult, LanguageDefinition, MethodDefinition, Operation, ParseResult } from '@/core/types'

export interface Run {
  id: number
  code: string
  method: MethodDefinition
  operation: Operation
  result: ExecutionResult
}

export interface PlaygroundState {
  language: LanguageDefinition
  source: string
  parsed: ParseResult
  /** The last value that could be read. It stays on screen while the input is broken. */
  value: unknown
  typeId: string
  /** The last readable value of each type, so switching types loses nothing. */
  sources: Record<string, string>
  method: MethodDefinition | null
  drafts: ArgumentDrafts
  /** Whether the user changed an argument, so defaults must not overwrite it. */
  touched: boolean
  run: Run | null
}

export type PlaygroundAction =
  | { type: 'edit'; source: string }
  | { type: 'load'; source: string; methodId?: string }
  /** Opens a method or a type by id, using the last value of that type. */
  | { type: 'open'; target: string }
  /** Loads a value and a method with arguments that were already checked. */
  | { type: 'try'; source: string; methodId: string; drafts: ArgumentDrafts }
  | { type: 'change-arguments'; drafts: ArgumentDrafts }
  | { type: 'reset-arguments' }
  | { type: 'run' }

export interface Preparation {
  resolved: ResolveResult
  operation: Operation | null
  code: string | null
}

/** Methods to offer for a value, including ones listed under another type that accept it. */
export function listMethods({ language, typeId, value, method }: PlaygroundState): MethodDefinition[] {
  return language.methods.filter(
    (candidate) =>
      candidate.typeId === typeId || candidate === method ||
      (candidate.requires?.typeId === typeId && candidate.requires.check(value)),
  )
}

/** The selected method exists for this type but cannot take this value. */
export function needsOtherInput({ method, typeId, value }: PlaygroundState): boolean {
  return !!method?.requires && !(method.requires.typeId === typeId && method.requires.check(value))
}

/** What would run right now, given the current input and arguments. */
export function prepare(state: PlaygroundState): Preparation | null {
  const { language, method, drafts, value } = state
  if (!method || needsOtherInput(state)) return null
  const resolved = resolveArguments(language, method, drafts, value)
  if (!resolved.ok) return { resolved, operation: null, code: null }
  const operation = { method, target: value, args: resolved.args }
  return { resolved, operation, code: language.generate(operation) }
}

function run(state: PlaygroundState): PlaygroundState {
  const prepared = prepare(state)
  if (!state.parsed.ok || !prepared?.operation) return state
  return {
    ...state,
    run: {
      id: (state.run?.id ?? 0) + 1,
      code: prepared.code!,
      method: prepared.operation.method,
      operation: prepared.operation,
      result: execute(state.language, prepared.operation),
    },
  }
}

function openMethod(state: PlaygroundState, method: MethodDefinition | null): PlaygroundState {
  const opened = { ...state, method, drafts: {}, touched: false }
  if (!method || needsOtherInput(opened)) return { ...opened, run: null }
  return run({ ...opened, drafts: createDrafts(method, state.value) })
}

function read(state: PlaygroundState, source: string): PlaygroundState {
  const parsed = state.language.parse(source)
  if (!parsed.ok) return { ...state, source, parsed }
  const next = {
    ...state, source, parsed, value: parsed.value, typeId: parsed.typeId,
    sources: { ...state.sources, [parsed.typeId]: source },
  }
  if (parsed.typeId !== state.typeId || !state.method) {
    const { defaultMethodId } = state.language.types.find(({ id }) => id === parsed.typeId)!
    return openMethod(next, state.language.methods.find(({ id }) => id === defaultMethodId) ?? null)
  }
  if (needsOtherInput(next) || !state.run) return openMethod(next, state.method)
  const keep = state.touched && draftsStillSuit(state.method, state.drafts, parsed.value)
  return keep ? next : { ...next, drafts: createDrafts(state.method, parsed.value), touched: false }
}

/** Switches to a type, bringing back what the user last wrote there. */
function readType(state: PlaygroundState, typeId: string): PlaygroundState {
  const example = state.language.types.find(({ id }) => id === typeId)!.examples[0]!
  return read(state, state.sources[typeId] ?? example.source)
}

function open(state: PlaygroundState, target: string): PlaygroundState {
  const { language } = state
  const method = language.methods.find(({ id }) => id === target)
  if (!method) {
    if (!language.types.some(({ id }) => id === target)) return state
    return state.typeId === target && state.parsed.ok ? state : run(readType(state, target))
  }
  if (state.parsed.ok && listMethods(state).includes(method)) return openMethod(state, method)
  if (method.requires) {
    const fitting = readType(state, method.requires.typeId)
    if (method.requires.check(fitting.value)) return openMethod(fitting, method)
  }
  return openMethod(readType(state, method.typeId), method)
}

export function reduce(state: PlaygroundState, action: PlaygroundAction): PlaygroundState {
  switch (action.type) {
    case 'edit': return read(state, action.source)
    case 'load': {
      const next = read(state, action.source)
      const method = listMethods(next).find(({ id }) => id === action.methodId)
      return method ? openMethod(next, method) : run(next)
    }
    case 'run': return run(state)
    case 'try': {
      const opened = reduce(state, { type: 'load', source: action.source, methodId: action.methodId })
      return run({ ...opened, drafts: action.drafts, touched: true })
    }
    case 'open': return open(state, action.target)
    case 'change-arguments':
      return { ...state, touched: true, drafts: action.drafts }
    case 'reset-arguments':
      return state.method ? { ...state, touched: false, drafts: createDrafts(state.method, state.value) } : state
  }
}

export function createState({ language, source }: { language: LanguageDefinition; source: string }): PlaygroundState {
  return read(
    {
      language, source, parsed: language.parse(source),
      value: undefined, typeId: '', sources: {}, method: null, drafts: {}, touched: false, run: null,
    },
    source,
  )
}
