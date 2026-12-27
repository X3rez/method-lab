import type { BinaryOperator, Expression, ExpressionCall, Role } from '../types'

/** Small constructors that keep callback presets readable. */
export const literal = (value: unknown): Expression => ({ kind: 'literal', value })
export const param = (role: Role): Expression => ({ kind: 'param', role })
export const member = (object: Expression, key: string): Expression => ({ kind: 'member', object, key })
export const array = (...items: Expression[]): Expression => ({ kind: 'array', items })
export const log = (...args: Expression[]): Expression => ({ kind: 'log', args })
export const binary = (left: Expression, operator: BinaryOperator, right: Expression): Expression => ({
  kind: 'binary', operator, left, right,
})
export const call = (object: Expression, method: ExpressionCall, ...args: Expression[]): Expression => ({
  kind: 'call', object, method, args,
})
