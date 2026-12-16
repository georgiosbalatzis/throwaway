'use client'

import Link from 'next/link'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, ClipboardList, FileText, RotateCcw, Send, ShoppingCart } from 'lucide-react'
import { Tabs } from 'radix-ui'
import { BRAND } from '@/shared/config/brand'
import { PRODUCT_BY_SKU, PRODUCTS } from '@/shared/data/catalog'
import { DEMO_PRO_ACCOUNT } from '@/shared/data/pro-account'
import { parseQuickOrder } from '@/shared/domain/quick-order'
import type { CartLine } from '@/shared/domain/types'
import { formatDate } from '@/shared/i18n'
import { useAuth, useCart, useOrders, usePricing, useQuotes, useSavedLists } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Crumbs, Modal, productUrl, routes, useAddLines, useCopy, useNotice } from './common'

export function MessageForm({ quoteLines }: { quoteLines?: CartLine[] }) {
  const { c, t } = useCopy()
  const { requestQuote } = useQuotes()
  const [submitted, setSubmitted] = useState<string>()
  const [errors, setErrors] = useState<Record<string, 'required' | 'tooShort' | 'emailError'>>({})
  const id = useId()
  const isQuote = quoteLines !== undefined
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const controls = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'))
    const invalid = controls.flatMap((control) => {
      const length = control.value.trim().length
      const error = length === 0 ? 'required' : control.validity.typeMismatch ? 'emailError'
        : length < control.minLength ? 'tooShort' : undefined
      return error ? [[control.name, error] as const] : []
    })
    setErrors(Object.fromEntries(invalid))
    if (invalid.length) {
      controls.find((control) => control.name === invalid[0][0])?.focus()
      return
    }
    const note = String(new FormData(form).get('message') ?? '').trim()
    const quote = isQuote ? requestQuote(quoteLines, note) : null
    setSubmitted(quote?.id ?? '')
    form.reset()
  }
  function errorProps(field: string) {
    return { 'aria-invalid': Boolean(errors[field]) || undefined, 'aria-describedby': errors[field] ? id + field : undefined }
  }
  function fieldError(field: string) {
    const error = errors[field]
    return error && <small className="field-error" id={id + field}>{error === 'required' ? t(error) : c(error)}</small>
  }
  return <form className="message-form" data-testid={isQuote ? TID.quoteForm : TID.contactForm} noValidate onSubmit={submit}
    onInput={(event) => {
      setSubmitted(undefined)
      const field = (event.target as HTMLInputElement | HTMLTextAreaElement).name
      if (errors[field]) setErrors(Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field)))
    }}>
    <p className="muted">{t('simulated')}</p>
    {!isQuote && <label>{c('firstName')}<input name="name" required pattern=".*\S.*" autoComplete="off" {...errorProps('name')} />{fieldError('name')}</label>}
    <label>{c('email')}<input type="email" name="email" required autoComplete="off" spellCheck={false} {...errorProps('email')} />{fieldError('email')}</label>
    <label>{c('message')}<textarea name="message" rows={5} required minLength={2} {...errorProps('message')} />{fieldError('message')}</label>
    <button className="btn primary" type="submit" data-testid={isQuote ? TID.quoteSubmit : TID.contactSubmit}><Send size={17} aria-hidden />{c('send')}</button>
    {submitted !== undefined && <p className="success-box" role="status" data-testid={isQuote ? TID.quoteSuccess : TID.contactSuccess}>{isQuote ? c('quoteDone') + ' ' + submitted : c('contactDone')}</p>}
  </form>
}

export function Contact() {
  const { c, t, locale } = useCopy()
  return <div className="wrap page-space">
    <Crumbs current={t('contact')} /><h1>{t('contact')}</h1>
    <div className="commerce-grid"><section className="surface form-panel"><h2>{c('support')}</h2><p>{c('helpIntro')} {c('returnsInfo')}</p><MessageForm /></section>
      <aside className="surface summary"><h2>{BRAND.name}</h2><p>{locale === 'el' ? BRAND.city : BRAND.cityEn}</p><p>{BRAND.email}</p><p>{c('demoFooter')}</p></aside>
    </div>
  </div>
}

