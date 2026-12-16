'use client'

import { useId, useRef, useState, type FormEvent } from 'react'
import { PRODUCTS } from '@/shared/data/catalog'
import { maxQuantity, MAX_CART_QTY } from '@/shared/domain/cart'
import { parseQuickOrder, type QuickOrderIssue, type QuickOrderLine } from '@/shared/domain/quick-order'
import { useCart, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Icon, PageTitle, Quantity, routes, Stock, StoreLink, useCopy } from './core'

const sample = PRODUCTS[0]

export function OrderPad({ mini = false }: { mini?: boolean }) {
  const { w, t, locale } = useCopy()
  const { context, format, unitPrice, linePrice } = usePricing()
  const cart = useCart()
  const [lines, setLines] = useState<QuickOrderLine[]>([])
  const [issues, setIssues] = useState<QuickOrderIssue[]>([])
  const [code, setCode] = useState('')
  const [qty, setQty] = useState('1')
  const [bulk, setBulk] = useState('')
  const [status, setStatus] = useState('')
  const [fileName, setFileName] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const id = useId()
  const maxFor = (line: QuickOrderLine) => maxQuantity(line.product) - (cart.cart.find(({ sku }) => sku === line.sku)?.qty ?? 0)
  const canAdd = lines.some((line) => maxFor(line) > 0)

  function readRows(text: string) {
    const next = parseQuickOrder([lines.map((line) => line.sku + ' ' + line.qty).join('\n'), text].filter(Boolean).join('\n'))
    const offset = lines.length
    setIssues(next.issues.map((issue) => ({ ...issue, row: issue.row - offset })))
    setLines(next.lines)
    setStatus(next.lines.length || next.issues.length ? '' : w('quickEmpty'))
    return next.issues.length === 0 && next.lines.length > 0
  }
  function addLine(event: FormEvent) {
    event.preventDefault()
    if (readRows(code.trim() + ' ' + qty)) {
      setCode(''); setQty('1'); ref.current?.focus()
    }
  }
  async function importCSV(file?: File) {
    if (!file) return
    setFileName(file.name)
    if (!/\.csv$/i.test(file.name) || file.size > 64 * 1024) { setStatus(w('fileError')); return }
    try {
      const content = (await file.text()).replace(/^\uFEFF/, '').replace(/"([^"\r\n]*)"/g, '$1')
      setBulk(content)
      readRows(content)
    } catch { setStatus(w('fileError')) }
  }
  function addAll() {
    cart.merge(lines)
    setStatus(lines.some((line) => line.qty > maxFor(line)) ? w('limited') : w('added'))
    setLines(lines.filter((line) => line.qty > maxFor(line)).map((line) => ({ ...line, qty: line.qty - Math.max(0, maxFor(line)) })))
  }

  return <section className={mini ? 'pad mini-pad' : 'pad pad-page'} aria-labelledby={id}>
    <div className="pad-head"><span className="symbol"><Icon name="bolt" /></span><div><h2 id={id}>{mini ? t('quickOrder') : w('quickPage')}</h2><p>{mini ? w('quickMiniLead') : w('keyHint')}</p></div></div>
    <form className="pad-entry" onSubmit={addLine} noValidate>
      <label>{w('code')}<input ref={ref} value={code} onChange={(event) => setCode(event.target.value)} placeholder={sample.sku} autoComplete="off" /></label>
      <label>{t('quantity')}<input type="number" min={1} max={MAX_CART_QTY} inputMode="numeric" value={qty} onChange={(event) => setQty(event.target.value)} /></label>
      <button className="button" type="submit" aria-label={w('addRow')}><Icon name="plus" />{!mini && w('addRow')}</button>
    </form>
    {mini ? <button className="quiet sample-code" type="button" onClick={() => { setCode(sample.sku); ref.current?.focus() }}>{w('quickExample')}</button>
      : <div className="paste-area">
        <label htmlFor={id + 'paste'}>{w('paste')}</label>
        <p id={id + 'help'}>{w('pasteHelp')}</p>
        <textarea id={id + 'paste'} aria-describedby={id + 'help'} data-testid={TID.quickOrderInput} rows={4} value={bulk} placeholder={sample.sku + ' 4\n' + PRODUCTS[1].manufacturerRef + ';2'}
          onChange={(event) => setBulk(event.target.value)} />
        <div className="actions"><button type="button" className="button" data-testid={TID.quickOrderParse} onClick={() => { if (readRows(bulk)) setBulk('') }}>{w('parse')}</button>
          <label className="upload"><span className="upload-btn"><Icon name="upload" />{w('upload')}</span><span className="upload-name">{fileName || w('noFile')}</span><input type="file" accept=".csv,text/csv" onChange={(event) => { void importCSV(event.target.files?.[0]); event.target.value = '' }} /></label></div>
      </div>}
    {issues.length > 0 && <ul className="issues" aria-live="polite">{issues.map((issue) => <li data-testid={TID.quickOrderError} key={issue.row}>
      {w('line')} {issue.row} · {issue.code} — {w(issue.reason)}{issue.max !== undefined ? ' ' + issue.max : ''}
    </li>)}</ul>}
    {lines.length > 0 && <div className="pad-review">
      <h3>{w('review')}</h3>
      <ul className="order-list">{lines.map((line) => {
        const { sku, product, qty } = line
        const tier = product.quantityBreaks.filter(({ minQty }) => minQty > qty).sort((a, b) => a.minQty - b.minQty)[0]
        return <li key={sku} data-testid={TID.quickOrderLine} data-sku={sku} className="order-row">
          <div><StoreLink href={routes.product(product.slug)}>{product.title[locale]}</StoreLink><small>{sku} · {product.packaging[locale]}</small><Stock product={product} />
            {qty > maxFor(line) && <small className="error" data-testid={TID.quickOrderError}>{w('quantity')} {maxFor(line)}</small>}</div>
          <Quantity label={t('quantity') + ' ' + sku} value={qty} max={maxQuantity(product)} onChange={(next) => setLines(lines.map((item) => item.sku === sku ? { ...item, qty: next } : item))} />
          <div><strong>{format(unitPrice(product, qty))}</strong><small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small>
            {tier && context.audience === 'pro' && <small>{w('tierNext')} {tier.minQty} · {format(unitPrice(product, tier.minQty))}</small>}</div>
          <button type="button" className="quiet" aria-label={t('remove') + ' ' + sku} onClick={() => setLines(lines.filter((item) => item.sku !== sku))}><Icon name="close" /></button>
        </li>
      })}</ul>
    </div>}
    <div className="pad-total"><span>{lines.length} {w('lines')} · {t('subtotal')}</span><strong>{format(lines.reduce((sum, line) => sum + linePrice(line.product, Math.min(line.qty, Math.max(0, maxFor(line)))).displayedCents, 0))}</strong></div>
    {lines.length > 0 && <button className="button accent" type="button" data-testid={TID.quickOrderAddAll} disabled={!canAdd} onClick={addAll}>{w('addAll')}</button>}
    {status && <p className="feedback" role="status">{status} {status === w('added') && <StoreLink href={routes.cart}>{t('cart')}</StoreLink>}</p>}
    {mini && <StoreLink className="text-link" href={routes.quickOrder}>{w('openQuick')} <Icon name="arrow" /></StoreLink>}
  </section>
}

export default function QuickOrder() {
  const { t } = useCopy()
  return <><PageTitle title={t('quickOrder')} /><OrderPad /></>
}
