import type { ApartmentSort } from '../constants/apartmentSort'
import type { ApartmentViewMode } from '../constants/apartmentViewModes'
import type { ApartmentFilters } from './filters'

export type ApartmentQuery = {
  city?: string
  rooms?: string
  floors?: string
  status?: string
  outdoorSpace?: string
  parking?: '1'
  storage?: '1'
  minPrice?: number
  maxPrice?: number
  floor?: number
  sort?: ApartmentSort
  view?: ApartmentViewMode
  page?: number
}

export interface ApartmentQueryState {
  filters: ApartmentFilters
  sort: ApartmentSort
  view: ApartmentViewMode
  selectedFloor: number | null
  page: number
}
