import { test, expect } from '@playwright/test'

test('loads the recap', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Your year in wrong answers.')).toBeVisible()
})
