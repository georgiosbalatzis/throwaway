import { describe, expect, it } from 'vitest'
import { CURATED_PRODUCTS } from '../../src/shared/data/products'
import { DEMO_PRO_ACCOUNT } from '../../src/shared/data/pro-account'
import { cartCount, cartItems, cartReducer, MAX_CART_QTY } from '../../src/shared/domain/cart'
import { EMPTY_CHECKOUT, paymentMethods, validateCheckout } from '../../src/shared/domain/checkout'
import { createOrder, createQuote, repeatOrder } from '../../src/shared/domain/orders'
import { cartTotals, formatPrice, linePrice, toGross, toNet, unitPrice } from '../../src/shared/domain/pricing'
import { parseQuickOrder } from '../../src/shared/domain/quick-order'
import type { PriceContext } from '../../src/shared/domain/types'
import { TEST_FIXTURES as fixtures } from '../../src/shared/testing/fixtures'

const retail: PriceContext = { audience: 'retail', vatMode: 'incl', country: 'GR' }
const pro: PriceContext = { audience: 'pro', vatMode: 'excl', country: 'GR', tierDiscount: 0.04 }
const { inStock, outOfStock, onRequest } = fixtures

describe('pricing', () => {
  it('uses the consumer price in Greece and adjusts net prices for Cyprus VAT', () => {
    expect(unitPrice(inStock, 1, retail)).toBe(inStock.retailPriceCents)
    const net = toNet(inStock.retailPriceCents, 0.24)
    expect(unitPrice(inStock, 1, { ...retail, vatMode: 'excl' })).toBe(net)
    expect(unitPrice(inStock, 1, { ...retail, country: 'CY' })).toBe(toGross(net, 0.19))
  })

  it('applies the highest eligible break, then the customer discount and VAT', () => {
    const [first, second] = inStock.quantityBreaks
    expect(unitPrice(inStock, first.minQty - 1, pro)).toBe(Math.round(inStock.proPriceCents * 0.96))
    expect(unitPrice(inStock, first.minQty, pro)).toBe(Math.round(first.proPriceCents * 0.96))
    const net = Math.round(second.proPriceCents * 0.96)
    expect(unitPrice(inStock, second.minQty, { ...pro, vatMode: 'incl', country: 'CY' })).toBe(Math.round(net * 1.19))
  })

  it('rounds per unit, reconciles displayed totals and chooses valid shipping rules', () => {
    const product = { ...inStock, retailPriceCents: 101 }
    const items = [{ product, qty: 3 }]
    const line = linePrice(product, 3, retail)
    expect(line).toMatchObject({ netCents: 243, grossCents: 303, vatCents: 60 })
    const result = cartTotals(items, retail, { methodId: 'courier-gr' })
    expect(result.subtotalCents).toBe(303)
    expect(result.netTotalCents + result.vatCents).toBe(result.totalCents)
    expect(result.subtotalCents + result.shippingCents).toBe(result.totalCents)
    expect(cartTotals([{ product: inStock, qty: 2 }], retail, { methodId: 'courier-gr' }).shippingCents).toBe(0)
    expect(cartTotals(items, { ...retail, country: 'CY' }, { methodId: 'courier-gr' }).shippingAvailable).toBe(false)
    expect(cartTotals(items, retail, { methodId: 'own-fleet-pieria', isPieria: true }).shippingAvailable).toBe(true)
  })

  it('formats integer cents for both locales', () => {
    expect(formatPrice(123450, 'el').replace(/\s/g, ' ')).toBe('1.234,50 €')
    expect(formatPrice(123450, 'en')).toBe('€1,234.50')
  })
})

