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

test('exports apartments in descending price order', async ({ page }) => {
  await page.goto('mieszkania?maxPrice=650000')

  const sort = page.locator('select:has(option[value="price-desc"])')
  await sort.selectOption('price-desc')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Pobierz CSV', exact: true }).click()
  const download = await downloadPromise

  const csv = await readFile(await download.path(), 'utf8')
  const [header, ...rows] = csv
    .replace(/^\uFEFF/, '')
    .trimEnd()
    .split('\r\n')
  const priceColumn = header.split(';').indexOf('Cena (zł)')

  expect(priceColumn).toBeGreaterThanOrEqual(0)

  const prices = rows.map((row) => Number(row.split(';')[priceColumn]))

  expect(new Set(prices).size).toBeGreaterThan(1)
  expect(prices).toEqual([...prices].sort((a, b) => b - a))
})

test('downloads a CSV from the apartment table on mobile', async ({
  page,
  isMobile
}) => {
  test.skip(!isMobile, 'Ten scenariusz używa obsługi dotyku')

  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )
  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).tap()

  const table = page.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })
  await expect(table).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Pobierz CSV', exact: true }).tap()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toBe('mieszkania.csv')
  expect(await download.failure()).toBeNull()
  await expect(table).toBeVisible()
})