export function Account() {
  const { c, t, locale } = useCopy()
  const { isPro, loginAsDemoPro, logout, account } = useAuth()
  const [quote, setQuote] = useState(false)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 660px)')
    const sync = () => setCompact(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const { cart } = useCart()
  const { orders, previousOrders, repeat } = useOrders()
  const { lists } = useSavedLists()
  const { quotes } = useQuotes()
  const { format } = usePricing()
  const notice = useNotice()
  const last = [...orders, ...previousOrders][0]
  const counts = { orders: orders.length + previousOrders.length, quotes: quotes.length, invoices: DEMO_PRO_ACCOUNT.invoices.length, lists: lists.length }
  return <div className="wrap page-space">
    <Crumbs current={c('account')} /><h1>{isPro ? c('myStore') : c('account')}</h1>
    {!isPro ? <div className="account-entry">
      <section className="pro-welcome"><BriefcaseBusiness size={30} aria-hidden /><h2>{t('proAccount')}</h2><p>{c('tradeIntro')}</p>
        <p className="benefits">{c('proBenefits')}</p>
        <button className="btn primary" data-testid={TID.proLogin} onClick={loginAsDemoPro}>{c('demoLogin')} <ArrowRight size={17} aria-hidden /></button>
      </section>
      <section className="guest-strip"><div><h2>{c('guest')}</h2><p>{c('guestIntro')}</p></div><Link className="btn" href={routes.search()}>{c('continue')} <ArrowRight size={17} aria-hidden /></Link></section>
      <div className="guest-history"><History /></div>
    </div> : <>
      <section className="pro-welcome account-banner">
        <BriefcaseBusiness size={32} aria-hidden /><div><h2 data-testid={TID.accountCompany}>{account?.company}</h2><p>{c('sample')} · {c('trade')}</p></div>
        <button className="btn" data-testid={TID.proLogout} onClick={logout}>{c('logout')}</button>
      </section>
      <div className="account-tiles">
        <section className="surface tile-last"><h2>{c('lastOrder')}</h2>
          {last ? <><p><strong>{last.id}</strong> · {formatDate(last.date, locale)}</p><p className="tile-figure">{format(last.totalCents)}</p>
            <button className="btn primary" onClick={() => { const result = repeat(last); notice(c(result.skipped.length || result.adjusted.length ? 'adjusted' : 'added')) }}><RotateCcw size={17} aria-hidden />{c('repeatLast')}</button></>
            : <p>{c('noOrders')}</p>}
        </section>
        <Link className="surface tile-link" href={routes.quickOrder}><ClipboardList size={24} aria-hidden /><strong>{t('quickOrder')}</strong><small>{c('quickInput')}</small></Link>
        <button className="surface tile-link" data-testid={TID.quoteRequest} onClick={() => setQuote(true)}><FileText size={24} aria-hidden /><strong>{t('requestQuote')}</strong><small>{counts.quotes} {c('quotes').toLocaleLowerCase(locale)}</small></button>
      </div>
      <Tabs.Root className="account-tabs" defaultValue="orders" orientation={compact ? 'horizontal' : 'vertical'}>
        <Tabs.List className="side-tabs" aria-label={c('account')}>
          {(['orders', 'quotes', 'invoices', 'lists'] as const).map((tab) => <Tabs.Trigger value={tab} key={tab}>{c(tab)}<span className="tab-count">{counts[tab]}</span></Tabs.Trigger>)}
        </Tabs.List>
        <div className="surface tab-pane">
          <Tabs.Content value="orders"><History /></Tabs.Content>
          <Tabs.Content value="quotes"><Quotes onOpen={() => setQuote(true)} /></Tabs.Content>
          <Tabs.Content value="invoices"><Invoices /></Tabs.Content>
          <Tabs.Content value="lists"><Lists /></Tabs.Content>
        </div>
      </Tabs.Root>
    </>}
    <Modal open={quote} onOpenChange={setQuote} title={t('requestQuote')}><MessageForm quoteLines={cart} /></Modal>
  </div>
}

