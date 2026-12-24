import { formatCsv } from './formatCsv'
import type { Apartment } from '../types/apartment'

const headers = [
  'Numer mieszkania',
  'Inwestycja',
  'Miasto',
  'Budynek',
  'Piętro',
  'Pokoje',
  'Powierzchnia (m²)',
  'Cena (zł)',
  'Cena za m² (zł)',
  'Status'
]

const statusLabels = {
  available: 'Dostępne',
  reserved: 'Zarezerwowane',
  sold: 'Sprzedane'
}

export function buildApartmentCsv(apartments: readonly Apartment[]): string {
  const rows = apartments.map(
    ({
      number,
      investment,
      city,
      building,
      floor,
      rooms,
      area,
      price,
      status
    }) => [
      number,
      investment,
      city,
      building,
      floor,
      rooms,
      Number.isFinite(area) ? String(area).replace('.', ',') : '',
      Number.isFinite(price) ? price : '',
      Number.isFinite(price) && Number.isFinite(area) && area > 0
        ? Math.round(price / area)
        : '',
      statusLabels[status] ?? status
    ]
  )

  return formatCsv(headers, rows)
}
