'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Heart, Minus, Plus, Truck } from 'lucide-react'
import { CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCT_BY_SLUG } from '@/shared/data/catalog'
import { VEHICLES } from '@/shared/data/vehicles'
import { maxQuantity } from '@/shared/domain/cart'
import { COMMERCE } from '@/shared/i18n'
import { useAuth, useCart, usePricing, useVehicle, useWishlist } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { Chevrons } from './Glyphs'
import { complementsOf } from './complements'
import { vehicleLabel } from './Garage'
import { ProductCard } from './ProductCard'
import { QuoteForm } from './QuoteForm'
import { specNumeral, specValue, stockText, useT } from './hooks'

const R = conceptRoutes('04')

function Notify({ title }: { title: string }) {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  if (state === 'done') return <p className="c4-notice is-ok" role="status">{t('notifyDone')}</p>
  return (
    <div className="c4-notify">
      <button type="button" className="c4-btn c4-btn-ghost c4-btn-block" data-testid={TID.pdpNotify} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{t('notify')}</span>
      </button>
      {open && (
        <form noValidate onSubmit={(event) => { event.preventDefault(); setState(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'done' : 'error') }} className="c4-form">
          <div className="c4-field">
            <label htmlFor="c4-notify-email">{t('email')}</label>
            <input id="c4-notify-email" type="email" name="email" autoComplete="off" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={state === 'error'}
              aria-describedby={state === 'error' ? 'c4-notify-err' : undefined} placeholder="name@example.test" />
            {state === 'error' && <p className="c4-err" id="c4-notify-err" role="alert">{t('errEmail')}</p>}
          </div>
          <button type="submit" className="c4-btn c4-btn-red"><span>{t('notifyConfirm')}</span></button>
          <p className="c4-small">{t('simulated')} · {title}</p>
        </form>
      )}
    </div>
  )
}

