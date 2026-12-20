import { buildApartmentCsv } from './buildApartmentCsv'

export const downloadApartmentCsv = (apartments) => {
  const csv = buildApartmentCsv(apartments)
  const file = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)

  const link = document.createElement('a')
  link.href = url
  link.download = 'mieszkania.csv'

  document.body.append(link)

  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
