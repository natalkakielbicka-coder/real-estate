import { describe, expect, it } from 'vitest'
import { formatCsv } from '../formatCsv'

describe('formatCsv', () => {
  it('escapes semicolons, quotes and line breaks inside cells', () => {
    const headers = ['Numer', 'Opis']
    const rows = [
      ['0.1', 'Balkon; ogród'],
      ['0.2', 'Widok na "park"'],
      ['0.3', 'Pierwsza linia\nDruga linia']
    ]

    expect(formatCsv(headers, rows)).toBe(
      [
        'Numer;Opis',
        '0.1;"Balkon; ogród"',
        '0.2;"Widok na ""park"""',
        '0.3;"Pierwsza linia\nDruga linia"'
      ].join('\r\n')
    )
  })

  it('writes missing values as empty cells and preserves zero', () => {
    const headers = ['Cena', 'Powierzchnia', 'Piętro']

    expect(formatCsv(headers, [[null, undefined, 0]])).toBe(
      'Cena;Powierzchnia;Piętro\r\n;;0'
    )
  })
})
