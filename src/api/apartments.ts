import type { Apartment } from '../types/apartment'
import type { ApartmentsApiResponse } from '../types/apartmentApi'

const APARTMENTS_API_URL =
  import.meta.env.VITE_APARTMENTS_API_URL || '/api/apartments'

export const fetchApartments = async (
  signal?: AbortSignal
): Promise<Apartment[]> => {
  const response = await fetch(APARTMENTS_API_URL, {
    method: 'GET',
    headers: {
      Accept: 'application/json'
    },
    signal
  })

  if (!response.ok) {
    throw new Error(`Nie udało się pobrać mieszkań. HTTP ${response.status}`)
  }

  const result: ApartmentsApiResponse = await response.json()

  return result.data
}
