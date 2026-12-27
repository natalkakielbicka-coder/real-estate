import { expect, test } from '@playwright/test'

const API_PATTERN = '**/api/apartments'

test('loads apartment catalogue from the API', async ({ page }) => {
  const responsePromise = page.waitForResponse((response) => {
    return (
      new URL(response.url()).pathname === '/api/apartments' &&
      response.request().method() === 'GET'
    )
  })

  await page.goto('mieszkania?view=table')

  const response = await responsePromise

  expect(response.ok()).toBe(true)

  const payload = await response.json()

  expect(Array.isArray(payload.data)).toBe(true)
  expect(payload.data.length).toBeGreaterThan(0)

  const exportButton = page.getByRole('button', {
    name: 'Pobierz CSV',
    exact: true
  })

  await expect(exportButton).toBeEnabled()

  await expect(exportButton.locator('span[aria-hidden="true"]')).toHaveText(
    `(${payload.data.length})`
  )

  await expect(
    page.getByRole('region', {
      name: 'Tabela mieszkań'
    })
  ).toBeVisible()
})

test('shows loading state before apartments are available', async ({
  page
}) => {
  let releaseResponse

  const responseGate = new Promise((resolve) => {
    releaseResponse = resolve
  })

  await page.route(API_PATTERN, async (route) => {
    await responseGate
    await route.continue()
  })

  const loadingMessage = page.getByText('Pobieranie mieszkań…', { exact: true })

  const exportButton = page.getByRole('button', {
    name: 'Pobierz CSV',
    exact: true
  })

  try {
    await page.goto('mieszkania', {
      waitUntil: 'domcontentloaded'
    })

    await expect(loadingMessage).toBeVisible()
    await expect(exportButton).toHaveCount(0)
  } finally {
    releaseResponse()
  }

  await expect(loadingMessage).toHaveCount(0)
  await expect(exportButton).toBeEnabled()
})

test('recovers after an API error using the retry button', async ({ page }) => {
  let attempts = 0

  await page.route(API_PATTERN, async (route) => {
    attempts++

    if (attempts === 1) {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Service unavailable'
        })
      })

      return
    }

    await route.continue()
  })

  await page.goto('mieszkania')

  const errorHeading = page.getByRole('heading', {
    name: 'Nie udało się pobrać mieszkań',
    exact: true
  })

  const retryButton = page.getByRole('button', {
    name: 'Spróbuj ponownie',
    exact: true
  })

  await expect(errorHeading).toBeVisible()
  await expect(retryButton).toBeEnabled()

  await retryButton.click()

  await expect(
    page.getByRole('button', {
      name: 'Pobierz CSV',
      exact: true
    })
  ).toBeEnabled()

  await expect(errorHeading).toHaveCount(0)

  expect(attempts).toBe(2)
})

test('preserves the selected page after loading apartments', async ({
  page
}) => {
  await page.goto('mieszkania?view=table&page=2')

  await expect(
    page.getByRole('region', {
      name: 'Tabela mieszkań'
    })
  ).toBeVisible()

  await expect(
    page.getByRole('button', {
      name: 'Strona 2',
      exact: true
    })
  ).toHaveAttribute('aria-current', 'page')

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('view') === 'table' &&
      url.searchParams.get('page') === '2'
  )
})
