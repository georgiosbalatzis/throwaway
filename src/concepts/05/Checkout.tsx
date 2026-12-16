'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { paymentMethods, validateCheckout, type CheckoutDraft, type PaymentMethod } from '@/shared/domain/checkout'
import { useAuth, useCart, useCheckoutDraft, useConceptPreview, useOrders, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { EmptyCart } from './Cart'
import { CountryInput, Shipping, Totals, useDelivery } from './Delivery'
import { Icon, PageTitle, previewHref, routes, StoreLink, useCopy } from './core'

const fields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'] as const
const inputTypes = { email: 'email', phone: 'tel' } as const
const samples = {
  firstName: 'Δείγμα', lastName: 'Δοκιμής', email: 'retail@example.test', phone: '6900000000',
  address: 'Οδός Δείγματος 1', city: 'Κατερίνη', postalCode: '60100', vatNumber: '000000000',
}

export default function Checkout() {
  const { t, w, locale } = useCopy()
  const { account, audience } = useAuth()
  const { draft, updateDraft } = useCheckoutDraft()
  const { items } = useCart()
  const { state, update, delivery } = useDelivery()
  const { placeOrder } = useOrders()
  const preview = useConceptPreview()
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [failed, setFailed] = useState(false)
  const [savedAddress, setSavedAddress] = useState('')
  const summary = useRef<HTMLDivElement>(null)
  const errors = submitted ? validateCheckout(draft, locale, audience) : {}
  const hasErrors = Object.keys(errors).length > 0
  useEffect(() => { if (hasErrors || failed) summary.current?.focus() }, [hasErrors, failed])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validateCheckout(draft, locale, audience)).length) { summary.current?.focus(); return }
    if (!items.length) return
    try {
      const order = placeOrder(delivery)
      update({ po: '', orderRefs: { ...state.orderRefs, [order.id]: state.po } })
      router.push(previewHref(routes.order(order.id), preview))
    } catch { setFailed(true) }
  }
  function input(name: typeof fields[number] | 'vatNumber') {
    return <label key={name}>{w(name)}<input required name={name} id={'checkout-' + name}
      type={name in inputTypes ? inputTypes[name as keyof typeof inputTypes] : 'text'}
      inputMode={name === 'postalCode' || name === 'vatNumber' ? 'numeric' : undefined}
      aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? 'checkout-' + name + '-error' : undefined}
      value={draft[name]} maxLength={160} onChange={(event) => { setSavedAddress(''); updateDraft({ [name]: event.target.value }) }} />
      {errors[name] && <small id={'checkout-' + name + '-error'} className="error">{errors[name]}</small>}
    </label>
  }

  return <><PageTitle title={t('checkout')}><p>{t('simulated')}</p></PageTitle>
    {!items.length ? <EmptyCart /> : <form className="purchase-layout checkout" data-testid={TID.checkoutForm} noValidate onSubmit={submit}>
      <div>
        {(hasErrors || failed) && <div ref={summary} tabIndex={-1} role="alert" className="issues" data-testid={TID.checkoutErrorSummary}>
          <strong>{w('validate')}</strong><ul>{Object.entries(errors).map(([field, error]) => <li key={field}><a href={'#checkout-' + field}>{error}</a></li>)}</ul>
        </div>}
        <div className="form-panel checkout-fields">
          <div className="section-lead"><h2>{w('delivery')}</h2><button className="quiet" type="button" onClick={() => {
            updateDraft({ ...samples, ...(draft.country === 'CY' && { phone: '99000000', city: locale === 'el' ? 'Λευκωσία' : 'Nicosia', postalCode: '1010' }) })
            setSavedAddress('')
          }}>{w('fillDemo')}</button></div>
          {account && <label>{w('addressBook')}<select value={savedAddress} onChange={(event) => {
            setSavedAddress(event.target.value)
            const address = account.addresses.find(({ id }) => id === event.target.value)
            if (address) updateDraft({ address: address.address, city: address.city, postalCode: address.postalCode, country: address.country as CheckoutDraft['country'] })
          }}><option value="">{w('manualAddress')}</option>{account.addresses.map((entry) => <option value={entry.id} key={entry.id}>{entry.label[locale]} · {entry.address}</option>)}</select></label>}
          <div className="field-grid">{fields.map(input)}<CountryInput value={draft.country} onChange={(country) => { setSavedAddress(''); updateDraft({ country }) }} /></div>
          {account && <label>{w('po')}<input maxLength={60} value={state.po} onChange={(event) => update({ po: event.target.value })} /></label>}
          <label className="check"><input type="checkbox" checked={draft.invoice} onChange={(event) => updateDraft({ invoice: event.target.checked })} />{w('invoice')}</label>
          {draft.invoice && input('vatNumber')}
          <label>{w('payment')}<select name="paymentMethod" value={draft.paymentMethod} onChange={(event) => updateDraft({ paymentMethod: event.target.value as PaymentMethod })}>
            {paymentMethods(audience).map((method) => <option value={method.id} key={method.id}>{method.label[locale]}</option>)}
          </select></label>
        </div>
        <Shipping items={items} />
      </div>
      <Totals items={items}><button type="submit" className="button accent" data-testid={TID.checkoutSubmit}>{w('submitOrder')}</button></Totals>
    </form>}
  </>
}

export function Confirmation() {
  const params = useSearchParams()
  const { orders, previousOrders } = useOrders()
  const { format } = usePricing()
  const { t, w, locale } = useCopy()
  const { state } = useDelivery()
  const id = params.get('id')
  const order = [...orders, ...previousOrders].find((entry) => entry.id === id)
  if (!order) return <><PageTitle title={w('orders')} /><div className="empty"><p>{w('orderMissing')}</p><StoreLink className="button" href={routes.account}>{w('account')}</StoreLink></div></>
  return <section className="confirmation" data-testid={TID.orderConfirmation}>
    <span className="symbol"><Icon name="box" /></span><h1>{w('orderDone')}</h1>
    <strong data-testid={TID.orderNumber}>{order.id}</strong><p>{w('orderDemo')}</p>
    {state.orderRefs[order.id] && <p>{w('po')} · {state.orderRefs[order.id]}</p>}
    <ul className="fit-list">{order.lines.map(({ sku, qty }) => <li key={sku}>{qty} × {PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}</li>)}</ul>
    <p>{t('total')} <strong>{format(order.totalCents)}</strong></p><StoreLink className="button" href={routes.search()}>{w('catalog')} <Icon name="arrow" /></StoreLink>
  </section>
}
