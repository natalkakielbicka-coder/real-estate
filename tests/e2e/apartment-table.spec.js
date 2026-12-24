import { expect, test } from '@playwright/test'

test('reaches the apartment table and its first action with Tab', async ({
  page
}) => {
  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )

  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).click()

  const scrollRegion = page.getByRole('region', {
    name: 'Tabela mieszkań'
  })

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

  const scrollRegion = page.getByRole('region', {
    name: 'Tabela mieszkań'
  })

  const table = scrollRegion.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })

  const apartmentNumberCell = table
    .locator('tbody')
    .getByRole('rowheader')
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

test('associates apartment numbers and prices with table headers', async ({
  page
}) => {
  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )

  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).click()

  const table = page.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })

  await expect(
    table.getByRole('columnheader', {
      name: 'Lokal',
      exact: true
    })
  ).toHaveAttribute('scope', 'col')

  await expect(
    table.getByRole('columnheader', {
      name: 'Cena',
      exact: true
    })
  ).toHaveAttribute('scope', 'col')

  const apartmentNumber = page.getByRole('rowheader', {
    name: /^A\.01\b/
  })

  const apartmentRow = table.getByRole('row').filter({
    has: apartmentNumber
  })

  await expect(apartmentRow.getByRole('rowheader')).toHaveAttribute(
    'scope',
    'row'
  )

  await expect(
    apartmentRow.getByRole('cell', {
      name: /^639\s*000\s*zł$/
    })
  ).toBeVisible()
})

test('switches to the apartment table with Enter and keeps the filters', async ({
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

  const table = page.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })

  await gridButton.click()

  await expect(tableButton).toHaveAttribute('aria-pressed', 'false')

  await expect(table).toHaveCount(0)

  await tableButton.focus()
  await page.keyboard.press('Enter')

  await expect(tableButton).toHaveAttribute('aria-pressed', 'true')

  await expect(tableButton).toBeFocused()
  await expect(table).toBeVisible()

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('status') === 'available' &&
      url.searchParams.get('maxPrice') === '650000'
  )
})

test('opens apartment details from the table with Enter', async ({ page }) => {
  await page.goto('mieszkania?maxPrice=650000')

  const viewSwitcher = page.locator(
    '[aria-label="Sposób wyświetlania mieszkań"]'
  )

  await viewSwitcher.getByRole('button', { name: /^(Table|Tabela)$/i }).click()

  const table = page.getByRole('table', {
    name: 'Wyniki wyszukiwania mieszkań'
  })

  const detailsLink = table.getByRole('link', {
    name: 'Zobacz mieszkanie A.01 (budynek A)',
    exact: true
  })

  await detailsLink.focus()
  await expect(detailsLink).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL((url) =>
    url.pathname.endsWith('/mieszkania/zielone-tarasy-a-01')
  )

  await page.goBack()

  await expect(page).toHaveURL(
    (url) =>
      url.pathname.endsWith('/mieszkania') &&
      url.searchParams.get('maxPrice') === '650000'
  )

  const exportButton = page.getByRole('button', {
    name: 'Pobierz CSV',
    exact: true
  })

  await expect(exportButton).toBeEnabled()

  const filtersToggle = page.locator(
    'button[aria-controls="apartments-filters"]'
  )

  if (await filtersToggle.isVisible()) {
    const isExpanded = await filtersToggle.getAttribute('aria-expanded')

    if (isExpanded === 'false') {
      await filtersToggle.click()
    }

    await expect(filtersToggle).toHaveAttribute('aria-expanded', 'true')
  }

  const maxPriceInput = page.getByRole('spinbutton', {
    name: /^Cena do\b/
  })

  await expect(maxPriceInput).toBeVisible()
  await expect(maxPriceInput).toHaveValue('650000')

  await expect(exportButton).toBeEnabled()
})
