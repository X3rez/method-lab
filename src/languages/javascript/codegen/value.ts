const INLINE_WIDTH = 56
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

export function printKey(key: string): string {
  // As a plain key, __proto__ would set the prototype instead of a property.
  if (key === '__proto__') return '["__proto__"]'
  return IDENTIFIER.test(key) ? key : JSON.stringify(key)
}

export function printAccess(key: string): string {
  return IDENTIFIER.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`
}

function printParts(value: object, print: (value: unknown) => string): [string, string[], string] {
  if (Array.isArray(value)) return ['[', Array.from(value, print), ']']
  const entries = Object.entries(value).map(([key, item]) => `${printKey(key)}: ${print(item)}`)
  return ['{', entries, '}']
}

function printInline(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (Object.is(value, -0)) return '-0'
  if (typeof value !== 'object' || value === null) return String(value)
  const [open, parts, close] = printParts(value, printInline)
  const pad = open === '{' && parts.length > 0 ? ' ' : ''
  return `${open}${pad}${parts.join(', ')}${pad}${close}`
}

/** Prints a value as JavaScript source, breaking long arrays and objects over lines. */
export function printValue(value: unknown, indent = ''): string {
  const inline = printInline(value)
  if (typeof value !== 'object' || value === null || inline.length + indent.length <= INLINE_WIDTH) return inline
  const inner = `${indent}  `
  const [open, parts, close] = printParts(value, (item) => printValue(item, inner))
  return `${open}\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}${close}`
}
