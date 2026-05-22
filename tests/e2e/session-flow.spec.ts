import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('full 12-step session completes and shows completion screen', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')

  // Accessibility check on HomeScreen
  const homeAxe = await new AxeBuilder({ page }).analyze()
  expect(homeAxe.violations).toEqual([])

  // Start the session
  await page.getByRole('button', { name: /start/i }).click()

  // Verify session screen is shown (step 1)
  await expect(page.getByText(/step 1 of 12/i)).toBeVisible()
  await expect(page.getByText(/Front · Lower Left/i)).toBeVisible()

  // Accessibility check on SessionScreen
  const sessionAxe = await new AxeBuilder({ page }).analyze()
  expect(sessionAxe.violations).toEqual([])

  // Quote region is visible and non-empty (SC-003, FR-004, FR-011)
  await expect(page.locator('[aria-live="polite"]')).toBeVisible()
  await expect(page.locator('[aria-live="polite"]')).not.toBeEmpty()

  // Fast-forward through all 12 steps (12 × 20s = 240s)
  await page.clock.fastForward(240000)

  // Verify completion screen appears
  await expect(page.getByText(/all done/i)).toBeVisible()

  // Accessibility check on CompletionScreen
  const completionAxe = await new AxeBuilder({ page }).analyze()
  expect(completionAxe.violations).toEqual([])
})

test('step counter reaches Step 12 of 12 before completion', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: /start/i }).click()

  // Fast-forward to step 12 (11 steps done = 220s elapsed)
  await page.clock.fastForward(220000)
  await expect(page.getByText(/step 12 of 12/i)).toBeVisible()
})

test('quote is shown when network is unavailable', async ({ page }) => {
  // Block the Useless Facts API to simulate offline / SC-005
  await page.route('https://uselessfacts.jsph.pl/**', (route) => route.abort())

  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: /start/i }).click()

  await expect(page.getByText(/step 1 of 12/i)).toBeVisible()

  // Bundled fallback should still produce a visible, non-empty quote region
  await expect(page.locator('[aria-live="polite"]')).toBeVisible()
  await expect(page.locator('[aria-live="polite"]')).not.toBeEmpty()
})
