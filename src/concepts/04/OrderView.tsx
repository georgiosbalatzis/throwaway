'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { SHIPPING_METHODS } from '@/shared/data/shipping'
import { formatDate } from '@/shared/i18n'
import { useOrders, usePricing } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { useT } from './hooks'

const R = conceptRoutes('04')

function Inner() {
  const id = useSearchParams().get('id') ?? ''
  const { t, locale } = useT()
  const { orders, previousOrders } = useOrders()
  const pricing = usePricing()
  const order = [...orders, ...previousOrders].find((entry) => entry.id === id)
  return (
    <div className="c4-wrap c4-order" data-testid={TID.orderConfirmation}>
      <div className="c4-flag" aria-hidden="true" />
      <h1 className="c4-h1">{t('orderThanks')}</h1>
      <p className="c4-order-id">{t('orderNumber')} <b data-testid={TID.orderNumber}>{id || '—'}</b></p>
      <p className="c4-notice">{t('orderSimulated')}</p>
      {order ? (
        <div className="c4-order-box">
          <p className="c4-small">{formatDate(order.date, locale)}{order.shippingMethod ? ` · ${SHIPPING_METHODS.find((m) => m.id === order.shippingMethod)?.name[locale] ?? ''}` : ''}</p>
          <ul className="c4-mini">
            {order.lines.map((line) => {
              const product = PRODUCT_BY_SKU.get(line.sku)
              return <li key={line.sku}><span>{line.qty} × {product?.title[locale] ?? line.sku}</span><b>{product ? pricing.format(pricing.linePrice(product, line.qty).displayedCents) : ''}</b></li>
            })}
          </ul>
          <p className="c4-order-total"><span>{t('payable')}</span><b>{pricing.format(order.totalCents)}</b></p>
        </div>
      ) : <p>{t('orderNotFound')}</p>}
      <div className="c4-empty-actions">
        <Link href={R.home} className="c4-btn c4-btn-red"><span>{t('startShopping')}</span></Link>
        <Link href={R.account} className="c4-btn c4-btn-ghost"><span>{t('account')}</span></Link>
      </div>
    </div>
  )
}

export function OrderView() {
  return <Suspense fallback={<div className="c4-wrap c4-loading" role="status">…</div>}><Inner /></Suspense>
}
