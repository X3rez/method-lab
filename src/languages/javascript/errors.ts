import type { FriendlyError, Operation } from '@/core/types'
import { t } from '@/i18n'

/** Adds a plain-language explanation to errors JavaScript really threw. */
export function explainError(error: unknown, operation: Operation): FriendlyError {
  const name = error instanceof Error ? error.name : 'Error'
  const message = error instanceof Error ? error.message : String(error)
  const { method, target } = operation

  let explanation: string | undefined
  if (method.name === 'reduce' && Array.isArray(target) && target.length === 0) {
    explanation = t('The array is empty and there is no initial value, so there is nothing to return. Switch on initialValue to fix it.')
  } else if (method.name === 'toLocaleString') {
    explanation = t('Check the arguments: a locale looks like "en-US", and the currency style also needs a currency such as "EUR".')
  } else if (method.name === 'with' && name === 'RangeError') {
    explanation = t('with() can only replace an existing position. It never makes the array longer.')
  } else if (name === 'RangeError') {
    explanation = t('The argument is outside the range this method accepts. The parameter description lists the limits.')
  }
  return { name, message, explanation }
}
