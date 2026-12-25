import type { Apartment } from '../types/apartment'
import type { ApartmentFilters, ApartmentFilterKey } from '../types/filters'

export const matchesApartmentFilters = (
  apartment: Apartment,
  filters: ApartmentFilters,
  ignoredFilter: ApartmentFilterKey | null = null
): boolean => {
  const matchesCity =
    ignoredFilter === 'city' ||
    filters.cities.length === 0 ||
    filters.cities.includes(apartment.city)

  const matchesRooms =
    ignoredFilter === 'rooms' ||
    filters.rooms.length === 0 ||
    filters.rooms.includes(apartment.rooms)

  const matchesStatus =
    ignoredFilter === 'status' ||
    filters.statuses.length === 0 ||
    filters.statuses.includes(apartment.status)

  const matchesMinPrice =
    ignoredFilter === 'price' ||
    filters.minPrice === null ||
    apartment.price >= filters.minPrice

  const matchesMaxPrice =
    ignoredFilter === 'price' ||
    filters.maxPrice === null ||
    apartment.price <= filters.maxPrice

  const matchesOutdoorSpace =
    ignoredFilter === 'outdoorSpace' ||
    filters.outdoorSpaces.length === 0 ||
    filters.outdoorSpaces.includes(apartment.outdoorSpace.type)

  const matchesParking =
    ignoredFilter === 'parking' ||
    !filters.onlyWithParking ||
    apartment.parkingSpace

  const matchesStorage =
    ignoredFilter === 'storage' ||
    !filters.onlyWithStorage ||
    apartment.storageRoom

  const matchesPlanFloor =
    ignoredFilter === 'floor' ||
    filters.planFloor === null ||
    (apartment.investmentId === filters.planFloor.investmentId &&
      apartment.building === filters.planFloor.building &&
      apartment.floor === filters.planFloor.floor)

  const matchesSelectedFloors =
    ignoredFilter === 'floors' ||
    filters.floors.length === 0 ||
    filters.floors.includes(apartment.floor)

  return (
    matchesCity &&
    matchesRooms &&
    matchesStatus &&
    matchesMinPrice &&
    matchesMaxPrice &&
    matchesOutdoorSpace &&
    matchesParking &&
    matchesStorage &&
    matchesPlanFloor &&
    matchesSelectedFloors
  )
}
