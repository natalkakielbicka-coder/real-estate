export type ApartmentStatus = 'available' | 'reserved' | 'sold'

export interface Apartment {
  id: string
  number: string
  floor: number
  rooms: number
  area: number
  price: number
  status: ApartmentStatus
  balcony?: number
  terrace?: number
  garden?: number
  orientation?: string
  planUrl?: string
}
