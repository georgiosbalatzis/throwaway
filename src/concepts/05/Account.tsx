'use client'

import { useState } from 'react'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { formatDate } from '@/shared/i18n'
import { maxQuantity } from '@/shared/domain/cart'
import type { CartLine } from '@/shared/domain/types'
import { useAuth, useCart, useOrders, usePricing, useQuotes, useSavedLists, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { both } from './copy'
import { Icon, PageTitle, routes, StoreLink, useCopy, VehiclePicker } from './core'
import { MessageForm } from './MessageForm'
import { useDelivery } from './Delivery'

function Lines({ lines }: { lines: CartLine[] }) {
  const { locale } = useCopy()
  return <ul className="fit-list">{lines.map(({ sku, qty }) => <li key={sku}>{qty} × <StoreLink href={routes.product(PRODUCT_BY_SKU.get(sku)?.slug ?? sku)}>{PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}</StoreLink> <small>{sku}</small></li>)}</ul>
}

function AccountOrders() {
  const { w, locale, t } = useCopy()
  const { orders, previousOrders, repeat } = useOrders()
  const { format } = usePricing()
  const { cart } = useCart()
  const [message, setMessage] = useState('')
  return <section className="account-section" id="orders" data-testid={TID.accountOrders}>
    <h2>{w('orders')}</h2>
    <ul className="account-table"><li className="table-head" aria-hidden="true"><span>{w('orders')}</span><span>{w('date')}</span><span>{w('status')}</span><span>{w('total')}</span><span /></li>{[...orders, ...previousOrders].map((order) => <li key={order.id}>
      <StoreLink href={routes.order(order.id)}><strong>{order.id}</strong></StoreLink><span>{formatDate(order.date, locale)}</span>
      <span className="state-chip">{w(order.status)}</span><strong>{format(order.totalCents)}</strong>
      <button type="button" className="button outline" data-testid={TID.repeatOrder} data-order-id={order.id} onClick={() => {
        const result = repeat(order)
        const adjustments = new Set([...result.skipped, ...result.adjusted, ...result.lines.filter((line) => (cart.find(({ sku }) => sku === line.sku)?.qty ?? 0) + line.qty > maxQuantity(PRODUCT_BY_SKU.get(line.sku)!))].map(({ sku }) => sku))
        setMessage(adjustments.size ? w('repeatDone') + ' ' + w('adjustments') + ' · ' + adjustments.size : w('repeatDone'))
      }}>{w('repeat')}</button>
    </li>)}</ul>
    {message && <p role="status" className="feedback">{message} <StoreLink href={routes.cart}>{t('cart')}</StoreLink></p>}
  </section>
}

function SummaryStrip() {
  const { w } = useCopy()
  const { orders, previousOrders } = useOrders()
  const { lists } = useSavedLists()
  const { quotes } = useQuotes()
  const { account } = useAuth()
  const items = [
    ['orders', orders.length + previousOrders.length], ['lists', lists.length], ['invoices', account?.invoices.length ?? 0], ['quotes', quotes.length],
  ] as const
  return <ul className="summary-strip">{items.map(([key, value]) => <li key={key}><StoreLink href={routes.account + '#' + key}><strong>{value}</strong><span>{w(key)}</span></StoreLink></li>)}</ul>
}

function PurchasingLists() {
  const { locale, w, t } = useCopy()
  const { lists, save, remove, addToCart } = useSavedLists()
  const { cart } = useCart()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  return <section className="account-section" id="lists"><h2>{w('lists')}</h2>
    {!lists.length && <p>{w('listEmpty')}</p>}
    {lists.map((list) => <div data-testid={TID.savedList} className="saved-list" key={list.id}>
      <details><summary><strong>{list.name[locale]}</strong> <small>{list.lines.length} {w('lines')}</small></summary><Lines lines={list.lines} /></details>
      <div className="actions"><button type="button" className="button outline" onClick={() => {
        addToCart(list.id)
        setMessage(list.lines.some((line) => (cart.find(({ sku }) => sku === line.sku)?.qty ?? 0) + line.qty > maxQuantity(PRODUCT_BY_SKU.get(line.sku)!)) ? w('limited') : w('added'))
      }}>{t('addToCart')}</button><button type="button" className="quiet" onClick={() => remove(list.id)} aria-label={t('remove') + ' ' + list.name[locale]}><Icon name="close" /></button></div>
    </div>)}
    <form className="save-list-form" onSubmit={(event) => {
      event.preventDefault()
      if (!name.trim() || !cart.length) return
      save({ id: crypto.randomUUID(), name: both(name.trim()), lines: cart })
      setName('')
      setMessage(w('listSaved'))
    }}><label>{w('listName')}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={70} required /></label>
      <button type="submit" className="button" disabled={!cart.length || !name.trim()}>{w('createList')}</button></form>
    {message && <p role="status" className="feedback">{message}</p>}
  </section>
}

function Fleet() {
  const { w, t } = useCopy()
  const { vehicleId, setVehicle } = useVehicle()
  const { state, update } = useDelivery()
  return <section className="account-section" id="fleet"><h2>{w('fleet')}</h2>
    <VehiclePicker /><button type="button" className="button" disabled={!vehicleId || state.fleet.includes(vehicleId)} onClick={() => {
      if (vehicleId) update({ fleet: [...state.fleet, vehicleId] })
    }}>{w('fleetSave')}</button>
    {!state.fleet.length && <p>{w('fleetEmpty')}</p>}
    <ul className="fleet-list">{state.fleet.map((id) => {
      const row = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === id)
      if (!row) return null
      return <li key={id}><strong>{row.make} {row.model} · {row.label}</strong><div className="actions">
        <StoreLink className="button outline" href={routes.search()} onClick={() => setVehicle(id)}>{w('fleetUse')}</StoreLink>
        <button type="button" className="quiet" onClick={() => update({ fleet: state.fleet.filter((value) => value !== id) })} aria-label={t('remove') + ' ' + row.model}><Icon name="close" /></button>
      </div></li>
    })}</ul>
  </section>
}

