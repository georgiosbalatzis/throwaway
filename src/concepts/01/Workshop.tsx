'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { ArrowDownRight, ArrowRight, FileText } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { maxQuantity, cartReducer, cartCount } from '@/shared/domain/cart'
import { parseQuickOrder } from '@/shared/domain/quick-order'
import { formatDate } from '@/shared/i18n'
import { useAuth, useOrders, usePricing, useQuotes, useSavedLists, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { QuoteForm } from './Forms'
import { ButtonLink, Empty, Feedback, PageHeading, routes, useCartFeedback, useCopy } from './ui'
import type { CartLine } from '@/shared/domain/types'

export function Account() {
  const { c, t, locale } = useCopy()
  const auth = useAuth()
  const orders = useOrders()
  const lists = useSavedLists()
  const { quotes } = useQuotes()
  const pricing = usePricing()
  const { cart, feedback, report } = useCartFeedback()
  const params = useSearchParams()
  const [quoteOpen, setQuoteOpen] = useState(params.get('quote') === '1')
  const [details, setDetails] = useState<string | null>(null)
  const account = auth.account
  function reportMerge(lines: CartLine[]) {
    const added = cartCount(cartReducer(cart.cart, { type: 'merge', lines })) - cart.count
    report(`${c('addedQty')} · ${added}${added < cartCount(lines) ? ` · ${c('limited')}` : ''}`)
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    if (!name || !cart.cart.length) return
    lists.save({ id: crypto.randomUUID(), name: { el: name, en: name }, lines: cart.cart })
    event.currentTarget.reset()
    report(c('listSaved'))
  }
  return <div className="container content account">
    <PageHeading title={t('proAccount')} />
    <div className={`account-banner${account ? ' pro-banner' : ''}`}>
      <div>
        {account ? <><div className="sample">{c('sample')}</div><h2 data-testid={TID.accountCompany}>{account.company}</h2><p>{account.tier.name[locale]} · {account.vatNumber}</p></>
          : <><h2>{c('tools')}</h2><p>{c('proIntro')}</p></>}
      </div>
      {account ? <button className="btn" type="button" data-testid={TID.proLogout} onClick={auth.logout}>{c('logout')}</button>
        : <button className="btn btn-primary" type="button" data-testid={TID.proLogin} onClick={auth.loginAsDemoPro}>{c('login')} <ArrowRight size={18} /></button>}
    </div>
    {account && <nav className="account-index" aria-label={c('ledger')}>
      <ButtonLink className="btn-primary" href={routes.quickOrder} data-testid={TID.quickOrderLink}>{t('quickOrder')} <ArrowDownRight size={17} /></ButtonLink>
      {(['orders', 'lists', 'invoices', 'quotes'] as const).map((key) => <a key={key} href={`#${key}`}>{c(key)}</a>)}
    </nav>}
    <div className="account-feedback"><Feedback {...feedback} /></div>
    {(account || orders.orders.length > 0) && <section className="account-section" id="orders" data-testid={TID.accountOrders}>
      <div className="section-rule"><h2>{c('orders')}</h2></div>
      <div className="account-ledger">
        {[...orders.orders, ...orders.previousOrders].map((order) => <article className="account-row" key={order.id}>
          <div><Link href={routes.order(order.id)}><code>{order.id}</code></Link><small>{formatDate(order.date, locale)}</small></div>
          <span>{c(order.status)}</span><strong className="money">{pricing.format(order.totalCents)}</strong>
          <button type="button" className="btn" data-testid={TID.repeatOrder} data-order-id={order.id} onClick={() => { orders.repeat(order); reportMerge(order.lines) }}>{c('repeat')}</button>
        </article>)}
      </div>
    </section>}
    {account && <>
      <section className="account-section" id="lists">
        <div className="section-rule"><h2>{c('lists')}</h2></div>
        {cart.cart.length > 0 && <form className="list-create" onSubmit={save}><label>{c('listName')}<input name="name" required maxLength={70} /></label><button className="btn" type="submit">{c('saveList')}</button></form>}
        {lists.lists.map((list) => <article className="list-row" key={list.id} data-testid={TID.savedList}>
          <div><h3>{list.name[locale]}</h3><ul className="code-list">{list.lines.map(({ sku, qty }) => <li key={sku}><code>{sku}</code> × {qty}</li>)}</ul></div>
          <div><button className="btn" type="button" onClick={() => { lists.addToCart(list.id); reportMerge(list.lines) }}>{c('addList')}</button><button className="text-button" type="button" onClick={() => { lists.remove(list.id); report(c('listRemoved')) }}>{t('remove')}</button></div>
        </article>)}
      </section>
      <section className="account-section" id="invoices">
        <div className="section-rule"><h2>{c('invoices')}</h2><span className="sample">{c('sample')}</span></div>
        {account.invoices.map((invoice) => <article className="invoice-row" key={invoice.number} data-testid={TID.invoiceRow}>
          <div className="account-row"><div><code>{invoice.number}</code><small>{formatDate(invoice.date, locale)}</small></div><code>{invoice.orderId}</code><strong className="money">{pricing.format(invoice.totalCents)}</strong>
            <button type="button" className="btn" aria-expanded={details === invoice.number} onClick={() => setDetails(details === invoice.number ? null : invoice.number)}><FileText size={17} />{c('invoiceDetails')}</button>
          </div>
          {details === invoice.number && <div className="invoice-detail"><strong className="sample">{c('sample')}</strong><p>{account.company} · {account.vatNumber}</p><dl className="spec-table"><dt>{c('order')}</dt><dd><code>{invoice.orderId}</code></dd><dt>{c('payable')}</dt><dd>{pricing.format(invoice.totalCents)}</dd></dl></div>}
        </article>)}
      </section>
    </>}
    <section className="account-section" id="quotes">
      <div className="section-rule" id="quote"><h2>{c('quotes')}</h2>
        <button className="btn" type="button" data-testid={TID.quoteRequest} aria-controls="c01-account-quote" aria-expanded={quoteOpen} onClick={() => setQuoteOpen(!quoteOpen)}>{t('requestQuote')}</button>
      </div>
      <div id="c01-account-quote" hidden={!quoteOpen}><QuoteForm /></div>
      {quotes.map((quote) => <article className="quote-row" key={quote.id}><code>{quote.id}</code><span>{formatDate(quote.date, locale)}</span><span>{c(quote.status)}</span></article>)}
    </section>
  </div>
}

export function QuickOrder() {
  const { c, t, locale } = useCopy()
  const { isPro } = useAuth()
  const { cart, feedback, report } = useCartFeedback()
  const pricing = usePricing()
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<ReturnType<typeof parseQuickOrder> | null>(null)
  const [added, setAdded] = useState(false)
  const example = PRODUCT_BY_SKU.values().next().value
  return <div className="container content">
    <PageHeading title={t('quickOrder')}><p>{c('pasteHint')}</p></PageHeading>
    {!isPro && <ButtonLink className="quick-pro" href={routes.account}>{t('proAccount')} <ArrowRight size={17} /></ButtonLink>}
    <form className="quick-form" onSubmit={(event) => {
      event.preventDefault()
      setAdded(false)
      report('')
      setParsed(parseQuickOrder(text))
    }}>
      <label>{c('paste')}<textarea className="quick-input" data-testid={TID.quickOrderInput} rows={7} value={text} placeholder={example ? `${example.sku} 2\n${example.manufacturerRef};3` : undefined}
        onChange={(event) => { setText(event.target.value); setParsed(null); setAdded(false); report('') }} /></label>
      <button className="btn btn-primary" type="submit" data-testid={TID.quickOrderParse}>{c('parse')} <ArrowRight size={17} /></button>
    </form>
    {parsed && <section className="account-section" aria-label={c('orderSheet')}>
      {parsed.lines.length > 0 && <div className="account-ledger">
        <div className="quick-row ledger-head" aria-hidden="true"><span>SKU</span><span>{c('product')}</span><span>{t('quantity')}</span><span>{t('total')}</span></div>
        {parsed.lines.map(({ sku, qty, product }) => <article className="quick-row" key={sku} data-testid={TID.quickOrderLine} data-sku={sku}>
          <code>{sku}</code><Link href={routes.product(product.slug)}>{product.title[locale]}</Link><span>{qty} {t('unit')}</span><strong className="money">{pricing.format(pricing.linePrice(product, qty).displayedCents)}</strong>
        </article>)}
      </div>}
      <div role="status">{parsed.issues.map(({ row, code, reason, max }) => <p className="field-error" data-testid={TID.quickOrderError} key={row}>
        {row} · <code>{code}</code> · {c(reason === 'quantity' ? 'quantityError' : reason === 'stock' ? 'stockError' : 'unknown')}{max ? ` (≤ ${max})` : ''}
      </p>)}{!parsed.lines.length && !parsed.issues.length && <p data-testid={TID.quickOrderError}>{c('quickEmpty')}</p>}</div>
      {parsed.lines.length > 0 && <button className="btn btn-primary" type="button" disabled={added} data-testid={TID.quickOrderAddAll} onClick={() => {
        const lines = parsed.lines.map(({ sku, qty, product }) => ({
          sku, qty: Math.min(qty, Math.max(0, maxQuantity(product) - (cart.cart.find((line) => line.sku === sku)?.qty ?? 0))),
        }))
        cart.merge(lines)
        setAdded(true)
        report(`${c('addedQty')} · ${cartCount(lines)}${cartCount(lines) < cartCount(parsed.lines) ? ` · ${c('limited')}` : ''}`)
      }}>{c('addAll')}</button>}
      <Feedback {...feedback} />
      {added && <ButtonLink href={routes.cart}>{t('cart')} <ArrowRight size={17} /></ButtonLink>}
    </section>}
  </div>
}

export function Favorites() {
  const { c, t, locale } = useCopy()
  const favorites = useWishlist()
  const pricing = usePricing()
  return <div className="container content">
    <PageHeading title={t('favorites')} />
    {favorites.products.length ? <section className="account-ledger" data-testid={TID.favoritesList} aria-label={t('favorites')}>
      {favorites.products.map((product) => <article key={product.sku} className="favorite-row" data-testid={TID.favoriteItem} data-sku={product.sku}>
        <Link className="row-product" href={routes.product(product.slug)}><Image src={product.images[0]} alt="" width={64} height={64} sizes="64px" /><span><b>{product.title[locale]}</b><code>{product.sku}</code></span></Link>
        <strong className="money">{pricing.format(pricing.unitPrice(product))}</strong><button className="btn" type="button" onClick={() => favorites.remove(product.sku)}>{t('remove')}</button>
      </article>)}
    </section> : <Empty testId={TID.favoritesEmpty}>{c('favoritesEmpty')}</Empty>}
  </div>
}
