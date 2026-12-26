import type {
  SavedSearchQuery,
  SavedSearchQueryKey
} from '../types/savedSearch'

const allowedQueryKeys = [
  'city',
  'rooms',
  'floors',
  'status',
  'outdoorSpace',
  'parking',
  'storage',
  'minPrice',
  'maxPrice',
  'floor',
  'sort',
  'view'
] as const satisfies readonly SavedSearchQueryKey[]

const multipleValueKeys = new Set<SavedSearchQueryKey>([
  'city',
  'rooms',
  'floors',
  'status',
  'outdoorSpace'
])

export const normalizeQuery = (query: unknown): SavedSearchQuery => {
  const normalized: SavedSearchQuery = {}

  if (query === null || typeof query !== 'object' || Array.isArray(query)) {
    return normalized
  }

  const source = query as Record<string, unknown>

  for (const key of allowedQueryKeys) {
    const value = source[key]

    if (typeof value !== 'string' && typeof value !== 'number') {
      continue
    }

    if (typeof value === 'number' && !Number.isFinite(value)) {
      continue
    }

    if (String(value).trim() !== '') {
      normalized[key] = String(value)
    }
  }

  return normalized
}

export const getQuerySignature = (query: unknown): string => {
  const normalized = normalizeQuery(query)

  const entries: [SavedSearchQueryKey, string][] = []

  for (const key of allowedQueryKeys) {
    const value = normalized[key]

    if (value === undefined) {
      continue
    }

    if (multipleValueKeys.has(key)) {
      const sortedValues = [...new Set(value.split(','))].sort()

      entries.push([key, sortedValues.join(',')])
    } else {
      entries.push([key, value])
    }
  }

  return JSON.stringify(entries)
}
