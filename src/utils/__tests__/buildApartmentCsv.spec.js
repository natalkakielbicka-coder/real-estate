import { describe, expect, it } from 'vitest'
import { buildApartmentCsv } from '../buildApartmentCsv'

describe('buildApartmentCsv', () => {
  it('exports apartment columns in order, including the development name', () => {
    const apartments = [
      {
        number: 'A.01',
        investment: 'Zielone Tarasy',
        floor: 0,
        area: 46.8,
        price: 639000,
        status: 'available'
      }
    ]

    expect(buildApartmentCsv(apartments)).toBe(
      [
        'Numer mieszkania;Inwestycja;Piętro;Powierzchnia (m²);Cena (zł);Cena za m² (zł);Status',
        'A.01;Zielone Tarasy;0;46,8;639000;13654;Dostępne'
      ].join('\r\n')
    )
  })

  it('leaves the development name and price per square meter empty when unavailable', () => {
    const apartments = [
      {
        number: 'A.02',
        floor: 1,
        area: 0,
        price: 500000,
        status: 'reserved'
      }
    ]

    expect(buildApartmentCsv(apartments).split('\r\n')[1]).toBe(
      'A.02;;1;0;500000;;Zarezerwowane'
    )
  })
})
