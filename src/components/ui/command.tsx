import { Command as Primitive } from 'cmdk'
import { Search } from 'lucide-react'
import type { ComponentProps } from 'react'

export function Command(props: ComponentProps<typeof Primitive>) {
  return <Primitive className="flex min-h-0 flex-1 flex-col" {...props} />
}

export function CommandInput(props: ComponentProps<typeof Primitive.Input>) {
  return (
    <div className="flex h-12 flex-1 items-center gap-2.5 pl-4">
      <Search aria-hidden className="size-4 shrink-0 text-muted" />
      <Primitive.Input
        className="h-full w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-muted"
        autoCapitalize="off" autoCorrect="off" enterKeyHint="go" {...props}
      />
    </div>
  )
}

export function CommandList(props: ComponentProps<typeof Primitive.List>) {
  return <Primitive.List className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-1.5" {...props} />
}

export function CommandGroup(props: ComponentProps<typeof Primitive.Group>) {
  return (
    <Primitive.Group
      className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted"
      {...props}
    />
  )
}

export function CommandItem(props: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      className="flex min-h-9 cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5 text-sm select-none data-[selected=true]:bg-hover max-md:min-h-12 pointer-coarse:min-h-12"
      {...props}
    />
  )
}
