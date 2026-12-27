/** Structural equality for literal values. Treats NaN as equal to itself and 0 as different from -0. */
export function isSame(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  if (Array.isArray(a) && a.length !== (b as unknown[]).length) return false
  return keysA.every(
    (key, i) =>
      key === keysB[i] &&
      isSame((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  )
}