export default function Account() {
  const { t, w, locale } = useCopy()
  const { account, loginAsDemoPro, logout } = useAuth()
  const { quotes } = useQuotes()
  const { cart } = useCart()
  const { format } = usePricing()
  const [showQuote, setShowQuote] = useState(false)
  if (!account) return <><PageTitle title={w('account')} />
    <div className="account-entry">
      <section><span className="symbol"><Icon name="box" /></span><h2>{t('proAccount')}</h2><p>{w('proLead')}</p><button className="button accent" type="button" data-testid={TID.proLogin} onClick={loginAsDemoPro}>{w('enter')} <Icon name="arrow" /></button></section>
      <section><span className="symbol"><Icon name="cart" /></span><h2>{w('guest')}</h2><p>{w('guestLead')}</p><StoreLink className="button outline" href={routes.search()}>{w('catalog')} <Icon name="arrow" /></StoreLink></section>
    </div>
  </>
  return <>
    <PageTitle title={w('workspace')} />
    <section className="account-banner"><div><p>{w('tradeDemo')}</p><h2 data-testid={TID.accountCompany}>{account.company}</h2><span>{account.tier.name[locale]} · {account.vatNumber}</span></div>
      <div className="actions"><StoreLink href={routes.quickOrder} className="button accent"><Icon name="bolt" />{t('quickOrder')}</StoreLink>
      <button type="button" className="button outline" data-testid={TID.proLogout} onClick={logout}>{w('exit')}</button></div>
    </section>
    <SummaryStrip />
    <div className="workspace-grid">
    <PurchasingLists /><AccountOrders />
    <section className="account-section" id="invoices"><h2>{w('invoices')}</h2>
      <ul className="account-table"><li className="table-head" aria-hidden="true"><span>{w('invoices')}</span><span>{w('date')}</span><span>{w('status')}</span><span>{w('total')}</span><span>{w('orders')}</span></li>{account.invoices.map((invoice) => <li key={invoice.number} data-testid={TID.invoiceRow}>
        <strong>{invoice.number}</strong><span>{formatDate(invoice.date, locale)}</span><span className="state-chip">{w('invoiceSample')}</span>
        <strong>{format(invoice.totalCents)}</strong><StoreLink className="text-link" href={routes.order(invoice.orderId)}>{invoice.orderId}</StoreLink>
      </li>)}</ul>
    </section>
    <section className="account-section" id="quotes"><div className="section-lead"><h2>{w('quotes')}</h2>
      <button type="button" className="button" data-testid={TID.quoteRequest} aria-expanded={showQuote} onClick={() => setShowQuote(!showQuote)}>{w('quote')}</button></div>
      {showQuote && <div className="form-panel"><p>{w('quoteLead')}</p><MessageForm quoteLines={cart} /></div>}
      {quotes.map((quote) => <details className="quote-record" key={quote.id}><summary><strong>{quote.id}</strong> · {w(quote.status)} · {formatDate(quote.date, locale)}</summary>
        <Lines lines={quote.lines} /><p>{quote.note}</p>
      </details>)}
    </section>
    <Fleet />
    </div>
  </>
}
