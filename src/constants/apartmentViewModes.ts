export const APARTMENT_VIEW_MODES = [
  'grid',
  'list',
  'table',
  'plan',
  'map'
] as const

export type ApartmentViewMode = (typeof APARTMENT_VIEW_MODES)[number]

export const isApartmentViewMode = (
  value: unknown
): value is ApartmentViewMode => {
  return APARTMENT_VIEW_MODES.some((mode) => mode === value)
}
