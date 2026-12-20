const formatCsvCell = (value) => {
  const text = String(value ?? '')

  if (!/[;"\r\n]/.test(text)) return text

  return `"${text.replaceAll('"', '""')}"`
}

export const formatCsv = (headers, rows) =>
  [headers, ...rows].map((row) => row.map(formatCsvCell).join(';')).join('\r\n')
