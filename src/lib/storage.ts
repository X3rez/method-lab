import { useEffect, useState } from 'react'

const PREFIX = 'methodlab:v1:'

/** Reads saved data. Anything missing, broken or outdated gives null. */
export function load<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null')
    return isValid(value) ? value : null
  } catch {
    return null
  }
}

/** Saving is a convenience: a full or blocked storage must never break the app. */
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Nothing to do. The app keeps working without saved data.
  }
}

/** Forgets open work and layout, and keeps favorites, solved challenges, theme and language. */
export function clearSaved() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX) && !/:(favorites|challenges|theme|locale)$/.test(key)) localStorage.removeItem(key)
    }
  } catch {
    // Storage is blocked, so there is nothing saved either.
  }
}

/** State that survives a reload and stays in step with other open tabs. */
export function useStoredState<T>(key: string, isValid: (value: unknown) => value is T, initial: T) {
  const [value, setValue] = useState(() => load(key, isValid) ?? initial)

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === PREFIX + key) setValue(load(key, isValid) ?? initial)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, isValid, initial])

  const update = (next: T) => {
    setValue(next)
    save(key, next)
  }
  return [value, update] as const
}

export const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
