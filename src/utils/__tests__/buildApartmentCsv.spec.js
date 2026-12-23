import { expect, it } from 'vitest'
import { buildApartmentCsv } from '../buildApartmentCsv'

it('exports apartment columns in the expected order', () => {
  const apartments = [
    {
      number: 'A.01',
      investment: 'Zielone Tarasy',
      building: 'A',
      city: 'Kraków',
      floor: 0,
      rooms: 2,
      area: 46.8,
      price: 639000,
      status: 'available'
    }
  ]

  expect(buildApartmentCsv(apartments)).toBe(
    [
      'Numer mieszkania;Inwestycja;Miasto;Budynek;Piętro;Pokoje;Powierzchnia (m²);Cena (zł);Cena za m² (zł);Status',
      'A.01;Zielone Tarasy;Kraków;A;0;2;46,8;639000;13654;Dostępne'
    ].join('\r\n')
  )
})

it('leaves the price per square meter empty when the area is zero', () => {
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

  expect(row).toBe('A.02;;;;1;;0;500000;;Zarezerwowane')
})

it('keeps floor and room columns aligned when a building identifier is missing', () => {
  const apartments = [
    { number: 'A.01', building: 'A', floor: 0, rooms: 2 },
    { number: 'B.12', floor: 3, rooms: 4 }
  ]

  const [header, ...rows] = buildApartmentCsv(apartments).split('\r\n')
  const columns = header.split(';')
  const buildingColumn = columns.indexOf('Budynek')

  expect(buildingColumn).toBeGreaterThanOrEqual(0)
  expect(columns.slice(buildingColumn, buildingColumn + 3)).toEqual([
    'Budynek',
    'Piętro',
    'Pokoje'
  ])

  const buildingDetails = rows.map((row) => {
    const cells = row.split(';')
    expect(cells).toHaveLength(columns.length)

    return cells.slice(buildingColumn, buildingColumn + 3)
  })

  expect(buildingDetails).toEqual([
    ['A', '0', '2'],
    ['', '3', '4']
  ])
})
