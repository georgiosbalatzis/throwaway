import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_CATEGORIES } from '../../src/shared/data/categories'
import { PRODUCTS } from '../../src/shared/data/catalog'
import { generateFixtures } from '../../src/shared/data/fixtures'
import { CURATED_PRODUCTS } from '../../src/shared/data/products'
import { VEHICLE_APPLICATIONS } from '../../src/shared/data/vehicles'
import { addFilter, applyFilters, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, sortProducts } from '../../src/shared/domain/filters'
import { normalizeSearch, resolveProductCode, searchProducts, suggest } from '../../src/shared/domain/search'
import { TEST_FIXTURES as fixtures } from '../../src/shared/testing/fixtures'

describe('catalog', () => {
  it('generates consistent unique products with valid internal EANs', () => {
    expect(generateFixtures()).toEqual(generateFixtures())
    expect(generateFixtures(2, 1)).not.toEqual(generateFixtures(2, 2))
    expect(CURATED_PRODUCTS.length).toBeGreaterThanOrEqual(64)
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(1000)
    for (const field of ['sku', 'ean', 'slug'] as const) {
      expect(new Set(PRODUCTS.map((product) => product[field])).size).toBe(PRODUCTS.length)
    }
    for (const product of PRODUCTS) {
      expect(product.ean).toMatch(/^2\d{12}$/)
      const sum = Array.from(product.ean, (digit, index) => Number(digit) * (index % 2 ? 3 : 1)).reduce((a, b) => a + b, 0)
      expect(sum % 10).toBe(0)
      expect(product.compatibility.every((id) => VEHICLE_APPLICATIONS.some(({ engineId }) => engineId === id))).toBe(true)
    }
  })

  it('names generated variants naturally and keeps each packshot consistent with its viscosity and pack', () => {
    const generated = PRODUCTS.filter(({ isCurated }) => !isCurated)
    expect(generated.length).toBeGreaterThan(900)
    for (const locale of ['el', 'en'] as const) {
      expect(new Set(generated.map(({ title }) => title[locale])).size).toBe(generated.length)
    }
    const keyFor: Record<string, string> = {
      '0W-20|4 L': 'oil-velnor-0w20-4l', '5W-30|5 L': 'oil-velnor-5w30-5l', '5W-30|1 L': 'oil-velnor-5w30-1l',
      '5W-40|5 L': 'oil-velnor-5w40-5l', '10W-40|1 L': 'oil-velnor-10w40-1l', '15W-40|20 L': 'oil-velnor-15w40-20l',
    }
    let oils = 0
    for (const product of generated) {
      expect(product.title.el, product.sku).not.toMatch(/\(|\)|-D\d+\b/)
      expect(product.title.en, product.sku).not.toMatch(/\(|\)|-D\d+\b/)
      if (product.categoryId !== 'engine-oils') continue
      oils++
      expect(product.title.el).toMatch(/^(Συνθετικό |Ημισυνθετικό )?[Λλ]ιπαντικό /)
      const [viscosity] = String(product.specs[0].value).split(' · ')
      const pack = product.title.en.match(/(\d+ L)$/)![1]
      expect(product.title.el).toContain(viscosity)
      expect(product.images[0], product.sku).toBe(`/images/products/${keyFor[`${viscosity}|${pack}`]}.webp`)
    }
    expect(oils).toBeGreaterThan(50)
  })

  it('uses only planned or logged product image paths', () => {
    const plan = readFileSync(new URL('../../orchestration/asset-plan.md', import.meta.url), 'utf8')
    const productSection = plan.split('## Product images')[1].split('## Concept photography')[0]
    const mains = [...productSection.matchAll(/^\| ([a-z0-9-]+) \|/gm)].map((match) => match[1])
    const alternate = productSection.split('same studio): ')[1].trim().replace(/\.$/, '').split(/,\s*/)
    const paths = new Set([
      ...mains.map((key) => `/images/products/${key}.webp`),
      ...alternate.map((key) => `/images/products/${key}--alt.webp`),
    ])
    const additions = readFileSync(new URL('../../orchestration/asset-log.jsonl', import.meta.url), 'utf8')
    for (const line of additions.trim().split('\n')) {
      const { path } = JSON.parse(line) as { path: string }
      if (!path.startsWith('public/images/products/')) continue
      expect(existsSync(new URL(`../../${path}`, import.meta.url)), path).toBe(true)
      paths.add(path.slice('public'.length))
    }
    for (const product of PRODUCTS) for (const path of product.images) expect(paths.has(path), path).toBe(true)
    for (const { imageKey } of ALL_CATEGORIES) expect(mains).toContain(imageKey)
  })

  it('uses the dedicated 10W-40 pail packshot for the curated Fleet oil', () => {
    const fleetOil = CURATED_PRODUCTS.find(({ manufacturerRef }) => manufacturerRef === 'VN-HD1040-20')
    expect(fleetOil?.images).toEqual(['/images/products/oil-velnor-10w40-20l.webp'])
    expect(PRODUCTS.filter(({ images }) => images.includes('/images/products/oil-velnor-10w40-20l.webp'))).toEqual([fleetOil])
  })

  it('covers the curated stock scenarios and the known vehicle journey', () => {
    expect(CURATED_PRODUCTS.filter(({ stock }) => stock.status === 'out_of_stock').length).toBeGreaterThanOrEqual(3)
    expect(CURATED_PRODUCTS.filter(({ stock }) => stock.status === 'on_request').length).toBeGreaterThanOrEqual(4)
    expect(CURATED_PRODUCTS.filter(({ stock }) => stock.status === 'low_stock').length).toBeGreaterThanOrEqual(4)
    expect(searchProducts(fixtures.titleWord).map(({ sku }) => sku)).toEqual([fixtures.inStock.sku])
    expect(applyFilters(CURATED_PRODUCTS, { category: [fixtures.vehicle.categorySlug], vehicle: [fixtures.vehicle.engineId] }).length).toBeGreaterThan(0)
  })
})

