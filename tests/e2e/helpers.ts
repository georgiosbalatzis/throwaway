import { expect, type Locator, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { TID, type conceptRoutes } from '../../src/shared/testing/contract'
import { TEST_FIXTURES } from '../../src/shared/testing/fixtures'

type Routes = ReturnType<typeof conceptRoutes>

export function relativeRoute(path: string) {
  // Playwright resolves relative URLs against baseURL, including the Pages prefix.
  return path.slice(1)
}

export function navigate(page: Page, path: string) {
  return page.goto(relativeRoute(path))
}

export async function revealSearch(page: Page) {
  const input = page.getByTestId(TID.searchInput)
  if (!(await input.isVisible())) await page.getByTestId(TID.searchToggle).click()
  await expect(input).toBeVisible()
  return input
}

export async function submitSearch(page: Page, query: string) {
  const input = await revealSearch(page)
  await input.fill(query)
  await input.press('Enter')
}

export async function openFilters(page: Page) {
  const panel = page.getByTestId(TID.filterPanel)
  if (!(await panel.isVisible())) await page.getByTestId(TID.filterToggle).click()
  await expect(panel).toBeVisible()
  return panel
}

export function bySku(scope: Page | Locator, testId: string, sku: string) {
  return scope.getByTestId(testId).and(scope.locator(`[data-sku="${sku}"]`))
}

export function byFacet(scope: Page | Locator, testId: string, facet: string, value: string) {
  return scope.getByTestId(testId).and(scope.locator(`[data-facet="${facet}"][data-value="${value}"]`))
}

export async function addFixture(page: Page, routes: Routes, qty = 1) {
  await navigate(page, routes.product(TEST_FIXTURES.inStock.slug))
  for (let count = 1; count < qty; count++) await page.getByTestId(TID.pdpQtyInc).click()
  await page.getByTestId(TID.pdpAddToCart).click()
  await expect(page.getByTestId(TID.cartCount)).toHaveAttribute('data-count', String(qty))
}

export async function cents(locator: Locator) {
  await expect(locator).toHaveAttribute('data-cents', /^\d+$/)
  return Number(await locator.getAttribute('data-cents'))
}

export async function checkoutDetails(page: Page) {
  const form = page.getByTestId(TID.checkoutForm)
  const { country, ...fields } = TEST_FIXTURES.checkout
  for (const [field, value] of Object.entries(fields)) await form.locator(`input[name="${field}"]`).fill(value)
  await form.locator('select[name="country"]').selectOption(country)
}

export async function fillSampleMessage(form: Locator) {
  const fields = { email: 'demo@example.test', name: 'Δείγμα Δοκιμής', message: 'Ενδεικτικό αίτημα για το πρωτότυπο.' }
  for (const [name, value] of Object.entries(fields)) {
    const field = form.locator(`[name="${name}"]`)
    if (await field.isVisible()) await field.fill(value)
  }
}

export async function expectAccessible(page: Page) {
  const findings = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const failures = findings.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')
  expect(failures.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) }))).toEqual([])
}
