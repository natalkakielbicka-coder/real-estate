import { expect, test } from '@playwright/test'

test('clears the price limit while keeping the availability filter', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('mieszkania?status=available&maxPrice=650000')

  const clearPrice = page.getByRole('button', {
    name: 'Usuń filtr ceny',
    exact: true
  })
  const priceFrom = page.getByRole('spinbutton', { name: /^Cena od\b/ })
  const exportCount = page
    .getByRole('button', { name: 'Pobierz CSV', exact: true })
    .locator('span[aria-hidden="true"]')

  await expect(exportCount).toHaveText(/^\s*\(\d+\)\s*$/)

  const readResultCount = async () =>
    Number((await exportCount.innerText()).replace(/\D/g, ''))
  const countWithPriceLimit = await readResultCount()

  await clearPrice.press('Enter')

  await expect(priceFrom).toBeFocused()
  await expect(clearPrice).toHaveCount(0)
  await expect(page).toHaveURL(
    (url) =>
      !url.searchParams.has('maxPrice') &&
      url.searchParams.get('status') === 'available'
  )
  await expect.poll(readResultCount).toBeGreaterThan(countWithPriceLimit)
})

test('restores apartment results after clearing filters from the empty state', async ({
  page
}) => {
  await page.goto('mieszkania?maxPrice=1000')

  const emptyHeading = page.getByRole('heading', {
    name: 'Brak mieszkań spełniających kryteria',
    exact: true
  })
  const exportButton = page.getByRole('button', {
    name: 'Pobierz CSV',
    exact: true
  })
  const exportDescription = page.locator('#apartment-export-scope')

  await expect(emptyHeading).toBeVisible()
  await expect(exportButton).toBeDisabled()
  await expect(exportDescription).toHaveText(
    'Brak mieszkań do wyeksportowania. Zmień lub wyczyść filtry.'
  )

  await page
    .getByRole('button', { name: 'Wyczyść wszystkie filtry', exact: true })
    .click()

  await expect(page).toHaveURL((url) => !url.searchParams.has('maxPrice'))
  await expect(emptyHeading).toHaveCount(0)
  await expect(exportButton).toBeEnabled()
  await expect(exportDescription).toHaveText(
    'CSV obejmuje wszystkie wyniki z bieżących filtrów, także z kolejnych stron.'
  )
})

test('keeps apartment filters when switching from grid to table', async ({
  page
}) => {
  await page.goto('mieszkania?status=available&maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )
  const gridButton = viewSwitcher.getByRole('button', {
    name: 'Grid',
    exact: true
  })
  const tableButton = viewSwitcher.getByRole('button', {
    name: /^(Table|Tabela)$/i
  })
  const exportCount = page
    .getByRole('button', { name: 'Pobierz CSV', exact: true })
    .locator('span[aria-hidden="true"]')

  await gridButton.click()
  await expect(gridButton).toHaveAttribute('aria-pressed', 'true')
  await expect(exportCount).toHaveText(/^\s*\(\d+\)\s*$/)

  const countInGrid = (await exportCount.innerText()).trim()

  await tableButton.click()

  await expect(tableButton).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('region', { name: 'Tabela mieszkań' })
  ).toBeVisible()
  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('status') === 'available' &&
      url.searchParams.get('maxPrice') === '650000'
  )
  await expect(exportCount).toHaveText(countInGrid)
})
