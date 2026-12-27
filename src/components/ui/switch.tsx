import { Switch as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

export function Switch(props: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className="relative h-4.5 w-8 shrink-0 rounded-full border border-edge bg-ground transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent/20 after:absolute after:-inset-3 after:content-['']"
      {...props}
    >
      <Primitive.Thumb className="block size-3 translate-x-0.5 rounded-full bg-muted transition-transform data-[state=checked]:translate-x-3.75 data-[state=checked]:bg-accent" />
    </Primitive.Root>
  )
}
