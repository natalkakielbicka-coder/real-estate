import type { ApartmentQuery } from './query'

export type SavedSearchQueryKey = Exclude<keyof ApartmentQuery, 'page'>

export type SavedSearchQuery = Partial<Record<SavedSearchQueryKey, string>>

export interface SavedSearch {
  id: string
  name: string
  query: SavedSearchQuery
}

export type SavedSearchResult =
  | {
      success: true
    }
  | {
      success: false
      message: string
    }
