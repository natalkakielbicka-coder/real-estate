import { readonly, ref } from 'vue'

import type { ApartmentQuery } from '../types/query'

import type { SavedSearch, SavedSearchResult } from '../types/savedSearch'

import { normalizeQuery, getQuerySignature } from '../utils/savedSearchQuery'

import {
  MAX_SAVED_SEARCHES,
  readSavedSearches,
  writeSavedSearches
} from '../utils/savedSearchStorage'

const savedSearches = ref<SavedSearch[]>([])

let isLoaded = false

const loadSearches = (): void => {
  if (isLoaded || typeof window === 'undefined') {
    return
  }

  try {
    savedSearches.value = readSavedSearches(window.localStorage)

    isLoaded = true
  } catch {
    savedSearches.value = []
  }
}

const persistSearches = (nextSearches: SavedSearch[]): SavedSearchResult => {
  try {
    writeSavedSearches(window.localStorage, nextSearches)

    savedSearches.value = nextSearches

    return { success: true }
  } catch {
    return {
      success: false,
      message: 'Nie udało się zapisać zmian w przeglądarce.'
    }
  }
}

export const useSavedSearches = () => {
  loadSearches()

  const saveSearch = (
    name: string,
    query: ApartmentQuery
  ): SavedSearchResult => {
    const trimmedName = typeof name === 'string' ? name.trim() : ''

    if (!trimmedName) {
      return {
        success: false,
        message: 'Podaj nazwę wyszukiwania.'
      }
    }

    if (trimmedName.length > 60) {
      return {
        success: false,
        message: 'Nazwa może mieć maksymalnie 60 znaków.'
      }
    }

    const nameExists = savedSearches.value.some(
      (search) =>
        search.name.toLocaleLowerCase('pl-PL') ===
        trimmedName.toLocaleLowerCase('pl-PL')
    )

    if (nameExists) {
      return {
        success: false,
        message: 'Wyszukiwanie o tej nazwie już istnieje.'
      }
    }

    if (savedSearches.value.length >= MAX_SAVED_SEARCHES) {
      return {
        success: false,
        message: `Możesz zapisać maksymalnie ${MAX_SAVED_SEARCHES} wyszukiwań.`
      }
    }

    if (!query || typeof query !== 'object' || Array.isArray(query)) {
      return {
        success: false,
        message: 'Nieprawidłowe kryteria wyszukiwania.'
      }
    }

    const normalizedQuery = normalizeQuery(query)

    const querySignature = getQuerySignature(normalizedQuery)

    const matchingSearch = savedSearches.value.find(
      (search) => getQuerySignature(search.query) === querySignature
    )

    if (matchingSearch) {
      return {
        success: false,
        message: `Te ustawienia są już zapisane jako „${matchingSearch.name}”.`
      }
    }

    const search: SavedSearch = {
      id: crypto.randomUUID(),
      name: trimmedName,
      query: normalizedQuery
    }

    return persistSearches([search, ...savedSearches.value])
  }

  const removeSearch = (id: string): SavedSearchResult => {
    const nextSearches = savedSearches.value.filter(
      (search) => search.id !== id
    )

    return persistSearches(nextSearches)
  }

  return {
    savedSearches: readonly(savedSearches),
    saveSearch,
    removeSearch
  }
}
