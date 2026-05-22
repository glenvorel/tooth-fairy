import { test, expect } from '@playwright/test'

test.describe('Pause/Resume/Stop E2E', () => {
  test('pause freezes timer, resume continues, step advances after remaining time', async ({
    page,
  }) => {
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('button', { name: /start/i }).click()
    // Advance 8s into first area (12s remaining of 20s)
    await page.clock.fastForward(8000)
    await page.getByRole('button', { name: /pause/i }).click()
    // While paused, advance 10s — step should not change, timer frozen
    await page.clock.fastForward(10000)
    await expect(page.getByText(/step 1 of 12/i)).toBeVisible()
    await page.getByRole('button', { name: /resume/i }).click()
    // Resume and advance the remaining ~12s — step should advance to 2
    await page.clock.fastForward(13000)
    await expect(page.getByText(/step 2 of 12/i)).toBeVisible()
  })

  test('Stop returns to home screen', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('button', { name: /start/i }).click()
    await page.clock.fastForward(5000)
    await page.getByRole('button', { name: /stop/i }).click()
    await expect(page.getByRole('heading', { name: /tooth fairy/i })).toBeVisible()
  })
})
