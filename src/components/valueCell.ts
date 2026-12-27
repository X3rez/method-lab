/** The one look for a value, shared by results and visualizers. */
export const cellClass =
  'flex min-h-8 min-w-9 items-center justify-center rounded-sm border px-2 py-1 font-mono text-sm [overflow-wrap:anywhere] whitespace-pre-wrap'

export type Tone = 'plain' | 'fresh' | 'mutate'

export const tones: Record<Tone, string> = {
  plain: 'border-line bg-panel',
  fresh: 'border-fresh/50 bg-[color-mix(in_srgb,var(--color-fresh)_10%,var(--color-panel))]',
  mutate: 'border-mutate/60 bg-mutate/12',
}
