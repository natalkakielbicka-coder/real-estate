import { describe, expect, it } from 'vitest'
import { apartments } from '../../data/apartments'
import type { Apartment } from '../../types/apartment'
import type { ApartmentFilters } from '../../types/filters'
import { matchesApartmentFilters } from '../filterApartments'

const apartment: Apartment = {
  ...apartments[0],
  city: 'Kraków',
  investmentId: 'zielone-tarasy',
  building: 'A',
  rooms: 2,
  floor: 1,
  price: 600000,
  status: 'available',
  outdoorSpace: {
    type: 'balcony',
    area: 6
  },
  parkingSpace: true,
  storageRoom: false
}

const emptyFilters: ApartmentFilters = {
  cities: [],
  rooms: [],
  floors: [],
  statuses: [],
  outdoorSpaces: [],
  onlyWithParking: false,
  onlyWithStorage: false,
  minPrice: null,
  maxPrice: null,
  planFloor: null
}

describe('matchesApartmentFilters', () => {
  it('matches apartments when filters are empty', () => {
    expect(matchesApartmentFilters(apartment, emptyFilters)).toBe(true)
  })

  it('filters apartments by city', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        cities: ['Warszawa']
      })
    ).toBe(false)
  })

  it('filters apartments by room count', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        rooms: [2, 3]
      })
    ).toBe(true)
  })

  it('filters apartments by status', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        statuses: ['sold']
      })
    ).toBe(false)
  })

  it('includes apartments at the price boundaries', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        minPrice: 600000,
        maxPrice: 600000
      })
    ).toBe(true)
  })

  it('excludes apartments above the maximum price', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        maxPrice: 500000
      })
    ).toBe(false)
  })

  it('filters apartments by outdoor space', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        outdoorSpaces: ['balcony']
      })
    ).toBe(true)
  })

  it('filters apartments by parking availability', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        onlyWithParking: true
      })
    ).toBe(true)
  })

  it('filters apartments by storage availability', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        onlyWithStorage: true
      })
    ).toBe(false)
  })

  it('filters apartments by selected floors', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        floors: [2, 3]
      })
    ).toBe(false)
  })

  it('matches the selected building floor', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        planFloor: {
          investmentId: 'zielone-tarasy',
          building: 'A',
          floor: 1
        }
      })
    ).toBe(true)
  })

  it('ignores the specified filter', () => {
    expect(
      matchesApartmentFilters(
        apartment,
        {
          ...emptyFilters,
          cities: ['Warszawa']
        },
        'city'
      )
    ).toBe(true)
  })

  it('combines multiple filters', () => {
    expect(
      matchesApartmentFilters(apartment, {
        ...emptyFilters,
        cities: ['Kraków'],
        rooms: [2],
        statuses: ['available'],
        maxPrice: 650000,
        onlyWithParking: true
      })
    ).toBe(true)
  })
})
