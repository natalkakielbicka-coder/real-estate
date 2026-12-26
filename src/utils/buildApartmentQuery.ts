import type { ApartmentQuery, ApartmentQueryState } from '../types/query'

export const buildApartmentQuery = ({
  filters,
  sort,
  view,
  selectedFloor,
  page
}: ApartmentQueryState): ApartmentQuery => {
  const usesPagination = ['grid', 'list', 'table'].includes(view)

  return {
    city: filters.cities.join(',') || undefined,

    rooms: filters.rooms.join(',') || undefined,

    floors: filters.floors.join(',') || undefined,

    status: filters.statuses.join(',') || undefined,

    outdoorSpace: filters.outdoorSpaces.join(',') || undefined,

    parking: filters.onlyWithParking ? '1' : undefined,

    storage: filters.onlyWithStorage ? '1' : undefined,

    minPrice: filters.minPrice ?? undefined,

    maxPrice: filters.maxPrice ?? undefined,

    floor: view === 'plan' ? (selectedFloor ?? undefined) : undefined,

    sort: sort !== 'default' ? sort : undefined,

    view: view !== 'grid' ? view : undefined,

    page: usesPagination && page > 1 ? page : undefined
  }
}
