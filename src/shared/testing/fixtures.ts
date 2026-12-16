import { CURATED_PRODUCTS } from '../data/products'
import { VEHICLE_APPLICATIONS } from '../data/vehicles'

const inStock = CURATED_PRODUCTS[0]
const outOfStock = CURATED_PRODUCTS.find((product) => product.stock.status === 'out_of_stock')!
const onRequest = CURATED_PRODUCTS.find((product) => product.stock.status === 'on_request')!
const { makeId, modelId, engineId } = VEHICLE_APPLICATIONS[0]

export const TEST_FIXTURES = {
  inStock, outOfStock, onRequest,
  titleWord: 'Asterion',
  brand: inStock.brand,
  manufacturerRef: inStock.manufacturerRef,
  noResultsQuery: 'zzqx987motoraempty',
  vehicle: { makeId, modelId, engineId, categorySlug: 'oil-filters', brand: 'KORVEX' },
  quickOrder: [inStock, CURATED_PRODUCTS[1], CURATED_PRODUCTS[3]].map((product, index) => ({
    sku: product.sku, qty: index + 2, product,
  })),
  checkout: {
    firstName: 'Δείγμα', lastName: 'Δοκιμής', email: 'retail@example.test', phone: '+30 690 000 0000',
    address: 'Οδός Δείγματος 1', city: 'Κατερίνη', postalCode: '60100', country: 'GR',
  },
} as const
