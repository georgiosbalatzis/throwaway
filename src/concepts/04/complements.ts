import { PRODUCTS } from '@/shared/data/catalog'
import type { Product } from '@/shared/domain/types'

/** Subcategories that are used together with the given one (never alternatives of the same type). */
const PAIRS: Record<string, { sub: string; ref?: string }[]> = {
  'passenger-oils': [{ sub: 'oil-filters', ref: 'KV-O681' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'cleaners', ref: 'WK-H3000' }],
  'heavy-duty-oils': [{ sub: 'oil-filters', ref: 'KV-O932' }, { sub: 'supplies', ref: 'WK-NXL10' }, { sub: 'cleaners', ref: 'WK-H3000' }],
  'gear-oils': [{ sub: 'grease', ref: 'DR-LI2-400' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'cleaners', ref: 'WK-B500' }],
  atf: [{ sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }, { sub: 'cleaners', ref: 'WK-B500' }],
  grease: [{ sub: 'cleaners', ref: 'WK-B500' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }],
  coolant: [{ sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }, { sub: 'cleaners', ref: 'WK-H3000' }],
  'brake-fluid': [{ sub: 'cleaners', ref: 'WK-B500' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }],
  'oil-filters': [{ sub: 'passenger-oils', ref: 'VN-S530C3-5' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'cleaners', ref: 'WK-H3000' }],
  'fuel-filters': [{ sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }, { sub: 'cleaners', ref: 'WK-H3000' }],
  'air-filters': [{ sub: 'cabin-filters', ref: 'PU-C215' }, { sub: 'passenger-oils', ref: 'VN-S530C3-5' }, { sub: 'oil-filters', ref: 'KV-O681' }],
  'cabin-filters': [{ sub: 'air-filters', ref: 'PU-A224' }, { sub: 'passenger-oils', ref: 'VN-S530C3-5' }, { sub: 'oil-filters', ref: 'KV-O681' }],
  'passenger-batteries': [{ sub: 'cleaners', ref: 'WK-C400' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-Z100' }],
  'commercial-batteries': [{ sub: 'cleaners', ref: 'WK-C400' }, { sub: 'supplies', ref: 'WK-NXL10' }, { sub: 'supplies', ref: 'WK-Z100' }],
  'drive-belts': [{ sub: 'cleaners', ref: 'WK-B500' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }],
  'timing-belts': [{ sub: 'coolant', ref: 'DR-OAT-R5' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'passenger-oils', ref: 'VN-S530C3-5' }],
  'timing-kits': [{ sub: 'coolant', ref: 'DR-OAT-R5' }, { sub: 'supplies', ref: 'WK-NL100' }, { sub: 'passenger-oils', ref: 'VN-S530C3-5' }],
  cleaners: [{ sub: 'supplies', ref: 'WK-NL100' }, { sub: 'supplies', ref: 'WK-T280' }, { sub: 'grease', ref: 'DR-LI2-400' }],
  supplies: [{ sub: 'cleaners', ref: 'WK-B500' }, { sub: 'cleaners', ref: 'WK-H3000' }, { sub: 'grease', ref: 'DR-LI2-400' }],
}

/** Up to three products that genuinely complement the given one. */
export function complementsOf(product: Product): Product[] {
  const rules = PAIRS[product.subcategoryId ?? product.categoryId] ?? []
  const seen = new Set<string>([product.sku])
  const result: Product[] = []
  for (const { sub, ref } of rules) {
    const pick = PRODUCTS.find((entry) => entry.isCurated && entry.manufacturerRef === ref && entry.subcategoryId === sub)
      ?? PRODUCTS.find((entry) => entry.isCurated && entry.subcategoryId === sub && entry.stock.status !== 'out_of_stock')
    if (pick && !seen.has(pick.sku) && pick.subcategoryId !== product.subcategoryId) { seen.add(pick.sku); result.push(pick) }
    if (result.length === 3) break
  }
  return result
}
