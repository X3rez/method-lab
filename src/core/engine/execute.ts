import { evaluate, type Environment } from '../expression/evaluate'
import type { CallbackValue, ExecutionResult, LanguageDefinition, Operation, TraceStep } from '../types'
import { isSame } from './equality'

/** Turns a callback description into a real function that records each call. */
function compileCallback(callback: CallbackValue, target: unknown, trace: TraceStep[], logs: unknown[][]) {
  return (...received: unknown[]) => {
    const env: Environment = {}
    callback.roles.forEach((role, i) => { env[role] = received[i] })
    const returned = evaluate(callback.body, env, (values) => logs.push(structuredClone(values)))
    // Array methods end their callback arguments with (index, array).
    const position = received.at(-1) === target ? received.at(-2) : null
    trace.push({ index: typeof position === 'number' ? position : null, args: structuredClone(env), returned: structuredClone(returned) })
    return returned
  }
}

/** Runs an operation on a copy of the input and reports what really happened. */
export function execute(language: LanguageDefinition, operation: Operation): ExecutionResult {
  const target = structuredClone(operation.target)
  const trace: TraceStep[] = []
  const logs: unknown[][] = []
  const stateBefore = language.inspect(target)
  const args = operation.args.map((arg) =>
    arg.kind === 'callback' ? compileCallback(arg, target, trace, logs) : structuredClone(arg.value),
  )
  const observe = () => ({
    original: operation.target,
    targetAfter: structuredClone(target),
    mutated: !isSame(operation.target, target),
    stateChange: language.inspect(target) === stateBefore ? null : language.inspect(target),
    logs,
    trace,
  })

  try {
    const returned = language.invoke(operation.method, target, args)
    return {
      status: 'ok',
      ...observe(),
      returned: structuredClone(returned),
      returnedIsTarget: typeof target === 'object' && target !== null && returned === target,
    }
  } catch (error) {
    return { status: 'error', ...observe(), error: language.explainError(error, operation) }
  }
}
