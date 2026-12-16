'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { ArrowDownRight, ArrowRight, FileText, Plus, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { maxQuantity, cartReducer, cartCount, MAX_CART_QTY } from '@/shared/domain/cart'
import { resolveProductCode } from '@/shared/domain/search'
import { formatDate } from '@/shared/i18n'
import { useAuth, useOrders, usePricing, useQuotes, useSavedLists, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { QuoteForm } from './Forms'
import { ButtonLink, Empty, Feedback, PageHeading, Stock, routes, useCartFeedback, useCopy } from './ui'
import type { CartLine, Product } from '@/shared/domain/types'

function StatusMark({ status }: { status: string }) {
  const { c } = useCopy()
  return <span className="status-mark" data-status={status}><i aria-hidden="true" />{c(status as 'processing')}</span>
}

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
    report((copy) => `${copy('addedQty')} · ${added}${added < cartCount(lines) ? ` · ${copy('limited')}` : ''}`)
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    if (!name || !cart.cart.length) return
    lists.save({ id: crypto.randomUUID(), name: { el: name, en: name }, lines: cart.cart })
    event.currentTarget.reset()
    report('listSaved')
  }
  const allOrders = [...orders.orders, ...orders.previousOrders]
  const ordersTotal = allOrders.filter(({ status }) => status !== 'cancelled').reduce((sum, order) => sum + order.totalCents, 0)
  const invoicesTotal = account?.invoices.reduce((sum, invoice) => sum + invoice.totalCents, 0) ?? 0
  const creditFree = account ? account.creditLimitCents - account.creditUsedCents : 0
  const used = account ? Math.min(100, Math.round(account.creditUsedCents / account.creditLimitCents * 100)) : 0
  return <div className="container content account">
    <PageHeading title={t('proAccount')} />
    {account ? <section className="statement" aria-label={c('statement')}>
      <div className="statement-head">
        <div><span className="sample">{c('sample')}</span><h2 data-testid={TID.accountCompany}>{account.company}</h2></div>
        <button className="btn" type="button" data-testid={TID.proLogout} onClick={auth.logout}>{c('logout')}</button>
      </div>
      <dl className="statement-meta">
        <div><dt>{c('vatNumber')}</dt><dd><code>{account.vatNumber}</code></dd></div>
        <div><dt>{c('tier')}</dt><dd>{account.tier.name[locale]}</dd></div>
        <div><dt>{c('creditTerms')}</dt><dd className="num">{account.creditTermsDays} {c('days')}</dd></div>
        <div><dt>{c('creditLimit')}</dt><dd className="num money">{pricing.format(account.creditLimitCents)}</dd></div>
        <div><dt>{c('creditUsed')}</dt><dd className="num money">{pricing.format(account.creditUsedCents)}</dd></div>
        <div><dt>{c('creditFree')}</dt><dd className="num money">{pricing.format(creditFree)}</dd></div>
      </dl>
      <div className="gauge" role="img" aria-label={`${c('creditUsed')} ${used}%`}><span style={{ width: `${used}%` }} /></div>
    </section> : <div className="account-banner">
      <div><h2>{c('tools')}</h2><p>{c('proIntro')}</p></div>
      <button className="btn btn-primary" type="button" data-testid={TID.proLogin} onClick={auth.loginAsDemoPro}>{c('login')} <ArrowRight size={18} /></button>
    </div>}
    {account && <nav className="account-index" aria-label={c('ledger')}>
      <ButtonLink className="btn-primary" href={routes.quickOrder} data-testid={TID.quickOrderLink}>{t('quickOrder')} <ArrowDownRight size={17} /></ButtonLink>
      {(['invoices', 'orders', 'quotes', 'lists'] as const).map((key) => <a key={key} href={`#${key}`}>{c(key)}</a>)}
    </nav>}
    <div className="account-feedback"><Feedback {...feedback} /></div>
    {account && <section className="account-section" id="invoices">
      <div className="section-rule"><h2>{c('invoices')}</h2><span className="sample">{c('sample')}</span></div>
      <div className="table-wrap"><table className="ledger-table">
        <thead><tr><th scope="col">{c('document')}</th><th scope="col" className="hide-s">{c('date')}</th><th scope="col" className="hide-s">{c('order')}</th><th scope="col" className="num">{c('amount')}</th><th scope="col"><span className="vh">{c('actions')}</span></th></tr></thead>
        <tbody>{account.invoices.flatMap((invoice) => [
          <tr key={invoice.number} data-testid={TID.invoiceRow}>
            <td><code>{invoice.number}</code><small className="only-s">{formatDate(invoice.date, locale)}</small></td>
            <td className="hide-s date">{formatDate(invoice.date, locale)}</td><td className="hide-s"><code>{invoice.orderId}</code></td>
            <td className="num money">{pricing.format(invoice.totalCents)}</td>
            <td className="act"><button type="button" className="btn" aria-expanded={details === invoice.number} aria-label={`${c('invoiceDetails')} · ${invoice.number}`} onClick={() => setDetails(details === invoice.number ? null : invoice.number)}><FileText size={17} /><span className="btn-label">{c('invoiceDetails')}</span></button></td>
          </tr>,
          ...(details === invoice.number ? [<tr key={`${invoice.number}-detail`} className="detail-row"><td colSpan={5}>
            <strong className="sample">{c('sample')}</strong> {account.company} · {account.vatNumber}
            <dl className="spec-table"><dt>{c('order')}</dt><dd><code>{invoice.orderId}</code></dd><dt>{c('payable')}</dt><dd className="money">{pricing.format(invoice.totalCents)}</dd></dl>
          </td></tr>] : []),
        ])}</tbody>
        <tfoot><tr><th scope="row" colSpan={3} className="hide-s">{c('totalRow')}</th><th scope="row" className="only-s">{c('totalRow')}</th><td className="num money">{pricing.format(invoicesTotal)}</td><td /></tr></tfoot>
      </table></div>
    </section>}
    {(account || allOrders.length > 0) && <section className="account-section" id="orders" data-testid={TID.accountOrders}>
      <div className="section-rule"><h2>{c('orders')}</h2></div>
      <div className="table-wrap"><table className="ledger-table">
        <thead><tr><th scope="col">{c('document')}</th><th scope="col" className="hide-s">{c('date')}</th><th scope="col" className="hide-s num">{c('lines')}</th><th scope="col">{c('status')}</th><th scope="col" className="num">{c('amount')}</th><th scope="col"><span className="vh">{c('actions')}</span></th></tr></thead>
        <tbody>{allOrders.map((order) => <tr key={order.id}>
          <td><Link href={routes.order(order.id)}><code>{order.id}</code></Link><small className="only-s">{formatDate(order.date, locale)}</small></td>
          <td className="hide-s date">{formatDate(order.date, locale)}</td>
          <td className="hide-s num">{order.lines.length} / {cartCount(order.lines)} {t('unit')}</td>
          <td><StatusMark status={order.status} /></td>
          <td className="num money">{pricing.format(order.totalCents)}</td>
          <td className="act"><button type="button" className="btn" data-testid={TID.repeatOrder} data-order-id={order.id} aria-label={`${c('repeat')} · ${order.id}`} onClick={() => { orders.repeat(order); reportMerge(order.lines) }}><RotateCcw size={16} /><span className="btn-label">{c('repeat')}</span></button></td>
        </tr>)}</tbody>
        <tfoot><tr><th scope="row" colSpan={4} className="hide-s">{c('totalRow')}</th><th scope="row" colSpan={2} className="only-s">{c('totalRow')}</th><td className="num money">{pricing.format(ordersTotal)}</td><td className="hide-s" /></tr></tfoot>
      </table></div>
    </section>}
    <section className="account-section" id="quotes">
      <div className="section-rule" id="quote"><h2>{c('quotes')}</h2>
        <button className="btn" type="button" data-testid={TID.quoteRequest} aria-controls="c01-account-quote" aria-expanded={quoteOpen} onClick={() => setQuoteOpen(!quoteOpen)}>{t('requestQuote')}</button>
      </div>
      <div id="c01-account-quote" hidden={!quoteOpen}><QuoteForm /></div>
      {quotes.length > 0 && <div className="table-wrap"><table className="ledger-table">
        <thead><tr><th scope="col">{c('document')}</th><th scope="col">{c('date')}</th><th scope="col">{c('status')}</th></tr></thead>
        <tbody>{quotes.map((quote) => <tr key={quote.id}><td><code>{quote.id}</code></td><td className="date">{formatDate(quote.date, locale)}</td><td><StatusMark status={quote.status} /></td></tr>)}</tbody>
      </table></div>}
    </section>
    {account && <section className="account-section" id="lists">
      <div className="section-rule"><h2>{c('lists')}</h2></div>
      {cart.cart.length > 0 && <form className="list-create" onSubmit={save}><label>{c('listName')}<input name="name" required maxLength={70} /></label><button className="btn" type="submit">{c('saveList')}</button></form>}
      <div className="table-wrap"><table className="ledger-table">
        <thead><tr><th scope="col">{c('listName')}</th><th scope="col">{c('lines')}</th><th scope="col"><span className="vh">{c('actions')}</span></th></tr></thead>
        <tbody>{lists.lists.map((list) => <tr key={list.id} data-testid={TID.savedList}>
          <th scope="row"><h3>{list.name[locale]}</h3></th>
          <td><ul className="code-list">{list.lines.map(({ sku, qty }) => <li key={sku}><code>{sku}</code> × {qty}</li>)}</ul></td>
          <td className="act"><button className="btn" type="button" onClick={() => { lists.addToCart(list.id); reportMerge(list.lines) }}>{c('addList')}</button><button className="text-button" type="button" onClick={() => { lists.remove(list.id); report('listRemoved') }}>{t('remove')}</button></td>
        </tr>)}</tbody>
      </table></div>
    </section>}
  </div>
}

