'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Bell, FileText, Heart, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { CATEGORY_BY_ID } from '@/shared/data/categories'
import { COMPATIBILITY_NOTICE, VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { PRODUCT_BY_SLUG } from '@/shared/data/catalog'
import { maxQuantity } from '@/shared/domain/cart'
import type { Product } from '@/shared/domain/types'
import { usePricing, useVehicle, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { QuoteForm } from './Forms'
import { ButtonLink, Dialog, Feedback, Loading, Quantity, routes, Stock, useCartFeedback, useCopy, VehicleCurrent } from './ui'

function Gallery({ product }: { product: Product }) {
  const { c, locale } = useCopy()
  const [index, setIndex] = useState(0)
  const [diagram, setDiagram] = useState(false)
  const firstSpec = product.specs[0]
  return <section className="detail-gallery" data-testid={TID.pdpGallery} aria-label={c('photos')}>
    <div className="finder-tabs" role="group" aria-label={c('photos')}>
      <button type="button" aria-pressed={!diagram} onClick={() => setDiagram(false)}>{c('photos')}</button>
      <button type="button" aria-pressed={diagram} onClick={() => setDiagram(true)}>{c('diagram')}</button>
    </div>
    <figure className={`gallery-image${diagram ? ' annotated' : ''}`}>
      <Image data-testid={TID.pdpGalleryMain} src={product.images[index]} alt={`${product.title[locale]} · ${c('photo')} ${index + 1}`} fill preload={index === 0} loading={index === 0 ? undefined : 'eager'} fetchPriority={index === 0 ? 'high' : undefined}
        sizes="(min-width: 1632px) 530px, (min-width: 1200px) 33vw, (min-width: 650px) 46vw, calc(100vw - 32px)" />
      {diagram && <><svg viewBox="0 0 360 360" preserveAspectRatio="none" aria-hidden="true"><path d="M25 42h87l42 50m182 224h-92l-32-37M25 85V42h43m268 232v42h-44" fill="none" stroke="currentColor" /><circle cx="154" cy="92" r="3" /><circle cx="212" cy="279" r="3" /></svg>
        <span className="annotate-top"><code>{product.manufacturerRef}</code></span>
        {firstSpec && <span className="annotate-bottom">{typeof firstSpec.value === 'string' ? firstSpec.value : firstSpec.value[locale]}</span>}
        <figcaption>{c('diagramNote')}</figcaption></>}
    </figure>
    {!diagram && <div className="thumbnails">{product.images.map((src, position) => <button key={`${src}-${position}`} type="button" aria-pressed={index === position} aria-label={`${c('photo')} ${position + 1}`} data-testid={TID.pdpGalleryThumb} onClick={() => setIndex(position)}>
      <Image src={src} alt="" width={60} height={60} sizes="60px" />
    </button>)}</div>}
  </section>
}

function Specs({ product }: { product: Product }) {
  const { c, t, locale } = useCopy()
  return <section className="detail-specs" data-testid={TID.pdpSpecs}>
    <h2>{t('specs')}</h2>
    <p>{product.description[locale]}</p>
    <dl className="spec-table">
      <dt>SKU</dt><dd><code>{product.sku}</code></dd>
      <dt>{c('ref')}</dt><dd><code>{product.manufacturerRef}</code></dd>
      <dt>EAN</dt><dd><code>{product.ean}</code></dd>
      <dt>{c('packaging')}</dt><dd>{product.packaging[locale]}</dd>
      <dt>{c('weight')}</dt><dd>{product.weightKg.toLocaleString(locale === 'el' ? 'el-GR' : 'en-IE')} kg</dd>
      {product.specs.map(({ label, value }) => <div key={label.en}><dt>{label[locale]}</dt><dd>{typeof value === 'string' ? value : value[locale]}</dd></div>)}
    </dl>
    {product.crossReferences.length > 0 && <><h3>{c('references')}</h3><dl className="spec-table">
      {product.crossReferences.map(({ brand, ref }) => <div key={`${brand}-${ref}`}><dt>{brand}</dt><dd><code>{ref}</code></dd></div>)}
    </dl></>}
  </section>
}

function Detail({ product }: { product: Product }) {
  const { c, t, locale } = useCopy()
  const { vehicleId } = useVehicle()
  const favorites = useWishlist()
  const pricing = usePricing()
  const { cart, add, feedback, report } = useCartFeedback()
  const [quantity, setQuantity] = useState(1)
  const category = CATEGORY_BY_ID.get(product.subcategoryId ?? product.categoryId)
  const left = maxQuantity(product) - (cart.cart.find((line) => line.sku === product.sku)?.qty ?? 0)
  const qty = Math.min(quantity, Math.max(left, 1))
  const price = pricing.unitPrice(product, qty)
  const favored = favorites.has(product.sku)
  const fit = vehicleId && product.compatibility.includes(vehicleId)
  const applications = VEHICLE_APPLICATIONS.filter((entry) => product.compatibility.includes(entry.engineId))
  return <div className="container content pdp">
    <header className="page-heading">
      <nav className="breadcrumb" aria-label={c('catalog')}>
        <Link href={routes.home}>{c('home')}</Link><span aria-hidden="true">/</span>
        {category && <Link href={routes.category(category.slug)}>{category.name[locale]}</Link>}
      </nav>
      <div className="pdp-heading"><h1 data-testid={TID.pdpTitle}>{product.title[locale]}</h1><code>{product.sku}</code></div>
      <VehicleCurrent />
    </header>
    <div className="detail-grid">
      <Gallery product={product} />
      <section className="order-box" aria-label={c('orderSheet')}>
        <div className="order-box-title"><h2>{c('orderSheet')}</h2><code>{product.manufacturerRef}</code></div>
        {vehicleId && <p className="fit-verdict">{c(fit ? 'fit' : 'noFit')}</p>}
        <Stock product={product} detail />
        <p className="delivery-estimate">{product.deliveryEstimate[locale]}</p>
        {pricing.context.audience === 'pro' && product.quantityBreaks.length > 0 && <div className="tiers"><h3>{c('tiers')}</h3><dl className="spec-table">
          {product.quantityBreaks.map(({ minQty }) => <div key={minQty}><dt>{minQty}+ {t('unit')}</dt><dd>{pricing.format(pricing.unitPrice(product, minQty))}</dd></div>)}
        </dl></div>}
        <div className="purchase-rail">
          <div className="pdp-price"><strong className="money" data-testid={TID.pdpPrice} data-cents={price}>{pricing.format(price)}</strong><span>{t(pricing.context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</span></div>
          {product.stock.status === 'out_of_stock' ? <button className="btn btn-primary" type="button" data-testid={TID.pdpNotify} onClick={() => report('notified')}><Bell size={18} aria-hidden="true" />{c('notify')}</button>
            : <div className="pdp-buy">
              <Quantity value={qty} max={left} onChange={setQuantity} kind="pdp" />
              <button type="button" className="btn btn-primary" data-testid={TID.pdpAddToCart} disabled={left < 1} onClick={() => add(product.sku, qty)}><ShoppingCart size={18} aria-hidden="true" />{t('addToCart')}</button>
            </div>}
          <div className="purchase-status">
            {left < 1 && product.stock.status !== 'out_of_stock' && <small>{c('limit')}</small>}
            <Feedback {...feedback} />
            {feedback.text === c('added') && <ButtonLink href={routes.cart}>{t('cart')} <ArrowRight size={17} aria-hidden="true" /></ButtonLink>}
          </div>
        </div>
        <div className="detail-actions">
          <button type="button" className="btn" aria-pressed={favored} data-testid={TID.pdpWishlist} onClick={() => favorites.toggle(product.sku)}><Heart size={17} fill={favored ? 'currentColor' : 'none'} />{c(favored ? 'favoriteRemove' : 'favoriteAdd')}</button>
          <Dialog title={t('requestQuote')} trigger={(open, id) => <button type="button" className="btn" aria-controls={id} aria-haspopup="dialog" data-testid={TID.pdpQuote} onClick={open}>{t('requestQuote')}</button>}>
            {() => <QuoteForm lines={[{ sku: product.sku, qty }]} />}
          </Dialog>
          <Dialog title={c('documents')} trigger={(open, id) => <button type="button" className="text-button" aria-controls={id} aria-haspopup="dialog" onClick={open}><FileText size={17} />{c('documents')}</button>}>
            {() => <div className="product-sheet"><p className="sample">{c('sample')}</p><h3>{product.title[locale]}</h3><dl className="spec-table">
              <dt>SKU</dt><dd><code>{product.sku}</code></dd><dt>EAN</dt><dd><code>{product.ean}</code></dd>
              {product.specs.map(({ label, value }) => <div key={label.en}><dt>{label[locale]}</dt><dd>{typeof value === 'string' ? value : value[locale]}</dd></div>)}
            </dl><button className="btn" type="button" onClick={() => window.print()}>{c('print')}</button></div>}
          </Dialog>
        </div>
      </section>
      <Specs product={product} />
      <section className="compatibility" data-testid={TID.pdpCompatibility}>
        <h2>{t('compatibleVehicles')}</h2><p>{COMPATIBILITY_NOTICE[locale]}</p>
        {applications.length > 0 ? <ul>{applications.map(({ make, model, label, years, engineId }) => <li key={engineId} data-matched={engineId === vehicleId}><b>{make} {model}</b> {label} · {years.join('–')}</li>)}</ul> : <p>{c('noFitData')}</p>}
      </section>
    </div>
  </div>
}

export function ProductDetail({ slug }: { slug: string }) {
  const product = PRODUCT_BY_SLUG.get(slug)
  return product ? <Detail key={product.sku} product={product} /> : <Loading />
}
