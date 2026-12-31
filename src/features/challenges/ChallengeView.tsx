import { ArrowRight, Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CodeBlock } from '@/components/editor/CodeBlock'
import { Prose } from '@/components/Prose'
import { Button } from '@/components/ui/button'
import type { Trial } from '@/core/engine/trial'
import type { ChallengeDefinition, LanguageDefinition } from '@/core/types'
import { enter, gsap, prefersReducedMotion, useGSAP } from '@/design/motion'
import { displayName } from '@/features/explorer/Behavior'
import { Outcome } from '@/features/inspector/Outcome'
import { Heading } from '@/features/inspector/parts'
import { describeValue, ValueView } from '@/features/inspector/ValueView'
import { Page } from '@/features/shell/Page'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { judge, optionsOf, readValue, type Attempt } from './judge'
import type { Progress } from './useProgress'

interface ChallengeViewProps {
  language: LanguageDefinition
  challengeId: string
  progress: Progress
  onOpen: (challengeId: string) => void
  onOpenTrial: (trial: Trial) => void
  onCompare: (a: string, b: string) => void
}

export function ChallengeView(props: ChallengeViewProps) {
  const { language, challengeId, progress, onOpen } = props
  const challenge = language.challenges.find(({ id }) => id === challengeId)!

  // Moving to another challenge starts at its title, also for keyboards and screen readers.
  const previous = useRef(challengeId)
  useEffect(() => {
    if (previous.current === challengeId) return
    previous.current = challengeId
    document.getElementById('page')?.scrollTo({ top: 0 })
    window.scrollTo(0, 0)
    document.getElementById('page-title')?.focus({ preventScroll: true })
  }, [challengeId])

  return (
    <Page asideLabel={t('All challenges')} aside={<Overview language={language} currentId={challengeId} progress={progress} onOpen={onOpen} />}>
      <Challenge key={challengeId} {...props} challenge={challenge} />
    </Page>
  )
}