describe('cart and orders', () => {
  it('merges lines, clamps stock and ignores malformed or unavailable additions', () => {
    const cart = cartReducer([], { type: 'merge', lines: [
      { sku: inStock.sku, qty: 10 }, { sku: inStock.sku, qty: 150 }, { sku: outOfStock.sku, qty: 1 },
      { sku: 'UNKNOWN', qty: 1 }, { sku: inStock.sku, qty: 0.5 },
    ] })
    expect(cart).toEqual([{ sku: inStock.sku, qty: inStock.stock.qty }])
    const requested = cartReducer(cart, { type: 'add', sku: onRequest.sku, qty: 5000 })
    expect(cartItems(requested)[1]).toMatchObject({ onRequest: true, leadTimeDays: onRequest.stock.leadTimeDays })
    expect(cartCount(requested)).toBe(inStock.stock.qty! + MAX_CART_QTY)
    expect(cartReducer(requested, { type: 'setQty', sku: inStock.sku, qty: 0 })).toEqual([{ sku: onRequest.sku, qty: MAX_CART_QTY }])
    expect(cartReducer(requested, { type: 'clear' })).toEqual([])
  })

  it('creates simulated orders, reports unavailable repeat lines and accepts an RFQ', () => {
    const lines = [{ sku: inStock.sku, qty: 2 }]
    expect(createOrder(lines, retail, 7, { methodId: 'pickup-katerini' }, new Date('2026-12-16')))
      .toMatchObject({ id: 'MT-2026-00007', isSample: true, totalCents: inStock.retailPriceCents * 2 })
    expect(() => createOrder([{ sku: outOfStock.sku, qty: 1 }], retail, 1)).toThrow()
    expect(repeatOrder({ lines: [...lines, { sku: outOfStock.sku, qty: 1 }] })).toEqual({
      lines, skipped: [{ sku: outOfStock.sku, qty: 1 }], adjusted: [],
    })
    expect(repeatOrder(DEMO_PRO_ACCOUNT.previousOrders[0]).lines.length).toBeGreaterThan(0)
    expect(createQuote([...lines, ...lines], ' Demo ', 2)).toMatchObject({
      id: 'RFQ-2026-00002', lines: [{ sku: inStock.sku, qty: 4 }], note: 'Demo', status: 'pending', isSample: true,
    })
  })
})

describe('checkout', () => {
  it('validates Greek and Cypriot sample checkout, including invoice and payment rules', () => {
    const draft = { ...EMPTY_CHECKOUT, ...fixtures.checkout }
    expect(validateCheckout(draft)).toEqual({})
    expect(validateCheckout({ ...draft, phone: '23510 00000' })).toEqual({})
    expect(validateCheckout({ ...draft, country: 'CY', phone: '+357 99000000', postalCode: '6050' })).toEqual({})
    expect(validateCheckout({ ...draft, invoice: true, vatNumber: '000000000' })).toEqual({})
    expect(validateCheckout({ ...draft, paymentMethod: 'account-credit' }, 'el', 'pro')).toEqual({})
    expect(paymentMethods('retail').map(({ id }) => id)).not.toContain('account-credit')
    expect(validateCheckout({ ...draft, email: 'bad', phone: '1', postalCode: 'X', invoice: true, vatNumber: '2', paymentMethod: 'account-credit' }, 'en'))
      .toMatchObject({ email: /email/, phone: /Greek/, postalCode: /5-digit/, vatNumber: /9-digit/, paymentMethod: /payment/ })
    expect(validateCheckout(EMPTY_CHECKOUT)).toMatchObject({ firstName: 'Συμπληρώστε το πεδίο.' })
  })
})

describe('quick order', () => {
  it('resolves mixed codes, delimiters and duplicated SKUs while reporting bad rows', () => {
    const second = CURATED_PRODUCTS[1]
    const parsed = parseQuickOrder([
      'SKU;qty', `${inStock.sku} 4`, `${inStock.ean};2`, `${inStock.manufacturerRef} x3`,
      `${second.sku},1`, 'ZZ-UNKNOWN 2', `${inStock.sku} 0`, `${inStock.sku} -4`, `${inStock.sku} 2.5`,
      `${outOfStock.sku} 1`, `${inStock.sku} ${inStock.stock.qty}`,
    ].join('\r\n'))
    expect(parsed.lines.map(({ sku, qty }) => ({ sku, qty }))).toEqual([{ sku: inStock.sku, qty: 9 }, { sku: second.sku, qty: 1 }])
    expect(parsed.unknownCodes).toEqual(['ZZ-UNKNOWN'])
    expect(parsed.quantityErrors).toHaveLength(4)
    expect(parsed.issues).toContainEqual(expect.objectContaining({ reason: 'stock', code: outOfStock.sku }))
  })
})
