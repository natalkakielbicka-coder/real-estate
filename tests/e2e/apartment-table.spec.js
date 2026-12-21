import { expect, test } from '@playwright/test'

test('reaches the apartment table and its first action with Tab', async ({
  page
}) => {
  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )
  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).click()

  const scrollRegion = page.getByRole('region', { name: 'Tabela mieszkań' })
  const table = scrollRegion.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })
  const firstAction = table.locator('button:not([disabled]), a[href]').first()

  await expect(table).toBeVisible()

  await scrollRegion.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(scrollRegion).not.toBeFocused()

  await page.keyboard.press('Tab')
  await expect(scrollRegion).toBeFocused()

  await page.keyboard.press('Tab')
  await expect(firstAction).toBeFocused()
})

test('keeps the apartment number visible while scrolling the table on mobile', async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )
  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).click()

  const scrollRegion = page.getByRole('region', { name: 'Tabela mieszkań' })
  const table = scrollRegion.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })
  const apartmentNumberCell = table
    .locator('tbody tr')
    .first()
    .locator('td')
    .first()

  await expect(apartmentNumberCell).toBeVisible()

  const readLeft = () =>
    apartmentNumberCell.evaluate((cell) => cell.getBoundingClientRect().left)
  const initialLeft = await readLeft()

  await scrollRegion.evaluate((region) => {
    region.scrollLeft = 250
  })

  await expect
    .poll(() => scrollRegion.evaluate((region) => region.scrollLeft))
    .toBeGreaterThan(0)

  await expect
    .poll(async () => Math.abs((await readLeft()) - initialLeft))
    .toBeLessThan(2)
})
