'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { COMMERCE, formatDate } from '@/shared/i18n'
import { useAuth, useCart, useOrders, usePricing, useQuotes, useSavedLists, useVehicle } from '@/shared/state'
import type { CartLine, Localized } from '@/shared/domain/types'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { GarageSelector, vehicleLabel } from './Garage'
import { QuoteForm } from './QuoteForm'
import { useT } from './hooks'

const R = conceptRoutes('04')
const STATUS: Record<string, 'stDelivered' | 'stShipped' | 'stProcessing' | 'stCancelled'> = {
  delivered: 'stDelivered', shipped: 'stShipped', processing: 'stProcessing', cancelled: 'stCancelled',
}
const QSTATUS = { pending: 'qPending', in_review: 'qReview', quoted: 'qQuoted' } as const

function lineSummary(lines: CartLine[], locale: 'el' | 'en') {
  return lines.map(({ sku, qty }) => `${qty} × ${PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}`).join(' · ')
}

export function AccountView() {
  const { t, locale } = useT()
  const { isPro, account, loginAsDemoPro, logout } = useAuth()
  const pricing = usePricing()
  const { orders, previousOrders, repeat } = useOrders()
  const { quotes } = useQuotes()
  const lists = useSavedLists()
  const cart = useCart()
  const { vehicleId, clearVehicle } = useVehicle()
  const [feedback, setFeedback] = useState<{ list: Localized } | { added: number; skipped: number }>()
  const message = feedback && ('list' in feedback
    ? t('listAdded').replace('{name}', feedback.list[locale])
    : `${t('repeated').replace('{n}', String(feedback.added))}${feedback.skipped ? ` ${t('skipped').replace('{n}', String(feedback.skipped))}` : ''}`)
  const [rfq, setRfq] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(false)
  const editVehicle = useRef<HTMLButtonElement>(null)
  const info = vehicleLabel(vehicleId)

  if (!isPro || !account) {
    return (
      <div className="c4-account-guest">
        <div className="c4-wrap">
          <h1 className="c4-h1">{t('account')}</h1>
          <div className="c4-duo">
            <section className="c4-duo-a" aria-labelledby="c4-ret-h">
              <h2 id="c4-ret-h" className="c4-h2">{t('retailTitle')}</h2>
              <p>{t('retailText')}</p>
              <ul className="c4-ticks"><li>{t('retail1')}</li><li>{t('retail2')}</li><li>{t('retail3')}</li></ul>
              {orders.length > 0 && <p className="c4-small">{t('guestOrders').replace('{n}', String(orders.length))}</p>}
              <Link href={R.home} className="c4-btn c4-btn-ghost"><span>{t('startShopping')}</span></Link>
            </section>
            <section className="c4-duo-b" aria-labelledby="c4-pro-h">
              <h2 id="c4-pro-h" className="c4-h2">{COMMERCE.proAccount[locale]}</h2>
              <p>{t('proText')}</p>
              <ul className="c4-ticks"><li>{t('pro1')}</li><li>{t('pro2')}</li><li>{t('pro3')}</li><li>{t('pro4')}</li></ul>
              <button type="button" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.proLogin} onClick={loginAsDemoPro}><span>{t('proLogin')}</span></button>
              <p className="c4-small">{t('proLoginNote')}</p>
            </section>
          </div>
          {orders.length > 0 && <GuestOrders />}
        </div>
      </div>
    )
  }

  const credit = account.creditLimitCents - account.creditUsedCents
  return (
    <div className="c4-account">
      <div className="c4-acc-head">
        <div className="c4-wrap c4-acc-head-in">
          <div>
            <p className="c4-acc-tag">{COMMERCE.proAccount[locale]} · {t('sample')}</p>
            <h1 className="c4-h1 is-light" data-testid={TID.accountCompany}>{account.company}</h1>
            <p className="c4-acc-sub">{account.tier.name[locale]} · {t('vatShort')} {account.vatNumber}</p>
          </div>
          <dl className="c4-acc-stats">
            <div><dt>{t('creditLeft')}</dt><dd>{pricing.format(credit)}</dd></div>
            <div><dt>{t('creditTerms')}</dt><dd>{account.creditTermsDays} {t('days')}</dd></div>
            <div><dt>{t('garage')}</dt><dd>{info ? `${info.make} ${info.model}` : '—'}</dd></div>
          </dl>
          <div className="c4-acc-actions">
            <Link href={R.quickOrder} className="c4-btn c4-btn-red"><span>{COMMERCE.quickOrder[locale]}</span></Link>
            <button type="button" className="c4-btn c4-btn-ghost is-light" data-testid={TID.proLogout} onClick={logout}><span>{t('proLogout')}</span></button>
          </div>
        </div>
      </div>

      <div className="c4-wrap c4-acc-body">
        <p role="status" className="c4-notice is-ok" hidden={!message}>{message} {message && <Link href={R.cart}>{t('viewCart')}</Link>}</p>

        <div className="c4-garage-workspace">
          <section aria-labelledby="c4-gar-h" className="c4-garage-bay">
            <h2 id="c4-gar-h" className="c4-h2">{t('garagePlates')}</h2>
            {info ? (
              <div className="c4-vplate">
                <span className="c4-vplate-k">{t('activeVehicle')}</span>
                <b>{info.make} {info.model}</b>
                <span>{info.engine} · {info.years[0]}–{info.years[1]}</span>
              </div>
            ) : <p className="c4-plate-empty">{t('garagePlateEmpty')}</p>}
            <div className="c4-garage-actions">
              <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" aria-expanded={editingVehicle} ref={editVehicle}
                aria-controls="c4-account-vehicle" onClick={() => setEditingVehicle(!editingVehicle)}>
                <span>{info ? t('changeVehicle') : t('garageHome')}</span>
              </button>
              {info && <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => { clearVehicle(); editVehicle.current?.focus() }}><span>{t('removeVehicle')}</span></button>}
            </div>
            <div id="c4-account-vehicle" hidden={!editingVehicle}>
              {editingVehicle && <GarageSelector headingId="c4-gar-h" />}
            </div>
          </section>

          <section aria-labelledby="c4-list-h" className="c4-kit-bay">
            <h2 id="c4-list-h" className="c4-h2">{t('kitHistory')}</h2>
            {lists.lists.length === 0 && <p className="c4-small">{t('noLists')}</p>}
            <ul className="c4-rows c4-kitcards">
              {lists.lists.map((list) => (
                <li key={list.id} className="c4-row" data-testid={TID.savedList}>
                  <h3>{list.name[locale]}</h3>
                  <ul className="c4-kit-parts">
                    {list.lines.map(({ sku, qty }) => (
                      <li key={sku}><b>{qty}×</b><span>{PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}</span></li>
                    ))}
                  </ul>
                  <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => { lists.addToCart(list.id); setFeedback({ list: list.name }) }}><span>{t('addList')}</span></button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="c4-ord-h" className="c4-block">
          <h2 id="c4-ord-h" className="c4-h2">{t('pitBoard')}</h2>
          <ul className="c4-rows c4-board" data-testid={TID.accountOrders}>
            {[...orders, ...previousOrders].map((order) => (
              <li key={order.id} className="c4-row c4-board-row">
                <p className="c4-board-id"><b>{order.id}</b><span>{formatDate(order.date, locale)}</span></p>
                <p className={`c4-status c4-board-status is-${order.status}`}><i aria-hidden="true" />{t(STATUS[order.status])}</p>
                <p className="c4-small c4-board-lines">{lineSummary(order.lines, locale)}</p>
                <p className="c4-row-sum">{pricing.format(order.totalCents)}</p>
                <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" data-testid={TID.repeatOrder} data-order-id={order.id} disabled={order.status === 'cancelled'}
                  onClick={() => {
                    const result = repeat(order)
                    setFeedback({ added: result.lines.length, skipped: result.skipped.length })
                  }}><span>{t('repeat')}</span></button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="c4-q-h" className="c4-block">
          <h2 id="c4-q-h" className="c4-h2">{t('quotes')}</h2>
          {quotes.length === 0 && <p className="c4-small">{t('noQuotes')}</p>}
          <ul className="c4-rows">
            {quotes.map((quote) => (
              <li key={quote.id} className="c4-row">
                <div className="c4-row-main"><p><b>{quote.id}</b> · {formatDate(quote.date, locale)} · {t(QSTATUS[quote.status])}</p><p className="c4-small">{lineSummary(quote.lines, locale)}</p></div>
              </li>
            ))}
          </ul>
          <button type="button" className="c4-btn c4-btn-red" data-testid={TID.quoteRequest} aria-expanded={rfq} onClick={() => setRfq(!rfq)}><span>{t('newQuote')}</span></button>
          {rfq && <div className="c4-quote"><QuoteForm lines={cart.cart.map(({ sku, qty }) => ({ sku, qty }))} /></div>}
        </section>
        <section aria-labelledby="c4-inv-h" className="c4-block">
          <h2 id="c4-inv-h" className="c4-h2">{t('invoices')}</h2>
          <p className="c4-small">{t('invoiceNote')}</p>
          <ul className="c4-rows c4-ledger">
            {account.invoices.map((invoice) => (
              <li key={invoice.number} className="c4-row" data-testid={TID.invoiceRow}>
                <div className="c4-row-main"><p><b>{invoice.number}</b> <span className="c4-sample">{t('sampleStamp')}</span></p><p className="c4-small">{formatDate(invoice.date, locale)} · {invoice.orderId}</p></div>
                <p className="c4-row-sum">{pricing.format(invoice.totalCents)}</p>
              </li>
            ))}
          </ul>
        </section>

      </div>
    </div>
  )
}

function GuestOrders() {
  const { t, locale } = useT()
  const { orders } = useOrders()
  const pricing = usePricing()
  return (
    <section aria-labelledby="c4-go-h" className="c4-block">
      <h2 id="c4-go-h" className="c4-h2">{t('orders')}</h2>
      <ul className="c4-rows" data-testid={TID.accountOrders}>
        {orders.map((order) => (
          <li key={order.id} className="c4-row"><div className="c4-row-main"><p><b>{order.id}</b> · {formatDate(order.date, locale)}</p></div><p className="c4-row-sum">{pricing.format(order.totalCents)}</p></li>
        ))}
      </ul>
    </section>
  )
}
