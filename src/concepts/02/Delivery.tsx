'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { shippingOptions, type ShippingMethodId } from '@/shared/data/shipping'
import { usePriceDisplay } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import type { Country } from '@/shared/domain/types'
import { useCopy } from './copy'

const DeliveryContext = createContext<{
  method: ShippingMethodId | null
  setMethod: (method: ShippingMethodId) => void
  pieria: boolean
  setPieria: (pieria: boolean) => void
} | null>(null)

export function DeliveryProvider({ children }: { children: ReactNode }) {
  const [method, setMethod] = useState<ShippingMethodId | null>(null)
  const [pieria, setPieria] = useState(false)
  return <DeliveryContext.Provider value={{ method, setMethod, pieria, setPieria }}>{children}</DeliveryContext.Provider>
}

export function useDelivery() {
  const selection = useContext(DeliveryContext)
  if (!selection) throw new Error('DeliveryProvider is required')
  const { country, setCountry } = usePriceDisplay()
  const isPieria = country === 'GR' && selection.pieria
  const options = shippingOptions(country, isPieria)
  const methodId = options.find(({ id }) => id === selection.method)?.id ?? (country === 'GR' ? 'courier-gr' : 'courier-cy')
  return { ...selection, country, setCountry, options, methodId, isPieria }
}

export function CountrySelect({ name, invalid, description }: { name?: string; invalid?: boolean; description?: string }) {
  const { c } = useCopy()
  const { country, setCountry } = useDelivery()
  return <label>{c('shippingCountry')}
    <select id={name ? `c02-field-${name}` : undefined} name={name} value={country} aria-invalid={invalid || undefined} aria-describedby={description}
      onChange={(event) => setCountry(event.target.value as Country)}>
      <option value="GR">{c('gr')}</option>
      <option value="CY">{c('cy')}</option>
    </select>
  </label>
}

export function ShippingControls() {
  const { c, t, locale } = useCopy()
  const delivery = useDelivery()
  return <fieldset className="shipping-controls delivery-choice">
    <legend>{t('shipping')}</legend>
    <p className="muted delivery-note">{c('deliveryNote')}</p>
    <div className="delivery-options">
      {delivery.options.map((method) => <label className="delivery-option" key={method.id}>
        <input type="radio" name="shipping" value={method.id} checked={delivery.methodId === method.id}
          data-testid={TID.shippingOption} onChange={() => delivery.setMethod(method.id)} />
        <span><strong>{method.name[locale]}</strong><small>{method.estimate[locale]}</small></span>
      </label>)}
    </div>
    {delivery.country === 'GR' && <label className="check-row pieria">
      <input type="checkbox" checked={delivery.pieria} onChange={(event) => delivery.setPieria(event.target.checked)} />
      {c('pieria')}
    </label>}
  </fieldset>
}
