import { expect, test } from 'vitest'

import { sortApartments } from '../sortApartments'
import { apartments } from '../../data/apartments'

const sampleApartment = apartments[0]

const testApartments = [
  {
    ...sampleApartment,
    id: 1,
    number: 'A.10',
    investment: 'Zielone Tarasy',
    price: 600000,
    area: 60
  },
  {
    ...sampleApartment,
    id: 2,
    number: 'A.02',
    investment: 'Zielone Tarasy',
    price: 450000,
    area: 30
  },
  {
    ...sampleApartment,
    id: 3,
    number: 'A.01',
    investment: 'Miejski Park',
    price: 720000,
    area: 80
  }
]

test('sorts apartments by ascending price', () => {
  const result = sortApartments(testApartments, 'price-asc')

  expect(result.map((apartment) => apartment.id)).toEqual([2, 1, 3])
})

test('sorts apartments by descending price', () => {
  const result = sortApartments(testApartments, 'price-desc')

  expect(result.map((apartment) => apartment.id)).toEqual([3, 1, 2])
})

test('sorts apartments by ascending area', () => {
  const result = sortApartments(testApartments, 'area-asc')

  expect(result.map((apartment) => apartment.id)).toEqual([2, 1, 3])
})

test('sorts apartments by descending area', () => {
  const result = sortApartments(testApartments, 'area-desc')

  expect(result.map((apartment) => apartment.id)).toEqual([3, 1, 2])
})

test('sorts apartments by price per square meter', () => {
  const result = sortApartments(testApartments, 'price-per-meter-asc')

  expect(result.map((apartment) => apartment.id)).toEqual([3, 1, 2])
})

test('sorts by investment and apartment number by default', () => {
  const result = sortApartments(testApartments)

  expect(result.map((apartment) => apartment.id)).toEqual([3, 2, 1])
})

test('does not mutate the original array', () => {
  const original = Object.freeze([...testApartments])

  sortApartments(original, 'price-desc')

  expect(original.map((apartment) => apartment.id)).toEqual([1, 2, 3])
})

test('handles an empty apartment array', () => {
  expect(sortApartments([], 'price-asc')).toEqual([])
})
