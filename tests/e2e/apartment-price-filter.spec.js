import { expect, test } from '@playwright/test'

test('clears the price limit while keeping the availability filter', async ({
  page
}) => {
  await page.goto('mieszkania?status=available&maxPrice=650000')

  const clearPrice = page.getByRole('button', {
    name: 'Usuń filtr ceny',
    exact: true
  })
  const exportCount = page
    .getByRole('button', { name: 'Pobierz CSV', exact: true })
    .locator('span[aria-hidden="true"]')

  await expect(exportCount).toHaveText(/^\s*\(\d+\)\s*$/)
  const readResultCount = async () =>
    Number((await exportCount.innerText()).replace(/\D/g, ''))
  const countWithPriceLimit = await readResultCount()

  await clearPrice.click()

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

  await expect(emptyHeading).toBeVisible()
  await expect(exportButton).toBeDisabled()

  await page
    .getByRole('button', { name: 'Wyczyść wszystkie filtry', exact: true })
    .click()

  await expect(page).toHaveURL((url) => !url.searchParams.has('maxPrice'))
  await expect(emptyHeading).toHaveCount(0)
  await expect(exportButton).toBeEnabled()
})
