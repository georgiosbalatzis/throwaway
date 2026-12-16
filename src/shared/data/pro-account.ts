import { CURATED_PRODUCTS } from './products'
import type { CartLine } from '../domain/types'
import type { Order, OrderStatus, Quote } from '../domain/orders'

export interface SavedList { id: string; name: { el: string; en: string }; lines: CartLine[] }

const skuFor = (ref: string) => CURATED_PRODUCTS.find((product) => product.manufacturerRef === ref)!.sku
const lines = (...items: [string, number][]): CartLine[] => items.map(([ref, qty]) => ({ sku: skuFor(ref), qty }))
const history: [string, OrderStatus, CartLine[]][] = [
  ['2026-12-14', 'processing', lines(['VN-S530C3-5', 4], ['KV-O681', 6])],
  ['2026-12-10', 'shipped', lines(['WK-B500X12', 2], ['WK-NXL10', 1])],
  ['2026-11-27', 'delivered', lines(['VN-HD1540-20', 2], ['KV-O932', 4])],
  ['2026-11-17', 'delivered', lines(['DR-G7590-1', 6], ['WK-T280', 3])],
  ['2026-11-04', 'cancelled', lines(['VT-A8080', 2])],
  ['2026-10-28', 'delivered', lines(['KV-E574', 4], ['PU-A224', 4])],
  ['2026-10-16', 'delivered', lines(['VT-S6054', 2], ['TV-6PK1050', 3])],
]

const previousOrders: Order[] = history.map(([date, status, orderLines], index) => ({
  id: `MT-2026-${String(90000 + index)}`, date, status, lines: orderLines, isSample: true,
  totalCents: orderLines.reduce((total, { sku, qty }) => {
    const product = CURATED_PRODUCTS.find((entry) => entry.sku === sku)!
    return total + Math.round(product.proPriceCents * 0.96 * 1.24) * qty
  }, 0),
}))

const savedLists: SavedList[] = [
  { id: 'small-car-service', name: { el: 'Service μικρών ΙΧ', en: 'Small car servicing' }, lines: lines(['VN-S530C3-5', 4], ['KV-O681', 4], ['PU-C215', 4]) },
  { id: 'commercial-filters', name: { el: 'Φορτηγά — φίλτρα', en: 'Truck filters' }, lines: lines(['KV-O932', 3], ['KV-F912', 2], ['PU-A248R', 2]) },
  { id: 'workshop-supplies', name: { el: 'Αναλώσιμα συνεργείου', en: 'Workshop consumables' }, lines: lines(['WK-NXL10', 1], ['WK-B500X12', 2], ['WK-T280', 4]) },
]

const quotes: Quote[] = [
  { id: 'RFQ-2026-90000', date: '2026-12-11', status: 'in_review', lines: lines(['VT-H180', 8]), note: 'Ενδεικτική παραγγελία για στόλο.', isSample: true },
  { id: 'RFQ-2026-90001', date: '2026-12-04', status: 'quoted', lines: lines(['VN-HD1540-20', 8]), note: 'Δείγμα προσφοράς για οκτώ δοχεία.', isSample: true },
]

export const DEMO_PRO_ACCOUNT = {
  company: 'Συνεργείο Αφοί Δημητρίου Ο.Ε.',
  isSample: true,
  city: 'Κατερίνη',
  vatNumber: 'EL 000000000 (δείγμα)',
  tier: { id: 'workshop', name: { el: 'Τιμολόγιο συνεργείου', en: 'Workshop tier' }, discount: 0.04 },
  creditTermsDays: 30,
  creditLimitCents: 250000,
  creditUsedCents: 64800,
  addresses: [
    { id: 'workshop', label: { el: 'Συνεργείο', en: 'Workshop' }, address: 'Οδός Δείγματος 1', city: 'Κατερίνη', postalCode: '60100', country: 'GR' },
    { id: 'store', label: { el: 'Αποθήκη', en: 'Warehouse' }, address: 'Οδός Δείγματος 2', city: 'Κατερίνη', postalCode: '60100', country: 'GR' },
  ],
  previousOrders, savedLists, quotes,
  frequentlyPurchased: ['VN-S530C3-5', 'KV-O681', 'WK-B500X12', 'WK-T280'].map(skuFor),
  invoices: previousOrders.filter(({ status }) => status === 'delivered').map((order, index) => ({
    number: `ΔΕΙΓΜΑ-2026-${String(index + 1).padStart(3, '0')}`, orderId: order.id,
    date: order.date, totalCents: order.totalCents, isSample: true as const,
  })),
  users: [
    { id: 'demo-owner', name: 'Νίκος Δημητρίου', role: 'owner', email: 'owner@workshop.example' },
    { id: 'demo-buyer', name: 'Μαρία Δημητρίου', role: 'buyer', email: 'buyer@workshop.example' },
  ],
}
