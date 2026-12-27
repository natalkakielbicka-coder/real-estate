import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apartments } from '../../data/apartments'
import { fetchApartments } from '../apartments'

const fetchMock = vi.fn<typeof fetch>()

const jsonResponse = (data: unknown, status = 200): Response => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchApartments', () => {
  it('returns apartments from the API', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: apartments }))

    const result = await fetchApartments()

    expect(result).toEqual(apartments)
  })

  it('sends a GET request', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: apartments }))

    await fetchApartments()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json'
        }
      })
    )
  })

  it('handles an empty apartment list', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

    expect(await fetchApartments()).toEqual([])
  })

  it('handles HTTP errors', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'Server unavailable' }, 503)
    )

    await expect(fetchApartments()).rejects.toThrow(
      'Nie udało się pobrać mieszkań. HTTP 503'
    )
  })

  it('handles network errors', async () => {
    fetchMock.mockRejectedValue(new Error('Network error'))

    await expect(fetchApartments()).rejects.toThrow('Network error')
  })

  it('rejects invalid response structures', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ apartments: [] }))

    await expect(fetchApartments()).rejects.toThrow(
      'API zwróciło nieprawidłowe dane mieszkań.'
    )
  })

  it('rejects invalid apartment statuses', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: [
          {
            ...apartments[0],
            status: 'invalid'
          }
        ]
      })
    )

    await expect(fetchApartments()).rejects.toThrow(
      'API zwróciło nieprawidłowe dane mieszkań.'
    )
  })

  it('rejects incomplete apartment data', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: [{ id: 1 }]
      })
    )

    await expect(fetchApartments()).rejects.toThrow()
  })

  it('forwards the abort signal', async () => {
    const controller = new AbortController()

    fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

    await fetchApartments(controller.signal)

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        signal: controller.signal
      })
    )
  })
})
