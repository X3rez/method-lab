import { highlightCode } from '@lezer/highlight'
import { parser } from '@lezer/javascript'
import { useMemo, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { highlighter } from './highlight'

/** Read-only highlighted code, using the same grammar and colors as the editor but none of its weight. */
export function CodeBlock({ code, className }: { code: string; className?: string }) {
  const content = useMemo(() => {
    const nodes: ReactNode[] = []
    highlightCode(
      code, parser.parse(code), highlighter,
      (text, classes) => nodes.push(classes ? <span key={nodes.length} className={classes}>{text}</span> : text),
      () => nodes.push('\n'),
    )
    return nodes
  }, [code])

  return (
    <pre className={cn('font-mono text-base leading-6 break-words whitespace-pre-wrap', className)}>
      <code>{content}</code>
    </pre>
  )
}
