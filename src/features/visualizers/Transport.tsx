import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import type { Speed } from './useStepper'

interface TransportProps {
  position: number
  total: number
  playing: boolean
  speed: Speed
  onToggle: () => void
  onGoTo: (position: number) => void
  onSpeed: (speed: Speed) => void
}

const speeds: Speed[] = [0.5, 1, 2]
const square = 'w-8 px-0 max-md:w-10'

export function Transport({ position, total, playing, speed, onToggle, onGoTo, onSpeed }: TransportProps) {
  const finished = position >= total
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <div className="flex items-center gap-1">
        <Button variant="outline" className="w-24 max-md:w-24 @max-[17rem]:w-10" onClick={onToggle}>
          {playing ? <Pause aria-hidden fill="currentColor" /> : finished ? <RotateCcw aria-hidden /> : <Play aria-hidden fill="currentColor" />}
          <span className="@max-[17rem]:sr-only">{playing ? t('Pause') : finished ? t('Replay') : t('Play')}</span>
        </Button>
        <Button className={square} aria-label={t('Previous step')} disabled={position === 0} onClick={() => onGoTo(position - 1)}><ChevronLeft aria-hidden /></Button>
        <Button className={square} aria-label={t('Next step')} disabled={finished} onClick={() => onGoTo(position + 1)}><ChevronRight aria-hidden /></Button>
      </div>
      <input
        type="range" min={0} max={total} value={position} aria-label={t('Step')}
        aria-valuetext={position === 0 ? t('Before the first step') : t('Step {position} of {total}', { position, total })}
        onChange={(event) => onGoTo(event.target.valueAsNumber)}
        className="order-last h-8 min-w-0 basis-full cursor-pointer rounded-sm accent-mark @md:order-none @md:flex-1 @md:basis-0"
      />
      <RadioGroup.Root
        aria-label={t('Speed')} orientation="horizontal" value={String(speed)} className="ml-auto flex"
        onValueChange={(value) => onSpeed(Number(value) as Speed)}
      >
        {speeds.map((option) => (
          <RadioGroup.Item
            key={option} value={String(option)}
            className="h-8 min-w-8 rounded-sm px-1 text-xs text-muted tabular-nums transition-colors hover:text-ink data-[state=checked]:bg-raised data-[state=checked]:font-medium data-[state=checked]:text-ink max-md:h-10"
          >
            {option}×
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  )
}
