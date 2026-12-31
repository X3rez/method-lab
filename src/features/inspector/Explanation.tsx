import { useRef, type ReactNode } from 'react'
import { Prose } from '@/components/Prose'
import { CodeBlock } from '@/components/editor/CodeBlock'
import type { CodeExample, LanguageDefinition, MethodDefinition } from '@/core/types'
import { enter, useGSAP } from '@/design/motion'
import { displayName } from '@/features/explorer/Behavior'
import { comparable } from '@/features/shell/route'
import { t } from '@/i18n'

interface ExplanationProps {
  method: MethodDefinition
  language: LanguageDefinition
  onSelect: (methodId: string) => void
  onCompare: (a: string, b: string) => void
}

export function Explanation({ method, language, onSelect, onCompare }: ExplanationProps) {
  const root = useRef<HTMLElement>(null)
  const { content } = method
  const all = comparable(language)
  const pairs = all.includes(method) ? all.filter(({ typeId }) => typeId === method.typeId) : []

  useGSAP(() => enter(root.current), { scope: root, dependencies: [method.id] })

  return (
    <section ref={root} aria-label={t('About {method}', { method: displayName(method) })} className="space-y-5 p-5 max-md:p-4">
      <Topic title={t('What problem does it solve?')}><Prose>{content.problem}</Prose></Topic>
      <Topic title={t('When to use it')}><Points items={content.useWhen} /></Topic>
      <Topic title={t('When to avoid it')}><Points items={content.avoidWhen} /></Topic>
      <Topic title={t('What it returns')}><Prose>{content.returns}</Prose></Topic>
      <Topic title={t('Does it change the original?')}><Prose>{content.mutation}</Prose></Topic>
      {content.gotcha && (
        <Topic title={t('Watch out')}><p className="border-l-2 border-edge pl-3"><Prose>{content.gotcha}</Prose></p></Topic>
      )}
      <Example example={content.example} />
      {content.alternatives.length > 0 && (
        <Topic title={t('Alternatives')}>
          <ul className="space-y-1">
            {content.alternatives.map(({ methodId, note }) => {
              const other = language.methods.find(({ id }) => id === methodId)
              return other && (
                <li key={methodId}>
                  <button type="button" onClick={() => onSelect(methodId)} className="font-mono text-ink underline decoration-edge underline-offset-4 hover:decoration-mark max-md:py-2">
                    {displayName(other)}
                  </button>{' '}<Prose>{note}</Prose>
                  {other.typeId !== method.typeId && `. ${t('Opens {type} with an example', { type: language.types.find(({ id }) => id === other.typeId)!.label })}`}
                  {pairs.some(({ id }) => id === methodId) && (
                    <>
                      {'. '}
                      <button type="button" onClick={() => onCompare(method.id, methodId)} className="underline decoration-edge underline-offset-4 hover:text-ink hover:decoration-mark max-md:py-2">
                        {t('Compare')}<span className="sr-only"> {t('with {method}', { method: displayName(other) })}</span>
                      </button>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </Topic>
      )}
    </section>
  )
}

export function Example({ example }: { example: CodeExample }) {
  return (
    <Topic title={t('Practical example')}>
      <p className="mb-2">{example.caption}</p>
      <div className="rounded-sm border bg-panel">
        <CodeBlock code={example.code} className="p-3 text-sm leading-5" />
        <pre aria-label={t('Output')} className="border-t px-3 py-2 font-mono text-sm break-words whitespace-pre-wrap text-ink">{example.output.join('\n')}</pre>
      </div>
    </Topic>
  )
}

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-[65ch] text-sm text-muted">
      <h2 className="mb-1 font-medium text-ink">{title}</h2>
      {children}
    </div>
  )
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item} className="relative pl-3.5 before:absolute before:top-2.5 before:left-0 before:h-px before:w-1.5 before:bg-edge"><Prose>{item}</Prose></li>
      ))}
    </ul>
  )
}
