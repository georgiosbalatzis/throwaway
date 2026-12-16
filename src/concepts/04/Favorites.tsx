'use client'

import Image from 'next/image'
import Link from 'next/link'
import { COMMERCE } from '@/shared/i18n'
import { useCart, usePricing, useWishlist } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { StockTag } from './ProductCard'
import { useT } from './hooks'

const R = conceptRoutes('04')

export function FavoritesView() {
  const { t, locale } = useT()
  const wish = useWishlist()
  const cart = useCart()
  const pricing = usePricing()
  return (
    <div className="c4-wrap c4-favs">
      <h1 className="c4-h1">{COMMERCE.favorites[locale]}</h1>
      {wish.products.length === 0 ? (
        <div data-testid={TID.favoritesEmpty} className="c4-cart-empty">
          <p className="c4-empty-big">{t('favEmpty')}</p>
          <p>{t('favEmptyTip')}</p>
          <div className="c4-empty-actions"><Link href={R.home} className="c4-btn c4-btn-red"><span>{t('startShopping')}</span></Link></div>
        </div>
      ) : (
        <ul className="c4-rows" data-testid={TID.favoritesList}>
          {wish.products.map((product) => (
            <li key={product.sku} className="c4-row c4-fav" data-testid={TID.favoriteItem} data-sku={product.sku}>
              <Link href={R.product(product.slug)} className="c4-fav-img" tabIndex={-1} aria-hidden="true"><Image src={product.images[0]} alt="" width={96} height={96} sizes="80px" /></Link>
              <div className="c4-row-main">
                <p className="c4-card-brand">{product.brand}<span> · {product.manufacturerRef}</span></p>
                <h2 className="c4-pit-title"><Link href={R.product(product.slug)}>{product.title[locale]}</Link></h2>
                <StockTag product={product} />
              </div>
              <p className="c4-row-sum">{pricing.format(pricing.unitPrice(product, 1))}</p>
              <div className="c4-fav-actions">
                <button type="button" className="c4-btn c4-btn-red c4-btn-sm" disabled={product.stock.status === 'out_of_stock'} onClick={() => cart.add(product.sku, 1)}><span>{COMMERCE.addToCart[locale]}</span></button>
                <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => wish.remove(product.sku)}><span>{COMMERCE.remove[locale]}</span><span className="c4-vh"> {product.title[locale]}</span></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