function Challenge({ language, challenge, progress, onOpen, onOpenTrial, onCompare }: ChallengeViewProps & { challenge: ChallengeDefinition }) {
  const root = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])

  // On small screens the answer can appear below the visible part.
  useEffect(() => {
    if (attempts.length > 0) feedback.current?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [attempts.length])

  const latest = attempts.at(-1)
  const isSolved = latest?.isAnswer ?? false
  const missed = attempts.findLast(({ isAnswer }) => !isAnswer)
  const { returned, original } = challenge.wants
  const position = language.challenges.indexOf(challenge) + 1

  useGSAP(() => { enter(gsap.utils.toArray('[data-part]', root.current), { stagger: 0.03 }) }, { scope: root })

  const choose = (methodId: string) => {
    if (isSolved || attempts.some(({ method }) => method.id === methodId)) return
    const attempt = judge(language, challenge, methodId)
    setAttempts([...attempts, attempt])
    if (attempt.isAnswer) progress.record(challenge.id, attempts.length === 0 ? 'first' : 'later')
  }

  return (
    <div ref={root} className="space-y-6">
      <header data-part>
        <p className="text-sm text-muted">{t('Challenge {position} of {total}', { position, total: language.challenges.length })}</p>
        <h1 id="page-title" tabIndex={-1} className="mt-1 text-xl font-semibold tracking-tight outline-none">{challenge.title}</h1>
        <p className="mt-1 max-w-[60ch] text-lg text-pretty">{challenge.prompt}</p>
      </header>

      <div data-part className="grid gap-x-5 gap-y-4 border-y py-4 md:grid-cols-2">
        <Goal title={t('You have')} source={challenge.source} language={language} />
        <div className="space-y-4">
          {returned !== undefined && <Goal title={t('The method should return')} source={returned} language={language} />}
          {original !== undefined && <Goal title={t('The original should become')} source={original} language={language} />}
          {original === undefined && Array.isArray(readValue(language, challenge.source)) && (
            <p className="text-sm text-muted">{t('The original should stay the same.')}</p>
          )}
        </div>
      </div>

      <div data-part role="group" aria-labelledby="options-title">
        <h2 id="options-title" className="mb-2 text-sm font-medium">{t('Which method fits best?')}</h2>
        <ul className="grid gap-2 min-[24rem]:grid-cols-2">
          {optionsOf(language, challenge).map((method) => {
            const attempt = attempts.find((candidate) => candidate.method === method)
            return (
              <li key={method.id}>
                <button
                  type="button" onClick={() => choose(method.id)} aria-disabled={isSolved || !!attempt}
                  className={cn(
                    'flex min-h-11 w-full items-center justify-between gap-2 rounded-md border px-3.5 py-2 text-left font-mono transition-colors',
                    !attempt && !isSolved && 'border-edge hover:bg-hover',
                    !attempt && isSolved && 'cursor-default! text-muted',
                    attempt && !attempt.isAnswer && 'cursor-default! bg-panel text-muted',
                    attempt?.isAnswer && 'cursor-default! border-fresh bg-fresh/10',
                  )}
                >
                  <span className="min-w-0 break-words">{displayName(method)}</span>
                  {attempt && (attempt.isAnswer
                    ? <><Check aria-hidden className="size-4 shrink-0 text-fresh" /><span className="sr-only">, {t('right answer')}</span></>
                    : <><X aria-hidden className="size-4 shrink-0" /><span className="sr-only">, {t('already tried')}</span></>)}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div ref={feedback} role="status" className="scroll-my-24">
        {latest && (
          <div className={cn('border-l-2 pl-4', latest.isAnswer ? 'border-fresh' : 'border-edge')}>
            <h2 className="font-medium">{verdict(latest, attempts.length)}</h2>
            <p className="mt-0.5 max-w-[62ch]"><Prose>{latest.explanation}</Prose></p>
          </div>
        )}
      </div>

      {isSolved && (
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => onOpen(progress.nextId(challenge.id))}>{t('Next challenge')} <ArrowRight aria-hidden /></Button>
          <Button variant="outline" onClick={() => onOpenTrial(latest!.trial)}>{t('Open in the playground')}</Button>
          {missed && (
            <Button variant="outline" onClick={() => onCompare(missed.method.id, challenge.answerId)}>
              {t('Compare with {method}', { method: displayName(missed.method) })}
            </Button>
          )}
        </div>
      )}

      {latest && <Evidence key={latest.method.id} attempt={latest} language={language} />}

    </div>
  )
}

function verdict({ isAnswer, works, method }: Attempt, count: number) {
  if (isAnswer) return count === 1 ? t('Right on the first try') : t('That is the one')
  return works
    ? t('{method} works here, but another one fits better', { method: displayName(method) })
    : t('Not {method}. Try another one', { method: displayName(method) })
}

function Goal({ title, source, language }: { title: string; source: string; language: LanguageDefinition }) {
  const value = readValue(language, source)
  return (
    <div className="min-w-0">
      <Heading title={title} note={describeValue(value, language)} />
      <ValueView value={value} language={language} />
    </div>
  )
}

/** The real run behind the feedback. */
function Evidence({ attempt: { trial, method }, language }: { attempt: Attempt; language: LanguageDefinition }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(() => enter(root.current), { scope: root })
  return (
    <section ref={root} aria-label={t('What {method} does here', { method: displayName(method) })} className="grid gap-x-5 gap-y-4 md:grid-cols-2">
      <div className="min-w-0">
        <h3 className="mb-2 text-sm font-medium"><Prose>{t('What {method} does here', { method: `\`${displayName(method)}\`` })}</Prose></h3>
        <div className="rounded-md border bg-panel p-3"><CodeBlock code={trial.code} className="text-sm" /></div>
      </div>
      <Outcome result={trial.result} language={language} />
    </section>
  )
}

function Overview({ language, currentId, progress, onOpen }: { language: LanguageDefinition; currentId: string; progress: Progress; onOpen: (id: string) => void }) {
  const { challenges } = language
  const { solved, total, firstTry } = progress
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <h2 className="text-sm font-medium">{total === challenges.length ? t('All challenges solved') : t('Your progress')}</h2>
      <p className="mt-0.5 text-sm text-muted">{t('{count} of {total} solved, {firstTry} on the first try', { count: total, total: challenges.length, firstTry })}</p>
      <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-full bg-hover">
        <div className="h-full origin-left bg-fresh transition-transform duration-300" style={{ transform: `scaleX(${total / challenges.length})` }} />
      </div>
      <ol className="-mx-2 mt-4">
        {challenges.map(({ id, title }, index) => (
          <li key={id}>
            <button
              type="button" onClick={() => onOpen(id)} aria-current={id === currentId ? 'true' : undefined}
              className={cn(
                'flex min-h-8 w-full items-center gap-2.5 rounded-sm px-2 py-1 text-left text-sm transition-colors -outline-offset-2 max-md:min-h-11 pointer-coarse:min-h-11',
                id === currentId ? 'bg-raised text-ink' : 'text-muted hover:bg-panel hover:text-ink',
              )}
            >
              <span aria-hidden className="w-5 shrink-0 text-right font-mono text-xs">{index + 1}</span>
              <span className="min-w-0 flex-1">{title}</span>
              {id in solved && <><Check aria-hidden className="size-3.5 shrink-0 text-fresh" /><span className="sr-only">, {t('solved')}</span></>}
            </button>
          </li>
        ))}
      </ol>
      {total > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {confirming ? (
            <>
              <span>{t('Clear your progress?')}</span>
              <Button size="small" variant="outline" onClick={() => { progress.reset(); setConfirming(false) }}>{t('Clear')}</Button>
              <Button size="small" onClick={() => setConfirming(false)}>{t('Keep it')}</Button>
            </>
          ) : <Button size="small" className="-ml-2" onClick={() => setConfirming(true)}>{t('Start over')}</Button>}
        </div>
      )}
    </>
  )
}
