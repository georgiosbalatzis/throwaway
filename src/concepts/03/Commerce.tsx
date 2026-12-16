'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CircleCheck, Trash2, Truck } from 'lucide-react'
import { SHIPPING_METHODS, shippingOptions } from '@/shared/data/shipping'
import { maxQuantity } from '@/shared/domain/cart'
import { paymentMethods, validateCheckout, type CheckoutDraft } from '@/shared/domain/checkout'
import type { Country } from '@/shared/domain/types'
import { useAuth, useCart, useCheckoutDraft, useOrders, usePriceDisplay, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Crumbs, Empty, Quantity, Stock, productUrl, routes, useCopy } from './common'

function useShipping(initial?: { method: string | null; pieria: boolean }) {
  const { country, setCountry } = usePriceDisplay()
  const [pieria, setPieria] = useState(initial?.pieria ?? false)
  const [method, setMethod] = useState(initial?.method ?? '')
  const options = shippingOptions(country, pieria)
  const defaultId = country === 'GR' ? 'courier-gr' : 'courier-cy'
  const methodId = options.find((item) => item.id === method)?.id ?? defaultId
  return { country, setCountry, pieria, setPieria, options, methodId, setMethod }
}

type Shipping = ReturnType<typeof useShipping>

function Delivery({ shipping }: { shipping: Shipping }) {
  const { c, locale } = useCopy()
  const { items } = useCart()
  const { format, totals } = usePricing()
  return <section className="surface delivery">
    <h2><Truck size={23} aria-hidden />{c('delivery')}</h2>
    <fieldset className="shipping-options"><legend className="sr-only">{c('delivery')}</legend>
      {shipping.options.map((method) => {
        const value = totals(items, { methodId: method.id, isPieria: shipping.pieria }).shippingCents
        return <label key={method.id} className="ship-tile">
          <input type="radio" name="shipping" data-testid={TID.shippingOption} value={method.id} checked={method.id === shipping.methodId} onChange={() => shipping.setMethod(method.id)} />
          <span className="ship-eta">{method.estimate[locale]}</span>
          <strong className="ship-name">{method.name[locale]}</strong>
          <strong className="ship-price">{value === 0 ? c('freeShort') : format(value)}</strong>
        </label>
      })}
    </fieldset>
    <div className="destination">
      <label>{c('destination')}<select name="country" value={shipping.country} onChange={(event) => shipping.setCountry(event.target.value as Country)}>
        <option value="GR">{c('gr')}</option><option value="CY">{c('cy')}</option>
      </select></label>
      {shipping.country === 'GR' && <label className="checkbox-line"><input type="checkbox" checked={shipping.pieria} onChange={(event) => shipping.setPieria(event.target.checked)} />{c('pieria')}</label>}
    </div>
  </section>
}

function Summary({ shipping, checkout = false, placing = false }: { shipping: Shipping; checkout?: boolean; placing?: boolean }) {
  const { c, t } = useCopy()
  const { items } = useCart()
  const { format, totals, context } = usePricing()
  const total = totals(items, { methodId: shipping.methodId, isPieria: shipping.pieria })
  const threshold = SHIPPING_METHODS.find(({ id }) => id === 'courier-gr')!.freeAboveGrossCents!
  const remaining = Math.max(0, threshold - total.grossSubtotalCents)
  const params = new URLSearchParams({ delivery: shipping.methodId, ...(shipping.pieria ? { pieria: '1' } : {}) })
  return <aside className="surface summary">
    <h2>{c('summary')}</h2>
    {shipping.methodId === 'courier-gr' && <div className="shipping-progress">
      <p>{remaining ? format(remaining) + ' ' + c('remaining') : c('free')}</p>
      <progress aria-label={c('threshold')} max={threshold} value={threshold - remaining} />
    </div>}
    <dl>
      <div><dt>{t('subtotal')} <small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></dt><dd data-testid={TID.cartSubtotal} data-cents={total.subtotalCents}>{format(total.subtotalCents)}</dd></div>
      <div><dt>{t('shipping')}</dt><dd>{format(total.shippingCents)}</dd></div>
      <div><dt>{c('netTotal')}</dt><dd>{format(total.netTotalCents)}</dd></div>
      <div><dt>{t('vat')}</dt><dd>{format(total.vatCents)}</dd></div>
      <div className="payable"><dt>{c('payable')}</dt><dd data-testid={TID.cartTotal} data-cents={total.totalCents}>{format(total.totalCents)}</dd></div>
    </dl>
    {checkout
      ? <button className="btn primary" type="submit" form="c03-checkout" data-testid={TID.checkoutSubmit} disabled={placing} aria-busy={placing}>
        {c(placing ? 'placingOrder' : 'placeOrder')} {!placing && <ArrowRight size={17} aria-hidden />}
      </button>
      : <Link className="btn primary" href={routes.checkout + '?' + params} data-testid={TID.cartCheckout}>{t('checkout')} <ArrowRight size={17} aria-hidden /></Link>}
  </aside>
}

