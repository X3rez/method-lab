import { DropdownMenu as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

export const DropdownMenu = Primitive.Root
export const DropdownMenuTrigger = Primitive.Trigger
export const DropdownMenuGroup = Primitive.Group

export function DropdownMenuContent(props: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        align="end"
        sideOffset={4}
        className="z-50 max-h-(--radix-dropdown-menu-content-available-height) w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-md border border-line bg-raised p-1 shadow-[0_12px_32px_rgb(0_0_0/0.5)]"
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
