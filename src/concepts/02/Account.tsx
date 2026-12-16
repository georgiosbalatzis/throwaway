'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BRAND } from '@/shared/config/brand'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { formatDate } from '@/shared/i18n'
import { useAuth, useCart, useOrders, useQuotes, useSavedLists, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { ActionLink, Modal, Page, Photo, Price, ProductCard, routes } from './ui'
import { QuoteForm } from './Forms'

export function Account() {
  const { c, t, locale } = useCopy()
  const auth = useAuth()
  const cart = useCart()
  const { orders, previousOrders, repeat } = useOrders()
  const { quotes } = useQuotes()
  const { lists, save, remove, addToCart } = useSavedLists()
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [feedback, setFeedback] = useState<'added' | 'adjusted' | 'saved' | null>(null)
  const { account } = auth
  if (!account) return <Page title={t('proAccount')}>
    <div className="account-login">
      <div>
        <p>{c('proIntro')}</p>
        <p>{t('simulated')}</p>
        <button className="button primary" type="button" data-testid={TID.proLogin} onClick={auth.loginAsDemoPro}>{c('login')}</button>
      </div>
      <div className="account-photo"><Photo name="dusk-workshop" sizes="(max-width: 760px) 100vw, 48vw" /></div>
    </div>
    {orders.length > 0 && <section className="account-section"><h2>{c('orders')}</h2><ul className="account-rows">
      {orders.map((order) => <li key={order.id}><Link className="text-link" href={routes.order(order.id)}>{order.id}</Link><Price cents={order.totalCents} /></li>)}
    </ul></section>}
  </Page>
  return <div className="account">
    <div className="account-banner">
      <div className="frame">
        <p>{c('accountSample')}</p>
        <h1 data-testid={TID.accountCompany}>{account.company}</h1>
        <p>{account.tier.name[locale]} / {locale === 'el' ? BRAND.city : BRAND.cityEn}</p>
        <div className="account-actions">
          <ActionLink href={routes.quickOrder} testId={TID.quickOrderLink}>{t('quickOrder')}</ActionLink>
          <button className="text-link" type="button" data-testid={TID.proLogout} onClick={auth.logout}>{c('logout')}</button>
        </div>
      </div>
    </div>
    <div className="frame account-flow">
      {(() => {
        const latest = [...orders, ...previousOrders][0]
        return latest && <section className="last-order">
          <p className="muted">{c('lastOrder')}</p>
          <div className="last-order-row">
            <div><Link className="last-order-id" href={routes.order(latest.id)}>{latest.id}</Link><small>{formatDate(latest.date, locale)} / {c(latest.status)}</small></div>
            <Price cents={latest.totalCents} />
            <button type="button" className="button primary" aria-label={`${c('repeat')} ${latest.id}`} onClick={() => {
              const result = repeat(latest)
              setFeedback(result.adjusted.length || result.skipped.length ? 'adjusted' : 'added')
            }}>{c('repeat')}</button>
          </div>
        </section>
      })()}
      <p role="status" className="feedback" hidden={!feedback}>{feedback && c(feedback)} {feedback && feedback !== 'saved' && <Link className="text-link" href={routes.cart}>{c('viewCart')}</Link>}</p>
      <section className="account-section">
        <h2>{c('lists')}</h2>
        <ul className="account-rows lists list-cards">
          {lists.map((list) => <li key={list.id} data-testid={TID.savedList}>
            <details><summary>{list.name[locale]}</summary>
              <ul>{list.lines.map(({ sku, qty }) => <li key={sku}>{qty} × <Link className="text-link" href={routes.product(PRODUCT_BY_SKU.get(sku)?.slug ?? sku)}>{PRODUCT_BY_SKU.get(sku)?.title[locale] ?? sku}</Link></li>)}</ul>
            </details>
            <button type="button" className="button secondary" onClick={() => { addToCart(list.id); setFeedback('added') }}>{c('addList')}</button>
            <button type="button" className="text-link" onClick={() => remove(list.id)}>{t('remove')}</button>
          </li>)}
        </ul>
        {cart.cart.length > 0 && <form className="form-stack" onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = String(data.get('listName') ?? '').trim()
          if (!name) return
          save({ id: crypto.randomUUID(), name: { el: name, en: name }, lines: cart.cart })
          setFeedback('saved')
          event.currentTarget.reset()
        }}>
          <label>{c('listName')}<input name="listName" maxLength={80} required /></label>
          <button type="submit" className="button secondary">{c('saveList')}</button>
        </form>}
      </section>
      <section className="account-section" data-testid={TID.accountOrders}>
        <h2>{c('history')}</h2>
        <ul className="account-rows">
          {[...orders, ...previousOrders].map((order) => <li key={order.id}>
            <div><Link className="text-link" href={routes.order(order.id)}>{order.id}</Link><small>{formatDate(order.date, locale)} / {c(order.status)}</small></div>
            <Price cents={order.totalCents} />
            <button type="button" className="button secondary" aria-label={`${c('repeat')} ${order.id}`}
              data-testid={TID.repeatOrder} data-order-id={order.id} onClick={() => {
              const result = repeat(order)
              setFeedback(result.adjusted.length || result.skipped.length ? 'adjusted' : 'added')
            }}>{c('repeat')}</button>
          </li>)}
        </ul>
      </section>
      <div className="paperwork">
        <section className="account-section"><h2>{c('invoices')}</h2>
          <ul className="account-rows invoices">
            {account.invoices.map((invoice) => <li key={invoice.number} data-testid={TID.invoiceRow}>
              <div><strong>{invoice.number}</strong><small>{formatDate(invoice.date, locale)} / {c('sample')}</small></div>
              <Price cents={invoice.totalCents} />
            </li>)}
          </ul>
        </section>
        <section className="account-section"><h2>{c('quotes')}</h2>
          <ul className="account-rows">
            {quotes.map((quote) => <li key={quote.id}><span>{quote.id}</span><small>{c(quote.status)}</small></li>)}
          </ul>
          <div className="advisor">
            <p>{c('advisorText')}</p>
            <button type="button" className="button primary" data-testid={TID.quoteRequest} onClick={() => setQuoteOpen(true)}>{t('requestQuote')}</button>
          </div>
        </section>
      </div>
    </div>
    {quoteOpen && <Modal title={t('requestQuote')} className="side-sheet" onClose={() => setQuoteOpen(false)}><QuoteForm lines={cart.cart} /></Modal>}
  </div>
}

export function Favorites() {
  const { c, t } = useCopy()
  const wishlist = useWishlist()
  return <Page title={t('favorites')}>
    {wishlist.products.length ? <div className="product-grid" data-testid={TID.favoritesList}>
      {wishlist.products.map((product) => <ProductCard key={product.sku} product={product} favorite>
        <button type="button" className="text-link" onClick={() => wishlist.remove(product.sku)}>{t('remove')}</button>
      </ProductCard>)}
    </div> : <div className="empty" data-testid={TID.favoritesEmpty}><h2>{c('emptyFavorites')}</h2><ActionLink href={routes.search()}>{c('browse')}</ActionLink></div>}
  </Page>
}
