'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Check, Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { SHIPPING_METHODS, shippingOptions, type ShippingMethodId } from '@/shared/data/shipping'
import { maxQuantity } from '@/shared/domain/cart'
import { paymentMethods, validateCheckout, type CheckoutDraft, type PaymentMethod } from '@/shared/domain/checkout'
import { formatDate } from '@/shared/i18n'
import { useAuth, useCart, useCheckoutDraft, useOrders, usePriceDisplay, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import type { Country } from '@/shared/domain/types'
import { ButtonLink, Empty, Field, PageHeading, Quantity, routes, Stock, useCopy } from './ui'

function useDelivery(initialMethod?: string | null, initialPieria = false) {
  const { country, setCountry } = usePriceDisplay()
  const [pieria, setPieria] = useState(initialPieria)
  const [selected, setSelected] = useState(initialMethod)
  const isPieria = country === 'GR' && pieria
  const options = shippingOptions(country, isPieria)
  const methodId = options.find(({ id }) => id === selected)?.id ?? (country === 'GR' ? 'courier-gr' : 'courier-cy')
  return { country, setCountry, isPieria, setPieria, methodId, options, setSelected }
}

type Delivery = ReturnType<typeof useDelivery>

function DeliveryControls({ delivery, checkout, wide }: { delivery: Delivery; checkout?: boolean; wide?: boolean }) {
  const { c, locale } = useCopy()
  const { items } = useCart()
  const pricing = usePricing()
  return <section className={`shipping-controls${wide ? ' wide' : ''}`}>
    <div className="section-rule"><h2>{c('destination')}</h2>
      <label className="country-label">{c('country')}<select name="country" value={delivery.country} onChange={(event) => delivery.setCountry(event.target.value as Country)}>
        <option value="GR">{c('GR')}</option><option value="CY">{c('CY')}</option>
      </select></label>
    </div>
    {delivery.country === 'GR' && <label className="check-label"><input type="checkbox" checked={delivery.isPieria} onChange={(event) => delivery.setPieria(event.target.checked)} />{c('pieria')}</label>}
    <fieldset><legend>{c('method')}</legend>
      <div className="ship-head" aria-hidden="true"><span /><span>{c('method')}</span><span>{c('estimate')}</span><span>{c('cost')}</span></div>
      {delivery.options.map((method) => {
        const cents = pricing.totals(items, { methodId: method.id, isPieria: delivery.isPieria }).shippingCents
        return <label key={method.id} className="shipping-choice">
          <input type="radio" name={checkout ? 'checkoutShipping' : 'cartShipping'} data-testid={TID.shippingOption} value={method.id} checked={delivery.methodId === method.id} onChange={() => delivery.setSelected(method.id)} />
          <b>{method.name[locale]}</b><span>{method.estimate[locale]}</span><strong className="money">{pricing.format(cents)}</strong>
        </label>
      })}
    </fieldset>
  </section>
}

function Totals({ delivery }: { delivery: { methodId: ShippingMethodId; isPieria: boolean } }) {
  const { c, t } = useCopy()
  const { items } = useCart()
  const pricing = usePricing()
  const totals = pricing.totals(items, delivery)
  return <>
    <h2>{c('summary')}</h2>
    <dl className="totals">
      <dt>{t('subtotal')} · {t(pricing.context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</dt><dd className="money" data-testid={TID.cartSubtotal} data-cents={totals.subtotalCents}>{pricing.format(totals.subtotalCents)}</dd>
      <dt>{t('shipping')}</dt><dd className="money">{pricing.format(totals.shippingCents)}</dd>
      <dt>{c('net')}</dt><dd className="money">{pricing.format(totals.netTotalCents)}</dd>
      <dt>{t('vat')}</dt><dd className="money">{pricing.format(totals.vatCents)}</dd>
      <dt>{c('payable')}</dt><dd className="money" data-testid={TID.cartTotal} data-cents={totals.totalCents}>{pricing.format(totals.totalCents)}</dd>
    </dl>
  </>
}

export function Cart() {
  const { c, t, locale } = useCopy()
  const cart = useCart()
  const pricing = usePricing()
  const delivery = useDelivery()
  const checkout = `${routes.checkout}?${new URLSearchParams({ delivery: delivery.methodId, ...(delivery.isPieria ? { pieria: '1' } : {}) })}`
  return <div className="container content">
    <PageHeading title={t('cart')} />
    {cart.items.length === 0 ? <Empty testId={TID.cartEmpty}>{t('emptyCart')}</Empty> : <div className="cart-grid">
      <div className="cart-main">
        <section className="cart-ledger" aria-label={c('orderSheet')}>
          <div className="cart-head" aria-hidden="true"><span>{c('product')}</span><span>{t('quantity')}</span><span>{t('total')}</span><span /></div>
          {cart.items.map(({ product, qty, sku }) => {
            const line = pricing.linePrice(product, qty)
            return <article className="cart-line" data-testid={TID.cartLine} data-sku={sku} data-cents={line.displayedCents} key={sku}>
              <div className="cart-item-name"><Link href={routes.product(product.slug)}>{product.title[locale]}</Link><code>{sku}</code><Stock product={product} /></div>
              <Quantity value={qty} max={maxQuantity(product)} onChange={(value) => cart.setQty(sku, value)} kind="cart" />
              <strong className="money">{pricing.format(line.displayedCents)}</strong>
              <button type="button" className="icon-button" data-testid={TID.cartLineRemove} aria-label={`${t('remove')} · ${sku}`} onClick={() => cart.remove(sku)}><Trash2 size={18} /></button>
            </article>
          })}
        </section>
        <DeliveryControls delivery={delivery} wide />
      </div>
      <aside className="summary-box">
        <Totals delivery={delivery} />
        <ButtonLink className="btn-primary" href={checkout} data-testid={TID.cartCheckout}>{t('checkout')} <ArrowRight size={17} /></ButtonLink>
      </aside>
    </div>}
  </div>
}

const contactFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'] as const
const sample = {
  el: { firstName: 'Δείγμα', lastName: 'Δοκιμής', address: 'Οδός Δείγματος 1', city: 'Κατερίνη' },
  en: { firstName: 'Sample', lastName: 'Customer', address: '1 Sample Street', city: 'Katerini' },
}

export function Checkout() {
  const { c, t, locale } = useCopy()
  const router = useRouter()
  const params = useSearchParams()
  const delivery = useDelivery(params.get('delivery'), params.get('pieria') === '1')
  const { draft, updateDraft } = useCheckoutDraft()
  const { audience } = useAuth()
  const { items } = useCart()
  const { placeOrder } = useOrders()
  const [attempted, setAttempted] = useState(false)
  const [failure, setFailure] = useState(false)
  const [placed, setPlaced] = useState(false)
  const summary = useRef<HTMLDivElement>(null)
  const errors = attempted ? validateCheckout(draft, locale, audience) : {}
  const fields = Object.keys(errors) as (keyof CheckoutDraft)[]
  function submit(event: FormEvent) {
    event.preventDefault()
    if (placed) return
    const invalid = Object.keys(validateCheckout(draft, locale, audience)).length
    setAttempted(true)
    if (invalid) {
      requestAnimationFrame(() => summary.current?.focus())
      return
    }
    try {
      const order = placeOrder(delivery)
      setPlaced(true)
      router.push(routes.order(order.id))
    } catch {
      setFailure(true)
      requestAnimationFrame(() => summary.current?.focus())
    }
  }
  function attributes(field: keyof CheckoutDraft) {
    return { id: `checkout-${field}`, name: field, 'aria-invalid': errors[field] ? true : undefined, 'aria-describedby': errors[field] ? `checkout-${field}-error` : undefined }
  }
  return <div className="container content">
    <PageHeading title={t('checkout')}><p>{t('simulated')}</p></PageHeading>
    {placed ? <p className="loading-sheet" role="status">{c('openingOrder')}</p> : items.length === 0 ? <Empty testId={TID.cartEmpty}>{t('emptyCart')}</Empty> : <form className="checkout-grid" data-testid={TID.checkoutForm} noValidate onSubmit={submit}>
      <section className="form-sheet">
        <div className="section-rule"><h2>{c('details')}</h2><button className="text-button" type="button" onClick={() => updateDraft({
          ...sample[locale], email: 'checkout@example.test', phone: '6900000000', postalCode: '60100', vatNumber: '000000000',
          ...(delivery.country === 'CY' ? { phone: '22000000', city: locale === 'el' ? 'Λευκωσία' : 'Nicosia', postalCode: '1010' } : {}),
        })}>{c('sampleDetails')}</button></div>
        {(fields.length > 0 || failure) && <div role="alert" tabIndex={-1} ref={summary} className="error-summary" data-testid={TID.checkoutErrorSummary}>
          <b>{failure ? c('checkoutFailure') : c('checkoutFix')}</b>
          <ul>{fields.map((field) => <li key={field}><a href={`#checkout-${field}`}>{c(field)} · {errors[field]}</a></li>)}</ul>
        </div>}
        <div className="form-fields">
          {contactFields.map((field) => <Field label={c(field)} id={`checkout-${field}`} error={errors[field]} key={field}>
            <input {...attributes(field)} type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'} inputMode={field === 'postalCode' ? 'numeric' : undefined}
              required autoComplete="off" value={draft[field]} onChange={(event) => updateDraft({ [field]: event.target.value })} />
          </Field>)}
          <label className="check-label"><input type="checkbox" name="invoice" checked={draft.invoice} onChange={(event) => updateDraft({ invoice: event.target.checked })} />{c('invoice')}</label>
          {draft.invoice && <Field label={c('vatNumber')} id="checkout-vatNumber" error={errors.vatNumber}><input {...attributes('vatNumber')} inputMode="numeric" autoComplete="off" required value={draft.vatNumber} onChange={(event) => updateDraft({ vatNumber: event.target.value })} /></Field>}
          <Field label={c('paymentMethod')} id="checkout-paymentMethod" error={errors.paymentMethod}><select {...attributes('paymentMethod')} value={draft.paymentMethod} onChange={(event) => updateDraft({ paymentMethod: event.target.value as PaymentMethod })}>
            {paymentMethods(audience).map((method) => <option value={method.id} key={method.id}>{method.label[locale]}</option>)}
          </select></Field>
        </div>
        <Link className="text-button" href={routes.cart}>{c('backCart')}</Link>
      </section>
      <aside className="summary-box">
        <DeliveryControls delivery={delivery} checkout />
        <Totals delivery={delivery} />
        <button className="btn btn-primary" type="submit" data-testid={TID.checkoutSubmit}>{c('submitOrder')} <ArrowRight size={18} /></button>
      </aside>
    </form>}
  </div>
}

export function Confirmation() {
  const { c, locale } = useCopy()
  const { orders, previousOrders } = useOrders()
  const pricing = usePricing()
  const id = useSearchParams().get('id')
  const order = [...orders, ...previousOrders].find((entry) => entry.id === id)
  const delivery = SHIPPING_METHODS.find(({ id }) => id === order?.shippingMethod)
  return <div className="container content">
    <PageHeading title={c('order')} />
    {order ? <section className="confirmation" data-testid={TID.orderConfirmation}>
      <Check size={30} /><h2>{c('confirmed')}</h2>
      <code className="order-number" data-testid={TID.orderNumber}>{order.id}</code>
      <dl className="spec-table"><dt>{c('date')}</dt><dd>{formatDate(order.date, locale)}</dd><dt>{c('payable')}</dt><dd>{pricing.format(order.totalCents)}</dd>
        {delivery && <><dt>{c('method')}</dt><dd>{delivery.name[locale]}</dd></>}
      </dl>
      <p>{c('sampleNote')}</p><ButtonLink className="btn-primary" href={routes.home}>{c('continue')}</ButtonLink>
    </section> : <Empty>{c('missingOrder')}</Empty>}
  </div>
}
