import type { SavedSearch } from '../types/savedSearch'
import { normalizeQuery } from './savedSearchQuery'

export const STORAGE_KEY = 'real-estate-saved-searches'
export const MAX_SAVED_SEARCHES = 10

interface StoredSearch {
  id: string
  name: string
  query: Record<string, unknown>
}

const isValidSearch = (value: unknown): value is StoredSearch => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }

  const search = value as Record<string, unknown>

  return (
    typeof search.id === 'string' &&
    search.id.length > 0 &&
    typeof search.name === 'string' &&
    search.name.trim().length > 0 &&
    search.name.trim().length <= 60 &&
    search.query !== null &&
    typeof search.query === 'object' &&
    !Array.isArray(search.query)
  )
}

export const readSavedSearches = (
  storage: Pick<Storage, 'getItem'>
): SavedSearch[] => {
  const storedValue = storage.getItem(STORAGE_KEY)

  const parsedValue: unknown = storedValue ? JSON.parse(storedValue) : []

  if (!Array.isArray(parsedValue)) {
    return []
  }

  const ids = new Set<string>()
  const searches: SavedSearch[] = []

  for (const search of parsedValue) {
    if (!isValidSearch(search) || ids.has(search.id)) {
      continue
    }

    ids.add(search.id)

    searches.push({
      id: search.id,
      name: search.name.trim(),
      query: normalizeQuery(search.query)
    })

    if (searches.length >= MAX_SAVED_SEARCHES) {
      break
    }
  }

  return searches
}

export const writeSavedSearches = (
  storage: Pick<Storage, 'setItem'>,
  searches: readonly SavedSearch[]
): void => {
  storage.setItem(STORAGE_KEY, JSON.stringify(searches))
}