function History() {
  const { c, locale } = useCopy()
  const { cart } = useCart()
  const { orders, previousOrders, repeat } = useOrders()
  const { format } = usePricing()
  const notice = useNotice()
  const history = [...orders, ...previousOrders]
  return <section className="account-content" data-testid={TID.accountOrders}>
    <h2>{c('orders')}</h2>
    {!history.length ? <p>{c('noOrders')}</p> : <ul className="records">
      {history.map((item) => <li key={item.id}>
        <div><strong>{item.id}</strong><small>{formatDate(item.date, locale)} · {c(item.status)}</small></div>
        <strong>{format(item.totalCents)}</strong>
        <button className="btn" data-testid={TID.repeatOrder} data-order-id={item.id} onClick={() => {
          const result = repeat(item)
          const adjusted = item.lines.some(({ sku, qty }) => (cart.find((line) => line.sku === sku)?.qty ?? 0) + qty > maxFor(sku))
          notice(c(result.skipped.length || result.adjusted.length || adjusted ? 'adjusted' : 'added'))
        }}><RotateCcw size={17} aria-hidden />{c('repeat')}</button>
      </li>)}
    </ul>}
  </section>
}

import { maxQuantity } from '@/shared/domain/cart'

function maxFor(sku: string) {
  const product = PRODUCT_BY_SKU.get(sku)
  return product ? maxQuantity(product) : 0
}

function Lists() {
  const { c, t, locale } = useCopy()
  const { cart } = useCart()
  const { lists, save, remove } = useSavedLists()
  const add = useAddLines()
  const notice = useNotice()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    if (!name || !cart.length) return
    save({ id: crypto.randomUUID(), name: { el: name, en: name }, lines: cart })
    event.currentTarget.reset()
    notice(c('listSaved'))
  }
  return <section className="account-content"><h2>{c('lists')}</h2>
    <form className="list-form" onSubmit={submit}>
      <label>{c('listName')}<input name="name" required maxLength={70} disabled={!cart.length} /></label>
      <button className="btn" disabled={!cart.length}>{c('saveCart')}</button>
    </form>
    {!cart.length && <p className="muted">{t('emptyCart')}</p>}
    {!lists.length && <p>{c('emptyLists')}</p>}
    <ul className="records">{lists.map((item) => <li key={item.id} data-testid={TID.savedList}>
      <details><summary>{item.name[locale]} · {item.lines.length} {c('products')}</summary><ul>{item.lines.map(({ sku, qty }) => {
        const product = PRODUCT_BY_SKU.get(sku)
        return <li key={sku}>{product ? <Link href={productUrl(product)}>{product.title[locale]}</Link> : sku} × {qty}</li>
      })}</ul></details>
      <button className="btn" onClick={() => add(item.lines)}>{c('add')}</button><button className="text-button" onClick={() => remove(item.id)}>{t('remove')}</button>
    </li>)}</ul>
  </section>
}

