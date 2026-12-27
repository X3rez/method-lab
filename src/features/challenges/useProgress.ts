import type { LanguageDefinition } from '@/core/types'
import { isRecord, useStoredState } from '@/lib/storage'

/** Solved challenges by id, and whether the first choice was right. */
type Solved = Record<string, 'first' | 'later'>

const isSolved = (value: unknown): value is Solved =>
  isRecord(value) && Object.values(value).every((how) => how === 'first' || how === 'later')

const NONE: Solved = {}

export interface Progress {
  solved: Solved
  /** Counts only challenges that still exist. */
  total: number
  firstTry: number
  record: (challengeId: string, how: 'first' | 'later') => void
  reset: () => void
  /** The next unsolved challenge after this one, or simply the next one when all are solved. */
  nextId: (after?: string) => string
}

export function useProgress({ id: languageId, challenges }: LanguageDefinition): Progress {
  const [solved, setSolved] = useStoredState<Solved>(`${languageId}:challenges`, isSolved, NONE)
  const done = challenges.filter(({ id }) => id in solved)

  return {
    solved,
    total: done.length,
    firstTry: done.filter(({ id }) => solved[id] === 'first').length,
    // The first solution counts, so practicing again never lowers it.
    record: (id, how) => { if (!(id in solved)) setSolved({ ...solved, [id]: how }) },
    reset: () => setSolved(NONE),
    nextId: (after) => {
      const start = challenges.findIndex(({ id }) => id === after) + 1
      const inOrder = [...challenges.slice(start), ...challenges.slice(0, start)]
      return (inOrder.find(({ id }) => !(id in solved) && id !== after) ?? inOrder[0]!).id
    },
  }
}
