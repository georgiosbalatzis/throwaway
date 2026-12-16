'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { type ShippingMethodId, shippingOptions } from '@/shared/data/shipping'
import { usePriceDisplay, usePricing } from '@/shared/state'
import type { Country, Product } from '@/shared/domain/types'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './core'

interface DeliveryState { method: ShippingMethodId | null; pieria: boolean; po: string; fleet: string[]; orderRefs: Record<string, string> }
const DeliveryContext = createContext<{
  state: DeliveryState; update: (patch: Partial<DeliveryState>) => void
} | null>(null)

export function DeliveryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DeliveryState>({ method: null, pieria: false, po: '', fleet: [], orderRefs: {} })
  return <DeliveryContext.Provider value={{ state, update: (patch) => setState((current) => ({ ...current, ...patch })) }}>{children}</DeliveryContext.Provider>
}

export function useDelivery() {
  const context = useContext(DeliveryContext)
  if (!context) throw Error('DeliveryProvider is required')
  const { country } = usePriceDisplay()
  const { state, update } = context
  const isPieria = country === 'GR' && state.pieria
  const methods = shippingOptions(country, isPieria)
  const methodId = methods.find(({ id }) => id === state.method)?.id ?? (country === 'GR' ? 'courier-gr' : 'courier-cy')
  return { state, update, country, methods, delivery: { methodId, isPieria } } as const
}

export function CountryInput({ value, onChange }: { value: Country; onChange: (value: Country) => void }) {
  const { w } = useCopy()
  return <label>{w('country')}<select name="country" value={value} onChange={(event) => onChange(event.target.value as Country)}>
    <option value="GR">{w('gr')}</option><option value="CY">{w('cy')}</option>
  </select></label>
}

export function Shipping({ showCountry = false, items }: { showCountry?: boolean; items: readonly { product: Product; qty: number }[] }) {
  const { t, w, locale } = useCopy()
  const { setCountry } = usePriceDisplay()
  const { country, methods, state, update, delivery } = useDelivery()
  const { totals, format } = usePricing()
  return <fieldset className="shipping">
    <legend>{w('delivery')}</legend>
    {showCountry && <CountryInput value={country} onChange={setCountry} />}
    <div className="ship-table">
      <div className="ship-head" aria-hidden="true"><span /><span>{w('deliveryBy')}</span><span>{w('estimate')}</span><span>{t('shipping')}</span></div>
      {methods.map((method) => {
        const cost = totals(items, { ...delivery, methodId: method.id }).shippingCents
        const selected = delivery.methodId === method.id
        return <label className="ship-row" data-selected={selected ? 'true' : undefined} key={method.id}><input type="radio" name="shipping" data-testid={TID.shippingOption}
          checked={selected} value={method.id} onChange={() => update({ method: method.id })} />
          <strong>{method.name[locale]}</strong><small>{method.estimate[locale]}</small><strong className="ship-cost">{format(cost)}</strong>
        </label>
      })}
    </div>
    {country === 'GR' && <label className="check ship-local"><input type="checkbox" checked={state.pieria} onChange={(event) => update({ pieria: event.target.checked })} />{w('pieria')}</label>}
    <small>{t('simulated')}</small>
  </fieldset>
}

export function Totals({ items, children }: { items: readonly { product: Product; qty: number }[]; children?: ReactNode }) {
  const { delivery } = useDelivery()
  const { totals, format, context } = usePricing()
  const { t, w } = useCopy()
  const value = totals(items, delivery)
  return <div className="summary">
    <h2>{w('cartReview')}</h2><dl>
      <div><dt>{t('subtotal')} <small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></dt><dd data-testid={TID.cartSubtotal} data-cents={value.subtotalCents}>{format(value.subtotalCents)}</dd></div>
      <div><dt>{w('net')}</dt><dd>{format(value.netSubtotalCents)}</dd></div>
      <div><dt>{t('shipping')} <small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></dt><dd>{format(value.shippingCents)}</dd></div>
      <div><dt>{t('vat')}</dt><dd>{format(value.vatCents)}</dd></div>
      <div className="payable"><dt>{w('due')}</dt><dd data-testid={TID.cartTotal} data-cents={value.totalCents}>{format(value.totalCents)}</dd></div>
    </dl>{children}
  </div>
}
