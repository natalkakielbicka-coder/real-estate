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

  const { useSavedSearches } = await import('../useSavedSearches')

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

  it('rejects empty search names', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    const result = saveSearch('   ', {
      rooms: '2'
    })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(0)
  })

  it('rejects names longer than 60 characters', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    const result = saveSearch('a'.repeat(61), {
      rooms: '2'
    })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(0)
  })

  it('rejects duplicate names regardless of case', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    saveSearch('Kraków', { rooms: '2' })

    const result = saveSearch('  KRAKÓW  ', {
      rooms: '3'
    })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(1)
  })

  it('limits saved searches to ten entries', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    for (let index = 0; index < 10; index++) {
      const result = saveSearch(`Search ${index}`, {
        maxPrice: 500000 + index * 1000
      })

      expect(result.success).toBe(true)
    }

    const result = saveSearch('Additional search', {
      maxPrice: 900000
    })

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(10)
  })

  it('ignores unsupported query properties', async () => {
    const { saveSearch, savedSearches } = await loadComposable()

    saveSearch('Test', {
      rooms: '2',
      page: 5,
      unknownField: 'test',
      maxPrice: Infinity,
      city: ''
    })

    expect(savedSearches.value[0].query).toEqual({
      rooms: '2'
    })
  })

  it('removes duplicate identifiers when restoring searches', async () => {
    const storage = createStorage(
      JSON.stringify([
        {
          id: '1',
          name: 'First',
          query: { rooms: '2' }
        },
        {
          id: '1',
          name: 'Duplicate',
          query: { rooms: '3' }
        }
      ])
    )

    const { savedSearches } = await loadComposable(storage)

    expect(savedSearches.value).toHaveLength(1)
    expect(savedSearches.value[0].name).toBe('First')
  })

  it('preserves searches when removing fails', async () => {
    const storage = createStorage()

    const { saveSearch, removeSearch, savedSearches } =
      await loadComposable(storage)

    saveSearch('First', { rooms: '2' })

    storage.setItem = () => {
      throw new Error('Storage unavailable')
    }

    const result = removeSearch(savedSearches.value[0].id)

    expect(result.success).toBe(false)
    expect(savedSearches.value).toHaveLength(1)
  })
})
