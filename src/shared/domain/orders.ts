import { PRODUCT_BY_SKU } from '../data/catalog'
import type { ShippingMethodId } from '../data/shipping'
import { cartItems, cartReducer } from './cart'
import { cartTotals } from './pricing'
import type { CartLine, PriceContext } from './types'

export type OrderStatus = 'delivered' | 'shipped' | 'processing' | 'cancelled'
export interface Order {
  id: string
  date: string
  status: OrderStatus
  lines: CartLine[]
  totalCents: number
  isSample: true
  shippingMethod?: ShippingMethodId
}

export type QuoteStatus = 'pending' | 'in_review' | 'quoted'
export interface Quote {
  id: string
  date: string
  status: QuoteStatus
  lines: CartLine[]
  note: string
  isSample: true
}

export function createOrder(
  lines: CartLine[], context: PriceContext, sequence: number,
  delivery?: { methodId: ShippingMethodId; isPieria?: boolean }, now = new Date(),
): Order {
  const validated = cartReducer([], { type: 'merge', lines })
  if (!validated.length || validated.length !== lines.length || validated.some((line, index) => line.qty !== lines[index].qty)) {
    throw new Error('Order contains invalid quantities or unavailable products')
  }
  const totals = cartTotals(cartItems(validated), context, delivery)
  if (!totals.shippingAvailable) throw new Error('Shipping method is unavailable for this destination')
  return {
    id: `MT-2026-${String(sequence).padStart(5, '0')}`, date: now.toISOString(), status: 'processing',
    lines: validated, totalCents: totals.totalCents, isSample: true, shippingMethod: delivery?.methodId,
  }
}

export function repeatOrder(order: Pick<Order, 'lines'>) {
  const lines = cartReducer([], { type: 'merge', lines: order.lines })
  const skipped = order.lines.filter(({ sku }) => !lines.some((line) => line.sku === sku))
  const adjusted = lines.filter(({ sku, qty }) => qty < order.lines.filter((line) => line.sku === sku).reduce((sum, line) => sum + line.qty, 0))
  return { lines, skipped, adjusted }
}

export function createQuote(lines: CartLine[], note: string, sequence: number, now = new Date()): Quote {
  const merged = new Map<string, number>()
  for (const { sku, qty } of lines) {
    if (!PRODUCT_BY_SKU.has(sku) || !Number.isSafeInteger(qty) || qty < 1) continue
    const sum = (merged.get(sku) ?? 0) + qty
    if (Number.isSafeInteger(sum)) merged.set(sku, sum)
  }
  return {
    id: `RFQ-2026-${String(sequence).padStart(5, '0')}`, date: now.toISOString(), status: 'pending',
    lines: Array.from(merged, ([sku, qty]) => ({ sku, qty })), note: note.trim(), isSample: true,
  }
}
