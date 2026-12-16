'use client'

import Link from 'next/link'
import { useState } from 'react'
import { parseQuickOrder } from '@/shared/domain/quick-order'
import type { Localized } from '@/shared/domain/types'
import { COMMERCE } from '@/shared/i18n'
import { useAuth, useCart, useOrders, usePricing, useSavedLists } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { useT } from './hooks'

const R = conceptRoutes('04')
type Parsed = ReturnType<typeof parseQuickOrder>

export function QuickOrderView() {
  const { t, locale } = useT()
  const cart = useCart()
  const pricing = usePricing()
  const { isPro } = useAuth()
  const { previousOrders, repeat } = useOrders()
  const lists = useSavedLists()
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<Parsed | null>(null)
  const [feedback, setFeedback] = useState<{ list: Localized } | { count: number }>()
  const done = feedback && ('list' in feedback
    ? t('listAdded').replace('{name}', feedback.list[locale])
    : t('qoAdded').replace('{n}', String(feedback.count)))
  const reasons = { unknown: t('qoUnknown'), quantity: t('qoQty'), stock: t('qoStock') }

  return (
    <div className="c4-wrap c4-qo">
      <h1 className="c4-h1">{COMMERCE.quickOrder[locale]}</h1>
      <p className="c4-lead">{t('qoLead')}</p>
      <div className="c4-qo-grid">
        <div className="c4-qo-main">
          <div className="c4-field">
            <label htmlFor="c4-qo-in">{t('qoLabel')}</label>
            <textarea id="c4-qo-in" name="order-lines" autoComplete="off" rows={8} data-testid={TID.quickOrderInput} value={text} spellCheck={false} aria-describedby="c4-qo-help"
              placeholder={'MT-10234 4\nVN-S530C3-5;2\n2100000000012 x3'} onChange={(event) => { setText(event.target.value); setParsed(null); setFeedback(undefined) }} />
            <p className="c4-small" id="c4-qo-help">{t('qoHelp')}</p>
          </div>
          <button type="button" className="c4-btn c4-btn-red" data-testid={TID.quickOrderParse} onClick={() => { setParsed(parseQuickOrder(text)); setFeedback(undefined) }}>
            <span>{t('qoParse')}</span>
          </button>

          {parsed && (
            <div className="c4-qo-result" aria-live="polite">
              {parsed.issues.length > 0 && (
                <ul className="c4-qo-errors">
                  {parsed.issues.map((issue) => (
                    <li key={`${issue.row}-${issue.code}`} data-testid={TID.quickOrderError}>
                      <b>{t('qoRow')} {issue.row}:</b> «{issue.code}» — {reasons[issue.reason]}{issue.max ? ` (${t('qoMax')} ${issue.max})` : ''}
                    </li>
                  ))}
                </ul>
              )}
              {parsed.lines.length > 0 && (
                <>
                  <table className="c4-table">
                    <caption className="c4-vh">{t('qoResolved')}</caption>
                    <thead><tr><th scope="col">{t('sku')}</th><th scope="col">{t('product')}</th><th scope="col">{t('quantity')}</th><th scope="col">{t('lineTotal')}</th></tr></thead>
                    <tbody>
                      {parsed.lines.map((line) => (
                        <tr key={line.sku} data-testid={TID.quickOrderLine} data-sku={line.sku}>
                          <td data-label={t('sku')}>{line.sku}</td>
                          <td data-label={t('product')}>{line.product.title[locale]}</td>
                          <td data-label={t('quantity')}>{line.qty}</td>
                          <td data-label={t('lineTotal')}>{pricing.format(pricing.linePrice(line.product, line.qty).displayedCents)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.quickOrderAddAll}
                    onClick={() => { cart.merge(parsed.lines.map(({ sku, qty }) => ({ sku, qty }))); setFeedback({ count: parsed.lines.length }) }}>
                    <span>{t('qoAddAll')}</span>
                  </button>
                </>
              )}
              {parsed.lines.length === 0 && parsed.issues.length === 0 && <p>{t('qoNothing')}</p>}
            </div>
          )}
          <p role="status" className="c4-notice is-ok" hidden={!done}>{done} {done && <Link href={R.cart}>{t('viewCart')}</Link>}</p>
        </div>

        <aside className="c4-qo-side" aria-label={t('qoShortcuts')}>
          <h2 className="c4-h3">{t('qoShortcuts')}</h2>
          {isPro ? (
            <>
              <h3 className="c4-h4">{t('repeat')}</h3>
              <ul className="c4-rows">
                {previousOrders.filter((order) => order.status !== 'cancelled').slice(0, 3).map((order) => (
                  <li key={order.id} className="c4-row">
                    <p><b>{order.id}</b></p>
                    <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => { const r = repeat(order); setFeedback({ count: r.lines.length }) }}><span>{t('repeat')}</span></button>
                  </li>
                ))}
              </ul>
              <h3 className="c4-h4">{t('lists')}</h3>
              <ul className="c4-rows">
                {lists.lists.map((list) => (
                  <li key={list.id} className="c4-row">
                    <p><b>{list.name[locale]}</b></p>
                    <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => { lists.addToCart(list.id); setFeedback({ list: list.name }) }}><span>{t('addList')}</span></button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p>{t('qoGuest')}</p>
              <Link href={R.account} className="c4-btn c4-btn-ghost"><span>{t('proLogin')}</span></Link>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
