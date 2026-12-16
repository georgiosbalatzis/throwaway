import type { ConceptId } from '../config/concepts'
import { CURATED_PRODUCTS } from '../data/products'

/**
 * Preview seeding for the lab's comparison and capture pipeline.
 *
 *   ?preview=1&seed=cart      three fixture products in the preview cart
 *   ?preview=1&seed=pro       demo professional login (VAT-exclusive pricing)
 *   ?preview=1&seed=cart,pro  both
 *   ?preview=1&seed=none      explicit clean state
 *
 * Writes only to sessionStorage under the preview keys; real (localStorage) state is never touched.
 * When the `seed` parameter is absent nothing is changed.
 */
export function applyPreviewSeed(id: ConceptId) {
  if (typeof window === 'undefined') return
  try {
    const raw = new URLSearchParams(window.location.search).get('seed')
    if (raw === null) return
    const tokens = new Set(raw.split(',').map((token) => token.trim()))
    const write = (slice: string, value: unknown) =>
      window.sessionStorage.setItem(`motora-lab:preview:${id}:${slice}`, JSON.stringify(value))
    const fixtures = CURATED_PRODUCTS.filter((product) => product.stock.status === 'in_stock').slice(0, 3)
    write('cart', tokens.has('cart') ? fixtures.map(({ sku }, index) => ({ sku, qty: index === 0 ? 2 : 1 })) : [])
    const pro = tokens.has('pro')
    write('auth', pro)
    write('pricing', { vatMode: pro ? 'excl' : 'incl', country: 'GR' })
  } catch { /* Seeding is best effort. */ }
}
