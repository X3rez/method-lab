import { Tooltip } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export const HintProvider = Tooltip.Provider

interface HintProps {
  label: string
  /** Turn off when the name is already visible. */
  enabled?: boolean
  className?: string
  children: ReactNode
}

/** Names an icon-only button on hover and keyboard focus. The button needs its own accessible name. */
export function Hint({ label, enabled = true, className, children }: HintProps) {
  const [open, setOpen] = useState(false)
  return (
    <Tooltip.Root open={enabled && open} onOpenChange={setOpen}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right" sideOffset={8} aria-hidden
          className={cn('z-50 rounded-sm border bg-raised px-2 py-1 text-xs text-ink shadow-[0_8px_24px_rgb(0_0_0/0.5)] select-none max-md:hidden', className)}
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
