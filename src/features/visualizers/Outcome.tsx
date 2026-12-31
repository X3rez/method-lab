import { cellClass } from '@/components/valueCell'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { Cell, EmptyCell, Lane } from './Lane'
import { outcomeAt, type Visualization } from './model'

interface OutcomeProps {
  visual: Visualization
  position: number
  show: (value: unknown) => string
}

export function Outcome(props: OutcomeProps) {
  switch (props.visual.kind) {
    case 'transform': return <NewArray {...props} />
    case 'select': return <KeptAndLeftOut {...props} />
    case 'search': return <Answer {...props} />
    case 'accumulate': return <Accumulators {...props} />
  }
}

const rowClass = 'flex flex-wrap gap-2'

/** Objects and long text need more room than numbers. */
const hasLongElements = ({ visual, show }: OutcomeProps) => visual.input.some((value) => show(value).length > 12)

function NewArray({ visual, position, show }: OutcomeProps) {
  return (
    <Lane title={t('New array')}>
      <ol className={rowClass}>
        {visual.input.map((_, i) => (
          <li key={i} className="max-w-full min-w-0">
            {i < position
              ? <Cell tone="fresh" fly={i === position - 1 ? 'result' : undefined}>{show(visual.steps[i]!.returned)}</Cell>
              : <EmptyCell label={t('empty')} />}
          </li>
        ))}
      </ol>
    </Lane>
  )
}

function KeptAndLeftOut(props: OutcomeProps) {
  const { visual, position, show } = props
  const seen = visual.steps.slice(0, position)
  const lane = (kept: boolean) => (
    <ol className={rowClass}>
      {seen.map((step, i) => Boolean(step.returned) === kept && (
        <li key={i} className="max-w-full min-w-0">
          <Cell tone={kept ? 'fresh' : 'plain'} fly={i === position - 1 ? 'result' : undefined} className={cn(!kept && 'bg-ground text-muted')}>
            {show(step.element)}
          </Cell>
        </li>
      ))}
    </ol>
  )
  return (
    <div className={cn('grid gap-4', hasLongElements(props) ? '@lg:grid-cols-2' : 'grid-cols-2')}>
      <Lane title={t('Kept in the new array')}>{lane(true)}</Lane>
      <Lane title={t('Left out')}>{lane(false)}</Lane>
    </div>
  )
}

function Answer({ visual, position, show }: OutcomeProps) {
  const outcome = outcomeAt(visual, position)
  const step = visual.steps[position - 1]
  const isElement = visual.method.name === 'find' && !!step?.returned
  return (
    <Lane title={t('What {method}() returns', { method: visual.method.name })}>
      {outcome.decided
        ? <span data-verdict={isElement ? undefined : true} className="block"><Cell tone="fresh" fly={isElement ? 'result' : undefined}>{show(outcome.value)}</Cell></span>
        : <EmptyCell label={t('not decided yet')} />}
    </Lane>
  )
}

function Accumulators(props: OutcomeProps) {
  const { visual, position, show } = props
  const { steps } = visual
  const step = steps[position - 1]
  const start = steps[0]?.accumulator ?? visual.returned
  return (
    <div className="space-y-4">
      <div className={cn('grid gap-3', hasLongElements(props) ? '@lg:grid-cols-[1fr_2fr_1fr]' : 'grid-cols-3')}>
        <Lane title={t('Accumulator')}><Cell fly="accumulator">{show(step ? step.accumulator : start)}</Cell></Lane>
        <Lane title={t('Current element')}>{step ? <Cell fly="element">{show(step.element)}</Cell> : <EmptyCell label={t('none yet')} />}</Lane>
        <Lane title={t('New accumulator')}>
          {step ? <span data-verdict data-updated className="block"><Cell tone="fresh">{show(step.returned)}</Cell></span> : <EmptyCell label={t('none yet')} />}
        </Lane>
      </div>
      <Lane title={t('Accumulator after each step')}>
        <ol className={rowClass}>
          {[start, ...steps.slice(0, position).map(({ returned }) => returned)].map((value, i) => (
            <li key={i} className="max-w-full min-w-0">
              <Cell tone={i === position && i === steps.length ? 'fresh' : 'plain'} fly={i > 0 && i === position ? 'result' : undefined}>{show(value)}</Cell>
              <span className="mt-1 block text-center font-mono text-xs text-muted">{i === 0 ? t('start') : i}</span>
            </li>
          ))}
          {steps.slice(position).map((_, i) => (
            <li key={`empty-${i}`}>
              <span aria-hidden className={cn(cellClass, 'border-dashed border-edge')} />
              <span className="mt-1 block text-center font-mono text-xs text-muted">{position + i + 1}</span>
            </li>
          ))}
        </ol>
      </Lane>
    </div>
  )
}
