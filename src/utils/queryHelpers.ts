import type { LocationQueryValue } from 'vue-router'

export type QueryValue = LocationQueryValue | LocationQueryValue[] | undefined

export const getQueryValue = (
  value: QueryValue
): LocationQueryValue | undefined => {
  return Array.isArray(value) ? value[0] : value
}

export const getQueryNumber = (value: QueryValue): number | null => {
  const queryValue = getQueryValue(value)

  if (queryValue == null || queryValue.trim() === '') {
    return null
  }

  const numberValue = Number(queryValue)

  return Number.isFinite(numberValue) && numberValue >= 0 ? numberValue : null
}
