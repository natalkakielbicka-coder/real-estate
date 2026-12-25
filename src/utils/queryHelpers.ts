import type { LocationQueryValue } from 'vue-router'

export type QueryValue = LocationQueryValue | LocationQueryValue[] | undefined

export const getQueryValue = (
  value: QueryValue
): LocationQueryValue | undefined => {
  return Array.isArray(value) ? value[0] : value
}
