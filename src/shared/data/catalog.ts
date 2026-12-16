import { generateFixtures } from './fixtures'
import { CURATED_PRODUCTS } from './products'

export const PRODUCTS = [...CURATED_PRODUCTS, ...generateFixtures()]
export const PRODUCT_BY_SKU = new Map(PRODUCTS.map((product) => [product.sku, product]))
export const PRODUCT_BY_SLUG = new Map(PRODUCTS.map((product) => [product.slug, product]))
export const CATALOG_BRANDS = [...new Set(PRODUCTS.map(({ brand }) => brand))].sort()

export function allProductSlugs() {
  return PRODUCTS.map(({ slug }) => ({ slug }))
}
