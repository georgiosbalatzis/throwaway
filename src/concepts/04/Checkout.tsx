'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { validateCheckout, paymentMethods, type CheckoutDraft, type CheckoutErrors } from '@/shared/domain/checkout'
import { COMMERCE } from '@/shared/i18n'
import { useAuth, useCart, useCheckoutDraft, useOrders, usePriceDisplay, usePricing } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { Totals } from './Cart'
import { useShipping, useT } from './hooks'

const R = conceptRoutes('04')
const FIELDS: { name: 'firstName' | 'lastName' | 'email' | 'phone' | 'address' | 'city' | 'postalCode'; label: 'firstName' | 'lastName' | 'email' | 'phone' | 'address' | 'city' | 'postal'; type?: string; auto: string }[] = [
  { name: 'firstName', label: 'firstName', auto: 'given-name' },
  { name: 'lastName', label: 'lastName', auto: 'family-name' },
  { name: 'email', label: 'email', type: 'email', auto: 'email' },
  { name: 'phone', label: 'phone', type: 'tel', auto: 'tel' },
  { name: 'address', label: 'address', auto: 'street-address' },
  { name: 'city', label: 'city', auto: 'address-level2' },
  { name: 'postalCode', label: 'postal', auto: 'postal-code' },
]

export function CheckoutView() {
  const { t, locale } = useT()
  const router = useRouter()
  const cart = useCart()
  const { isPro } = useAuth()
  const { draft, updateDraft } = useCheckoutDraft()
  const { country } = usePriceDisplay()
  const pricing = usePricing()
  const ship = useShipping(country)
  const { placeOrder } = useOrders()
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const summary = useRef<HTMLDivElement>(null)

  if (cart.items.length === 0) {
    return (
      <div className="c4-wrap c4-cart-empty">
        <h1 className="c4-h1">{COMMERCE.checkout[locale]}</h1>
        <p className="c4-empty-big">{COMMERCE.emptyCart[locale]}</p>
        <div className="c4-empty-actions"><Link href={R.home} className="c4-btn c4-btn-red"><span>{t('startShopping')}</span></Link></div>
      </div>
    )
  }
  const totals = pricing.totals(cart.items, { methodId: ship.method.id, isPieria: ship.pieria })
  const labelOf = (field: keyof CheckoutDraft) => {
    const map: Partial<Record<keyof CheckoutDraft, Parameters<typeof t>[0]>> = {
      firstName: 'firstName', lastName: 'lastName', email: 'email', phone: 'phone', address: 'address', city: 'city', postalCode: 'postal', country: 'country', vatNumber: 'vatNumber', paymentMethod: 'payment',
    }
    return map[field] ? t(map[field]!) : field
  }
  const errorKeys = Object.keys(errors) as (keyof CheckoutDraft)[]

  return (
    <div className="c4-wrap c4-checkout">
      <h1 className="c4-h1">{COMMERCE.checkout[locale]}</h1>
      <p className="c4-notice">{COMMERCE.simulated[locale]}</p>
      <div className="c4-cart-grid">
        <form className="c4-form c4-checkout-form" data-testid={TID.checkoutForm} noValidate onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(true)
          const found = validateCheckout(draft, locale, isPro ? 'pro' : 'retail')
          setErrors(found)
          if (Object.keys(found).length) { setTimeout(() => summary.current?.focus(), 0); return }
          if (!totals.shippingAvailable) return
          const order = placeOrder({ methodId: ship.method.id, isPieria: ship.pieria })
          router.push(R.order(order.id))
        }}>
          {errorKeys.length > 0 && (
            <div ref={summary} tabIndex={-1} role="alert" className="c4-errsum" data-testid={TID.checkoutErrorSummary}>
              <p><b>{t('errSummary')}</b></p>
              <ul>{errorKeys.map((key) => <li key={key}><a href={`#c4-f-${key}`} onClick={(event) => { event.preventDefault(); document.getElementById(`c4-f-${key}`)?.focus() }}>{labelOf(key)}: {errors[key]}</a></li>)}</ul>
            </div>
          )}
          <fieldset className="c4-fs">
            <legend>{t('contactDetails')}</legend>
            <div className="c4-fgrid">
              {FIELDS.map((field) => {
                const error = errors[field.name]
                return (
                  <div className="c4-field" key={field.name}>
                    <label htmlFor={`c4-f-${field.name}`}>{t(field.label)}</label>
                    <input id={`c4-f-${field.name}`} name={field.name} type={field.type ?? 'text'} autoComplete={field.auto} value={draft[field.name]}
                      onChange={(event) => updateDraft({ [field.name]: event.target.value })}
                      aria-invalid={Boolean(error)} aria-describedby={error ? `c4-e-${field.name}` : undefined} />
                    {error && <p className="c4-err" id={`c4-e-${field.name}`}>{error}</p>}
                  </div>
                )
              })}
              <div className="c4-field">
                <label htmlFor="c4-f-country">{t('country')}</label>
                <select id="c4-f-country" name="country" autoComplete="country" value={draft.country} onChange={(event) => updateDraft({ country: event.target.value as 'GR' | 'CY' })}>
                  <option value="GR">{t('greece')}</option><option value="CY">{t('cyprus')}</option>
                </select>
              </div>
            </div>
          </fieldset>
          <fieldset className="c4-fs">
            <legend>{t('invoiceTitle')}</legend>
            <label className="c4-check"><input type="checkbox" name="invoice" checked={draft.invoice} onChange={(event) => updateDraft({ invoice: event.target.checked })} /><span>{t('wantInvoice')}</span></label>
            {draft.invoice && (
              <div className="c4-field">
                <label htmlFor="c4-f-vatNumber">{t('vatNumber')}</label>
                <input id="c4-f-vatNumber" name="vatNumber" inputMode="numeric" value={draft.vatNumber} onChange={(event) => updateDraft({ vatNumber: event.target.value })}
                  aria-invalid={Boolean(errors.vatNumber)} aria-describedby={errors.vatNumber ? 'c4-e-vatNumber' : undefined} />
                {errors.vatNumber && <p className="c4-err" id="c4-e-vatNumber">{errors.vatNumber}</p>}
              </div>
            )}
          </fieldset>
          <fieldset className="c4-fs" aria-describedby={errors.paymentMethod ? 'c4-e-payment' : undefined}>
            <legend>{t('payment')}</legend>
            <ul className="c4-ship-list">
              {paymentMethods(isPro ? 'pro' : 'retail').map((method) => (
                <li key={method.id}>
                  <label className="c4-radio">
                    <input type="radio" name="paymentMethod" value={method.id} checked={draft.paymentMethod === method.id} onChange={() => updateDraft({ paymentMethod: method.id })} />
                    <span className="c4-radio-body"><b>{method.label[locale]}</b></span>
                  </label>
                </li>
              ))}
            </ul>
            {errors.paymentMethod && <p className="c4-err" id="c4-e-payment">{errors.paymentMethod}</p>}
            <p className="c4-small">{t('noRealPayment')}</p>
          </fieldset>
          {!totals.shippingAvailable && <p className="c4-err" role="alert">{t('shipUnavailable')}</p>}
          <button type="submit" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.checkoutSubmit}><span>{t('placeOrder')}</span></button>
          {submitted && errorKeys.length === 0 && <p className="c4-small" role="status">…</p>}
        </form>

        <aside className="c4-summary" aria-label={t('summary')}>
          <h2 className="c4-h3">{t('yourOrder')}</h2>
          <ul className="c4-mini">
            {cart.items.map((item) => (
              <li key={item.sku}><span>{item.qty} × {item.product.title[locale]}</span><b>{pricing.format(pricing.linePrice(item.product, item.qty).displayedCents)}</b></li>
            ))}
          </ul>
          <p className="c4-small"><b>{COMMERCE.shipping[locale]}:</b> {ship.method.name[locale]} · {ship.method.estimate[locale]} · <Link href={R.cart}>{t('change')}</Link></p>
          <Totals />
        </aside>
      </div>
    </div>
  )
}
