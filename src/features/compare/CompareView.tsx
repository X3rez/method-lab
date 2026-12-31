import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CodeBlock } from '@/components/editor/CodeBlock'
import { Prose } from '@/components/Prose'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from '@/components/ui/select'
import { tryMethod, type Trial } from '@/core/engine/trial'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { enter, gsap, useGSAP } from '@/design/motion'
import { displayName } from '@/features/explorer/Behavior'
import { Outcome } from '@/features/inspector/Outcome'
import { Page } from '@/features/shell/Page'
import { comparable } from '@/features/shell/route'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { factsOf, lookUp, partnerFor } from './compare'

type Pair = [string, string]

interface CompareViewProps {
  language: LanguageDefinition
  /** Two different methods of the same type. */
  pair: Pair
  onChange: (pair: Pair) => void
  onOpenTrial: (trial: Trial) => void
}

export function CompareView({ language, pair, onChange, onOpenTrial }: CompareViewProps) {
  const methods = useMemo(() => comparable(language), [language])
  const [a, b] = pair.map((id) => methods.find((method) => method.id === id)!) as [MethodDefinition, MethodDefinition]
  const sameType = methods.filter(({ typeId }) => typeId === a.typeId)
  const types = language.types.filter(({ id }) => methods.some(({ typeId }) => typeId === id))

  return (
    <Page asideLabel={t('Often confused')} aside={<Suggestions language={language} pair={pair} onChange={onChange} />}>
      <h1 id="page-title" tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">{t('Compare two methods')}</h1>
      <div className="flex flex-wrap items-end gap-3">
        <Picker label={t('First method')} value={a.id} onChange={(id) => onChange([id, partnerFor(language, methods.find((method) => method.id === id)!, b)])}>
          {types.map((type) => (
            <SelectGroup key={type.id}>
              <SelectLabel>{type.label}</SelectLabel>
              {methods.filter(({ typeId }) => typeId === type.id).map((method) => (
                <SelectItem key={method.id} value={method.id} className="font-mono">{displayName(method)}</SelectItem>
              ))}
            </SelectGroup>
          ))}
        </Picker>
        <Picker label={t('Second method')} value={b.id} onChange={(id) => onChange([a.id, id])}>
          {sameType.filter(({ id }) => id !== a.id).map((method) => (
            <SelectItem key={method.id} value={method.id} className="font-mono">{displayName(method)}</SelectItem>
          ))}
        </Picker>
      </div>
      <Comparison key={pair.join()} language={language} methods={[a, b]} onOpenTrial={onOpenTrial} />
    </Page>
  )
}

function Picker({ label, value, onChange, children }: { label: string; value: string; onChange: (id: string) => void; children: React.ReactNode }) {
  const id = useId()
  return (
    <div className="min-w-32 flex-1 sm:max-w-64">
      <label htmlFor={id} className="mb-1 block text-xs text-muted">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="font-mono" />
        <SelectContent>{children}</SelectContent>
      </Select>
    </div>
  )
}

interface ComparisonProps {
  language: LanguageDefinition
  methods: [MethodDefinition, MethodDefinition]
  onOpenTrial: (trial: Trial) => void
}

