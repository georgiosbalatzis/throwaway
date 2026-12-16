'use client'

import Link from 'next/link'
import { useState } from 'react'
import { parseQuickOrder } from '@/shared/domain/quick-order'
import { maxQuantity } from '@/shared/domain/cart'
import { CURATED_PRODUCTS } from '@/shared/data/products'
import { useCart, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { Page, Price, routes } from './ui'

const example = CURATED_PRODUCTS.slice(0, 3).map((product, index) => `${product.sku} ${index + 1}`).join('\n')

export function QuickOrder() {
  const { c, t, locale } = useCopy()
  const cart = useCart()
  const pricing = usePricing()
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ReturnType<typeof parseQuickOrder> | null>(null)
  const [message, setMessage] = useState<'added' | 'adjusted' | null>(null)
  return <Page title={t('quickOrder')}>
    <div className="quick-grid">
      <div>
        <p>{c('quickIntro')}</p>
        <form className="form-stack" onSubmit={(event) => {
          event.preventDefault()
          setParsed(parseQuickOrder(input))
          setMessage(null)
        }}>
          <label>{c('quickCodes')}<textarea name="codes" autoComplete="off" rows={9} spellCheck={false} value={input} placeholder={example} data-testid={TID.quickOrderInput}
            onChange={(event) => { setInput(event.target.value); setParsed(null); setMessage(null) }} /></label>
          <div className="line-actions">
            <button type="submit" className="button primary" data-testid={TID.quickOrderParse}>{c('checkCodes')}</button>
            {!input && <button type="button" className="text-link" onClick={() => setInput(example)}>{c('sampleCodes')}</button>}
          </div>
        </form>
      </div>
      <section className="quick-results" aria-live="polite">
        {parsed && <>
          {parsed.lines.length > 0 && <ul className="account-rows">
            {parsed.lines.map(({ sku, qty, product }) => <li key={sku} data-testid={TID.quickOrderLine} data-sku={sku}>
              <div><Link href={routes.product(product.slug)}>{product.title[locale]}</Link><small>{sku} / {qty} {t('unit')}</small></div>
              <Price cents={pricing.linePrice(product, qty).displayedCents} />
            </li>)}
          </ul>}
          {parsed.issues.length > 0 && <ul className="quick-errors">
            {parsed.issues.map(({ row, code, reason, max }) => <li key={row} data-testid={TID.quickOrderError}>{c('row')} {row}: {code}. {c(reason)}{max !== undefined && ` (${c('max')} ${max})`}</li>)}
          </ul>}
          {!parsed.lines.length && !parsed.issues.length && <p data-testid={TID.quickOrderError}>{c('quickEmpty')}</p>}
          {parsed.lines.length > 0 && <button type="button" className="button primary" data-testid={TID.quickOrderAddAll} disabled={Boolean(message)} onClick={() => {
            const adjusted = parsed.lines.some(({ product, sku, qty }) => qty + (cart.cart.find((line) => line.sku === sku)?.qty ?? 0) > maxQuantity(product))
            cart.merge(parsed.lines.map(({ sku, qty }) => ({ sku, qty })))
            setMessage(adjusted ? 'adjusted' : 'added')
          }}>{c('quickAdd')}</button>}
        </>}
        <p className="feedback" role="status" hidden={!message}>{message && c(message)} {message && <Link className="text-link" href={routes.cart}>{c('viewCart')}</Link>}</p>
      </section>
    </div>
  </Page>
}
