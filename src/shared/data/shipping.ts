import type { Country, Localized } from '../domain/types'

export type ShippingMethodId = 'pickup-katerini' | 'own-fleet-pieria' | 'courier-gr' | 'courier-cy' | 'pallet-freight'

export interface ShippingMethod {
  id: ShippingMethodId
  name: Localized
  estimate: Localized
  countries: Country[]
  netCents: Partial<Record<Country, number>>
  freeAboveGrossCents?: number
  localOnly?: boolean
}

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'pickup-katerini', name: { el: 'Παραλαβή από Κατερίνη', en: 'Pick up in Katerini' }, estimate: { el: 'Μετά την επιβεβαίωση', en: 'After confirmation' }, countries: ['GR'], netCents: { GR: 0 } },
  { id: 'own-fleet-pieria', name: { el: 'Παράδοση στην Πιερία', en: 'Local delivery in Pieria' }, estimate: { el: 'Αυθημερόν ή την επόμενη εργάσιμη', en: 'Same or next business day' }, countries: ['GR'], netCents: { GR: 250 }, localOnly: true },
  { id: 'courier-gr', name: { el: 'Courier Ελλάδας', en: 'Courier within Greece' }, estimate: { el: '1–2 εργάσιμες ημέρες', en: '1–2 business days' }, countries: ['GR'], netCents: { GR: 320 }, freeAboveGrossCents: 7500 },
  { id: 'courier-cy', name: { el: 'Courier Κύπρου', en: 'Courier to Cyprus' }, estimate: { el: '3–5 εργάσιμες ημέρες', en: '3–5 business days' }, countries: ['CY'], netCents: { CY: 950 } },
  { id: 'pallet-freight', name: { el: 'Μεταφορική παλέτας', en: 'Pallet freight' }, estimate: { el: '2–6 εργάσιμες ημέρες', en: '2–6 business days' }, countries: ['GR', 'CY'], netCents: { GR: 1950, CY: 3800 } },
]

export function shippingOptions(country: Country, isPieria = false) {
  return SHIPPING_METHODS.filter((method) => method.countries.includes(country) && (!method.localOnly || isPieria))
}

export function shippingNetCents(id: ShippingMethodId, country: Country, grossSubtotalCents: number, isPieria = false) {
  const method = shippingOptions(country, isPieria).find((option) => option.id === id)
  if (!method) return null
  return grossSubtotalCents >= (method.freeAboveGrossCents ?? Infinity) ? 0 : method.netCents[country]!
}
