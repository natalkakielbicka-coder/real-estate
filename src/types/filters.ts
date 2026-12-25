import type {
  ApartmentStatus,
  OutdoorSpaceType,
  InvestmentId
} from './apartment'

export interface ApartmentPlanFilter {
  investmentId: InvestmentId
  building: string
  floor: number
}

export interface ApartmentFilters {
  cities: readonly string[]
  rooms: readonly number[]
  floors: readonly number[]
  statuses: readonly ApartmentStatus[]
  outdoorSpaces: readonly OutdoorSpaceType[]
  onlyWithParking: boolean
  onlyWithStorage: boolean
  minPrice: number | null
  maxPrice: number | null
  planFloor: ApartmentPlanFilter | null
}

export type ApartmentFilterKey =
  | 'city'
  | 'rooms'
  | 'floors'
  | 'status'
  | 'price'
  | 'outdoorSpace'
  | 'parking'
  | 'storage'
  | 'floor'
