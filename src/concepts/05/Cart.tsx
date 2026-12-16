'use client'

import { maxQuantity } from '@/shared/domain/cart'
import { useAuth, useCart, usePricing, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Icon, PageTitle, Photo, Quantity, routes, Stock, StoreLink, useCopy } from './core'
import { Shipping, Totals, useDelivery } from './Delivery'

export function EmptyCart() {
  const { t, w } = useCopy()
  return <section className="empty" data-testid={TID.cartEmpty}><Icon name="cart" /><h2>{t('emptyCart')}</h2><StoreLink className="button accent" href={routes.search()}>{w('catalog')}</StoreLink></section>
}

export default function Cart() {
  const { w, locale, t } = useCopy()
  const cart = useCart()
  const { isPro } = useAuth()
  const { format, linePrice } = usePricing()
  const { state, update } = useDelivery()
  return <><PageTitle title={t('cart')} />
    {cart.items.length ? <div className="purchase-layout">
      <div>
        {[false, true].map((onRequest) => {
          const lines = cart.items.filter((item) => item.onRequest === onRequest)
          if (!lines.length) return null
          return <section className="cart-group" key={String(onRequest)}>
            <h2>{w(onRequest ? 'cartRequest' : 'cartReady')}</h2>
            <ul className="order-list">{lines.map(({ sku, qty, product }) => {
              const amount = linePrice(product, qty)
              return <li className="cart-row" key={sku} data-testid={TID.cartLine} data-sku={sku} data-cents={amount.displayedCents}>
                <div className="row-product"><div className="row-photo"><Photo product={product} sizes="64px" decorative /></div>
                  <div><small>{sku}</small><StoreLink href={routes.product(product.slug)}>{product.title[locale]}</StoreLink><Stock product={product} /></div>
                </div>
                <Quantity value={qty} max={maxQuantity(product)} test="cart" label={t('quantity') + ' ' + sku} onChange={(next) => cart.setQty(sku, next)} />
                <div className="line-amount"><strong>{format(amount.displayedCents)}</strong><small>{format(amount.unitCents)} / {t('pack')}</small></div>
                <button className="quiet" type="button" aria-label={t('remove') + ' ' + sku} data-testid={TID.cartLineRemove} onClick={() => cart.remove(sku)}><Icon name="close" /></button>
              </li>
            })}</ul>
          </section>
        })}
        {isPro && <label className="po-field">{w('po')}<input maxLength={60} value={state.po} onChange={(event) => update({ po: event.target.value })} /></label>}
        <Shipping items={cart.items} showCountry />
      </div>
      <Totals items={cart.items}><StoreLink className="button accent" href={routes.checkout} data-testid={TID.cartCheckout}>{t('checkout')} <Icon name="arrow" /></StoreLink></Totals>
    </div> : <EmptyCart />}
  </>
}

export function Favorites() {
  const { w, locale, t } = useCopy()
  const { products, remove } = useWishlist()
  const { format, unitPrice } = usePricing()
  return <><PageTitle title={t('favorites')} />
    {products.length ? <ul className="order-list favorites" data-testid={TID.favoritesList}>
      {products.map((product) => <li className="cart-row" data-testid={TID.favoriteItem} data-sku={product.sku} key={product.sku}>
        <div className="row-product"><div className="row-photo"><Photo product={product} sizes="64px" decorative /></div><div>
          <small>{product.sku}</small><StoreLink href={routes.product(product.slug)}>{product.title[locale]}</StoreLink><Stock product={product} /></div></div>
        <strong>{format(unitPrice(product))}</strong><button className="quiet" type="button" onClick={() => remove(product.sku)} aria-label={t('remove') + ' ' + product.sku}><Icon name="close" /></button>
      </li>)}
    </ul> : <div className="empty" data-testid={TID.favoritesEmpty}><Icon name="heart" /><h2>{w('emptyFavorites')}</h2><StoreLink href={routes.search()} className="button">{w('catalog')}</StoreLink></div>}
  </>
}
