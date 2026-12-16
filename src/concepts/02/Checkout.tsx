'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState, type FormEvent } from 'react'
import { useAuth, useCart, useCheckoutDraft, useOrders } from '@/shared/state'
import { paymentMethods, validateCheckout, type CheckoutErrors, type PaymentMethod } from '@/shared/domain/checkout'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { CountrySelect, ShippingControls, useDelivery } from './Delivery'
import { ActionLink, Page, Price, routes } from './ui'
import { Totals } from './Cart'

const contactFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'] as const

export function Checkout() {
  const { c, t, locale } = useCopy()
  const { count } = useCart()
  const { audience } = useAuth()
  const { draft, updateDraft } = useCheckoutDraft()
  const { placeOrder } = useOrders()
  const { methodId, isPieria } = useDelivery()
  const router = useRouter()
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [orderError, setOrderError] = useState(false)
  const [placing, setPlacing] = useState(false)
  const hasErrors = Object.keys(errors).length > 0
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (placing || !count) return
    const values = new FormData(event.currentTarget)
    const details = {
      ...draft,
      firstName: String(values.get('firstName') ?? ''),
      lastName: String(values.get('lastName') ?? ''),
      email: String(values.get('email') ?? ''),
      phone: String(values.get('phone') ?? ''),
      address: String(values.get('address') ?? ''),
      city: String(values.get('city') ?? ''),
      postalCode: String(values.get('postalCode') ?? ''),
      vatNumber: String(values.get('vatNumber') ?? ''),
    }
    const next = validateCheckout(details, locale, audience)
    setErrors(next)
    setOrderError(false)
    if (Object.keys(next).length) {
      requestAnimationFrame(() => document.getElementById('c02-errors')?.focus())
      return
    }
    setPlacing(true)
    try {
      const order = placeOrder({ methodId, isPieria })
      router.push(routes.order(order.id))
    } catch {
      setPlacing(false)
      setOrderError(true)
    }
  }

  return <Page title={t('checkout')}>
    {!count && !placing ? <div className="empty"><p>{t('emptyCart')}</p><ActionLink href={routes.search()}>{c('browse')}</ActionLink></div> :
      <form className="checkout-grid" data-testid={TID.checkoutForm} noValidate onSubmit={submit}>
        <div className="form-stack">
          <Link className="text-link" href={routes.cart}>{c('returnCart')}</Link>
          <div><h2>{c(audience === 'retail' ? 'checkoutGuest' : 'deliveryDetails')}</h2><p>{t('simulated')}</p></div>
          {hasErrors && <div role="alert" tabIndex={-1} id="c02-errors" className="errors" data-testid={TID.checkoutErrorSummary}>
            <strong>{c('errors')}</strong>
            <ul>{Object.entries(errors).map(([field, error]) => <li key={field}><a href={`#c02-field-${field}`}>{c(field === 'paymentMethod' ? 'payment' : field === 'country' ? 'shippingCountry' : field as (typeof contactFields)[number] | 'vatNumber')}: {error}</a></li>)}</ul>
          </div>}
          <div className="field-grid">
            {contactFields.map((field) => <label key={field}>{c(field)}
              <input id={`c02-field-${field}`} name={field} required maxLength={160} autoComplete="off"
                type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                inputMode={field === 'postalCode' ? 'numeric' : undefined}
                aria-invalid={Boolean(errors[field]) || undefined} aria-describedby={errors[field] ? `c02-error-${field}` : undefined} />
              {errors[field] && <small className="field-error" id={`c02-error-${field}`}>{errors[field]}</small>}
            </label>)}
            <CountrySelect name="country" invalid={Boolean(errors.country)} description={errors.country ? 'c02-error-country' : undefined} />
            {errors.country && <small className="field-error" id="c02-error-country">{errors.country}</small>}
          </div>
          <label className="check-row"><input type="checkbox" checked={draft.invoice} onChange={(event) => updateDraft({ invoice: event.target.checked })} />{c('invoice')}</label>
          {draft.invoice && <label>{c('vatNumber')}<input id="c02-field-vatNumber" name="vatNumber" inputMode="numeric" autoComplete="off" maxLength={9}
            aria-invalid={Boolean(errors.vatNumber) || undefined} aria-describedby={errors.vatNumber ? 'c02-error-vatNumber' : undefined} />
            {errors.vatNumber && <small className="field-error" id="c02-error-vatNumber">{errors.vatNumber}</small>}
          </label>}
          <label>{c('payment')}
            <select id="c02-field-paymentMethod" name="paymentMethod" value={draft.paymentMethod}
              aria-invalid={Boolean(errors.paymentMethod) || undefined} aria-describedby={errors.paymentMethod ? 'c02-error-paymentMethod' : undefined}
              onChange={(event) => updateDraft({ paymentMethod: event.target.value as PaymentMethod })}>
              {paymentMethods(audience).map((method) => <option key={method.id} value={method.id}>{method.label[locale]}</option>)}
            </select>
            {errors.paymentMethod && <small className="field-error" id="c02-error-paymentMethod">{errors.paymentMethod}</small>}
          </label>
        </div>
        <aside className="summary">
          <h2>{c('summary')}</h2>
          <ShippingControls />
          <Totals />
          {orderError && <p role="alert" className="field-error">{c('orderError')}</p>}
          <button type="submit" className="button primary" disabled={placing} data-testid={TID.checkoutSubmit}>{c(placing ? 'placingOrder' : 'placeOrder')}</button>
        </aside>
      </form>}
  </Page>
}

function OrderContent() {
  const { c, t, locale } = useCopy()
  const id = useSearchParams().get('id')
  const { orders, previousOrders } = useOrders()
  const order = [...orders, ...previousOrders].find((item) => item.id === id)
  if (!order) return <Page title={c('orderMissing')}><ActionLink href={routes.search()}>{c('browse')}</ActionLink></Page>
  return <div data-testid={TID.orderConfirmation}>
    <Page title={c('orderReceived')}>
      <p className="order-number" data-testid={TID.orderNumber}>{order.id}</p>
      <ul className="receipt">
        {order.lines.map(({ sku, qty }) => <li key={sku}>{qty} × {PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}</li>)}
      </ul>
      <p>{t('total')} <Price cents={order.totalCents} /></p>
      <ActionLink href={routes.search()}>{c('browse')}</ActionLink>
    </Page>
  </div>
}

export function OrderConfirmation() {
  return <Suspense fallback={null}><OrderContent /></Suspense>
}
