import type { Country, Locale, PriceContext, Product } from './types'
import { shippingNetCents, type ShippingMethodId } from '../data/shipping'

export const VAT_RATES: Record<Country, number> = { GR: 0.24, CY: 0.19 }
export const toGross = (netCents: number, rate: number) => Math.round(netCents * (1 + rate))
export const toNet = (grossCents: number, rate: number) => Math.round(grossCents / (1 + rate))

export function unitAmounts(product: Product, qty: number, context: PriceContext) {
  if (context.audience === 'retail') {
    const netCents = toNet(product.retailPriceCents, product.vatRate)
    return { netCents, grossCents: context.country === 'GR' ? product.retailPriceCents : toGross(netCents, VAT_RATES.CY) }
  }
  const eligible = product.quantityBreaks.reduce((best, tier) =>
    tier.minQty <= qty && tier.minQty > best.minQty ? tier : best,
  { minQty: 0, proPriceCents: product.proPriceCents })
  const discount = Math.min(1, Math.max(0, context.tierDiscount ?? 0))
  const netCents = Math.round(eligible.proPriceCents * (1 - discount))
  return { netCents, grossCents: toGross(netCents, VAT_RATES[context.country]) }
}

export function unitPrice(product: Product, qty: number, context: PriceContext) {
  const amounts = unitAmounts(product, qty, context)
  return context.vatMode === 'incl' ? amounts.grossCents : amounts.netCents
}

export function linePrice(product: Product, qty: number, context: PriceContext) {
  const { netCents, grossCents } = unitAmounts(product, qty, context)
  return {
    sku: product.sku, qty, unitCents: context.vatMode === 'incl' ? grossCents : netCents,
    netCents: netCents * qty, grossCents: grossCents * qty, vatCents: (grossCents - netCents) * qty,
    displayedCents: (context.vatMode === 'incl' ? grossCents : netCents) * qty,
  }
}

export function cartTotals(
  items: readonly { product: Product; qty: number }[], context: PriceContext,
  delivery?: { methodId: ShippingMethodId; isPieria?: boolean },
) {
  const lines = items.map(({ product, qty }) => linePrice(product, qty, context))
  const netSubtotalCents = lines.reduce((total, line) => total + line.netCents, 0)
  const grossSubtotalCents = lines.reduce((total, line) => total + line.grossCents, 0)
  const quotedShipping = delivery
    ? shippingNetCents(delivery.methodId, context.country, grossSubtotalCents, delivery.isPieria)
    : 0
  const netShippingCents = items.length ? quotedShipping ?? 0 : 0
  const grossShippingCents = toGross(netShippingCents, VAT_RATES[context.country])
  const grossTotalCents = grossSubtotalCents + grossShippingCents
  const netTotalCents = netSubtotalCents + netShippingCents
  return {
    lines, netSubtotalCents, grossSubtotalCents, netShippingCents, grossShippingCents, grossTotalCents, netTotalCents,
    shippingAvailable: quotedShipping !== null,
    subtotalCents: context.vatMode === 'incl' ? grossSubtotalCents : netSubtotalCents,
    shippingCents: context.vatMode === 'incl' ? grossShippingCents : netShippingCents,
    vatCents: grossTotalCents - netTotalCents,
    totalCents: grossTotalCents,
  }
}

const priceFormats = {
  // Always group four-digit amounts so the price reads 1.234,50 €.
  el: new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR', useGrouping: 'always' }),
  en: new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }),
}

export function formatPrice(cents: number, locale: Locale = 'el') {
  return priceFormats[locale].format(cents / 100)
}