describe('search', () => {
  it('normalizes Greek accents, sigma and common cross-language equivalents', () => {
    expect(normalizeSearch('  ΛΆΔΙ ΦΊΛΤΡΟ Τέλος ')).toBe('λαδι φιλτρο τελοσ')
    expect(searchProducts('ΦΊΛΤΡΟ ΛΑΔΙΟΎ', 8).map(({ sku }) => sku))
      .toEqual(searchProducts('filtro ladiou', 8).map(({ sku }) => sku))
    expect(searchProducts('ladi', 5)).toEqual(searchProducts('λάδι', 5))
    expect(searchProducts('filter', 5)).toEqual(searchProducts('φίλτρο', 5))
  })

  it('boosts exact internal SKU, EAN, manufacturer reference and cross-reference matches', () => {
    const { sku, ean, manufacturerRef, crossReferences } = fixtures.inStock
    for (const code of [sku.toLowerCase(), ean, manufacturerRef, crossReferences[0].ref]) {
      expect(searchProducts(code)[0]?.sku).toBe(sku)
      expect(resolveProductCode(code)?.sku).toBe(sku)
    }
    expect(suggest(manufacturerRef).hints).toEqual([{ type: 'code', query: manufacturerRef }])
    expect(suggest('VEL').brands).toContain('VELNOR')
    expect(suggest('φιλτρα').categories.length).toBeGreaterThan(0)
    expect(searchProducts(fixtures.noResultsQuery)).toEqual([])
    expect(searchProducts('  ')).toEqual([])
  })
})

describe('filters', () => {
  it('combines facets, scopes counts, sorts and paginates without mutation', () => {
    const filter = { category: ['engine-oils'], viscosity: ['5W-30'], availability: ['in_stock'] }
    const matching = applyFilters(PRODUCTS, filter)
    expect(matching.length).toBeGreaterThan(1)
    expect(matching.every(({ brand, stock }) => brand === 'VELNOR' && stock.status === 'in_stock')).toBe(true)
    expect(getFacets(PRODUCTS, filter).viscosity).toContainEqual(expect.objectContaining({ value: '5W-30' }))
    const sorted = sortProducts(matching, 'price-asc')
    expect(sorted[0].retailPriceCents).toBeLessThanOrEqual(sorted.at(-1)!.retailPriceCents)
    expect(paginate(sorted, 2, 3).items).toEqual(sorted.slice(3, 6))
    expect(paginate([], NaN, 0)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 })
  })

  it('round-trips filter state and removes URL values that no longer apply', () => {
    const filters = addFilter({ minPrice: 0, maxPrice: 5000 }, 'brand', 'VELNOR')
    const state = { query: 'λάδι', filters, sort: 'price-desc', page: 3 } as const
    expect(parseListingQuery(serializeListingQuery(state))).toEqual(state)
    expect(removeFilter(filters, 'brand', 'VELNOR')).toEqual({ minPrice: 0, maxPrice: 5000 })
    expect(parseListingQuery('page=-2&sort=no&minPrice=bad')).toEqual({ query: '', filters: {}, sort: 'relevance', page: 1 })
  })
})