interface Row { id: number; code: string; qty: string; touched: boolean }
type Issue = 'unknown' | 'quantity' | 'stock'
interface Checked { row: Row; product?: Product; qty: number; issue?: Issue; max?: number }

const LINE = /^([\w-]+)(?:\s*[,;\t]\s*|\s+[x×]\s*|\s+)(\+?\d+)$/iu
const HEADER = /^(sku|code|κωδικός)[\s;,]+(?:qty|quantity|ποσότητα)$/iu

function splitLines(text: string) {
  return text.split(/\r?\n/).map((raw) => raw.trim()).filter((line) => line && !HEADER.test(line)).map((line) => {
    const match = LINE.exec(line)
    return match ? { code: match[1], qty: match[2].replace('+', '') } : { code: line.split(/\s*[,;\t]\s*|\s+/u)[0], qty: '' }
  })
}

function checkRows(rows: Row[]): Checked[] {
  const totals = new Map<string, number>()
  return rows.map((row) => {
    const code = row.code.trim()
    if (!code) return { row, qty: 0 }
    const product = resolveProductCode(code)
    if (!product) return { row, qty: 0, issue: 'unknown' as const }
    const qty = row.qty.trim() === '' ? 1 : Number(row.qty)
    const max = maxQuantity(product)
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > MAX_CART_QTY) return { row, product, qty, issue: 'quantity' as const, max: MAX_CART_QTY }
    const sum = (totals.get(product.sku) ?? 0) + qty
    if (sum > max) return { row, product, qty, issue: max === 0 ? 'stock' as const : 'quantity' as const, max }
    totals.set(product.sku, sum)
    return { row, product, qty }
  })
}

