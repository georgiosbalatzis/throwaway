import { expect, test } from '@playwright/test'
import { CONCEPT_IDS } from '../../src/shared/config/concepts'
import { DEMO_PRO_ACCOUNT } from '../../src/shared/data/pro-account'
import { TID, conceptRoutes } from '../../src/shared/testing/contract'
import { TEST_FIXTURES as fixtures } from '../../src/shared/testing/fixtures'
import { addFixture, byFacet, bySku, cents, checkoutDetails, expectAccessible, fillSampleMessage, navigate, openFilters, relativeRoute, revealSearch, submitSearch } from './helpers'

const selected = [...new Set(process.env.CONCEPT?.split(',').map((id) => id.trim()).filter(Boolean) ?? CONCEPT_IDS)]
const concepts = CONCEPT_IDS.filter((id) => selected.includes(id))
if (concepts.length !== selected.length || !concepts.length) throw new Error('CONCEPT must list concept IDs 01 through 05')

for (const id of concepts) {
  const routes = conceptRoutes(id)

  test.describe(`Concept ${id}`, () => {
    test('A · retail search to order confirmation', async ({ page, baseURL }) => {
      await navigate(page, routes.home)
      await submitSearch(page, fixtures.titleWord)
      await expect(page).toHaveURL(new URL(relativeRoute(routes.search(fixtures.titleWord)), baseURL).href)
      const card = bySku(page, TID.productCard, fixtures.inStock.sku)
      await card.getByTestId(TID.productCardLink).click()
      await expect(page.getByTestId(TID.pdpTitle)).toContainText(fixtures.titleWord)
      await page.getByTestId(TID.pdpAddToCart).click()
      await expect(page.getByTestId(TID.cartCount)).toHaveAttribute('data-count', '1')
      await page.getByTestId(TID.cartLink).click()
      await page.getByTestId(TID.cartCheckout).click()
      await expect(page.getByTestId(TID.checkoutForm)).toBeVisible()
      await page.getByTestId(TID.checkoutSubmit).click()
      await expect(page.getByTestId(TID.checkoutErrorSummary)).toBeVisible()
      const firstName = page.getByTestId(TID.checkoutForm).locator('input[name="firstName"]')
      await expect(firstName).toHaveAttribute('aria-invalid', 'true')
      await expect(firstName).toHaveAttribute('aria-describedby', /\S/)
      await checkoutDetails(page)
      await page.getByTestId(TID.checkoutSubmit).click()
      const orderUrl = new URL(relativeRoute(routes.order('')), baseURL)
      await expect(page).toHaveURL((url) =>
        url.pathname === orderUrl.pathname && /^MT-2026-\d{5}$/.test(url.searchParams.get('id') ?? ''),
      )
      await expect(page.getByTestId(TID.orderConfirmation)).toBeVisible()
      await expect(page.getByTestId(TID.orderNumber)).toContainText(/MT-2026-\d{5}/)
    })

    test('B · pro login and multi-SKU quick order', async ({ page }) => {
      await navigate(page, routes.home)
      await page.getByTestId(TID.accountLink).click()
      await page.getByTestId(TID.proLogin).click()
      await expect(page.getByTestId(TID.accountCompany)).toContainText(DEMO_PRO_ACCOUNT.company)
      await expect(page.getByTestId(TID.vatToggle)).toHaveAttribute('data-mode', 'excl')
      await page.getByTestId(TID.quickOrderLink).click()
      await page.getByTestId(TID.quickOrderInput).fill([
        `${fixtures.quickOrder[0].sku} ${fixtures.quickOrder[0].qty}`,
        `${fixtures.quickOrder[1].product.ean};${fixtures.quickOrder[1].qty}`,
        `${fixtures.quickOrder[2].product.manufacturerRef} x${fixtures.quickOrder[2].qty}`,
        'ZZ-UNKNOWN 1',
      ].join('\n'))
      await page.getByTestId(TID.quickOrderParse).click()
      for (const { sku } of fixtures.quickOrder) await expect(bySku(page, TID.quickOrderLine, sku)).toBeVisible()
      await expect(page.getByTestId(TID.quickOrderError).first()).toBeVisible()
      await page.getByTestId(TID.quickOrderAddAll).click()
      await page.getByTestId(TID.cartLink).click()
      for (const { sku, qty } of fixtures.quickOrder) {
        await expect(bySku(page, TID.cartLine, sku).getByTestId(TID.cartLineQty)).toHaveValue(String(qty))
      }
    })

    test('C · vehicle selection, category, filters and product detail', async ({ page, baseURL }) => {
      const vehicle = fixtures.vehicle
      await navigate(page, routes.home)
      const selector = page.getByTestId(TID.vehicleSelector)
      await selector.getByTestId(TID.vehicleMake).selectOption(vehicle.makeId)
      await selector.getByTestId(TID.vehicleModel).selectOption(vehicle.modelId)
      await selector.getByTestId(TID.vehicleEngine).selectOption(vehicle.engineId)
      await selector.getByTestId(TID.vehicleApply).click()
      await expect(page.getByTestId(TID.vehicleCurrent)).toBeVisible()
      const categoryPath = routes.category(vehicle.categorySlug)
      const categoryLink = page.locator(`a[href^="${new URL(relativeRoute(categoryPath), baseURL).pathname}"]`).first()
      if (await categoryLink.isVisible()) await categoryLink.click()
      else await navigate(page, categoryPath)
      await expect(page.getByTestId(TID.vehicleCurrent)).toBeVisible()
      await expect(page.getByTestId(TID.resultsCount)).toHaveAttribute('data-count', /^[1-9]\d*$/)
      const panel = await openFilters(page)
      await byFacet(panel, TID.filterOption, 'brand', vehicle.brand).check()
      const active = byFacet(page, TID.activeFilter, 'brand', vehicle.brand)
      await active.click()
      await expect(active).toHaveCount(0)
      await page.getByTestId(TID.productCardLink).first().click()
      await expect(page.getByTestId(TID.pdpTitle)).toBeVisible()
      await expect(page.getByTestId(TID.pdpCompatibility)).toBeVisible()
    })

    test('E · menu, search, filters, product and cart @mobile', async ({ page }) => {
      await navigate(page, routes.home)
      const menuToggle = page.getByTestId(TID.mobileMenuToggle)
      await menuToggle.click()
      const menu = page.getByTestId(TID.mobileMenu)
      await expect(menu).toBeVisible()
      const searchInMenu = await menu.getByTestId(TID.searchInput).isVisible() || await menu.getByTestId(TID.searchToggle).isVisible()
      if (!searchInMenu) {
        await page.keyboard.press('Escape')
        if (await menu.isVisible()) await menuToggle.click()
      }
      await submitSearch(page, fixtures.brand)
      const panel = await openFilters(page)
      await byFacet(panel, TID.filterOption, 'brand', fixtures.brand).check()
      const link = page.getByTestId(TID.productCardLink).first()
      if (!(await panel.isHidden())) {
        await page.keyboard.press('Escape')
        if (await panel.isVisible() && await page.getByTestId(TID.filterToggle).isVisible()) {
          await page.getByTestId(TID.filterToggle).click()
        }
      }
      await link.click()
      await page.getByTestId(TID.pdpAddToCart).click()
      await page.getByTestId(TID.cartLink).click()
      await expect(page.getByTestId(TID.cartLine)).toHaveCount(1)
    })

    test('language applies without navigation and persists after reload', async ({ page }) => {
      await navigate(page, routes.home)
      await expect(page.locator('html')).toHaveAttribute('lang', 'el')
      await page.evaluate(() => { document.documentElement.dataset.localeTest = 'same-document' })
      await page.getByTestId(TID.langEn).click()
      await expect(page.locator('html')).toHaveAttribute('lang', 'en')
      await expect(page.locator('html')).toHaveAttribute('data-locale-test', 'same-document')
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('lang', 'en')
      await page.getByTestId(TID.langEl).click()
      await expect(page.locator('html')).toHaveAttribute('lang', 'el')
    })

    test('subtotal equals displayed lines and updates with quantity', async ({ page }) => {
      await addFixture(page, routes)
      const second = fixtures.quickOrder[1].product
      await navigate(page, routes.product(second.slug))
      await page.getByTestId(TID.pdpAddToCart).click()
      await expect(page.getByTestId(TID.cartCount)).toHaveAttribute('data-count', '2')
      await page.getByTestId(TID.cartLink).click()
      const line = bySku(page, TID.cartLine, fixtures.inStock.sku)
      const secondLine = bySku(page, TID.cartLine, second.sku)
      const subtotal = page.getByTestId(TID.cartSubtotal)
      const base = (await cents(line)) + (await cents(secondLine))
      await expect(subtotal).toHaveAttribute('data-cents', String(base))
      const firstUnit = await cents(line)
      await line.getByTestId(TID.cartLineInc).click()
      await expect(line.getByTestId(TID.cartLineQty)).toHaveValue('2')
      await expect(subtotal).toHaveAttribute('data-cents', String(base + firstUnit))
    })

    test('VAT toggle updates the displayed unit price', async ({ page }) => {
      await navigate(page, routes.product(fixtures.inStock.slug))
      const price = page.getByTestId(TID.pdpPrice)
      const gross = await cents(price)
      const toggle = page.getByTestId(TID.vatToggle)
      await expect(toggle).toHaveAttribute('data-mode', 'incl')
      await toggle.click()
      await expect(toggle).toHaveAttribute('data-mode', 'excl')
      await expect(price).toHaveAttribute('data-cents', String(Math.round(gross / 1.24)))
    })

    test('unavailable product cannot be added', async ({ page }) => {
      await navigate(page, routes.product(fixtures.outOfStock.slug))
      await expect(page.getByTestId(TID.pdpStock)).toHaveAttribute('data-status', 'out_of_stock')
      const add = page.getByTestId(TID.pdpAddToCart)
      if (await add.count()) await expect(add).toBeDisabled()
      else await expect(page.getByTestId(TID.pdpNotify)).toBeVisible()
      await expect(page.getByTestId(TID.cartCount)).toHaveAttribute('data-count', '0')
    })

    test('on-request product shows its lead time', async ({ page }) => {
      await navigate(page, routes.product(fixtures.onRequest.slug))
      const stock = page.getByTestId(TID.pdpStock)
      await expect(stock).toHaveAttribute('data-status', 'on_request')
      const [min, max] = fixtures.onRequest.stock.leadTimeDays!
      await expect(stock).toContainText(new RegExp(`${min}\\s*[-–—]\\s*${max}`))
    })

    test('empty search and empty cart @smoke', async ({ page }) => {
      await navigate(page, routes.search(fixtures.noResultsQuery))
      await expect(page.getByTestId(TID.emptyResults)).toBeVisible()
      await navigate(page, routes.cart)
      await expect(page.getByTestId(TID.cartEmpty)).toBeVisible()
    })

    test('favorites toggle and cart survive reload', async ({ page }) => {
      await addFixture(page, routes)
      const favorite = page.getByTestId(TID.pdpWishlist)
      await favorite.click()
      await expect(favorite).toHaveAttribute('aria-pressed', 'true')
      await page.reload()
      await expect(favorite).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByTestId(TID.cartCount)).toHaveAttribute('data-count', '1')
      await page.getByTestId(TID.wishlistLink).click()
      await expect(bySku(page, TID.favoriteItem, fixtures.inStock.sku)).toBeVisible()
      await navigate(page, routes.product(fixtures.inStock.slug))
      await favorite.click()
      await expect(favorite).toHaveAttribute('aria-pressed', 'false')
      await page.getByTestId(TID.wishlistLink).click()
      await expect(page.getByTestId(TID.favoritesEmpty)).toBeVisible()
    })

    test('product quote request succeeds', async ({ page }) => {
      await navigate(page, routes.account)
      await page.getByTestId(TID.proLogin).click()
      await navigate(page, routes.product(fixtures.inStock.slug))
      await page.getByTestId(TID.pdpQuote).click()
      await expect(page.getByTestId(TID.quoteForm)).toBeVisible()
      await fillSampleMessage(page.getByTestId(TID.quoteForm))
      await page.getByTestId(TID.quoteSubmit).click()
      await expect(page.getByTestId(TID.quoteSuccess)).toBeVisible()
    })

    test('contact rejects invalid data and accepts sample data', async ({ page }) => {
      await navigate(page, routes.contact)
      const form = page.getByTestId(TID.contactForm)
      const email = form.locator('[name="email"]')
      await email.fill('incorrect-email')
      await page.getByTestId(TID.contactSubmit).click()
      await expect(page.getByTestId(TID.contactSuccess)).toBeHidden()
      await expect.poll(async () => email.evaluate((node: HTMLInputElement) => !node.validity.valid || node.getAttribute('aria-invalid') === 'true')).toBe(true)
      await fillSampleMessage(form)
      await page.getByTestId(TID.contactSubmit).click()
      await expect(page.getByTestId(TID.contactSuccess)).toBeVisible()
    })

    test('keyboard can reach search and submit by reference @smoke', async ({ page }) => {
      await navigate(page, routes.home)
      const input = page.getByTestId(TID.searchInput)
      const toggle = page.getByTestId(TID.searchToggle)
      for (let step = 0; step < 45; step++) {
        const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))
        if (focused === TID.searchInput) break
        if (focused === TID.searchToggle || (focused === TID.mobileMenuToggle && !(await input.isVisible()) && !(await toggle.isVisible()))) {
          await page.keyboard.press('Enter')
          await expect(focused === TID.searchToggle ? input : page.getByTestId(TID.mobileMenu)).toBeVisible()
          if (await input.isVisible() && await input.evaluate((node) => node === document.activeElement)) break
        }
        await page.keyboard.press('Tab')
      }
      await expect(input).toBeFocused()
      await page.keyboard.insertText(fixtures.manufacturerRef)
      await page.keyboard.press('Enter')
      await expect(bySku(page, TID.productCard, fixtures.inStock.sku)).toBeVisible()
    })

    test('axe checks home, listing, PDP and populated cart', async ({ page }) => {
      await navigate(page, routes.home)
      await revealSearch(page)
      await expectAccessible(page)
      await navigate(page, routes.category(fixtures.vehicle.categorySlug))
      await expect(page.getByTestId(TID.productCard).first()).toBeVisible()
      await expectAccessible(page)
      await addFixture(page, routes)
      await expectAccessible(page)
      await page.getByTestId(TID.cartLink).click()
      await expect(page.getByTestId(TID.cartLine).first()).toBeVisible()
      await expectAccessible(page)
    })
  })
}
