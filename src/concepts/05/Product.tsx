'use client'

import { useEffect, useRef, useState } from 'react'
import { CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCT_BY_SLUG } from '@/shared/data/catalog'
import { COMPATIBILITY_NOTICE, VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { maxQuantity } from '@/shared/domain/cart'
import type { Product } from '@/shared/domain/types'
import { useAuth, useCart, usePricing, useSavedLists, useVehicle, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Breadcrumb, Icon, Photo, Quantity, routes, Stock, StoreLink, useCopy } from './core'
import { MessageForm } from './MessageForm'

function PurchaseList({ sku, qty }: { sku: string; qty: number }) {
  const { w, locale } = useCopy()
  const { lists, save } = useSavedLists()
  const [selected, setSelected] = useState('')
  const [message, setMessage] = useState('')
  return <form className="save-product" onSubmit={(event) => {
    event.preventDefault()
    const list = lists.find(({ id }) => id === selected)
    if (!list) return
    const existing = list.lines.find((line) => line.sku === sku)?.qty ?? 0
    save({ ...list, lines: [...list.lines.filter((line) => line.sku !== sku), { sku, qty: existing + qty }] })
    setMessage(w('listSaved'))
  }}>
    <label>{w('saveTo')}<select value={selected} onChange={(event) => { setSelected(event.target.value); setMessage('') }}>
      <option value="">—</option>{lists.map((list) => <option value={list.id} key={list.id}>{list.name[locale]}</option>)}
    </select></label>
    <button className="button" type="submit" disabled={!selected}>{w('listSave')}</button>
    {message && <small role="status">{message}</small>}
  </form>
}

function Record({ product }: { product: Product }) {
  const { locale, w, t } = useCopy()
  const { context, format, unitPrice } = usePricing()
  const { isPro } = useAuth()
  const cart = useCart()
  const wishlist = useWishlist()
  const vehicle = useVehicle()
  const [qty, setQty] = useState(1)
  const [image, setImage] = useState(0)
  const [notified, setNotified] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [codeFeedback, setCodeFeedback] = useState('')
  const [quote, setQuote] = useState(false)
  const addRef = useRef<HTMLDivElement>(null)
  const [barOn, setBarOn] = useState(false)
  useEffect(() => {
    const node = addRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const watch = new IntersectionObserver(([entry]) => setBarOn(!entry.isIntersecting && entry.boundingClientRect.top < 0), { threshold: 0 })
    watch.observe(node)
    return () => watch.disconnect()
  }, [])
  const category = CATEGORY_BY_ID.get(product.subcategoryId ?? product.categoryId)
  const price = unitPrice(product, qty)
  const saved = wishlist.has(product.sku)
  const remaining = maxQuantity(product) - (cart.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0)
  const applications = VEHICLE_APPLICATIONS.filter(({ engineId }) => product.compatibility.includes(engineId))

  return <>
    <Breadcrumb current={product.sku} parent={category ? { href: routes.category(category.slug), label: category.name[locale] } : undefined} />
    <div className="record-heading"><p>{product.brand} · {product.sku}</p><h1 data-testid={TID.pdpTitle}>{product.title[locale]}</h1></div>
    <div className="record-grid">
      <section className="gallery" data-testid={TID.pdpGallery} aria-label={product.title[locale]}>
        <div className="main-photo"><Photo testId={TID.pdpGalleryMain} product={product} index={image} sizes="(max-width: 739px) 93.5vw, (max-width: 1599px) 47vw, 760px" priority={image === 0} /></div>
        <div className="thumbnails">{product.images.map((src, index) => <button key={src + index} type="button" data-testid={TID.pdpGalleryThumb} aria-pressed={image === index}
          aria-label={product.title[locale] + ' · ' + (index + 1)} onClick={() => setImage(index)}><Photo product={product} index={index} sizes="64px" decorative /></button>)}</div>
      </section>
      <section className="buy-box" aria-label={w('cartReview')}>
        <div className="buy-price"><strong data-testid={TID.pdpPrice} data-cents={price}>{format(price)}</strong><span>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')} · {product.packaging[locale]}</span></div>
        <div className="warehouse-stock"><div><strong>{w('warehouse')}</strong><Stock product={product} detail /></div><small>{product.deliveryEstimate[locale]}</small></div>
        {product.stock.status === 'out_of_stock' ? <button className="button" type="button" data-testid={TID.pdpNotify} disabled={notified} onClick={() => setNotified(true)}>{w('notify')}</button>
          : <div className="buy-actions" ref={addRef}><Quantity value={qty} max={maxQuantity(product)} onChange={setQty} test="pdp" />
            <button type="button" className="button accent" data-testid={TID.pdpAddToCart} disabled={!remaining} onClick={() => {
              cart.add(product.sku, qty); setFeedback(qty > remaining ? w('limited') : w('added'))
            }}><Icon name="cart" />{t('addToCart')}</button></div>}
        <div className="actions">
          <button type="button" className="button outline" data-testid={TID.pdpWishlist} aria-pressed={saved} onClick={() => wishlist.toggle(product.sku)}><Icon name="heart" />{w(saved ? 'favoritesRemove' : 'favoritesAdd')}</button>
          <button type="button" className="button outline" data-testid={TID.pdpQuote} aria-expanded={quote} onClick={() => setQuote(!quote)}>{w('quote')}</button>
        </div>
        {feedback && <p className="feedback" role="status">{feedback} <StoreLink href={routes.cart}>{t('cart')}</StoreLink></p>}
        {notified && <p className="feedback" role="status">{w('notified')}</p>}
        {isPro && <PurchaseList sku={product.sku} qty={qty} />}
        {isPro && product.quantityBreaks.length > 0 && <div className="tiers"><h2>{w('tiers')}</h2><dl>
          {[{ minQty: 1 }, ...product.quantityBreaks.filter(({ minQty }) => minQty !== 1)].map(({ minQty }) => <div key={minQty}>
            <dt>{w('from')} {minQty} {t('pack')}</dt><dd>{format(unitPrice(product, minQty))}</dd>
          </div>)}
        </dl></div>}
      </section>
    </div>
    {quote && <section className="form-panel quote-panel"><h2>{w('quote')}</h2><p>{w('quoteLead')}</p><MessageForm quoteLines={[{ sku: product.sku, qty }]} /></section>}
    <div className="record-details">
      <section className="record-section" data-testid={TID.pdpSpecs}><h2>{t('specs')}</h2><p>{product.description[locale]}</p>
        <dl>{[[w('code') + ' (SKU)', product.sku], [w('reference'), product.manufacturerRef], ['EAN', product.ean]].map(([label, code]) => <div key={label} className="code-row">
          <dt>{label}</dt><dd>{code}<button className="quiet" type="button" aria-label={w('copy') + ' ' + label} onClick={async () => {
            try { await navigator.clipboard.writeText(code); setCodeFeedback(w('copied')) } catch { setCodeFeedback(w('copyFailed')) }
          }}><Icon name="copy" /></button></dd>
        </div>)}</dl>
        {codeFeedback && <p className="feedback" role="status">{codeFeedback}</p>}
        <dl>{product.specs.map(({ label, value }, index) => <div key={index}><dt>{label[locale]}</dt><dd>{typeof value === 'string' ? value : value[locale]}</dd></div>)}</dl>
        {product.crossReferences.length > 0 && <><h3>{w('crossRefs')}</h3><dl>{product.crossReferences.map(({ brand, ref }) => <div key={brand + ref}><dt>{brand}</dt><dd>{ref}</dd></div>)}</dl></>}
      </section>
      <section className="record-section" data-testid={TID.pdpCompatibility}><h2>{t('compatibleVehicles')}</h2><p>{COMPATIBILITY_NOTICE[locale]}</p>
        {vehicle.vehicleId && <p className="feedback">{w(product.compatibility.includes(vehicle.vehicleId) ? 'fitYes' : 'fitNo')}</p>}
        {applications.length ? <ul className="fit-list">{applications.map(({ make, model, label, years, engineId }) => <li key={engineId}>{make} {model} · {label} · {years.join('–')}</li>)}</ul> : <p>{w('noFit')}</p>}
        <StoreLink href={routes.home + '#vehicle'} className="text-link">{t('chooseVehicle')} <Icon name="arrow" /></StoreLink>
      </section>
    </div>
    {barOn && product.stock.status !== 'out_of_stock' && <div className="buy-bar" role="region" aria-label={w('cartReview')}>
      <div><strong>{format(price)}</strong><small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></div>
      <button type="button" className="button accent" disabled={!remaining} onClick={() => { cart.add(product.sku, qty); setFeedback(qty > remaining ? w('limited') : w('added')) }}><Icon name="cart" />{t('addToCart')}</button>
    </div>}
  </>
}

export default function ProductPage({ slug }: { slug: string }) {
  const product = PRODUCT_BY_SLUG.get(slug)
  const { w } = useCopy()
  return product ? <Record product={product} key={product.sku} /> : <p role="status">{w('loading')}</p>
}
