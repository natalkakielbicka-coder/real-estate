export const APARTMENT_SORT_VALUES = [
  'default',
  'price-asc',
  'price-desc',
  'area-asc',
  'area-desc',
  'price-per-meter-asc'
] as const

export type ApartmentSort = (typeof APARTMENT_SORT_VALUES)[number]

export const isApartmentSort = (value: unknown): value is ApartmentSort => {
  return APARTMENT_SORT_VALUES.some((sort) => sort === value)
}
