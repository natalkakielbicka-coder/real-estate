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
