import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      spellCheck={false}
      autoComplete="off"
      autoCapitalize="off"
      enterKeyHint="go"
      className={cn(
        'h-8 w-full min-w-0 rounded-sm border border-edge bg-ground px-2.5 font-mono text-sm aria-invalid:border-mutate max-md:h-10 max-md:text-lg',
        className,
      )}
      {...props}
    />
  )
}
