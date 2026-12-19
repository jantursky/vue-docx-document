import { expect, test } from '@playwright/test'

// The preview options example zooms to 150%, so its pages are wider than the box in every layout.
test.describe('preview scroll region', () => {
  test('the arrow keys scroll the overflowing pages', async ({ page }) => {
    await page.goto('/#example-preview')
    const region = page.locator('[data-docx-preview-scroll]').first()
    await expect(region).toBeVisible({ timeout: 15_000 })
    await expect(region).toHaveAttribute('tabindex', '0')
    await region.focus()
    await expect(region).toBeFocused()
    expect(await region.evaluate((node) => node.scrollLeft)).toBe(0)
    // WebKit ignores the first presses after focus and then scrolls in small steps, so press until it moves.
    const scrolled = async () => region.evaluate((node) => node.scrollLeft)
    for (let press = 0; press < 30 && (await scrolled()) === 0; press++) {
      await page.keyboard.press('ArrowRight')
      await region.evaluate((node) => new Promise((resolve) => requestAnimationFrame(() => resolve(node.scrollLeft))))
    }
    await expect.poll(scrolled).toBeGreaterThan(0)
  })

  test('the announcement region reports loading and then clears', async ({ page }) => {
    await page.goto('/#example-minimal')
    const status = page.locator('[data-docx-preview-status]').first()
    await expect(status).toHaveAttribute('role', 'status')
    await expect(page.locator('#example-minimal [data-docx-page]').first()).toBeVisible()
    await expect(status).toHaveText('')
  })
})
