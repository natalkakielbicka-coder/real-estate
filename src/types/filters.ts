import type { ApartmentStatus } from './apartment'

export interface ApartmentFilters {
  search?: string
  rooms?: number[]
  floors?: number[]
  statuses?: ApartmentStatus[]
  minArea?: number | null
  maxArea?: number | null
  minPrice?: number | null
  maxPrice?: number | null
}
