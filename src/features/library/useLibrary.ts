import { useMemo } from 'react'
import type { LanguageDefinition, MethodDefinition } from '@/core/types'
import { isStringList, useStoredState } from '@/lib/storage'

const MAX_RECENT = 8
const NONE: string[] = []

/** Adds an id to the front, without repeats. */
export const remember = (ids: string[], id: string) => [id, ...ids.filter((other) => other !== id)].slice(0, MAX_RECENT)

export interface Library {
  favorites: MethodDefinition[]
  recent: MethodDefinition[]
  isFavorite: (methodId: string) => boolean
  toggleFavorite: (methodId: string) => void
  visit: (methodId: string) => void
  clearRecent: () => void
}

/** Favorites and recently explored methods, saved in this browser for each language. */
export function useLibrary(language: LanguageDefinition): Library {
  const [favoriteIds, setFavoriteIds] = useStoredState(`${language.id}:favorites`, isStringList, NONE)
  const [recentIds, setRecentIds] = useStoredState(`${language.id}:recent`, isStringList, NONE)

  const { favorites, recent } = useMemo(() => {
    // Ids of methods that no longer exist are skipped.
    const resolve = (ids: string[]) => ids.flatMap((id) => language.methods.find((method) => method.id === id) ?? [])
    return { favorites: resolve(favoriteIds), recent: resolve(recentIds) }
  }, [language, favoriteIds, recentIds])

  return {
    favorites,
    recent,
    isFavorite: (id) => favoriteIds.includes(id),
    toggleFavorite: (id) =>
      setFavoriteIds(favoriteIds.includes(id) ? favoriteIds.filter((other) => other !== id) : [...favoriteIds, id]),
    visit: (id) => { if (recentIds[0] !== id) setRecentIds(remember(recentIds, id)) },
    clearRecent: () => setRecentIds([]),
  }
}