export function Cart() {
  const { c, t, locale } = useCopy()
  const { items, setQty, remove } = useCart()
  const { linePrice, format } = usePricing()
  const shipping = useShipping()
  return <div className="wrap page-space">
    <Crumbs current={t('cart')} /><h1>{t('cart')}</h1>
    {items.length > 0 ? <div className="commerce-grid"><div className="commerce-stack">
      <div className="surface cart-lines">
        {items.map(({ product, sku, qty }) => {
          const line = linePrice(product, qty)
          return <article className="cart-line" key={sku} data-testid={TID.cartLine} data-sku={sku} data-cents={line.displayedCents}>
            <Image className="line-image" src={product.images[0]} alt="" width={92} height={92} sizes="92px" />
            <div className="line-title"><Link href={productUrl(product)}>{product.title[locale]}</Link><small>{sku} · {format(line.unitCents)} / {t('unit')}</small><Stock product={product} /></div>
            <Quantity qty={qty} max={maxQuantity(product)} onChange={(value) => setQty(sku, value)} />
            <strong className="price">{format(line.displayedCents)}</strong>
            <button type="button" className="icon-btn" data-testid={TID.cartLineRemove} aria-label={t('remove') + ' · ' + sku} onClick={() => remove(sku)}><Trash2 size={18} aria-hidden /></button>
          </article>
        })}
      </div>
      <Delivery shipping={shipping} />
      <Link className="btn" href={routes.search()}>{c('continue')}</Link>
    </div><Summary shipping={shipping} /></div> : <Empty title={t('emptyCart')} testId={TID.cartEmpty} />}
  </div>
}

const fields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'] as const
const inputTypes = { email: 'email', phone: 'tel' }

