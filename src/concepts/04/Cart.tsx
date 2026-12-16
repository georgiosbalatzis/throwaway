'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { SHIPPING_METHODS } from '@/shared/data/shipping'
import { COMMERCE } from '@/shared/i18n'
import { maxQuantity } from '@/shared/domain/cart'
import { useAuth, useCart, usePriceDisplay, usePricing, useSavedLists } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { QuoteForm } from './QuoteForm'
import { stockText, useShipping, useT } from './hooks'

const R = conceptRoutes('04')

export function ShippingChoice({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useT()
  const { country, setCountry } = usePriceDisplay()
  const ship = useShipping(country)
  const pricing = usePricing()
  const cart = useCart()
  const totals = pricing.totals(cart.items, { methodId: ship.method.id, isPieria: ship.pieria })
  const freeFrom = SHIPPING_METHODS.find(({ id }) => id === 'courier-gr')?.freeAboveGrossCents ?? 0
  return (
    <fieldset className="c4-ship-fs">
      <legend>{COMMERCE.shipping[locale]}</legend>
      <ul className="c4-ship-list">
        {ship.options.map((option) => {
          const cents = option.freeAboveGrossCents && totals.grossSubtotalCents >= option.freeAboveGrossCents ? 0 : option.netCents[country] ?? 0
          const shown = pricing.context.vatMode === 'incl' ? Math.round(cents * (country === 'GR' ? 1.24 : 1.19)) : cents
          return (
            <li key={option.id}>
              <label className="c4-radio">
                <input type="radio" name="shipping" data-testid={TID.shippingOption} value={option.id} checked={ship.method.id === option.id}
                  onChange={() => ship.setMethod(option.id)} />
                <span className="c4-radio-body"><b>{option.name[locale]}</b><em>{option.estimate[locale]}</em></span>
                <span className="c4-radio-price">{shown === 0 ? t('free') : pricing.format(shown)}</span>
              </label>
            </li>
          )
        })}
      </ul>
      {!compact && (
        <div className="c4-dest">
          <label><span>{t('destination')}</span>
            <select value={country} onChange={(event) => setCountry(event.target.value as 'GR' | 'CY')}>
              <option value="GR">{t('greece')}</option><option value="CY">{t('cyprus')}</option>
            </select>
          </label>
          {country === 'GR' && (
            <label className="c4-check"><input type="checkbox" checked={ship.pieria} onChange={(event) => ship.setPieria(event.target.checked)} /><span>{t('inPieria')}</span></label>
          )}
        </div>
      )}
      {country === 'GR' && <p className="c4-small">{t('freeShipRule').replace('{amount}', pricing.format(freeFrom))}</p>}
    </fieldset>
  )
}

export function Totals() {
  const { t, locale } = useT()
  const { country } = usePriceDisplay()
  const ship = useShipping(country)
  const pricing = usePricing()
  const cart = useCart()
  const totals = pricing.totals(cart.items, { methodId: ship.method.id, isPieria: ship.pieria })
  const incl = pricing.context.vatMode === 'incl'
  return (
    <dl className="c4-totals">
      <div><dt>{COMMERCE.subtotal[locale]} <small>({incl ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]})</small></dt>
        <dd data-testid={TID.cartSubtotal} data-cents={totals.subtotalCents}>{pricing.format(totals.subtotalCents)}</dd></div>
      <div><dt>{COMMERCE.shipping[locale]}</dt><dd>{totals.shippingCents === 0 ? t('free') : pricing.format(totals.shippingCents)}</dd></div>
      <div><dt>{incl ? t('ofWhichVat') : COMMERCE.vat[locale]} ({country === 'GR' ? '24%' : '19%'})</dt><dd>{pricing.format(totals.vatCents)}</dd></div>
      <div className="c4-total-row"><dt>{t('payable')}</dt><dd data-testid={TID.cartTotal} data-cents={totals.totalCents}>{pricing.format(totals.totalCents)}</dd></div>
    </dl>
  )
}

