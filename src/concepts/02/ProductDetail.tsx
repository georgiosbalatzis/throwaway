'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Heart } from 'lucide-react'
import { CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCT_BY_SLUG } from '@/shared/data/catalog'
import { VEHICLE_APPLICATIONS, COMPATIBILITY_NOTICE } from '@/shared/data/vehicles'
import { maxQuantity } from '@/shared/domain/cart'
import type { Product } from '@/shared/domain/types'
import { useAuth, useCart, usePricing, useVehicle, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { Modal, Price, Quantity, routes } from './ui'
import { QuoteForm } from './Forms'
import { CartPreview } from './Cart'

export function Stock({ product, testId }: { product: Product; testId?: string }) {
  const { t } = useCopy()
  const { status, leadTimeDays } = product.stock
  return <p className="stock" data-testid={testId} data-status={status}>
    {t(status)}{leadTimeDays && <span> · {leadTimeDays.join('–')} {t('businessDays')}</span>}
  </p>
}

function Detail({ product }: { product: Product }) {
  const { c, t, locale } = useCopy()
  const cart = useCart()
  const wishlist = useWishlist()
  const { isPro } = useAuth()
  const pricing = usePricing()
  const { vehicleId } = useVehicle()
  const [qty, setQty] = useState(1)
  const [image, setImage] = useState(0)
  const [message, setMessage] = useState<'added' | 'notifyDone' | 'quantityLimit' | null>(null)
  const [dialog, setDialog] = useState<'quote' | 'cart' | null>(null)
  const favorite = wishlist.has(product.sku)
  const max = maxQuantity(product)
  const remaining = max - (cart.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0)
  const category = CATEGORY_BY_ID.get(product.subcategoryId ?? product.categoryId)
  const compatible = VEHICLE_APPLICATIONS.filter(({ engineId }) => product.compatibility.includes(engineId))
  return <div className="frame product-page">
    <nav className="breadcrumb" aria-label={c('catalog')}>
      <Link href={routes.search()}>{c('catalog')}</Link>
      {category && <Link href={routes.category(category.slug)}>{category.name[locale]}</Link>}
    </nav>
    <div className="detail-grid">
      <div className="gallery" data-testid={TID.pdpGallery}>
        <div className="plate gallery-main">
          <Image src={product.images[image]} alt={product.title[locale]} fill preload={image === 0} loading={image === 0 ? undefined : 'eager'} fetchPriority={image === 0 ? 'high' : undefined} sizes="(max-width: 760px) calc(100vw - 40px), (min-width: 1742px) 826px, 47vw" data-testid={TID.pdpGalleryMain} />
        </div>
        {product.images.length > 1 && <div className="thumbnails">
          {product.images.map((src, index) => <button key={src} type="button" className="plate" aria-label={`${c('photo')} ${index + 1}`}
            aria-pressed={image === index} data-testid={TID.pdpGalleryThumb} onClick={() => setImage(index)}>
            <Image src={src} alt="" fill sizes="64px" />
          </button>)}
        </div>}
      </div>
      <div className="buy">
        <p className="product-brand">{product.brand}</p>
        <h1 data-testid={TID.pdpTitle}>{product.title[locale]}</h1>
        <p>{product.shortDescription[locale]}</p>
        <Stock product={product} testId={TID.pdpStock} />
        <p className="muted">{product.packaging[locale]} / {product.manufacturerRef}</p>
        {max > 0 && <Quantity ids={{ input: TID.pdpQtyInput, inc: TID.pdpQtyInc, dec: TID.pdpQtyDec }} value={qty} max={max} onChange={setQty} />}
        <div className="purchase-dock">
          <div className="detail-price">
            <Price cents={pricing.unitPrice(product, qty)} testId={TID.pdpPrice} />
            <small>{t(pricing.context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small>
          </div>
          {max > 0 ? <button type="button" className="button primary purchase" data-testid={TID.pdpAddToCart} onClick={() => {
            if (remaining < qty) { setMessage('quantityLimit'); return }
            cart.add(product.sku, qty)
            setMessage('added')
          }}>{t('addToCart')}</button> : <button type="button" className="button primary purchase" data-testid={TID.pdpNotify} onClick={() => setMessage('notifyDone')}>{c('notify')}</button>}
          <div className="purchase-feedback">
            <p role="status" className={message === 'quantityLimit' ? 'field-error' : 'feedback'}>{message && c(message)}</p>
            {message === 'added' && <button className="text-link" type="button" onClick={() => setDialog('cart')}>{c('cartPreview')}</button>}
          </div>
        </div>
        <div className="buy-actions">
          <button className="text-link" type="button" aria-pressed={favorite} data-testid={TID.pdpWishlist} onClick={() => wishlist.toggle(product.sku)}>
            <Heart size={17} strokeWidth={1.5} aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />{c(favorite ? 'removeFavorite' : 'addFavorite')}
          </button>
          {isPro && <button className="text-link" type="button" data-testid={TID.pdpQuote} onClick={() => setDialog('quote')}>{t('requestQuote')}</button>}
        </div>
        {isPro && product.quantityBreaks.length > 0 && <div className="price-breaks">
          <h2>{c('priceTiers')}</h2>
          <dl>{product.quantityBreaks.map(({ minQty }) => <div key={minQty}><dt>{c('from')} {minQty} {t('unit')}</dt><dd><Price cents={pricing.unitPrice(product, minQty)} /></dd></div>)}</dl>
        </div>}
      </div>
    </div>
    <div className="detail-notes">
      <section data-testid={TID.pdpSpecs}>
        <h2>{t('specs')}</h2>
        <p>{product.description[locale]}</p>
        <dl className="specs">
          <div><dt>{c('sku')}</dt><dd>{product.sku}</dd></div>
          <div><dt>{c('ref')}</dt><dd>{product.manufacturerRef}</dd></div>
          <div><dt>EAN</dt><dd>{product.ean}</dd></div>
          <div><dt>{c('packaging')}</dt><dd>{product.packaging[locale]}</dd></div>
          {product.specs.map(({ label, value }) => <div key={label.en}><dt>{label[locale]}</dt><dd>{typeof value === 'string' ? value : value[locale]}</dd></div>)}
        </dl>
        {product.crossReferences.length > 0 && <><h3>{c('crossRefs')}</h3><ul>{product.crossReferences.map(({ brand, ref }) => <li key={ref}>{brand} {ref}</li>)}</ul></>}
      </section>
      <section data-testid={TID.pdpCompatibility}>
        <h2>{t('compatibleVehicles')}</h2>
        <p>{COMPATIBILITY_NOTICE[locale]}</p>
        {vehicleId && <p>{c(product.compatibility.includes(vehicleId) ? 'fitYes' : 'fitNo')}</p>}
        {compatible.length ? <ul>{compatible.map((vehicle) => <li key={vehicle.engineId}>{vehicle.make} {vehicle.model} {vehicle.label} ({vehicle.years.join('–')})</li>)}</ul> : <p>{c('noFit')}</p>}
      </section>
    </div>
    {dialog === 'quote' && <Modal title={t('requestQuote')} className="side-sheet" onClose={() => setDialog(null)}><QuoteForm lines={[{ sku: product.sku, qty }]} /></Modal>}
    {dialog === 'cart' && <CartPreview onClose={() => setDialog(null)} />}
  </div>
}

export function ProductDetail({ slug }: { slug: string }) {
  const product = PRODUCT_BY_SLUG.get(slug)
  const { c } = useCopy()
  return product ? <Detail key={product.sku} product={product} /> : <div className="frame loading-state" role="status">{c('loading')}</div>
}