/** Runs both methods on the same value. Starts over for every pair. */
function Comparison({ language, methods, onOpenTrial }: ComparisonProps) {
  const root = useRef<HTMLDivElement>(null)
  const id = useId()
  const { difference, source: initial, args } = useMemo(() => lookUp(language, methods), [language, methods[0].id, methods[1].id])
  const [source, setSource] = useState(() => inline(language, initial))
  const type = language.types.find((candidate) => candidate.id === methods[0].typeId)!

  const parsed = language.parse(source)
  const error = !parsed.ok ? parsed.error.message
    : parsed.typeId !== type.id ? t('Both methods need a value of type {type}', { type: type.label }) : null
  const trials = useMemo(() => {
    if (error || !parsed.ok) return null
    const [first, second] = methods.map((method, i) => tryMethod(language, method, parsed.value, args[i]))
    return first && second ? ([first, second] as [Trial, Trial]) : null
    // `source` stands for the parsed value, which is new on every render.
  }, [language, methods[0].id, methods[1].id, source, error])

  // While the value is being edited, the last working comparison stays on screen.
  const last = useRef(trials)
  useEffect(() => { if (trials) last.current = trials }, [trials])
  const shown = trials ?? last.current

  useGSAP(() => { enter(gsap.utils.toArray('[data-part]', root.current), { stagger: 0.03 }) }, { scope: root })

  return (
    <div ref={root} className="space-y-6">
      {difference && <p data-part className="max-w-[65ch] text-lg text-pretty"><Prose>{difference}</Prose></p>}

      <div data-part>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">{t('Value for both')}</label>
        <Input
          id={id} value={source} onChange={(event) => setSource(event.target.value)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
        />
        {error && <p id={`${id}-error`} className="mt-1 text-sm text-mutate">{error}.</p>}
      </div>

      {shown && (
        <div inert={!trials} className={cn('space-y-6 transition-opacity', !trials && 'opacity-40')}>
          <Facts language={language} trials={shown} />
          <div className="grid gap-x-5 gap-y-8 md:grid-cols-2 md:grid-rows-[repeat(5,auto)] md:gap-y-4">
            {shown.map((trial) => (
              <article key={trial.method.id} data-part aria-label={displayName(trial.method)} className="grid min-w-0 gap-4 max-md:border-t max-md:pt-5 md:row-span-5 md:grid-rows-subgrid">
                <div>
                  <h2 className="font-mono text-lg font-semibold">{displayName(trial.method)}</h2>
                  <p className="text-sm text-muted"><Prose>{trial.method.content.what}</Prose></p>
                </div>
                <div className="min-w-0 rounded-md border bg-panel p-3"><CodeBlock code={trial.code} className="text-sm" /></div>
                <Outcome result={trial.result} language={language} />
                <div>
                  <h3 className="mb-1 text-sm font-medium">{t('When to use it')}</h3>
                  <ul className="space-y-1 text-sm text-muted">
                    {trial.method.content.useWhen.map((item) => <li key={item}><Prose>{item}</Prose></li>)}
                  </ul>
                </div>
                <Button variant="outline" className="justify-self-start" onClick={() => onOpenTrial(trial)}>{t('Open in the playground')}</Button>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** Puts a value written over several lines on one, for the single-line field. */
function inline(language: LanguageDefinition, source: string) {
  const parsed = language.parse(source)
  return parsed.ok ? language.format(parsed.value).replace(/\s*\n\s*/g, ' ') : source
}

function Facts({ language, trials }: { language: LanguageDefinition; trials: [Trial, Trial] }) {
  return (
    <table data-part className="w-full table-fixed border-y text-left text-sm">
      <caption className="sr-only">{t('Differences at a glance')}</caption>
      <thead>
        <tr className="border-b">
          <td className="w-[27%] py-2" />
          {trials.map(({ method }) => <th key={method.id} scope="col" className="py-2 pl-3 font-mono font-medium break-words">{displayName(method)}</th>)}
        </tr>
      </thead>
      <tbody>
        {factsOf(language, trials).map(({ label, values, isCode }) => {
          const differ = values[0] !== values[1]
          return (
            <tr key={label} className="border-b align-top last:border-b-0">
              <th scope="row" className="py-2 font-normal text-muted">{label}</th>
              {values.map((value, i) => (
                <td key={i} className={cn('py-2 pl-3 [overflow-wrap:anywhere]', isCode && 'font-mono', differ ? 'text-ink' : 'text-muted')}>
                  {value}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Suggestions({ language, pair, onChange }: { language: LanguageDefinition; pair: Pair; onChange: (pair: Pair) => void }) {
  const nameOf = (id: string) => displayName(language.methods.find((method) => method.id === id)!)
  return (
    <>
      <h2 className="text-sm font-medium">{t('Often confused')}</h2>
      {language.types.map((type) => {
        const pairs = language.comparisons.filter(({ methodIds }) => methodIds[0].startsWith(`${type.id}.`))
        return pairs.length > 0 && (
          <section key={type.id} aria-label={type.label} className="pt-3">
            <h3 className="pb-1 text-xs text-muted">{type.label}</h3>
            <ul className="-mx-2">
              {pairs.map(({ methodIds }) => {
                const isOpen = methodIds.every((id) => pair.includes(id))
                return (
                  <li key={methodIds.join()}>
                    <button
                      type="button" onClick={() => onChange(methodIds)} aria-current={isOpen ? 'true' : undefined}
                      className={cn(
                        'flex min-h-8 w-full items-center rounded-sm px-2 py-1 text-left text-sm transition-colors -outline-offset-2 max-md:min-h-11 pointer-coarse:min-h-11',
                        isOpen ? 'bg-raised text-ink' : 'text-muted hover:bg-panel hover:text-ink',
                      )}
                    >
                      <span><code>{nameOf(methodIds[0])}</code> {t('and')} <code>{nameOf(methodIds[1])}</code></span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </>
  )
}
