import { CATEGORY_BY_ID } from './categories'
import { CURATED_PRODUCTS, estimateDelivery, internalEan } from './products'
import type { Product, Stock } from '../domain/types'

// Generated fixtures are synthetic demo data for search, listing and purchase-flow evaluation.
export const FIXTURES_NOTICE = 'Synthetic demo data / Συνθετικά δεδομένα επίδειξης'

export function generateFixtures(count = 940, seed = 20261216): Product[] {
  let state = seed >>> 0
  function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }

  return Array.from({ length: count }, (_, index) => {
    const base = CURATED_PRODUCTS[index % CURATED_PRODUCTS.length]
    const version = Math.floor(index / CURATED_PRODUCTS.length)
    const category = CATEGORY_BY_ID.get(base.subcategoryId ?? base.categoryId)!
    const spec = variation(base, version)
    const number = index + 20000
    const code = `${base.manufacturerRef}-D${version + 1}`
    const factor = 0.9 + next() * 0.35
    const retailPriceCents = Math.round(base.retailPriceCents * factor)
    const proPriceCents = Math.round(base.proPriceCents * factor)
    const stock: Stock = index % 29 === 0 ? { status: 'out_of_stock', qty: 0 }
      : index % 19 === 0 ? { status: 'on_request', leadTimeDays: [3, 6] }
      : index % 11 === 0 ? { status: 'low_stock', qty: 3 }
      : { status: 'in_stock', qty: 16 + Math.floor(next() * 80) }

    return {
      ...base, sku: `MT-${number}`, slug: code.toLowerCase(), manufacturerRef: code, ean: internalEan(number),
      title: { el: `${category.name.el} ${base.brand} ${spec} (${code})`, en: `${base.brand} ${category.name.en} ${spec} (${code})` },
      shortDescription: { el: `${spec} · ${base.packaging.el}`, en: `${spec} · ${base.packaging.en}` },
      description: { el: `Ενδεικτική παραλλαγή ${code} με χαρακτηριστικά ${spec}.`, en: `Illustrative variant ${code}, specification ${spec}.` },
      retailPriceCents, proPriceCents, stock, deliveryEstimate: estimateDelivery(stock),
      quantityBreaks: base.quantityBreaks.map((tier) => ({ ...tier, proPriceCents: Math.round(tier.proPriceCents * factor) })),
      specs: [{ label: base.specs[0].label, value: spec }],
      tags: [category.name.el, category.name.en, ...spec.split(' · ')],
      crossReferences: [{ ...base.crossReferences[0], ref: `X-${code}` }],
      relatedSkus: [base.sku, ...base.relatedSkus.slice(0, 2)],
      isCurated: false,
    }
  })
}

function variation(base: Product, version: number) {
  const offset = version + 1
  const spec = String(base.specs[0].value)
  switch (base.categoryId) {
    case 'engine-oils': return base.subcategoryId === 'heavy-duty-oils'
      ? ['15W-40 · ACEA E7', '10W-40 · ACEA E9', '5W-30 · ACEA E8'][version % 3]
      : ['0W-20 · API SP', '5W-30 · ACEA C3', '5W-40 · ACEA A3/B4', '10W-40 · ACEA A3/B4', '0W-30 · ACEA C2'][version % 5]
    case 'filters': return spec.replace(/\d+/, (size) => String(Number(size) + offset))
    case 'belts': return spec.replace(/\d+(?= mm| ×)/, (size) => String(Number(size) + offset))
    case 'batteries': return spec.replace(/\d+ Ah/, (size) => `${parseInt(size) + offset} Ah`)
    case 'transmission-oils': return base.subcategoryId === 'atf'
      ? ['ATF III', 'ATF LV', 'CVT'][version % 3]
      : ['75W-90 · API GL-5', '80W-90 · API GL-5', '75W-80 · API GL-4'][version % 3]
    default: return spec
  }
}