function Invoices() {
  const { c, locale } = useCopy()
  const { format } = usePricing()
  const [invoice, setInvoice] = useState<(typeof DEMO_PRO_ACCOUNT.invoices)[number]>()
  function download() {
    if (!invoice) return
    const receipt = [c('sampleStamp'), BRAND.name, c('invoices') + ' ' + invoice.number, formatDate(invoice.date, locale), invoice.orderId, c('payable') + ' ' + format(invoice.totalCents)].join('\n')
    const url = URL.createObjectURL(new Blob([receipt], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = invoice.number + '.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <section className="account-content"><h2>{c('invoices')}</h2>
    <ul className="records">{DEMO_PRO_ACCOUNT.invoices.map((item) => <li key={item.number} data-testid={TID.invoiceRow}>
      <div><strong>{item.number}</strong><small>{formatDate(item.date, locale)}</small></div><strong>{format(item.totalCents)}</strong>
      <button className="btn" onClick={() => setInvoice(item)}><FileText size={17} aria-hidden />{c('sampleInvoice')}</button>
    </li>)}</ul>
    <Modal open={!!invoice} onOpenChange={(open) => { if (!open) setInvoice(undefined) }} title={invoice?.number ?? c('invoices')}>
      {invoice && <><p>{invoice.orderId} · {formatDate(invoice.date, locale)}</p><p>{c('payable')} <strong>{format(invoice.totalCents)}</strong></p><button className="btn primary" onClick={download}>{c('download')}</button></>}
    </Modal>
  </section>
}

function Quotes({ onOpen }: { onOpen: () => void }) {
  const { c, t, locale } = useCopy()
  const { quotes } = useQuotes()
  return <section className="account-content"><div className="section-head"><h2>{c('quotes')}</h2><button className="btn" onClick={onOpen}>{t('requestQuote')}</button></div>
    {!quotes.length && <p>{c('emptyQuotes')}</p>}
    <ul className="records">{quotes.map((quote) => <li key={quote.id}><div><strong>{quote.id}</strong><small>{formatDate(quote.date, locale)} · {c(quote.status)}</small></div><span>{quote.lines.length} {c('products')}</span></li>)}</ul>
  </section>
}

const example = PRODUCTS.filter((product) => product.isCurated && product.stock.status === 'in_stock').slice(0, 3).map((product, index) => product.sku + ' ' + (index + 1)).join('\n')

export function QuickOrder() {
  const { c, t, locale } = useCopy()
  const { isPro } = useAuth()
  const { unitPrice, format } = usePricing()
  const add = useAddLines()
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ReturnType<typeof parseQuickOrder>>()
  function setText(text: string) { setInput(text); setParsed(undefined) }
  return <div className="wrap page-space"><Crumbs current={t('quickOrder')} /><h1>{t('quickOrder')}</h1>
    <div className="quick-grid">
      <form className="surface form-panel message-form" onSubmit={(event) => { event.preventDefault(); setParsed(parseQuickOrder(input)) }}>
        <h2>{c('quickInput')}</h2><p>{c('quickIntro')}</p>
        <label><span className="sr-only">{c('quickInput')}</span><textarea name="codes" spellCheck={false} rows={9} data-testid={TID.quickOrderInput} value={input} onChange={(event) => setText(event.target.value)} placeholder={example} /></label>
        <div className="row-actions"><button className="btn primary" data-testid={TID.quickOrderParse}>{c('parse')} <ArrowRight size={17} aria-hidden /></button><button className="btn" type="button" onClick={() => setText(example)}>{c('useExample')}</button></div>
      </form>
      <aside className="surface form-panel quick-results">
        <h2>{isPro ? c('trade') : c('guest')}</h2>
        {!isPro && <Link className="text-button" href={routes.account}>{t('proAccount')} <ArrowRight size={17} aria-hidden /></Link>}
        {!parsed && <p className="muted">{c('quickEmpty')}</p>}
        {parsed && !parsed.lines.length && !parsed.issues.length && <p className="error-box" data-testid={TID.quickOrderError}>{c('quickEmpty')}</p>}
        {parsed && parsed.issues.length > 0 && <ul className="quick-errors">{parsed.issues.map(({ row, code, reason, max }) => <li key={row} data-testid={TID.quickOrderError}>{c('row')} {row} · {code} · {c(reason)}{max !== undefined && ` (${max})`}</li>)}</ul>}
        {parsed && parsed.lines.length > 0 && <>
          <ul className="quick-lines">{parsed.lines.map(({ sku, qty, product }) => <li key={sku} data-testid={TID.quickOrderLine} data-sku={sku}>
            <Link href={productUrl(product)}>{product.title[locale]}<small>{sku}</small></Link><span>× {qty}</span><strong>{format(unitPrice(product, qty) * qty)}</strong>
          </li>)}</ul>
          <button type="button" className="btn primary" data-testid={TID.quickOrderAddAll} onClick={() => { add(parsed.lines); setText('') }}><ShoppingCart size={18} aria-hidden />{c('addAll')}</button>
        </>}
      </aside>
    </div>
  </div>
}
