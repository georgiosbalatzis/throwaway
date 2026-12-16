import { CATEGORY_BY_ID } from './categories'
import { CURATED_PRODUCTS, estimateDelivery, internalEan } from './products'
import type { Product, Stock } from '../domain/types'

// Generated fixtures are synthetic demo data for search, listing and purchase-flow evaluation.
export const FIXTURES_NOTICE = 'Synthetic demo data / Συνθετικά δεδομένα επίδειξης'

// Only families whose attributes can change without contradicting the shared packshot are varied.
// Oils keep their own viscosity and pack size (the packshot shows both); gear oils, ATF, greases,
// coolants, brake fluids and consumables have no natural variants, so none are generated for them.
const VARIED_CATEGORIES = new Set(['engine-oils', 'filters', 'belts', 'batteries'])
// VN-HD1040-20 is curated with a 15W-40 packshot under a 10W-40 name; do not multiply that mismatch.
const EXCLUDED_REFS = new Set(['VN-HD1040-20'])
const POOL = CURATED_PRODUCTS.filter((product) => VARIED_CATEGORIES.has(product.categoryId) && !EXCLUDED_REFS.has(product.manufacturerRef))

const OIL_LINES = ['Atlas', 'Boreas', 'Cosmos', 'Delta', 'Helix', 'Ionio', 'Kappa', 'Lyra', 'Meltemi', 'Nova', 'Orion', 'Pulse',
  'Rhea', 'Sigma', 'Terra', 'Vega', 'Zephyr', 'Aegean', 'Briza', 'Corsa', 'Drift', 'Ember', 'Falcon']
const OIL_GRADES: Record<string, string[]> = {
  '0W-20': ['API SP', 'API SN Plus', 'ILSAC GF-6A'],
  '5W-30': ['ACEA C3', 'ACEA C2', 'ACEA C4', 'ACEA A5/B5'],
  '5W-40': ['ACEA A3/B4', 'ACEA C3', 'ACEA A3/B3'],
  '10W-40': ['ACEA A3/B4', 'ACEA A3/B3'],
  '15W-40': ['ACEA E7', 'ACEA E9', 'ACEA E6', 'ACEA E4'],
}

interface Variant { spec: string; el: string; en: string }

export function generateFixtures(count = 940, seed = 20261216): Product[] {
  let state = seed >>> 0
  function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }

  return Array.from({ length: count }, (_, index) => {
    const ordinal = index % POOL.length
    const base = POOL[ordinal]
    const version = Math.floor(index / POOL.length)
    const category = CATEGORY_BY_ID.get(base.subcategoryId ?? base.categoryId)!
    const { spec, el, en } = variant(base, version, ordinal)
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
      title: { el, en },
      shortDescription: { el: `${base.packaging.el} · ${spec}`, en: `${base.packaging.en} · ${spec}` },
      description: {
        el: `${el}. Συσκευασία: ${base.packaging.el.toLowerCase()}. Ελέγξτε τον κωδικό και τα τεχνικά χαρακτηριστικά πριν από την παραγγελία.`,
        en: `${en}. Supplied as: ${base.packaging.en.toLowerCase()}. Check the reference and technical details before ordering.`,
      },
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

const bump = (text: string, step: number) => text.replace(/\d+(?:\.\d+)?/g, (n) => String(Number(n) + step))

function variant(base: Product, version: number, ordinal: number): Variant {
  const offset = version + 1
  const detail = String(base.specs[0].value)
  const { el, en } = base.title
  const brandAt = (title: string) => title.indexOf(base.brand)

  if (base.categoryId === 'engine-oils') {
    const viscosity = detail.split(' · ')[0]
    const grades = OIL_GRADES[viscosity]
    const grade = grades[version % grades.length]
    const line = OIL_LINES[(version + ordinal * 7) % OIL_LINES.length]
    const pack = base.packaging.en.match(/\d+ L/)![0]
    const heavy = base.subcategoryId === 'heavy-duty-oils'
    return {
      spec: `${viscosity} · ${grade}`,
      el: `${el.slice(0, brandAt(el)).trim()} ${base.brand} ${line} ${viscosity} ${grade}, ${pack}`,
      en: `${base.brand} ${line} ${viscosity} ${grade} ${heavy ? 'heavy-duty diesel engine oil' : 'engine oil'}, ${pack}`,
    }
  }
  if (base.categoryId === 'filters') {
    const size = detail.split(' · ')[0]
    const next = bump(size, offset)
    return { spec: detail.replace(size, next), el: el.replace(size, next), en: en.replace(size, next) }
  }
  if (base.categoryId === 'batteries') {
    const spec = detail.replace(/(\d+) Ah · (\d+) A/, (_, ah, cca) => `${Number(ah) + offset} Ah · ${Number(cca) + offset * 8} A`)
    const retitle = (title: string) => title.replace(/(\d+) Ah (\d+) A/, (_, ah, cca) => `${Number(ah) + offset} Ah ${Number(cca) + offset * 8} A`)
    return { spec, el: retitle(el), en: retitle(en) }
  }
  if (base.subcategoryId === 'drive-belts') {
    const retitle = (title: string) => title.replace(/PK(\d+)/, (_, length) => `PK${Number(length) + offset * 5}`)
    return { spec: detail.replace(/(\d+) mm/, (_, length) => `${Number(length) + offset * 5} mm`), el: retitle(el), en: retitle(en) }
  }
  // Timing belts and kits: "<teeth> × <width> mm"
  const retitle = (title: string) => title
    .replace(/(\d+)(?= δοντιών|-tooth)/, (teeth) => String(Number(teeth) + offset))
    .replace(/(\d+)(?= mm)/, (width) => String(Number(width) + offset))
  return { spec: bump(detail, offset), el: retitle(el), en: retitle(en) }
}
