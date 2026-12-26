// @vitest-environment node

import { randomUUID } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'

const STORAGE_KEY = 'real-estate-saved-searches'

const createStorage = (initialValue = null) => {
  const values = new Map()

  if (initialValue !== null) {
    values.set(STORAGE_KEY, initialValue)
  }

  return {
    getItem(key) {
      return values.get(key) ?? null
    },

    setItem(key, value) {
      values.set(key, String(value))
    }
  }
}

const loadComposable = async (storage = createStorage()) => {
  vi.resetModules()

  vi.stubGlobal('window', {
    localStorage: storage
  })

  vi.stubGlobal('crypto', {
    randomUUID
  })

  const { useSavedSearches } = await import('../useSavedSearches.js')

  return useSavedSearches()
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('Saved searches', () => {
  it('saves applied settings without the page number', async () => {
    const storage = createStorage()
    const { saveSearch, savedSearches } = await loadComposable(storage)

    const result = saveSearch('  Kraków  ', {
      city: 'Kraków',
      rooms: '2,3',
      maxPrice: 800000,
      page: 3
    })

    expect(result.success).toBe(true)
    expect(savedSearches.value).toHaveLength(1)
    expect(savedSearches.value[0].name).toBe('Kraków')

    expect(savedSearches.value[0].query).toEqual({
      city: 'Kraków',
      rooms: '2,3',
      maxPrice: '800000'
    })

    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual(
      savedSearches.value
    )
  })

  it('restores searches from storage', async () => {
    const storage = createStorage()

    const firstInstance = await loadComposable(storage)

    firstInstance.saveSearch('Z balkonem', {
      outdoorSpace: 'balcony'
    })

    const restoredInstance = await loadComposable(storage)

    expect(restoredInstance.savedSearches.value).toHaveLength(1)

    expect(restoredInstance.savedSearches.value[0].name).toBe('Z balkonem')

    expect(restoredInstance.savedSearches.value[0].query).toEqual({
      outdoorSpace: 'balcony'
    })
  })

  it('rejects duplicate criteria regardless of selection order', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    saveSearch('Pierwsze', { rooms: '2,3' })

    const result = saveSearch('Drugie', {
      rooms: '3,2'
    })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(1)
  })

  it('handles invalid JSON without crashing', async () => {
    const storage = createStorage('{invalid-json')
    const { savedSearches } = await loadComposable(storage)

    expect(savedSearches.value).toEqual([])
  })

  it('removes a search from memory and storage', async () => {
    const storage = createStorage()

    const { saveSearch, removeSearch, savedSearches } =
      await loadComposable(storage)

    saveSearch('Do usunięcia', { rooms: '2' })

    const result = removeSearch(savedSearches.value[0].id)

    expect(result.success).toBe(true)
    expect(savedSearches.value).toHaveLength(0)

    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual([])
  })

  it('preserves existing searches when saving fails', async () => {
    const storage = createStorage()
    const { saveSearch, savedSearches } = await loadComposable(storage)

    saveSearch('Pierwsze', { rooms: '2' })

    storage.setItem = () => {
      throw new Error('Storage unavailable')
    }

    const result = saveSearch('Drugie', { rooms: '3' })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(1)
    expect(savedSearches.value[0].name).toBe('Pierwsze')
  })
})
