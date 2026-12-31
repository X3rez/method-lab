import type { LanguageDefinition } from '@/core/types'
import { cellClass, tones, type Tone } from '@/components/valueCell'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'

const MAX_CELLS = 60
const MAX_TEXT = 2000

export function shorten(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}… (${t('{count} more characters', { count: text.length - max })})` : text
}


interface ValueViewProps {
  value: unknown
  language: LanguageDefinition
  /** One tone for the whole value, or one per array position or property. */
  tone?: Tone | ((key: string | number) => Tone)
}

/** Shows a value as the same typed cells wherever it appears. */
export function ValueView({ value, language, tone = 'plain' }: ValueViewProps) {
  const toneAt = (key: string | number) => tones[typeof tone === 'function' ? tone(key) : tone]

  if (Array.isArray(value) && value.length > 0) {
    const hidden = value.length - MAX_CELLS
    return (
      <ol className="flex flex-wrap gap-x-1.5 gap-y-2">
        {value.slice(0, MAX_CELLS).map((item, index) => (
          <li key={index} data-cell className="max-w-full min-w-0">
            <code className={cn(cellClass, toneAt(index))}>
              {language.format(item)}
            </code>
            <span aria-hidden className="mt-0.5 block text-center font-mono text-xs text-muted">{index}</span>
          </li>
        ))}
        {hidden > 0 && <li className="self-center text-sm text-muted">{t('and {count} more', { count: hidden })}</li>}
      </ol>
    )
  }

  const entries = typeof value === 'object' && value !== null ? Object.entries(value) : []
  if (entries.length > 0) {
    return (
      <dl className="space-y-1">
        {entries.slice(0, MAX_CELLS).map(([key, item]) => (
          <div key={key} data-cell className={cn('flex gap-3 rounded-sm border px-2.5 py-1.5 font-mono text-sm', toneAt(key))}>
            <dt className="shrink-0 text-muted">{key}</dt>
            <dd className="ml-auto min-w-0 text-right [overflow-wrap:anywhere] whitespace-pre-wrap">{language.format(item)}</dd>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <code data-cell className={cn('inline-block max-w-full rounded-sm border px-2.5 py-1 text-lg [overflow-wrap:anywhere] whitespace-pre-wrap', toneAt(''))}>
      {shorten(language.format(value), MAX_TEXT)}
    </code>
  )
}

export function describeValue(value: unknown, language: LanguageDefinition): string {
  if (Array.isArray(value)) return value.length === 1 ? t('Array, 1 element') : t('Array, {count} elements', { count: value.length })
  const parsed = language.types.find(({ id }) => id === (value === null ? 'null' : typeof value))
  return parsed?.label ?? t('No value')
}
