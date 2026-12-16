import { conceptRoutes } from '@/shared/testing/contract'
import { CURATED_PRODUCTS } from '@/shared/data/products'
import type { ConceptId } from '@/shared/config/concepts'

export const DEVICES = {
  desktop: { width: 1440, height: 900, el: 'Υπολογιστής', en: 'Desktop' },
  tablet: { width: 768, height: 1024, el: 'Tablet', en: 'Tablet' },
  mobile: { width: 390, height: 844, el: 'Κινητό', en: 'Mobile' },
} as const
export type DeviceId = keyof typeof DEVICES

export const PAGES = [
  { id: 'home', el: 'Αρχική', en: 'Home', seed: 'none' },
  { id: 'category', el: 'Κατηγορία', en: 'Category', seed: 'none' },
  { id: 'search', el: 'Αναζήτηση', en: 'Search', seed: 'none' },
  { id: 'product', el: 'Προϊόν', en: 'Product', seed: 'none' },
  { id: 'cart', el: 'Καλάθι', en: 'Cart', seed: 'cart' },
  { id: 'checkout', el: 'Ολοκλήρωση αγοράς', en: 'Checkout', seed: 'cart' },
  { id: 'account', el: 'Επαγγελματικός λογαριασμός', en: 'Professional account', seed: 'pro' },
  { id: 'quick-order', el: 'Γρήγορη παραγγελία', en: 'Quick order', seed: 'pro' },
] as const
export type PageId = (typeof PAGES)[number]['id']

export const SAMPLE = { category: 'engine-oils', search: '5W-30', product: CURATED_PRODUCTS[0].slug }

/** Base-free route of a concept page, without preview parameters. */
export function pageRoute(id: ConceptId, page: PageId) {
  const routes = conceptRoutes(id)
  switch (page) {
    case 'home': return routes.home
    case 'category': return routes.category(SAMPLE.category)
    case 'search': return routes.search(SAMPLE.search)
    case 'product': return routes.product(SAMPLE.product)
    case 'cart': return routes.cart
    case 'checkout': return routes.checkout
    case 'account': return routes.account
    case 'quick-order': return routes.quickOrder
  }
}

/** Isolated preview URL (still base-free): never touches real shopping state. */
export function previewRoute(id: ConceptId, page: PageId) {
  const route = pageRoute(id, page)
  const { seed } = PAGES.find((entry) => entry.id === page)!
  return `${route}${route.includes('?') ? '&' : '?'}preview=1&seed=${seed}`
}
