import { createDrafts, resolveArguments, type ArgumentDraft, type ArgumentDrafts } from '@/core/engine/arguments'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { isRecord } from '@/lib/storage'
import { createState, listMethods, reduce, type PlaygroundState } from './state'

/** What is saved between visits. */
export interface Session {
  typeId: string
  methodId: string | null
  /** The last readable value of each type. */
  sources: Record<string, string>
  /** Present only when the user changed the arguments. */
  drafts: ArgumentDrafts | null
}

export const isSession = (value: unknown): value is Session =>
  isRecord(value) && typeof value.typeId === 'string' &&
  (value.methodId === null || typeof value.methodId === 'string') &&
  isRecord(value.sources) && Object.values(value.sources).every((source) => typeof source === 'string') &&
  (value.drafts === null || isRecord(value.drafts))

export function toSession({ typeId, method, sources, drafts, touched }: PlaygroundState): Session {
  return { typeId, methodId: method?.id ?? null, sources, drafts: touched ? drafts : null }
}

function isSameKind(saved: unknown, fresh: ArgumentDraft): saved is ArgumentDraft {
  if (!isRecord(saved) || typeof saved.enabled !== 'boolean' || saved.kind !== fresh.kind) return false
  if (saved.kind === 'literal') return typeof saved.source === 'string'
  return typeof saved.presetId === 'string' && isRecord(saved.slots) &&
    Object.values(saved.slots).every((slot) => typeof slot === 'string')
}

/** Uses saved arguments only when all of them still work. */
function restoreDrafts(language: LanguageDefinition, method: MethodDefinition, saved: ArgumentDrafts, target: unknown) {
  const drafts = createDrafts(method, target)
  for (const [id, fresh] of Object.entries(drafts)) {
    const candidate: unknown = saved[id]
    if (!isSameKind(candidate, fresh)) return null
    drafts[id] = candidate
  }
  return resolveArguments(language, method, drafts, target).ok ? drafts : null
}

const DEFAULT_SOURCE = '[10, 20, 30, 40]'

/** Rebuilds the last visit. An address such as `#array.map` decides which method opens. */
export function restoreState(language: LanguageDefinition, session: Session | null, address: string): PlaygroundState {
  const sources = Object.fromEntries(
    Object.entries(session?.sources ?? {}).filter(([typeId, source]) => {
      const parsed = language.parse(source)
      return parsed.ok && parsed.typeId === typeId
    }),
  )
  const source = (session && sources[session.typeId]) ?? DEFAULT_SOURCE
  let state: PlaygroundState = createState({ language, source })
  state = { ...state, sources: { ...sources, ...state.sources } }

  const method = listMethods(state).find(({ id }) => id === session?.methodId)
  if (method) state = reduce(state, { type: 'open', target: method.id })
  if (address && address !== addressOf(state)) state = reduce(state, { type: 'open', target: address })
  if (session?.drafts && state.run && state.method?.id === session.methodId) {
    const drafts = restoreDrafts(language, state.method, session.drafts, state.value)
    if (drafts) state = reduce(reduce(state, { type: 'change-arguments', drafts }), { type: 'run' })
  }
  return state
}

/** The part of the URL after #. Types without methods use their own id. */
export const addressOf = ({ method, typeId }: PlaygroundState) => method?.id ?? typeId
