import type { Apartment } from './apartment'

export interface ApartmentsApiResponse {
  data: Apartment[]
}

export interface ApartmentApiErrorResponse {
  error: string
}

export type ApartmentRequestStatus = 'idle' | 'loading' | 'success' | 'error'
