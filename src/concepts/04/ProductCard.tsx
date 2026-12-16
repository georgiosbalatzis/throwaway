'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Plus } from 'lucide-react'
import type { Product } from '@/shared/domain/types'
import { useAuth, useCart, usePricing, useVehicle, useWishlist } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { specNumeral, stockText, useT } from './hooks'

const R = conceptRoutes('04')

export function StockTag({ product }: { product: Product }) {
  const { locale } = useT()
  return <span className={`c4-stock is-${product.stock.status}`}><i aria-hidden="true" />{stockText(product, locale)}</span>
}

export function ProductCard({ product, feature = false, priority = false }: { product: Product; feature?: boolean; priority?: boolean }) {
  const { t, locale } = useT()
  const pricing = usePricing()
  const cart = useCart()
  const wish = useWishlist()
  const { isPro } = useAuth()
  const { vehicleId } = useVehicle()
  const numeral = specNumeral(product, locale)
  const saved = wish.has(product.sku)
  const unavailable = product.stock.status === 'out_of_stock'
  const fits = vehicleId ? product.compatibility.includes(vehicleId) : false
  const tier = product.quantityBreaks[0]
  const title = product.title[locale]
  const sizes = feature
    ? '(max-width: 559px) 92vw, (max-width: 1279px) 46vw, 715px'
    : `${priority ? '' : 'auto, '}(max-width: 559px) 116px, (max-width: 1023px) 46vw, (max-width: 1279px) 36vw, 300px`

  return (
    <article className={`c4-card${feature ? ' is-feature' : ''}${unavailable ? ' is-out' : ''}`} data-testid={TID.productCard} data-sku={product.sku}>
      <div className="c4-card-photo">
        <Image src={product.images[0]} alt="" width={feature ? 640 : 360} height={feature ? 640 : 360}
          sizes={sizes} priority={priority} className="c4-card-img" />
        {fits && <span className="c4-fit">{t('fits')}</span>}
      </div>
      <p className="c4-card-band"><b className="c4-card-num">{numeral.big}</b>{numeral.small && <span>{numeral.small}</span>}</p>
      <div className="c4-card-body">
        <p className="c4-card-brand">{product.brand}<span> · {product.manufacturerRef}</span></p>
        <h3 className="c4-card-title">
          <Link href={R.product(product.slug)} data-testid={TID.productCardLink} className="c4-stretch">{title}</Link>
        </h3>
        <div className="c4-card-foot">
          <div>
            <p className="c4-price" data-cents={pricing.unitPrice(product, 1)}>{pricing.format(pricing.unitPrice(product, 1))}</p>
            {isPro && tier && <p className="c4-tier">{t('fromQty').replace('{n}', String(tier.minQty))} {pricing.format(pricing.unitPrice(product, tier.minQty))}</p>}
            <StockTag product={product} />
          </div>
          <div className="c4-card-actions">
            <button type="button" className="c4-icon-btn c4-heart" aria-pressed={saved}
              aria-label={`${saved ? t('favRemove') : t('favAdd')}: ${title}`} onClick={() => wish.toggle(product.sku)}>
              <Heart aria-hidden="true" size={20} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="c4-add" data-testid={TID.productCardAdd} disabled={unavailable}
              aria-label={`${t('add')}: ${title}`} onClick={() => cart.add(product.sku, 1)}>
              <Plus aria-hidden="true" size={22} strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
