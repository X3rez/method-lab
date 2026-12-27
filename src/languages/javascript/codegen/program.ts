import type { Operation } from '@/core/types'
import { printCallback } from './expression'
import { nameRoles, nameTarget } from './names'
import { printValue } from './value'

const MAX_LINE = 68

function printCall({ method, target, args }: Operation, targetName: string): string {
  if (method.kind === 'property') return `${targetName}.${method.name}`
  const names = nameRoles(target)
  const printed = args.map((arg) => (arg.kind === 'callback' ? printCallback(arg, names) : printValue(arg.value)))
  const callee = method.kind === 'static' ? `${method.owner}.${method.name}` : `${targetName}.${method.name}`
  const all = method.kind === 'static' ? [targetName, ...printed] : printed
  const inline = `${callee}(${all.join(', ')})`
  if (inline.length + 'const result = ;'.length <= MAX_LINE || all.length < 2) return inline
  return `${callee}(\n${all.map((arg) => `  ${arg.replaceAll('\n', '\n  ')},`).join('\n')}\n)`
}

/** A complete program for the operation: declare, call, and log what matters. */
export function generateProgram(operation: Operation): string {
  const name = nameTarget(operation.target)
  const lines = [
    `const ${name} = ${printValue(operation.target)};`,
    '',
    `const result = ${printCall(operation, name)};`,
    '',
    'console.log(result);',
  ]
  if (operation.method.mutates) lines.push(`console.log(${name});`)
  return lines.join('\n')
}
