import { Star } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useMemo, useRef, useState } from 'react'
import { Prose } from '@/components/Prose'
import { Button } from '@/components/ui/button'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { duration, enter } from '@/design/motion'
import { BehaviorIcon, displayName } from '@/features/explorer/Behavior'
import type { Library } from '@/features/library/useLibrary'
import { t } from '@/i18n'
import { searchMethods } from './searchMethods'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  language: LanguageDefinition
  library: Library
  onSelect: (methodId: string) => void
  /** Runs after the dialog closed on a choice, to move the focus there. */
  onPicked: () => void
}

/** Defined once, so React only calls it when the dialog appears. */
const enterOnce = (element: HTMLDivElement | null) => {
  if (element) enter(element, { time: duration.fast })
}

export function SearchDialog({ open, onOpenChange, language, library, onSelect, onPicked }: SearchDialogProps) {
  const picked = useRef(false)
  const close = () => onOpenChange(false)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-(--backdrop)" />
        <Dialog.Content
          aria-describedby={undefined}
          ref={enterOnce}
          className="fixed inset-x-2 top-2 z-50 mx-auto flex max-h-[calc(100dvh-1rem)] max-w-xl flex-col overflow-hidden rounded-md border bg-raised shadow-(--shadow-dialog) outline-none md:top-[12vh] md:max-h-[min(32rem,76vh)]"
          onOpenAutoFocus={() => { picked.current = false }}
          onCloseAutoFocus={(event) => {
            if (!picked.current) return
            event.preventDefault()
            onPicked()
          }}
        >
          <Dialog.Title className="sr-only">{t('Search methods')}</Dialog.Title>
          <Results
            language={language} library={library} onClose={close}
            onSelect={(methodId) => { picked.current = true; onSelect(methodId); close() }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

interface ResultsProps {
  language: LanguageDefinition
  library: Library
  onSelect: (methodId: string) => void
  onClose: () => void
}

/** Lives only while the dialog is open, so every search starts empty. */
function Results({ language, library, onSelect, onClose }: ResultsProps) {
  const [query, setQuery] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const matches = useMemo(() => searchMethods(language.methods, query), [language, query])
  const isEmpty = query.trim() === ''

  const row = (method: MethodDefinition, group: string) => (
    <CommandItem key={`${group}:${method.id}`} value={`${group}:${method.id}`} onSelect={() => onSelect(method.id)}>
      <code aria-hidden className="w-6 shrink-0 text-xs text-muted">{language.types.find(({ id }) => id === method.typeId)?.glyph}</code>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <code className="font-medium">{displayName(method)}</code>
          <span className="sr-only">{method.typeId}</span>
          {library.isFavorite(method.id) && <Star aria-label={t('favorite')} fill="currentColor" className="size-3 text-mark" />}
        </span>
        <span className="block truncate text-muted"><Prose>{method.content.what}</Prose></span>
      </span>
      <BehaviorIcon method={method} />
    </CommandItem>
  )

  return (
    <Command shouldFilter={false} loop label={t('Search methods')}>
      <div className="flex items-center border-b pr-2">
        <CommandInput
          value={query} placeholder={t('Name or purpose')}
          onValueChange={(value) => { setQuery(value); list.current?.scrollTo({ top: 0 }) }}
        />
        <Button size="small" onClick={onClose}>{t('Close')}</Button>
      </div>
      <p role="status" className={isEmpty || matches.length > 0 ? 'sr-only' : 'p-6 text-center text-sm text-muted'}>
        {isEmpty ? '' : matches.length > 0
          ? matches.length === 1 ? t('1 method found') : t('{count} methods found', { count: matches.length })
          : t('No method matches “{query}”. Try what you want to do, such as “remove spaces”.', { query: query.trim() })}
      </p>
      <CommandList ref={list}>
        {isEmpty ? (
          <>
            {library.favorites.length > 0 && <CommandGroup heading={t('Favorites')}>{library.favorites.map((method) => row(method, 'favorite'))}</CommandGroup>}
            {library.recent.length > 0 && <CommandGroup heading={t('Recently explored')}>{library.recent.map((method) => row(method, 'recent'))}</CommandGroup>}
            {language.types.filter(({ defaultMethodId }) => defaultMethodId).map((type) => (
              <CommandGroup key={type.id} heading={type.label}>
                {language.methods.filter(({ typeId }) => typeId === type.id).map((method) => row(method, 'all'))}
              </CommandGroup>
            ))}
          </>
        ) : matches.map((method) => row(method, 'match'))}
      </CommandList>
    </Command>
  )
}
