import { expect, test } from '@playwright/test'
import { allProductSlugs } from '../../src/shared/data/catalog'
import { conceptRoutes } from '../../src/shared/testing/contract'
import { TEST_FIXTURES } from '../../src/shared/testing/fixtures'
import { relativeRoute } from './helpers'

test('static export serves project routes and catalog assets @smoke', async ({ request, baseURL }) => {
  const routes = conceptRoutes('01')
  const gallery = await request.get('./')
  expect(gallery.status()).toBe(200)
  const html = await gallery.text()
  expect(html).toMatch(/<html lang="el"(?:>|\s)/)
  expect(html).toContain(`href="${new URL(relativeRoute(routes.home), baseURL).pathname}"`)

  const curated = TEST_FIXTURES.inStock
  for (const route of [
    routes.home,
    routes.category(TEST_FIXTURES.vehicle.categorySlug),
    routes.product(curated.slug),
    routes.product(allProductSlugs().at(-1)!.slug),
    routes.order('MT-2026-00001'),
    routes.search('oil filter'),
  ]) {
    const response = await request.get(relativeRoute(route))
    expect(response.status(), route).toBe(200)
    expect(response.headers()['content-type'], route).toContain('text/html')
  }

  const image = await request.get(relativeRoute(curated.images[0]))
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toBe('image/webp')
  const missing = await request.get(relativeRoute(routes.product('missing-from-the-catalog')))
  expect(missing.status()).toBe(404)
  expect(missing.headers()['content-type']).toContain('text/html')
})
