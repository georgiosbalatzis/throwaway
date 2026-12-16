'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { COMMERCE } from '@/shared/i18n'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { shippingOptions, type ShippingMethodId } from '@/shared/data/shipping'
import type { Country, Localized, Product } from '@/shared/domain/types'
import { copy, type CopyKey } from './copy'

export function useT() {
  const { locale } = useLocale()
  return { locale, t: (key: CopyKey) => copy[key][locale] }
}

export function stockText(product: Product, locale: 'el' | 'en') {
  const { status, leadTimeDays } = product.stock
  const base = COMMERCE[status][locale]
  if (status === 'on_request' && leadTimeDays) {
    return `${base} · ${leadTimeDays[0]}–${leadTimeDays[1]} ${COMMERCE.businessDays[locale]}`
  }
  if (status === 'low_stock' && product.stock.qty) return `${base} · ${product.stock.qty} ${COMMERCE.unit[locale]}`
  return base
}

export function specValue(value: string | Localized, locale: 'el' | 'en') {
  if (typeof value !== 'string') return value[locale]
  return locale === 'el' ? value.replace(' · concentrate', ' · συμπυκνωμένο') : value
}

/** The big graphic numeral for a product: viscosity, capacity, size, grade. */
export function specNumeral(product: Product, locale: 'el' | 'en' = 'el'): { big: string; small: string } {
  const raw = product.specs[0]?.value
  const detail = specValue(raw ?? '', locale)
  const parts = detail.split(' · ')
  const viscosity = product.tags.find((tag) => /^\d{1,2}W(?:-\d{2})?$/.test(tag))
  if (viscosity) return { big: viscosity, small: parts.filter((part) => part !== viscosity).join(' · ') }
  const battery = parts.find((part) => /\d+ Ah/.test(part))
  if (battery) return { big: battery, small: parts.filter((part) => part !== battery).join(' · ') }
  if (product.categoryId === 'filters' && /×/.test(parts[0])) {
    return { big: `${parts[0].replace(/\s*mm$/, '').replace(/\s*×\s*/g, '×')} mm`, small: parts.slice(1).join(' · ') }
  }
  if (product.categoryId === 'belts' && /×/.test(parts[0])) {
    return { big: `${parts[0].split('×')[0].trim()} ${locale === 'el' ? 'δόντια' : 'teeth'}`, small: parts[0].split('×')[1]?.trim() ?? '' }
  }
  return { big: parts[0], small: parts.slice(1).join(' · ') }
}

interface ShipState { methodId: ShippingMethodId | null; pieria: boolean }
const ShipContext = createContext<{
  state: ShipState; set: (patch: Partial<ShipState>) => void
} | null>(null)

export function ShipProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ShipState>({ methodId: null, pieria: false })
  const value = useMemo(() => ({ state, set: (patch: Partial<ShipState>) => setState((s) => ({ ...s, ...patch })) }), [state])
  return <ShipContext.Provider value={value}>{children}</ShipContext.Provider>
}

/** Shipping choice that always resolves to a method valid for the destination. */
export function useShipping(country: Country) {
  const ctx = useContext(ShipContext)
  if (!ctx) throw new Error('ShipProvider missing')
  const options = shippingOptions(country, ctx.state.pieria)
  const method = options.find(({ id }) => id === ctx.state.methodId) ?? options[0]
  return {
    options, method, pieria: ctx.state.pieria,
    setMethod: (methodId: ShippingMethodId) => ctx.set({ methodId }),
    setPieria: (pieria: boolean) => ctx.set({ pieria }),
  }
}
