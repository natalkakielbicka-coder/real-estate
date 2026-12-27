import type { Apartment } from '../types/apartment'
import type { ApartmentsApiResponse } from '../types/apartmentApi'

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

const isString = (value: unknown): value is string => {
  return typeof value === 'string'
}

const isNumber = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isFinite(value)
}

const isStringArray = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every(isString)
}

const isOneOf = <T extends string | number>(
  value: unknown,
  allowed: readonly T[]
): value is T => {
  return allowed.some((option) => option === value)
}

export const isApartment = (value: unknown): value is Apartment => {
  if (!isRecord(value)) {
    return false
  }

  return (
    isNumber(value.id) &&
    isString(value.slug) &&
    isString(value.number) &&
    isOneOf(value.investmentId, [
      'zielone-tarasy',
      'miejski-park',
      'nad-odra'
    ]) &&
    isString(value.investment) &&
    isString(value.city) &&
    isString(value.district) &&
    isString(value.address) &&
    isString(value.building) &&
    isNumber(value.floor) &&
    isOneOf(value.rooms, [1, 2, 3, 4]) &&
    isNumber(value.area) &&
    isNumber(value.price) &&
    isOneOf(value.status, ['available', 'reserved', 'sold']) &&
    Array.isArray(value.exposure) &&
    value.exposure.every((item) =>
      isOneOf(item, ['north', 'south', 'east', 'west'])
    ) &&
    isRecord(value.outdoorSpace) &&
    isOneOf(value.outdoorSpace.type, [
      'balcony',
      'terrace',
      'garden',
      'loggia'
    ]) &&
    isNumber(value.outdoorSpace.area) &&
    typeof value.parkingSpace === 'boolean' &&
    typeof value.storageRoom === 'boolean' &&
    isString(value.completionDate) &&
    typeof value.featured === 'boolean' &&
    isStringArray(value.features) &&
    isString(value.floorPlan) &&
    isStringArray(value.gallery) &&
    Array.isArray(value.priceHistory) &&
    value.priceHistory.every(
      (entry) =>
        isRecord(entry) && isString(entry.date) && isNumber(entry.price)
    )
  )
}

export const parseApartmentsResponse = (
  value: unknown
): ApartmentsApiResponse => {
  if (
    !isRecord(value) ||
    !Array.isArray(value.data) ||
    !value.data.every(isApartment)
  ) {
    throw new Error('API zwróciło nieprawidłowe dane mieszkań.')
  }

  return {
    data: value.data
  }
}
