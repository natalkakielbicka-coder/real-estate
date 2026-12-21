import { describe, expect, it } from 'vitest'
import { buildApartmentCsv } from '../buildApartmentCsv'

describe('buildApartmentCsv', () => {
  it('exports apartment columns in the expected order', () => {
    const apartments = [
      {
        number: 'A.01',
        investment: 'Zielone Tarasy',
        floor: 0,
        rooms: 2,
        area: 46.8,
        price: 639000,
        status: 'available'
      }
    ]

    expect(buildApartmentCsv(apartments)).toBe(
      [
        'Numer mieszkania;Inwestycja;Piętro;Pokoje;Powierzchnia (m²);Cena (zł);Cena za m² (zł);Status',
        'A.01;Zielone Tarasy;0;2;46,8;639000;13654;Dostępne'
      ].join('\r\n')
    )
  })

  it('leaves missing fields and the rate for zero area empty', () => {
    const apartments = [
      {
        number: 'A.02',
        floor: 1,
        area: 0,
        price: 500000,
        status: 'reserved'
      }
    ]

    const [, row] = buildApartmentCsv(apartments).split('\r\n')

    expect(row.split(';')).toEqual([
      'A.02',
      '',
      '1',
      '',
      '0',
      '500000',
      '',
      'Zarezerwowane'
    ])
  })
})
