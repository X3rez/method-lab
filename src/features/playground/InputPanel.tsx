import { ChevronDown, Eraser, Wrench } from 'lucide-react'
import { lazy, Suspense, useRef } from 'react'
import { CodeBlock } from '@/components/editor/CodeBlock'
import type { CodeEditorHandle } from '@/components/editor/CodeEditor'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { DataTypeDefinition, ParseResult } from '@/core/types'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'

/** The editor is a third of the app's code, so the value shows at once and the editor takes over when it is ready. */
const CodeEditor = lazy(() => import('@/components/editor/CodeEditor').then((module) => ({ default: module.CodeEditor })))

interface InputPanelProps {
  source: string
  parsed: ParseResult
  types: DataTypeDefinition[]
  onEdit: (source: string) => void
  onLoad: (source: string) => void
}

export function InputPanel({ source, parsed, types, onEdit, onLoad }: InputPanelProps) {
  const editor = useRef<CodeEditorHandle>(null)
  const error = parsed.ok ? null : parsed.error
  const isMistake = !!error && error.reason !== 'empty'
  const type = parsed.ok ? types.find(({ id }) => id === parsed.typeId) : undefined

  return (
    <section data-enter aria-labelledby="input-title" className="min-w-0 border-b bg-panel md:[grid-area:input]">
      <div className="flex min-h-11 items-center gap-1 pr-2 pl-5 max-md:pl-4">
        <h2 id="input-title" className="mr-auto text-sm font-medium">{t('Your value')}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="small">{t('Examples')} <ChevronDown aria-hidden /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {types.map((group) => (
              <DropdownMenuGroup key={group.id}>
                <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                {group.examples.map((example) => (
                  <DropdownMenuItem key={example.label} onSelect={() => onLoad(example.source)}>
                    <span className="shrink-0">{example.label}</span>
                    <code className="ml-auto truncate text-xs text-muted">{example.source}</code>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button size="small" disabled={source === ''} onClick={() => { onEdit(''); editor.current?.focus() }}>
          <Eraser aria-hidden /> {t('Clear')}
        </Button>
      </div>

      <div className="max-h-[min(11rem,30dvh)] overflow-y-auto px-5 pb-2 max-md:px-4 max-md:[--editor-size:1rem]">
        <Suspense fallback={<CodeBlock code={source} className="min-h-6 text-[length:var(--editor-size,0.875rem)]" />}>
        <CodeEditor
          ref={editor} value={source} onChange={onEdit} label={t('JavaScript value')} describedBy="input-status"
          problem={isMistake ? error : null} invalid={isMistake}
        />
        </Suspense>
      </div>

      <div className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1 px-5 pb-2 text-sm max-md:px-4">
        <p id="input-status" role="status" className="min-w-0">
          {type && (
            <span className="text-muted">
              {t('Detected')} <code className="text-ink">{type.glyph}</code> <span className="font-medium text-ink">{type.label}</span>
            </span>
          )}
          {error && (
            <>
              <span className={cn(isMistake ? 'text-mutate' : 'text-muted')}>{error.message}.</span>
              {error.hint && <span className="text-muted"> {error.hint}</span>}
              <span className="text-muted"> {t('Showing your last valid value until then.')}</span>
            </>
          )}
        </p>
        {error?.fix && (
          <Button size="small" variant="outline" onClick={() => { onLoad(error.fix!.source); editor.current?.focus() }}>
            <Wrench aria-hidden /> {error.fix.label}
          </Button>
        )}
      </div>
    </section>
  )
}
