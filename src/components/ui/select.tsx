import { Check, ChevronDown } from 'lucide-react'
import { Select as Primitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export const Select = Primitive.Root
export const SelectGroup = Primitive.Group

export function SelectLabel(props: ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className="px-2 pt-2 pb-1 text-xs text-muted" {...props} />
}

export function SelectTrigger({ className, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      className={cn(
        'flex h-8 w-full items-center justify-between gap-2 rounded-sm border border-edge bg-ground px-2.5 text-left text-sm transition-colors hover:bg-raised max-md:h-10',
        className,
      )}
      {...props}
    >
      <span className="truncate"><Primitive.Value /></span>
      <Primitive.Icon asChild><ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted" /></Primitive.Icon>
    </Primitive.Trigger>
  )
}

export function SelectContent({ children }: { children: ReactNode }) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        position="popper"
        sideOffset={4}
        className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-line bg-raised shadow-[0_12px_32px_rgb(0_0_0/0.5)]"
      >
        <Primitive.Viewport className="p-1">{children}</Primitive.Viewport>
      </Primitive.Content>
    </Primitive.Portal>
  )
}

export function SelectItem({ className, children, note, ...props }: ComponentProps<typeof Primitive.Item> & { note?: string }) {
  return (
    <Primitive.Item
      className={cn(
        'flex h-8 cursor-pointer items-center gap-2 rounded-sm pr-2 pl-7 text-sm outline-none select-none data-disabled:cursor-default data-disabled:text-muted data-highlighted:bg-hover max-md:h-10 relative',
        className,
      )}
      {...props}
    >
      <Primitive.ItemIndicator className="absolute left-2"><Check aria-hidden className="size-3.5 text-accent" /></Primitive.ItemIndicator>
      <Primitive.ItemText>{children}</Primitive.ItemText>
      {note && <span className="ml-auto pl-4 text-xs text-muted">{note}</span>}
    </Primitive.Item>
  )
}