export function QuickOrder() {
  const { c, t, locale } = useCopy()
  const { isPro } = useAuth()
  const { cart, feedback, report } = useCartFeedback()
  const pricing = usePricing()
  const counter = useRef(6)
  const blank = (): Row => ({ id: counter.current++, code: '', qty: '', touched: false })
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: 6 }, (_, id) => ({ id, code: '', qty: '', touched: false })))
  const [text, setText] = useState('')
  const [empty, setEmpty] = useState(false)
  const [added, setAdded] = useState(false)
  const focus = useRef<string | null>(null)
  const grid = useRef<HTMLTableElement>(null)
  useEffect(() => {
    if (!focus.current) return
    grid.current?.querySelector<HTMLInputElement>(`[data-cell="${focus.current}"]`)?.focus()
    focus.current = null
  })
  const checked = checkRows(rows)
  const valid = checked.filter((entry): entry is Checked & { product: Product } => !!entry.product && !entry.issue)
  const netTotal = valid.reduce((sum, { product, qty }) => sum + pricing.linePrice(product, qty).displayedCents, 0)
  function edit(id: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => row.id === id ? { ...row, ...patch } : row))
    setAdded(false)
    setEmpty(false)
    report()
  }
  function fill(source: string) {
    const lines = splitLines(source)
    setEmpty(lines.length === 0)
    if (!lines.length) return
    setRows((current) => [...current.filter((row) => row.code.trim()), ...lines.map((line) => ({ id: counter.current++, ...line, touched: true })), blank()])
    setAdded(false)
    report()
  }
  function move(event: KeyboardEvent<HTMLInputElement>, index: number, column: 'code' | 'qty') {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (column === 'code') { focus.current = `${index}-qty`; setRows((current) => [...current]); return }
    if (index === rows.length - 1) setRows((current) => [...current, blank()])
    focus.current = `${index + 1}-code`
    setRows((current) => [...current])
  }
  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const data = event.clipboardData.getData('text')
    if (!/\r?\n/.test(data.trim())) return
    event.preventDefault()
    fill(data)
  }
  function remove(id: number) {
    setRows((current) => current.length > 1 ? current.filter((row) => row.id !== id) : [blank()])
    setAdded(false)
  }
  const reasons = { unknown: 'unknown', quantity: 'quantityError', stock: 'stockError' } as const
  return <div className="container content">
    <PageHeading title={t('quickOrder')}><p>{c('formHint')}</p></PageHeading>
    {!isPro && <ButtonLink className="quick-pro" href={routes.account}>{t('proAccount')} <ArrowRight size={17} /></ButtonLink>}
    <section className="order-form" aria-label={c('orderSheet')}>
      <div className="table-wrap"><table className="form-grid" ref={grid}>
        <thead><tr>
          <th scope="col" className="no">{c('lineNo')}</th><th scope="col">{c('code')}</th><th scope="col" className="desc">{c('description')}</th>
          <th scope="col" className="num">{t('quantity')}</th><th scope="col" className="pack">{c('packShort')}</th>
          <th scope="col" className="num">{t('total')} · {t(pricing.context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</th><th scope="col"><span className="vh">{c('actions')}</span></th>
        </tr></thead>
        <tbody>{checked.map(({ row, product, issue, max }, index) => <tr key={row.id} data-testid={product && !issue ? TID.quickOrderLine : undefined} data-sku={product && !issue ? product.sku : undefined} data-state={issue ? 'error' : product ? 'ok' : 'empty'}>
          <td className="no">{String(index + 1).padStart(2, '0')}</td>
          <td><span className="quick-cell-label" aria-hidden="true">{c('code')}</span><input className="cell code-cell" name={`code-${row.id}`} data-cell={`${index}-code`} aria-label={`${c('code')} · ${index + 1}`} value={row.code} autoComplete="off" spellCheck={false}
            aria-invalid={row.touched && (issue === 'unknown' || issue === 'stock') || undefined} aria-describedby={row.touched && issue && issue !== 'quantity' ? `c01-row-error-${row.id}` : undefined}
            onChange={(event) => edit(row.id, { code: event.target.value })} onBlur={() => row.code.trim() && !row.touched && edit(row.id, { touched: true })}
            onKeyDown={(event) => move(event, index, 'code')} onPaste={paste} /></td>
          <td className="desc">{product ? <><Link href={routes.product(product.slug)}>{product.title[locale]}</Link><span className="desc-meta"><code>{product.manufacturerRef}</code><Stock product={product} /></span></> : <span className="placeholder" aria-hidden="true">—</span>}
            {issue && row.touched && <span className="field-error" id={`c01-row-error-${row.id}`} data-testid={TID.quickOrderError}>{row.code.trim()} · {c(reasons[issue])}{max ? ` (≤ ${max})` : ''}</span>}
          </td>
          <td><span className="quick-cell-label" aria-hidden="true">{t('quantity')}</span><input className="cell qty-cell" name={`qty-${row.id}`} type="number" min={1} max={product ? Math.max(1, maxQuantity(product)) : MAX_CART_QTY} inputMode="numeric" data-cell={`${index}-qty`} aria-label={`${t('quantity')} · ${index + 1}`}
            aria-invalid={row.touched && issue === 'quantity' || undefined} aria-describedby={row.touched && issue === 'quantity' ? `c01-row-error-${row.id}` : undefined}
            placeholder={product ? '1' : ''} value={row.qty} onChange={(event) => edit(row.id, { qty: event.target.value })} onBlur={() => row.code.trim() && !row.touched && edit(row.id, { touched: true })} onKeyDown={(event) => move(event, index, 'qty')} /></td>
          <td className="pack">{product?.packaging[locale]}</td>
          <td className="num money">{product && !issue ? pricing.format(pricing.linePrice(product, checked[index].qty).displayedCents) : ''}</td>
          <td className="act"><button type="button" className="icon-button" aria-label={`${c('removeRow')} · ${index + 1}`} onClick={() => remove(row.id)}><X size={16} /></button></td>
        </tr>)}</tbody>
        <tfoot><tr>
          <th scope="row" colSpan={3}>{valid.length} {c('validLines')}</th>
          <td className="num">{valid.reduce((sum, { qty }) => sum + qty, 0)}</td><td className="pack" />
          <td className="num money">{pricing.format(netTotal)}</td><td />
        </tr></tfoot>
      </table></div>
      <div className="form-actions">
        <button className="btn" type="button" onClick={() => setRows((current) => [...current, blank()])}><Plus size={17} />{c('addRow')}</button>
        <button className="btn btn-primary" type="button" disabled={added || valid.length === 0} data-testid={TID.quickOrderAddAll} onClick={() => {
          const totals = new Map<string, { sku: string; qty: number; product: Product }>()
          for (const { product, qty } of valid) totals.set(product.sku, { sku: product.sku, qty: (totals.get(product.sku)?.qty ?? 0) + qty, product })
          const lines = [...totals.values()].map(({ sku, qty, product }) => ({
            sku, qty: Math.min(qty, Math.max(0, maxQuantity(product) - (cart.cart.find((line) => line.sku === sku)?.qty ?? 0))),
          }))
          cart.merge(lines)
          setAdded(true)
          const added = cartCount(lines)
          const limited = added < valid.reduce((sum, { qty }) => sum + qty, 0)
          report((copy) => `${copy('addedQty')} · ${added}${limited ? ` · ${copy('limited')}` : ''}`)
        }}>{c('addAll')}</button>
        {added && <ButtonLink href={routes.cart}>{t('cart')} <ArrowRight size={17} /></ButtonLink>}
      </div>
      <Feedback {...feedback} />
    </section>
    <details className="quick-paste" open>
      <summary>{c('pasteList')}</summary>
      <label>{c('paste')}<textarea className="quick-input" data-testid={TID.quickOrderInput} rows={4} value={text} placeholder={'MT-10234 2\nMT-10235;3'} onChange={(event) => { setText(event.target.value); setEmpty(false) }} /></label>
      <p className="hint">{c('pasteHint')}</p>
      <button className="btn" type="button" data-testid={TID.quickOrderParse} onClick={() => { fill(text); if (splitLines(text).length) setText('') }}>{c('fillRows')} <ArrowDownRight size={17} /></button>
      <div role="status">{empty && <p className="field-error" data-testid={TID.quickOrderError}>{c('quickEmpty')}</p>}</div>
    </details>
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
