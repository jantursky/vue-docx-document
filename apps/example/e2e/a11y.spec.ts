import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

// WCAG 2.2 A and AA. Inside the document previews, colors are the document author's, so
// contrast is checked everywhere except there; every other rule covers the pages too.
// The PDF frame shows the browser's own viewer and is left out.
const audit = async (page: Page) => {
  const outside = await new AxeBuilder({ page }).withTags(TAGS).exclude('[data-docx-page]').exclude('iframe').analyze()
  // The PDF preview shows no pages to include.
  const hasPages = (await page.locator('[data-docx-page]').count()) > 0
  const pages = hasPages
    ? (
        await new AxeBuilder({ page })
          .withTags(TAGS)
          .include('[data-docx-page]')
          .disableRules(['color-contrast', 'target-size'])
          .analyze()
      ).violations
    : []
  return [...outside.violations, ...pages].map(
    ({ id, help, nodes }) => `${id}: ${help} (${nodes.map((node) => node.target.join(' ')).join(', ')})`,
  )
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the overview has no accessibility violations', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('#example-report [data-docx-page]').first()).toBeVisible()
      await page.locator('#example-report').getByRole('button', { name: 'View source' }).click()
      await page.locator('#example-formats').getByRole('button', { name: 'View source' }).click()
      expect(await audit(page)).toEqual([])
    })

    test('the invoice generator has no accessibility violations', async ({ page }) => {
      await page.goto('/#generator')
      await expect(page.locator('[data-docx-page]').first()).toBeVisible({ timeout: 15_000 })
      expect(await audit(page)).toEqual([])
    })

    test('the contract generator has no accessibility violations', async ({ page }) => {
      await page.goto('/#contract')
      await expect(page.locator('[data-docx-page]').first()).toBeVisible({ timeout: 15_000 })
      expect(await audit(page)).toEqual([])
    })

    test('the invoice generator with a PDF preview has no accessibility violations', async ({ page }) => {
      await page.goto('/#generator')
      await page.locator('[data-format="pdf"]').click()
      await expect(page.locator('[data-status]')).toHaveText(/^Ready/, { timeout: 30_000 })
      expect(await audit(page)).toEqual([])
    })
  })
}

test.describe('mobile viewport', () => {
  test.skip(({ isMobile }) => !isMobile, 'runs in the mobile projects only')

  test('the overview and the generator have no accessibility violations', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#example-report [data-docx-page]').first()).toBeVisible()
    expect(await audit(page)).toEqual([])
    await page.goto('/#generator')
    await expect(page.locator('[data-docx-page]').first()).toBeVisible({ timeout: 15_000 })
    expect(await audit(page)).toEqual([])
  })

  test('the demo controls are at least 44 CSS px in both directions', async ({ page }) => {
    await page.goto('/#generator')
    await expect(page.locator('[data-docx-page]').first()).toBeVisible({ timeout: 15_000 })
    const controls = page.locator(
      'main button:visible:not([data-docx-preview] *), main input:visible:not([type="hidden"]), main select:visible, main textarea:visible, main [role="tab"]:visible',
    )
    const small: string[] = []
    for (const control of await controls.all()) {
      // A native checkbox ignores min-height, so its target is the label around it, which is clickable too.
      const type = await control.getAttribute('type')
      const target = type === 'checkbox' || type === 'radio' ? control.locator('xpath=ancestor::label[1]') : control
      const box = await target.boundingBox()
      if (!box) continue
      if (box.width < 43.5 || box.height < 43.5) {
        const label = (await target.evaluate((node) => node.outerHTML)).slice(0, 120)
        small.push(`${Math.round(box.width)}x${Math.round(box.height)} ${label}`)
      }
    }
    expect(small).toEqual([])
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('no element has a transition or animation, and scrolling is not smooth', async ({ page }) => {
    await page.goto('/')
    const moving = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('*')]
        .map((node) => {
          const style = getComputedStyle(node)
          const durations = [style.transitionDuration, style.animationDuration]
          return durations.some((value) => value.split(',').some((part) => parseFloat(part) > 0))
            ? `${node.tagName.toLowerCase()}.${node.className}`
            : ''
        })
        .filter(Boolean),
    )
    expect(moving).toEqual([])
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto')
  })
})
