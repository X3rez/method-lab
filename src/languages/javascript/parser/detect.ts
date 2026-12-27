/** The MethodLab type of a parsed value, or null when it has none. */
export function detectType(value: unknown): string | null {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  switch (typeof value) {
    case 'string': return 'string'
    case 'number': return 'number'
    case 'boolean': return 'boolean'
    case 'object': return 'object'
    default: return null
  }
}

export type ElementKind = 'empty' | 'number' | 'string' | 'object' | 'array' | 'mixed'

/** What an array holds, used to pick fitting names and callback presets. */
export function elementKind(value: unknown): ElementKind {
  if (!Array.isArray(value) || value.length === 0) return 'empty'
  const kinds = new Set(value.map(detectType))
  const [kind] = kinds
  return kinds.size === 1 && (kind === 'number' || kind === 'string' || kind === 'object' || kind === 'array') ? kind : 'mixed'
}
