export type ApartmentStatus = 'available' | 'reserved' | 'sold'

export type InvestmentId = 'zielone-tarasy' | 'miejski-park' | 'nad-odra'

export type RoomCount = 1 | 2 | 3 | 4

export type Exposure = 'north' | 'south' | 'east' | 'west'

export type OutdoorSpaceType = 'balcony' | 'terrace' | 'garden' | 'loggia'

export interface OutdoorSpace {
  type: OutdoorSpaceType
  area: number
}

export interface PriceHistoryEntry {
  date: string
  price: number
}

export interface Apartment {
  id: number
  slug: string
  number: string
  investmentId: InvestmentId
  investment: string
  city: string
  district: string
  address: string
  building: string
  floor: number
  rooms: RoomCount
  area: number
  price: number
  status: ApartmentStatus
  exposure: Exposure[]
  outdoorSpace: OutdoorSpace
  parkingSpace: boolean
  storageRoom: boolean
  completionDate: string
  featured: boolean
  features: string[]
  priceHistory: PriceHistoryEntry[]
  floorPlan: string
  gallery: string[]
}

export type ApartmentSeed = Omit<
  Apartment,
  'priceHistory' | 'floorPlan' | 'gallery'
> &
  Partial<Pick<Apartment, 'priceHistory' | 'floorPlan'>>

export type ZieloneTarasyApartmentInput = Pick<
  Apartment,
  | 'id'
  | 'number'
  | 'floor'
  | 'rooms'
  | 'area'
  | 'price'
  | 'status'
  | 'exposure'
  | 'outdoorSpace'
  | 'parkingSpace'
  | 'storageRoom'
  | 'features'
>