export function Checkout() {
  const params = useSearchParams()
  const { c, t, locale } = useCopy()
  const { items } = useCart()
  const { audience } = useAuth()
  const { draft, updateDraft } = useCheckoutDraft()
  const { placeOrder } = useOrders()
  const router = useRouter()
  const shipping = useShipping({ method: params.get('delivery'), pieria: params.get('pieria') === '1' })
  const [submitted, setSubmitted] = useState(false)
  const [orderError, setOrderError] = useState(false)
  const [placing, setPlacing] = useState(false)
  const errorSummary = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const details = { ...draft, country: shipping.country }
  const errors = submitted ? validateCheckout(details, locale, audience) : {}
  const hasErrors = Object.keys(errors).length > 0 || orderError

  function sample() {
    const greek = locale === 'el'
    updateDraft({
      firstName: greek ? 'Όνομα' : 'Demo', lastName: greek ? 'Δείγματος' : 'Sample',
      email: 'demo@example.test', phone: shipping.country === 'GR' ? '2351000000' : '22000000',
      address: greek ? 'Οδός Δείγματος 1' : '1 Sample Street',
      city: shipping.country === 'GR' ? (greek ? 'Κατερίνη' : 'Katerini') : (greek ? 'Λευκωσία' : 'Nicosia'),
      postalCode: shipping.country === 'GR' ? '60100' : '1010', ...(draft.invoice ? { vatNumber: '000000000' } : {}),
    })
  }
  function focusErrors() {
    requestAnimationFrame(() => errorSummary.current?.focus())
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    setSubmitted(true)
    setOrderError(false)
    if (Object.keys(validateCheckout(details, locale, audience)).length) {
      focusErrors()
      return
    }
    inFlight.current = true
    setPlacing(true)
    try {
      const order = placeOrder({ methodId: shipping.methodId, isPieria: shipping.pieria })
      router.push(routes.order(order.id))
    } catch {
      inFlight.current = false
      setPlacing(false)
      setOrderError(true)
      focusErrors()
    }
  }
  function field(key: typeof fields[number] | 'vatNumber') {
    const id = 'c03-' + key
    return <label key={key} htmlFor={id} className={key === 'address' ? 'wide' : undefined}>
      {c(key)}
      <input id={id} required aria-invalid={errors[key] ? true : undefined} aria-describedby={errors[key] ? id + '-error' : undefined}
        name={key} type={key in inputTypes ? inputTypes[key as keyof typeof inputTypes] : 'text'} autoComplete="off"
        value={draft[key]} onChange={(event) => updateDraft({ [key]: event.target.value })} />
      {errors[key] && <small className="field-error" id={id + '-error'}>{errors[key]}</small>}
    </label>
  }
  return <div className="wrap page-space"><Crumbs current={t('checkout')} parent={{ href: routes.cart, name: t('cart') }} /><h1>{t('checkout')}</h1>
    {items.length > 0 ? <div className="commerce-grid">
      <form className="commerce-stack" id="c03-checkout" data-testid={TID.checkoutForm} noValidate onSubmit={submit}>
        <section className="surface checkout-fields">
          <div className="section-head"><h2>{c('details')}</h2><button className="btn" type="button" onClick={sample}>{c('sampleDetails')}</button></div>
          <p className="muted">{t('simulated')}</p>
          {hasErrors && <div className="error-box" ref={errorSummary} tabIndex={-1} role="alert" data-testid={TID.checkoutErrorSummary}>
            <strong>{c(orderError ? 'adjusted' : 'checkoutError')}</strong>
            {Object.keys(errors).length > 0 && <ul>{Object.entries(errors).map(([key, message]) => <li key={key}><a href={'#c03-' + key}>{key === 'paymentMethod' ? c('payment') : key === 'country' ? c('destination') : c(key as keyof CheckoutDraft & Parameters<typeof c>[0])} · {message}</a></li>)}</ul>}
          </div>}
          <div className="form-grid">{fields.map(field)}</div>
          <label className="checkbox-line"><input type="checkbox" checked={draft.invoice} onChange={(event) => updateDraft({ invoice: event.target.checked })} />{c('invoice')}</label>
          {draft.invoice && field('vatNumber')}
        </section>
        <Delivery shipping={shipping} />
        <section className="surface checkout-fields"><h2>{c('payment')}</h2>
          <label><span className="sr-only">{c('payment')}</span>
            <select id="c03-paymentMethod" name="paymentMethod" value={draft.paymentMethod} onChange={(event) => updateDraft({ paymentMethod: event.target.value as CheckoutDraft['paymentMethod'] })}>
              {paymentMethods(audience).map((method) => <option key={method.id} value={method.id}>{method.label[locale]}</option>)}
            </select>
          </label>
        </section>
      </form><Summary shipping={shipping} checkout placing={placing} />
    </div> : <Empty title={t('emptyCart')} testId={TID.cartEmpty} />}
  </div>
}

export function Confirmation() {
  const { c, t, locale } = useCopy()
  const id = useSearchParams().get('id')
  const { orders } = useOrders()
  const { format } = usePricing()
  const order = orders.find((entry) => entry.id === id)
  const shipping = SHIPPING_METHODS.find((item) => item.id === order?.shippingMethod)
  return <div className="wrap page-space">
    {order ? <section className="surface confirmation" data-testid={TID.orderConfirmation}>
      <CircleCheck size={44} aria-hidden /><h1>{c('orderDone')}</h1>
      <p data-testid={TID.orderNumber}>{order.id}</p>
      {shipping && <p>{shipping.name[locale]}</p>}
      <p>{c('payable')} <strong>{format(order.totalCents)}</strong></p><p>{t('simulated')}</p>
      <Link className="btn primary" href={routes.search()}>{c('continue')}</Link>
    </section> : <Empty title={c('orderMissing')} />}
  </div>
}
