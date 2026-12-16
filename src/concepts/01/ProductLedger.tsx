'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { maxQuantity } from '@/shared/domain/cart'
import type { Product } from '@/shared/domain/types'
import { usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Feedback, routes, Stock, useCartFeedback, useCopy } from './ui'

function ProductRow({ product }: { product: Product }) {
  const { c, t, locale } = useCopy()
  const { cart, add, feedback } = useCartFeedback()
  const pricing = usePricing()
  const [quantity, setQuantity] = useState('1')
  const left = maxQuantity(product) - (cart.cart.find((line) => line.sku === product.sku)?.qty ?? 0)
  const valid = Number.isSafeInteger(Number(quantity)) && Number(quantity) >= 1 && Number(quantity) <= left
  return <article className="product-row" data-testid={TID.productCard} data-sku={product.sku}>
    <Link className="row-product" data-testid={TID.productCardLink} href={routes.product(product.slug)} prefetch={false}>
      <Image className="row-thumb" src={product.images[0]} alt="" width={68} height={68} sizes="68px" />
      <div><h3>{product.title[locale]}</h3><div className="codes"><code>{product.sku}</code><span> / </span><code>{product.manufacturerRef}</code></div></div>
    </Link>
    <div className="row-spec">{product.specs.slice(0, 2).map(({ label, value }) => <span key={label.en}><small>{label[locale]}</small> {typeof value === 'string' ? value : value[locale]}</span>)}</div>
    <div className="row-stock"><Stock product={product} /></div>
    <div className="row-buy">
      <strong className="money">{pricing.format(pricing.unitPrice(product, Math.max(1, Number(quantity) || 1)))}</strong>
      {left > 0 && <div className="inline-add">
        <input type="number" aria-label={`${t('quantity')} · ${product.sku}`} min={1} max={left} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <button className="btn btn-primary" type="button" disabled={!valid} data-testid={TID.productCardAdd} aria-label={`${t('addToCart')} · ${product.sku}`}
          onClick={() => { add(product.sku, Number(quantity)); setQuantity('1') }}><Plus size={19} /><span className="row-add-label">{c('add')}</span></button>
      </div>}
      <Feedback {...feedback} />
    </div>
  </article>
}

export function ProductLedger({ products }: { products: Product[] }) {
  const { c, t } = useCopy()
  const { context } = usePricing()
  return <div className="ledger">
    <div className="ledger-head" aria-hidden="true"><span>{c('product')}</span><span>{t('specs')}</span><span>{c('availability')}</span><span>{c('price')} · {t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</span></div>
    {products.map((product) => <ProductRow key={product.sku} product={product} />)}
  </div>
}