export function CartView() {
  const { t, locale } = useT()
  const cart = useCart()
  const pricing = usePricing()
  const { isPro } = useAuth()
  const lists = useSavedLists()
  const [rfq, setRfq] = useState(false)
  const [saved, setSaved] = useState(false)

  if (cart.items.length === 0) {
    return (
      <div className="c4-wrap c4-cart-empty" data-testid={TID.cartEmpty}>
        <h1 className="c4-h1">{COMMERCE.cart[locale]}</h1>
        <p className="c4-empty-big">{COMMERCE.emptyCart[locale]}</p>
        <p>{t('cartEmptyTip')}</p>
        <div className="c4-empty-actions">
          <Link href={R.home} className="c4-btn c4-btn-red"><span>{t('startShopping')}</span></Link>
          <Link href={R.quickOrder} className="c4-btn c4-btn-ghost"><span>{COMMERCE.quickOrder[locale]}</span></Link>
          <Link href={R.favorites} className="c4-btn c4-btn-ghost"><span>{t('favorites')}</span></Link>
        </div>
      </div>
    )
  }
  return (
    <div className="c4-wrap c4-cart">
      <h1 className="c4-h1">{COMMERCE.cart[locale]} <span className="c4-h1-n">{cart.count}</span></h1>
      <div className="c4-cart-grid">
        <ul className="c4-pit" aria-label={t('cartLines')}>
          {cart.items.map((item) => {
            const line = pricing.linePrice(item.product, item.qty)
            const max = maxQuantity(item.product)
            const title = item.product.title[locale]
            return (
              <li key={item.sku} className="c4-pit-line" data-testid={TID.cartLine} data-sku={item.sku} data-cents={line.displayedCents}>
                <Link href={R.product(item.product.slug)} className="c4-pit-img" tabIndex={-1} aria-hidden="true">
                  <Image src={item.product.images[0]} alt="" width={120} height={120} sizes="96px" />
                </Link>
                <div className="c4-pit-main">
                  <p className="c4-card-brand">{item.product.brand}<span> · {item.product.manufacturerRef}</span></p>
                  <h2 className="c4-pit-title"><Link href={R.product(item.product.slug)}>{title}</Link></h2>
                  <p className="c4-small">{stockText(item.product, locale)}{item.onRequest && item.leadTimeDays ? '' : ''}</p>
                </div>
                <div className="c4-qty" role="group" aria-label={`${t('quantity')}: ${title}`}>
                  <button type="button" data-testid={TID.cartLineDec} aria-label={t('qtyDec')} onClick={() => cart.setQty(item.sku, item.qty - 1)}><Minus aria-hidden="true" size={18} /></button>
                  <input type="number" min={1} max={max} inputMode="numeric" aria-label={`${t('quantity')}: ${title}`} data-testid={TID.cartLineQty} value={item.qty}
                    onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value) && value >= 1) cart.setQty(item.sku, Math.round(value)) }} />
                  <button type="button" data-testid={TID.cartLineInc} aria-label={t('qtyInc')} disabled={item.qty >= max} onClick={() => cart.setQty(item.sku, item.qty + 1)}><Plus aria-hidden="true" size={18} /></button>
                </div>
                <p className="c4-pit-total"><span className="c4-small">{pricing.format(line.unitCents)} × {item.qty}</span><b>{pricing.format(line.displayedCents)}</b></p>
                <button type="button" className="c4-icon-btn c4-remove" data-testid={TID.cartLineRemove} aria-label={`${COMMERCE.remove[locale]}: ${title}`} onClick={() => cart.remove(item.sku)}>
                  <Trash2 aria-hidden="true" size={20} />
                </button>
              </li>
            )
          })}
        </ul>

        <aside className="c4-summary" aria-label={t('summary')}>
          <ShippingChoice />
          <Totals />
          <Link href={R.checkout} className="c4-btn c4-btn-red c4-btn-lg c4-btn-block" data-testid={TID.cartCheckout}><span>{COMMERCE.checkout[locale]}</span></Link>
          <Link href={R.home} className="c4-link-quiet">{t('continue')}</Link>
          {isPro && (
            <div className="c4-pro-actions">
              <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => {
                lists.save({ id: `cart-${Date.now()}`, name: { el: `Λίστα από καλάθι`, en: 'List from cart' }, lines: cart.cart.map(({ sku, qty }) => ({ sku, qty })) })
                setSaved(true)
              }}><span>{t('saveList')}</span></button>
              <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" aria-expanded={rfq} onClick={() => setRfq(!rfq)}><span>{COMMERCE.requestQuote[locale]}</span></button>
              <p role="status" className="c4-small">{saved ? t('listSaved') : ''}</p>
              {rfq && <QuoteForm lines={cart.cart.map(({ sku, qty }) => ({ sku, qty }))} />}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
