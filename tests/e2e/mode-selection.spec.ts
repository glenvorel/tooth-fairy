import { test, expect } from '@playwright/test'

test.describe('Mode selection E2E', () => {
  test('Long mode uses 30s per area — step 2 active after 30s', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('button', { name: /long/i }).click()
    await page.getByRole('button', { name: /start/i }).click()
    await page.clock.fastForward(30000)
    await expect(page.getByText(/step 2 of 12/i)).toBeVisible()
  })

  test('Short mode uses 20s per area — step 2 active after 20s', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('button', { name: /short/i }).click()
    await page.getByRole('button', { name: /start/i }).click()
    await page.clock.fastForward(20000)
    await expect(page.getByText(/step 2 of 12/i)).toBeVisible()
  })
})
