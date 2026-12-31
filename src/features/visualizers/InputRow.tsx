import { Check, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { cellClass, tones } from '@/components/valueCell'
import { duration, gsap, prefersReducedMotion, useGSAP } from '@/design/motion'
import { cn } from '@/lib/cn'
import { msg, t, translate } from '@/i18n'
import { statusAt, type CellStatus, type Visualization } from './model'
import { Lane } from './Lane'

const looks: Record<CellStatus, { className: string; note: string }> = {
  waiting: { className: tones.plain, note: msg('not visited yet') },
  passed: { className: tones.fresh, note: msg('passed') },
  failed: { className: 'border-line bg-ground text-muted', note: msg('did not pass') },
  done: { className: tones.plain, note: msg('visited') },
  start: { className: 'border-mark/60 bg-accent/10', note: msg('starting value') },
  skipped: { className: 'border-dashed border-edge bg-ground text-muted', note: msg('never checked') },
}

interface InputRowProps {
  visual: Visualization
  position: number
  show: (value: unknown) => string
  /** Holds back the verdict until the test has been shown. */
  revealDelay: number
}

/** The original array, with a reading head on the element being handled. */
export function InputRow({ visual, position, show, revealDelay }: InputRowProps) {
  const row = useRef<HTMLDivElement>(null)
  const frame = useRef<SVGRectElement>(null)
  const current = visual.steps[position - 1]?.index
  const hidden = visual.inputLength - visual.input.length

  const place = (time: number) => {
    if (!frame.current) return
    const cell = row.current?.querySelector<HTMLElement>(`[data-input="${current}"]`)
    if (!cell) {
      gsap.set(frame.current, { opacity: 0 })
      return
    }
    const box = cell.getBoundingClientRect()
    const origin = row.current!.getBoundingClientRect()
    const attr = { x: box.left - origin.left - 3, y: box.top - origin.top - 3, width: box.width + 6, height: box.height + 6 }
    const visible = Number(gsap.getProperty(frame.current, 'opacity')) > 0
    if (!visible || time === 0) gsap.set(frame.current, { attr, opacity: 1 })
    else gsap.to(frame.current, { attr, opacity: 1, duration: time })
  }

  useGSAP(() => place(prefersReducedMotion() ? 0 : duration.slow), { dependencies: [current] })

  const latest = useRef(place)
  useEffect(() => { latest.current = place })
  useEffect(() => {
    const observer = new ResizeObserver(() => latest.current(0))
    observer.observe(row.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <Lane title={t('Original array')}>
      <div ref={row} className="relative">
        <ol className="flex flex-wrap gap-x-2 gap-y-2">
          {visual.input.map((value, index) => {
            const status = statusAt(visual, position, index)
            const isCurrent = index === current
            const style = { transitionDelay: isCurrent ? `${revealDelay}s` : '0s' }
            return (
              <li key={index} className="max-w-full min-w-0">
                <span data-input={index} style={style} className={cn(cellClass, 'transition-colors duration-200', looks[status].className)}>{show(value)}</span>
                <span aria-hidden className="mt-1 flex h-4 items-center justify-center gap-0.5 font-mono text-xs text-muted">
                  {index}
                  {status === 'passed' && <Check key="pass" data-verdict={isCurrent || undefined} className="size-3 text-fresh" />}
                  {status === 'failed' && <X key="fail" data-verdict={isCurrent || undefined} className="size-3" />}
                </span>
                <span className="sr-only">{translate(looks[status].note)}</span>
              </li>
            )
          })}
          {hidden > 0 && <li className="self-center pb-5 text-sm text-muted">{t('and {count} more', { count: hidden })}</li>}
        </ol>
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <rect ref={frame} x="0" y="0" width="0" height="0" rx="6" fill="none" stroke="var(--color-mark)" strokeWidth="2" opacity="0" />
        </svg>
      </div>
    </Lane>
  )
}
