import { Check } from 'lucide-react'
import { DropdownMenu as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export const DropdownMenu = Primitive.Root
export const DropdownMenuTrigger = Primitive.Trigger
export const DropdownMenuGroup = Primitive.Group

export function DropdownMenuContent({ className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        align="end"
        sideOffset={4}
        collisionPadding={8}
        className={cn('z-50 max-h-(--radix-dropdown-menu-content-available-height) w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-md border border-line bg-raised p-1 shadow-(--shadow-menu)', className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

export function DropdownMenuLabel(props: ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className="px-2 pt-2 pb-1 text-xs text-muted" {...props} />
}

export function DropdownMenuItem(props: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      className="flex min-h-8 items-center gap-3 rounded-sm px-2 text-sm outline-none select-none data-highlighted:bg-hover max-md:min-h-10"
      {...props}
    />
  )
}

export const DropdownMenuRadioGroup = Primitive.RadioGroup

export function DropdownMenuRadioItem({ children, ...props }: ComponentProps<typeof Primitive.RadioItem>) {
  return (
    <Primitive.RadioItem
      className="relative flex min-h-8 cursor-pointer items-center rounded-sm pr-2 pl-7 text-sm outline-none select-none data-highlighted:bg-hover max-md:min-h-10 pointer-coarse:min-h-10"
      {...props}
    >
      <Primitive.ItemIndicator className="absolute left-2"><Check aria-hidden className="size-3.5 text-mark" /></Primitive.ItemIndicator>
      {children}
    </Primitive.RadioItem>
  )
}
