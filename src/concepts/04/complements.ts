import { CURATED_PRODUCTS } from '@/shared/data/products'
import type { Product } from '@/shared/domain/types'

/** Subcategories that are used together with the given one (never alternatives of the same type). */
const PAIRS: Record<string, readonly string[]> = {
  'passenger-oils': ['KV-O681', 'WK-NL100', 'WK-H3000'],
  'heavy-duty-oils': ['KV-O932', 'WK-NL100', 'WK-H3000'],
  'gear-oils': ['WK-NL100', 'WK-T280', 'WK-H3000'],
  atf: ['WK-NL100', 'WK-T280', 'WK-H3000'],
  grease: ['WK-NL100', 'WK-T280', 'WK-H3000'],
  coolant: ['WK-NL100', 'WK-T280', 'WK-H3000'],
  'brake-fluid': ['WK-B500', 'WK-NL100', 'WK-T280'],
  'fuel-filters': ['WK-NL100', 'WK-T280', 'WK-H3000'],
  'air-filters': ['WK-NL100', 'WK-T280'],
  'cabin-filters': ['WK-NL100', 'WK-T280'],
  'passenger-batteries': ['WK-C400', 'WK-NL100'],
  'commercial-batteries': ['WK-C400', 'WK-NL100'],
  'drive-belts': ['WK-NL100', 'WK-T280'],
  'timing-belts': ['WK-NL100', 'WK-T280'],
  'timing-kits': ['WK-NL100', 'WK-T280'],
  cleaners: ['WK-NL100', 'WK-T280'],
  supplies: ['WK-H3000'],
}
const CURATED_BY_REF = new Map(CURATED_PRODUCTS.map((product) => [product.manufacturerRef, product]))

/** Curated products used during the same service job. */
export function complementsOf(product: Product): Product[] {
  let refs = PAIRS[product.subcategoryId ?? ''] ?? []
  if (product.subcategoryId === 'oil-filters') {
    refs = [product.manufacturerRef.startsWith('KV-O932') ? 'VN-HD1540-20' : 'VN-S530C3-5', 'WK-NL100', 'WK-H3000']
  } else if (product.subcategoryId === 'timing-kits' && product.manufacturerRef.startsWith('TV-KW')) {
    refs = ['DR-OAT-R5', ...refs]
  }
  return refs.flatMap((ref) => {
    const item = CURATED_BY_REF.get(ref)
    return item && item.sku !== product.sku && item.subcategoryId !== product.subcategoryId ? [item] : []
  })
}
