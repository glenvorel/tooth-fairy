import { test, expect } from '@playwright/test'

test('app loads offline after initial visit (service worker cache)', async ({ page, context }) => {
  // First visit to prime the service worker cache
  await page.goto('/')
  await page.waitForLoadState('networkidle')

  // Wait for service worker to register
  await page
    .waitForFunction(() => navigator.serviceWorker.controller !== null, {
      timeout: 10000,
    })
    .catch(() => {
      // Service worker may not activate in test environment; skip gracefully
    })

  // Go offline
  await context.setOffline(true)

  // Reload — app should still be visible from cache
  await page.reload()
  await expect(page.getByRole('heading', { name: /tooth fairy/i })).toBeVisible({ timeout: 10000 })

  // Restore network
  await context.setOffline(false)
})
