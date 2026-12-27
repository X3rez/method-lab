import type { BinaryOperator, CallbackValue, Expression, Role, TraceStep } from '@/core/types'
import { printAccess, printValue } from './value'

const PRECEDENCE: Record<BinaryOperator, number> = {
  '===': 1, '!==': 1, '>': 2, '>=': 2, '<': 2, '<=': 2, '+': 3, '-': 3, '*': 4, '/': 4, '%': 4,
}

type Names = Record<Role, string>

export function printExpression(expression: Expression, names: Names): string {
  switch (expression.kind) {
    case 'literal': return printValue(expression.value)
    case 'param': return names[expression.role]
    case 'member': return printExpression(expression.object, names) + printAccess(expression.key)
    case 'log': return `console.log(${expression.args.map((arg) => printExpression(arg, names)).join(', ')})`
    case 'array': return `[${expression.items.map((item) => printExpression(item, names)).join(', ')}]`
    case 'call': {
      const args = expression.args.map((arg) => printExpression(arg, names)).join(', ')
      return `${printExpression(expression.object, names)}.${expression.method}(${args})`
    }
    case 'binary': {
      const own = PRECEDENCE[expression.operator]
      const print = (side: Expression, isRight: boolean) => {
        const text = printExpression(side, names)
        const weaker = side.kind === 'binary' &&
          (PRECEDENCE[side.operator] < own || (isRight && PRECEDENCE[side.operator] === own))
        return weaker ? `(${text})` : text
      }
      return `${print(expression.left, false)} ${expression.operator} ${print(expression.right, true)}`
    }
  }
}

export function printCallback(callback: CallbackValue, names: Names): string {
  const params = callback.roles.map((role) => names[role])
  const head = params.length === 1 ? params[0] : `(${params.join(', ')})`
  return `${head} => ${printExpression(callback.body, names)}`
}

/** Replaces parameters with the values they had, reading object properties along the way. */
function fillIn(expression: Expression, args: TraceStep['args']): Expression {
  const fill = (part: Expression) => fillIn(part, args)
  switch (expression.kind) {
    case 'literal': return expression
    case 'param': return { kind: 'literal', value: args[expression.role] }
    case 'member': {
      const object = fill(expression.object)
      const isObject = object.kind === 'literal' && typeof object.value === 'object' && object.value !== null
      return isObject
        ? { kind: 'literal', value: (object.value as Record<string, unknown>)[expression.key] }
        : { ...expression, object }
    }
    case 'binary': return { ...expression, left: fill(expression.left), right: fill(expression.right) }
    case 'call': return { ...expression, object: fill(expression.object), args: expression.args.map(fill) }
    case 'array': return { ...expression, items: expression.items.map(fill) }
    case 'log': return { ...expression, args: expression.args.map(fill) }
  }
}

export function printStep(callback: CallbackValue, names: Names, step: TraceStep) {
  return { source: printExpression(callback.body, names), filled: printExpression(fillIn(callback.body, step.args), names) }
}
