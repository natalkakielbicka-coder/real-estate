import { formatCsv } from './formatCsv'

const headers = [
  'Numer mieszkania',
  'Inwestycja',
  'Piętro',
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

export const buildApartmentCsv = (apartments) => {
  const rows = apartments.map(
    ({ number, investment, floor, area, price, status }) => [
      number,
      investment,
      floor,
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
