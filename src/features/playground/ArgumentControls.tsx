import { useId, type ReactNode } from 'react'
import { Prose } from '@/components/Prose'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { applyCompanions, derive, draftForPreset, presetsFor, type ArgumentDraft, type ArgumentDrafts } from '@/core/engine/arguments'
import type { CallbackParam, CallbackPreset, ParamDefinition } from '@/core/types'
import { t } from '@/i18n'
import { cn } from '@/lib/cn'

interface ArgumentControlsProps {
  params: ParamDefinition[]
  drafts: ArgumentDrafts
  target: unknown
  errors: Record<string, string>
  onChange: (drafts: ArgumentDrafts) => void
  onSubmit: () => void
}

export function ArgumentControls({ params, drafts, target, errors, onChange, onSubmit }: ArgumentControlsProps) {
  return (
    <form className="divide-y divide-line border-y" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      {/* Lets Enter, or Go on a phone keyboard, run the method. */}
      <button type="submit" hidden />
      {params.map((param) => {
        const draft = drafts[param.id]
        if (!draft) return null
        const change = (next: ArgumentDraft, preset?: CallbackPreset) =>
          onChange(applyCompanions({ ...drafts, [param.id]: next }, preset))
        return (
          <Parameter key={param.id} param={param} enabled={draft.enabled} onToggle={(enabled) => change({ ...draft, enabled })}>
            {draft.kind === 'literal' ? (
              <Field label={param.id} hideLabel error={errors[param.id]}>
                {(field) => <Input {...field} value={draft.source} onChange={(e) => change({ ...draft, source: e.target.value })} />}
              </Field>
            ) : (
              <CallbackControls param={param as CallbackParam} draft={draft} target={target} errors={errors} onChange={change} />
            )}
          </Parameter>
        )
      })}
    </form>
  )
}

interface ParameterProps {
  param: ParamDefinition
  enabled: boolean
  onToggle: (enabled: boolean) => void
  children: ReactNode
}

function Parameter({ param, enabled, onToggle, children }: ParameterProps) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="py-3">
      <div className="flex items-center gap-2 text-sm">
        <code id={id} className="font-medium">{param.id}</code>
        <span className="text-xs text-muted">{param.type}{param.optional && `, ${t('optional')}`}</span>
        {param.optional && (
          <span className="ml-auto"><Switch checked={enabled} onCheckedChange={onToggle} aria-label={t('Pass {name}', { name: param.id })} /></span>
        )}
      </div>
      <p className="mt-0.5 mb-2 max-w-[65ch] text-sm text-muted"><Prose>{param.description}</Prose></p>
      {enabled && children}
    </div>
  )
}

interface CallbackControlsProps {
  param: CallbackParam
  draft: Extract<ArgumentDraft, { kind: 'callback' }>
  target: unknown
  errors: Record<string, string>
  onChange: (draft: ArgumentDraft, preset?: CallbackPreset) => void
}

function CallbackControls({ param, draft, target, errors, onChange }: CallbackControlsProps) {
  const presets = presetsFor(param, target)
  const preset = presets.find(({ id }) => id === draft.presetId)
  const setSlot = (id: string, source: string) => onChange({ ...draft, slots: { ...draft.slots, [id]: source } })

  return (
    <div className="flex flex-wrap items-start gap-3">
      <Field label={t('What it does')} className="min-w-52 flex-[2]">
        {(field) => (
          <Select
            value={draft.presetId}
            onValueChange={(id) => {
              const next = presets.find((option) => option.id === id)
              if (next) onChange({ ...draft, presetId: id, slots: draftForPreset(next, target) }, next)
            }}
          >
            <SelectTrigger {...field} />
            <SelectContent>
              {presets.map(({ id, label }) => <SelectItem key={id} value={id}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </Field>
      {preset?.slots.map((slot) => {
        // Options are code, such as an operator or a property, unless they have a label to read.
        const words = slot.kind === 'choice' && !!slot.optionLabels
        return (
          <Field key={`${preset.id}.${slot.id}`} label={slot.label} error={errors[`${param.id}.${slot.id}`]} className={cn('flex-1', words ? 'min-w-34' : 'min-w-24')}>
            {(field) =>
              slot.kind === 'literal' ? (
                <Input {...field} value={draft.slots[slot.id] ?? ''} onChange={(e) => setSlot(slot.id, e.target.value)} />
              ) : (
                <Select value={draft.slots[slot.id]} onValueChange={(value) => setSlot(slot.id, value)}>
                  <SelectTrigger {...field} className={cn(!words && 'font-mono')} />
                  <SelectContent>
                    {derive(slot.options, target).map((option) => (
                      <SelectItem key={option} value={option} className={cn(!words && 'font-mono')}>{slot.optionLabels?.[option] ?? option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )
            }
          </Field>
        )
      })}
    </div>
  )
}

interface FieldProps {
  label: string
  hideLabel?: boolean
  error?: string
  className?: string
  children: (field: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}

function Field({ label, hideLabel, error, className, children }: FieldProps) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1 block text-xs text-muted'}>{label}</label>
      {children({ id, ...(error && { 'aria-invalid': true as const, 'aria-describedby': `${id}-error` }) })}
      {error && <p id={`${id}-error`} className="mt-1 text-xs text-mutate">{error}</p>}
    </div>
  )
}
