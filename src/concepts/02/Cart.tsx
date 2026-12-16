'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCart, usePricing } from '@/shared/state'
import { maxQuantity } from '@/shared/domain/cart'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { CountrySelect, ShippingControls, useDelivery } from './Delivery'
import { ActionLink, Modal, Page, Price, Quantity, routes } from './ui'

export function Totals() {
  const { c, t } = useCopy()
  const { items } = useCart()
  const pricing = usePricing()
  const { methodId, isPieria } = useDelivery()
  const totals = pricing.totals(items, { methodId, isPieria })
  return <dl className="totals">
    <div><dt>{t('subtotal')}</dt><dd><Price cents={totals.subtotalCents} testId={TID.cartSubtotal} /></dd></div>
    <div><dt>{t('shipping')}</dt><dd><Price cents={totals.shippingCents} /></dd></div>
    <div><dt>{c('net')}</dt><dd><Price cents={totals.netTotalCents} /></dd></div>
    <div><dt>{t('vat')}</dt><dd><Price cents={totals.vatCents} /></dd></div>
    <div className="payable"><dt>{c('payable')}</dt><dd><Price cents={totals.totalCents} testId={TID.cartTotal} /></dd></div>
  </dl>
}

export function CartPreview({ onClose }: { onClose: () => void }) {
  const { c, t, locale } = useCopy()
  const { items } = useCart()
  const pricing = usePricing()
  return <Modal title={t('cart')} className="side-sheet drawer" onClose={onClose}>
    <ul className="drawer-items">
      {items.map(({ product, sku, qty }) => <li key={sku}>
        <div className="plate line-image"><Image src={product.images[0]} alt="" fill sizes="74px" /></div>
        <div><strong>{product.title[locale]}</strong><p>{qty} {t('unit')} / <Price cents={pricing.linePrice(product, qty).displayedCents} /></p></div>
      </li>)}
    </ul>
    <Totals />
    <Link className="button primary" href={routes.cart} onClick={onClose}>{c('viewCart')}</Link>
  </Modal>
}

export function Cart() {
  const { c, t, locale } = useCopy()
  const cart = useCart()
  const pricing = usePricing()
  return <Page title={t('cart')}>
    {cart.items.length === 0 ? <div className="empty" data-testid={TID.cartEmpty}><h2>{t('emptyCart')}</h2><ActionLink href={routes.search()}>{c('browse')}</ActionLink></div> :
      <div className="checkout-grid">
        <div className="cart-lines">
          {cart.items.map(({ product, sku, qty, onRequest, leadTimeDays }) => {
            const amount = pricing.linePrice(product, qty).displayedCents
            return <article className="cart-line" key={sku} data-testid={TID.cartLine} data-sku={sku} data-cents={amount}>
              <Link href={routes.product(product.slug)} className="plate line-image" aria-label={product.title[locale]}>
                <Image src={product.images[0]} alt="" fill sizes="(max-width: 599px) 70px, 112px" />
              </Link>
              <div>
                <span className="muted">{sku}</span>
                <h2><Link href={routes.product(product.slug)}>{product.title[locale]}</Link></h2>
                {onRequest && <p>{t('on_request')}{leadTimeDays && ` · ${leadTimeDays.join('–')} ${t('businessDays')}`}</p>}
                <div className="line-actions">
                  <Quantity ids={{ input: TID.cartLineQty, inc: TID.cartLineInc, dec: TID.cartLineDec }} value={qty}
                    max={maxQuantity(product)} onChange={(next) => cart.setQty(sku, next)} />
                  <button type="button" className="text-link" data-testid={TID.cartLineRemove} onClick={() => cart.remove(sku)}>{t('remove')}</button>
                </div>
              </div>
              <Price cents={amount} />
            </article>
          })}
          <section className="delivery-section">
            <CountrySelect />
            <ShippingControls />
          </section>
        </div>
        <aside className="summary">
          <h2>{c('summary')}</h2>
          <Totals />
          <ActionLink href={routes.checkout} testId={TID.cartCheckout}>{t('checkout')}</ActionLink>
        </aside>
      </div>}
  </Page>
}
