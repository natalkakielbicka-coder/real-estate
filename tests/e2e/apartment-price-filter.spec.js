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
