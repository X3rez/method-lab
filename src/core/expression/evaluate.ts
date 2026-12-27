import type { Expression, Role } from '../types'

export type Environment = Partial<Record<Role, unknown>>
export type Log = (values: unknown[]) => void

/** Runs a callback body. Only the node kinds below exist, so nothing else can run. */
export function evaluate(expression: Expression, env: Environment, log: Log): unknown {
  switch (expression.kind) {
    case 'literal':
      return expression.value
    case 'param':
      return env[expression.role]
    case 'member':
      return (evaluate(expression.object, env, log) as Record<string, unknown>)[expression.key]
    case 'log':
      log(expression.args.map((arg) => evaluate(arg, env, log)))
      return undefined
    case 'array':
      return expression.items.map((item) => evaluate(item, env, log))
    case 'call': {
      const object = evaluate(expression.object, env, log)
      if (typeof object !== 'string') {
        throw new TypeError(`${expression.method}() only works on text, but received ${typeof object}`)
      }
      const args = expression.args.map((arg) => evaluate(arg, env, log)) as [string]
      return (object[expression.method] as (...args: string[]) => unknown).apply(object, args)
    }
    case 'binary': {
      // Typed as numbers so TypeScript allows the operators; at run time these
      // are the native operators with their native coercion rules.
      const left = evaluate(expression.left, env, log) as number
      const right = evaluate(expression.right, env, log) as number
      switch (expression.operator) {
        case '+': return left + right
        case '-': return left - right
        case '*': return left * right
        case '/': return left / right
        case '%': return left % right
        case '===': return left === right
        case '!==': return left !== right
        case '>': return left > right
        case '>=': return left >= right
        case '<': return left < right
        case '<=': return left <= right
      }
    }
  }
}
