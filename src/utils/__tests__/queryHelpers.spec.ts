import { expect, test } from 'vitest'

import { getQueryValue, getQueryNumber, getQueryValues } from '../queryHelpers'

test('returns a single query value', () => {
  expect(getQueryValue('available')).toBe('available')
})

test('returns the first value from a query array', () => {
  expect(getQueryValue(['available', 'reserved'])).toBe('available')
})

test('handles missing query values', () => {
  expect(getQueryValue(undefined)).toBeUndefined()
  expect(getQueryValue(null)).toBeNull()
  expect(getQueryValue([])).toBeUndefined()
})

test('converts numeric query values', () => {
  expect(getQueryNumber('650000')).toBe(650000)
  expect(getQueryNumber('46.8')).toBe(46.8)
  expect(getQueryNumber('0')).toBe(0)
})

test('rejects invalid numeric query values', () => {
  expect(getQueryNumber('abc')).toBeNull()
  expect(getQueryNumber('-10')).toBeNull()
  expect(getQueryNumber('Infinity')).toBeNull()
})

test('rejects empty numeric query values', () => {
  expect(getQueryNumber('')).toBeNull()
  expect(getQueryNumber('   ')).toBeNull()
  expect(getQueryNumber(null)).toBeNull()
  expect(getQueryNumber(undefined)).toBeNull()
  expect(getQueryNumber([])).toBeNull()
})

test('splits comma-separated query values', () => {
  expect(getQueryValues('available,reserved')).toEqual([
    'available',
    'reserved'
  ])
})

test('supports repeated query parameters', () => {
  expect(getQueryValues(['2,3', '4'])).toEqual(['2', '3', '4'])
})

test('removes duplicate query values', () => {
  expect(getQueryValues(['2,3', '2', '3'])).toEqual(['2', '3'])
})

test('trims whitespace and removes empty values', () => {
  expect(getQueryValues(' 2, , 3, ')).toEqual(['2', '3'])
})

test('handles missing array query values', () => {
  expect(getQueryValues(null)).toEqual([])
  expect(getQueryValues(undefined)).toEqual([])
  expect(getQueryValues([])).toEqual([])
  expect(getQueryValues([null, ''])).toEqual([])
})
