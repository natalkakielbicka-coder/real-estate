import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('exports apartments within the selected price limit', async ({ page }) => {
  await page.goto('mieszkania?maxPrice=650000')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Pobierz CSV', exact: true }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toBe('mieszkania.csv')

  const csv = await readFile(await download.path(), 'utf8')
  expect(csv.startsWith('\uFEFF')).toBe(true)

  const [header, ...rows] = csv.slice(1).trimEnd().split('\r\n')

  expect(header.split(';')).toContain('Cena (zł)')
  expect(rows.some((row) => row.startsWith('A.01;'))).toBe(true)

  const priceColumn = header.split(';').indexOf('Cena (zł)')

  for (const row of rows) {
    const price = Number(row.split(';')[priceColumn])
    expect(price).toBeGreaterThan(0)
    expect(price).toBeLessThanOrEqual(650000)
  }
})