export function Pdp({ slug }: { slug: string }) {
  const product = PRODUCT_BY_SLUG.get(slug)
  const { t, locale } = useT()
  const pricing = usePricing()
  const cart = useCart()
  const wish = useWishlist()
  const { isPro } = useAuth()
  const { vehicleId } = useVehicle()
  const [qty, setQty] = useState(1)
  const [image, setImage] = useState(0)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [feedback, setFeedback] = useState<'added' | 'limited' | 'full'>()
  const [buyVisible, setBuyVisible] = useState(true)
  const addRef = useRef<HTMLButtonElement>(null)
  const addedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const productSku = product?.sku
  useEffect(() => {
    const node = addRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setBuyVisible(entry.intersectionRatio >= 0.99), { threshold: 0.99 })
    io.observe(node)
    return () => io.disconnect()
  }, [productSku])

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  if (!product) return <div className="c4-wrap c4-loading" role="status">{t('loadingProduct')}</div>
  const max = Math.max(1, maxQuantity(product))
  const unavailable = product.stock.status === 'out_of_stock'
  const unit = pricing.unitPrice(product, qty)
  const inCart = cart.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0
  const numeral = specNumeral(product, locale)
  const saved = wish.has(product.sku)
  const category = CATEGORY_BY_ID.get(product.subcategoryId ?? product.categoryId)
  const parent = CATEGORY_BY_ID.get(product.categoryId)
  const title = product.title[locale]
  const fits = vehicleId ? product.compatibility.includes(vehicleId) : null
  const vInfo = vehicleLabel(vehicleId)
  const clamp = (value: number) => Math.min(max, Math.max(1, Math.round(value) || 1))
  const related = complementsOf(product)
  const compat = product.compatibility.map((id) => ({ id, info: vehicleLabel(id) })).filter((entry) => entry.info)

  function addToCart() {
    if (!product) return
    const available = max - inCart
    if (available > 0) cart.add(product.sku, qty)
    clearTimeout(addedTimer.current)
    setFeedback(available <= 0 ? 'full' : qty > available ? 'limited' : 'added')
    addedTimer.current = setTimeout(() => setFeedback(undefined), 3000)
  }

  return (
    <div className="c4-pdp">
      <div className="c4-stage">
        <div className="c4-wrap">
          <nav aria-label={t('breadcrumb')} className="c4-crumbs is-dark">
            <Link href={R.home}>{t('home')}</Link><Chevrons size={12} />
            {parent && <><Link href={R.category(parent.slug)}>{parent.name[locale]}</Link><Chevrons size={12} /></>}
            {category && category.id !== parent?.id && <><Link href={R.category(category.slug)}>{category.name[locale]}</Link><Chevrons size={12} /></>}
            <span aria-current="page">{product.manufacturerRef}</span>
          </nav>
          <div className="c4-pdp-grid">
            <div className="c4-gallery" data-testid={TID.pdpGallery}>
              <div className="c4-gallery-main">
                <Image key={product.images[image]} src={product.images[image]} alt={title} width={720} height={720} preload={image === 0} loading={image === 0 ? undefined : 'eager'} fetchPriority={image === 0 ? 'high' : undefined}
                  sizes="(min-width: 1360px) 690px, (min-width: 1024px) 50vw, 94vw" data-testid={TID.pdpGalleryMain} className="c4-gallery-img" />
              </div>
              <p className="c4-gallery-band"><b className="c4-gallery-num">{numeral.big}</b>{numeral.small && <span>{numeral.small}</span>}</p>
              <ul className="c4-thumbs">
                {product.images.map((src, index) => (
                  <li key={src}>
                    <button type="button" data-testid={TID.pdpGalleryThumb} aria-current={index === image} aria-label={`${t('image')} ${index + 1}`} onClick={() => setImage(index)}>
                      <Image src={src} alt="" width={120} height={120} sizes="88px" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="c4-buy">
              <p className="c4-buy-brand">{product.brand}<span> · {category?.name[locale]}</span></p>
              <h1 className="c4-pdp-title" data-testid={TID.pdpTitle}>{title}</h1>
              <p className="c4-buy-codes">
                <span>{t('sku')} <b>{product.sku}</b></span><span>{t('ref')} <b>{product.manufacturerRef}</b></span><span>EAN <b>{product.ean}</b></span>
              </p>
              <div className="c4-buy-price">
                <p className="c4-pdp-price" data-testid={TID.pdpPrice} data-cents={unit}>{pricing.format(unit)}</p>
                <p className="c4-vatnote">{pricing.context.vatMode === 'incl' ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]}{isPro ? ` · ${t('proTier')}` : ''}</p>
              </div>
              <p className="c4-stockline" data-testid={TID.pdpStock} data-status={product.stock.status}>
                <span className={`c4-stock is-${product.stock.status}`}><i aria-hidden="true" />{stockText(product, locale)}</span>
                {!unavailable && product.stock.status !== 'on_request' && <span className="c4-ship"><Truck aria-hidden="true" size={16} /> {product.deliveryEstimate[locale]}</span>}
              </p>
              {fits !== null && vInfo && (
                <p className={`c4-fitline ${fits ? 'is-fit' : 'is-nofit'}`}>
                  {fits ? t('fitsYes') : t('fitsNo')} {vInfo.make} {vInfo.model}
                </p>
              )}

              {!unavailable ? (
                <div className="c4-qtyrow">
                  <div className="c4-qty" role="group" aria-label={t('quantity')}>
                    <button type="button" data-testid={TID.pdpQtyDec} aria-label={t('qtyDec')} onClick={() => setQty(clamp(qty - 1))} disabled={qty <= 1}><Minus aria-hidden="true" size={18} /></button>
                    <input type="number" name="quantity" min={1} max={max} inputMode="numeric" aria-label={t('quantity')} data-testid={TID.pdpQtyInput} value={qty}
                      onChange={(event) => setQty(clamp(Number(event.target.value)))} />
                    <button type="button" data-testid={TID.pdpQtyInc} aria-label={t('qtyInc')} onClick={() => setQty(clamp(qty + 1))} disabled={qty >= max}><Plus aria-hidden="true" size={18} /></button>
                  </div>
                  <button type="button" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.pdpAddToCart} ref={addRef} onClick={addToCart}>
                    <span>{COMMERCE.addToCart[locale]}</span>
                  </button>
                </div>
              ) : (
                <div className="c4-qtyrow is-out">
                  <button type="button" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.pdpAddToCart} disabled><span>{COMMERCE.out_of_stock[locale]}</span></button>
                  <Notify title={title} />
                </div>
              )}
              <p className="c4-added" role="status">{feedback && <>{t(feedback)} <Link href={R.cart}>{t('viewCart')}</Link></>}</p>

              <div className="c4-buy-aux">
                <button type="button" className="c4-btn c4-btn-ghost" data-testid={TID.pdpWishlist} aria-pressed={saved} onClick={() => wish.toggle(product.sku)}>
                  <Heart aria-hidden="true" size={18} fill={saved ? 'currentColor' : 'none'} /><span>{saved ? t('favRemove') : t('favAdd')}</span>
                </button>
                {isPro ? (
                  <button type="button" className="c4-btn c4-btn-ghost" data-testid={TID.pdpQuote} aria-expanded={quoteOpen} onClick={() => setQuoteOpen(!quoteOpen)}>
                    <span>{COMMERCE.requestQuote[locale]}</span>
                  </button>
                ) : (
                  <Link href={R.account} className="c4-btn c4-btn-ghost"><span>{t('proPricesLink')}</span></Link>
                )}
              </div>
              {isPro && quoteOpen && <div className="c4-quote"><QuoteForm lines={[{ sku: product.sku, qty }]} /></div>}
            </div>
          </div>
        </div>
      </div>

      <div className="c4-wrap c4-pdp-body">
        <section aria-labelledby="c4-specs-h" data-testid={TID.pdpSpecs} className="c4-block">
          <h2 id="c4-specs-h" className="c4-h2">{COMMERCE.specs[locale]}</h2>
          <p className="c4-lead">{product.description[locale]}</p>
          <dl className="c4-specs">
            {product.specs.map((spec) => (
              <div key={spec.label.en}><dt>{spec.label[locale]}</dt><dd>{specValue(spec.value, locale)}</dd></div>
            ))}
            <div><dt>{t('brand')}</dt><dd>{product.brand}</dd></div>
            <div><dt>{t('packaging')}</dt><dd>{product.packaging[locale]}</dd></div>
            <div><dt>{t('weight')}</dt><dd>{product.weightKg.toLocaleString(locale === 'el' ? 'el-GR' : 'en-IE')} kg</dd></div>
            {product.crossReferences.map((ref) => <div key={ref.ref}><dt>{t('crossRef')}</dt><dd>{ref.brand} {ref.ref}</dd></div>)}
          </dl>
          {isPro && product.quantityBreaks.length > 0 && (
            <div className="c4-breaks">
              <h3 className="c4-h3">{t('qtyBreaks')}</h3>
              <table>
                <caption className="c4-vh">{t('qtyBreaks')}</caption>
                <thead><tr><th scope="col">{t('quantity')}</th><th scope="col">{t('unitPrice')}</th></tr></thead>
                <tbody>
                  <tr><th scope="row">1+</th><td>{pricing.format(pricing.unitPrice(product, 1))}</td></tr>
                  {product.quantityBreaks.map((tier) => <tr key={tier.minQty}><th scope="row">{tier.minQty}+</th><td>{pricing.format(pricing.unitPrice(product, tier.minQty))}</td></tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="c4-compat-h" data-testid={TID.pdpCompatibility} className="c4-block c4-block-dark">
          <h2 id="c4-compat-h" className="c4-h2">{COMMERCE.compatibleVehicles[locale]}</h2>
          <p className="c4-small">{t('compatNote')}</p>
          {compat.length ? (
            <ul className="c4-compat">
              {compat.map(({ id, info }) => (
                <li key={id} className={id === vehicleId ? 'is-mine' : undefined}>
                  <b>{info!.make} {info!.model}</b><span>{info!.engine} · {info!.years[0]}–{info!.years[1]}</span>
                </li>
              ))}
            </ul>
          ) : <p>{t('compatNone')}</p>}
          {!vehicleId && VEHICLES.length > 0 && <p className="c4-small">{t('compatHint')}</p>}
        </section>

        {related.length > 0 && (
          <section aria-labelledby="c4-rel-h" className="c4-block c4-wide">
            <h2 id="c4-rel-h" className="c4-h2">{t('related')}</h2>
            <p className="c4-small">{t('complementNote')}</p>
            <ul className="c4-grid c4-grid-3">{related.map((item) => <li key={item.sku}><ProductCard product={item} /></li>)}</ul>
          </section>
        )}
      </div>
      {!unavailable && (
        <div className={`c4-sticky-buy${buyVisible ? '' : ' is-on'}`} inert={buyVisible}>
          <p className="c4-sticky-price">
            <b>{pricing.format(unit)}</b>
            <span>{qty > 1 ? `${t('unitPrice')} · ` : ''}{pricing.context.vatMode === 'incl' ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]}</span>
          </p>
          <button type="button" className="c4-btn c4-btn-red" onClick={addToCart}>
            <span>{feedback ? t(feedback === 'added' ? 'addedShort' : 'stockLimit') : COMMERCE.addToCart[locale]}</span>
          </button>
        </div>
      )}
    </div>
  )
}
