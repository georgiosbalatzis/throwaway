'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { assetPath } from '@/shared/config/paths'
import { CATEGORIES } from '@/shared/data/categories'
import { CURATED_PRODUCTS } from '@/shared/data/products'
import { PRODUCTS } from '@/shared/data/catalog'
import { COMMERCE } from '@/shared/i18n'
import { useAuth, useCart, useOrders, usePricing, useSavedLists } from '@/shared/state'
import { conceptRoutes } from '@/shared/testing/contract'
import { Chevrons } from './Glyphs'
import { GarageSelector } from './Garage'
import { ProductCard } from './ProductCard'
import { useT } from './hooks'

const R = conceptRoutes('04')
const photo = (name: string) => assetPath(`/images/concepts/04/${name}.webp`)
const byRef = (ref: string) => CURATED_PRODUCTS.find((product) => product.manufacturerRef === ref)!

const KITS = [
  { id: 'oil', refs: ['VN-S530C3-5', 'KV-O681'], name: 'kitOil', text: 'kitOilText' },
  { id: 'full', refs: ['VN-S530C3-5', 'KV-O681', 'PU-A224', 'PU-C215'], name: 'kitFull', text: 'kitFullText' },
  { id: 'timing', refs: ['TV-KW141', 'DR-OAT-R5'], name: 'kitTiming', text: 'kitTimingText' },
] as const

export function HomeView() {
  const { t, locale } = useT()
  const { isPro, account } = useAuth()
  const pricing = usePricing()
  const cart = useCart()
  const { previousOrders, repeat } = useOrders()
  const lists = useSavedLists()
  const [kitDone, setKitDone] = useState('')
  const featured = ['VN-S530C3-5', 'KV-O681', 'VT-A7076', 'TV-K116'].map(byRef)
  const lastOrder = previousOrders.find((order) => order.status === 'delivered' || order.status === 'shipped')

  return (
    <>
      <section className="c4-hero" aria-labelledby="c4-hero-h">
        <div className="c4-hero-photos" aria-hidden={false}>
          <span className="c4-hero-rule" aria-hidden="true" />
          <div className="c4-hero-slab is-pit">
            <Image src={photo('pit-garage')} alt={t('pitAlt')} width={1672} height={941} preload fetchPriority="high" sizes="(min-width: 1024px) 37.8vw, 64vw" className="c4-hero-img" />
          </div>
          <div className="c4-hero-slab is-track">
            <Image src={photo('hero-track')} alt={t('heroAlt')} width={1672} height={941} loading="eager" fetchPriority="low" sizes="(min-width: 1024px) 27vw, 46vw" className="c4-hero-img" />
          </div>
        </div>
        <div className="c4-wrap c4-hero-in">
          <div className="c4-hero-copy">
            <h1 id="c4-hero-h" className="c4-hero-h"><span>{t('heroA')}</span> <em>{t('heroB')}</em></h1>
            <p className="c4-hero-p">{t('heroText')}</p>
            <div className="c4-hero-cta">
              <Link href={R.category('engine-oils')} className="c4-btn c4-btn-red c4-btn-lg"><span>{t('heroCta')}</span></Link>
              <Link href={R.quickOrder} className="c4-btn c4-btn-ghost is-light c4-btn-lg"><span>{COMMERCE.quickOrder[locale]}</span></Link>
            </div>
          </div>
        </div>
        <div className="c4-wrap c4-hero-plate">
          <div className="c4-hero-plate-in">
            <h2 id="c4-garage-h" className="c4-plate-h">{t('garageTitle')}</h2>
            <p className="c4-plate-p">{t('garageText')}</p>
            <GarageSelector headingId="c4-garage-h" />
          </div>
        </div>
      </section>

      {isPro && (
        <section className="c4-pro-strip" aria-labelledby="c4-prostrip-h">
          <div className="c4-wrap c4-pro-strip-in">
            <h2 id="c4-prostrip-h" className="c4-pro-strip-h">{t('proWelcome')} <span>{account?.company}</span></h2>
            <div className="c4-pro-strip-actions">
              {lastOrder && <button type="button" className="c4-btn c4-btn-red c4-btn-sm" onClick={() => repeat(lastOrder)}><span>{t('repeatLast')} · {lastOrder.id}</span></button>}
              {lists.lists[0] && <button type="button" className="c4-btn c4-btn-ghost is-light c4-btn-sm" onClick={() => lists.addToCart(lists.lists[0].id)}><span>{lists.lists[0].name[locale]}</span></button>}
              <Link href={R.quickOrder} className="c4-btn c4-btn-ghost is-light c4-btn-sm"><span>{COMMERCE.quickOrder[locale]}</span></Link>
              <Link href={R.account} className="c4-btn c4-btn-ghost is-light c4-btn-sm"><span>{t('accountPro')}</span></Link>
            </div>
          </div>
        </section>
      )}

      <section className="c4-blades" aria-labelledby="c4-blades-h">
        <div className="c4-wrap">
          <h2 id="c4-blades-h" className="c4-h2 is-light">{t('catTitle')}</h2>
        </div>
        <ul className="c4-blade-row" tabIndex={0} aria-label={t('catTitle')}>
          {CATEGORIES.map((category) => {
            const count = PRODUCTS.filter((product) => product.categoryId === category.id).length
            return (
              <li key={category.id}>
                <Link href={R.category(category.slug)} className="c4-blade">
                  <span className="c4-blade-shape">
                    <Image src={assetPath(`/images/products/${category.imageKey}.webp`)} alt="" width={360} height={360} sizes="260px" />
                  </span>
                  <span className="c4-blade-name">{category.name[locale]}</span>
                  <span className="c4-blade-count">{count} {t('products')}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="c4-kits" aria-labelledby="c4-kits-h">
        <div className="c4-wrap">
          <div className="c4-kits-head">
            <h2 id="c4-kits-h" className="c4-h2">{t('kitsTitle')}</h2>
            <p className="c4-lead">{t('kitsText')}</p>
          </div>
          <ul className="c4-kit-grid">
            {KITS.map((kit) => {
              const items = kit.refs.map(byRef)
              const total = items.reduce((sum, product) => sum + pricing.unitPrice(product, 1), 0)
              return (
                <li key={kit.id} className="c4-kit">
                  <p className="c4-kit-count">{items.length} {t('kitParts')}</p>
                  <h3 className="c4-kit-name">{t(kit.name)}</h3>
                  <p className="c4-small">{t(kit.text)}</p>
                  <ul className="c4-kit-items">
                    {items.map((product) => <li key={product.sku}><Link href={R.product(product.slug)}>{product.title[locale]}</Link></li>)}
                  </ul>
                  <div className="c4-kit-foot">
                    <p className="c4-price"><span className="c4-small">{pricing.context.vatMode === 'incl' ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]}</span>{pricing.format(total)}</p>
                    <button type="button" className="c4-btn c4-btn-red c4-btn-sm" onClick={() => {
                      items.forEach((product) => cart.add(product.sku, 1)); setKitDone(t(kit.name))
                    }}><span>{t('addKit')}</span></button>
                  </div>
                </li>
              )
            })}
          </ul>
          <p role="status" className="c4-added">{kitDone ? <>{t('kitAdded')}: {kitDone}. <Link href={R.cart}>{t('viewCart')}</Link></> : ''}</p>
        </div>
      </section>

      <section className="c4-story" aria-labelledby="c4-story1-h">
        <div className="c4-wrap c4-story-in">
          <div className="c4-story-img is-left"><Image src={photo('oil-fill')} alt={t('oilAlt')} width={1536} height={1024} sizes="(max-width: 900px) 92vw, 50vw" /></div>
          <div className="c4-story-copy">
            <h2 id="c4-story1-h" className="c4-h2">{t('story1H')}</h2>
            <p className="c4-lead">{t('story1P')}</p>
            <Link href={R.category('engine-oils')} className="c4-btn c4-btn-dark"><span>{t('story1Cta')}</span></Link>
          </div>
        </div>
      </section>

      <section className="c4-story is-dark" aria-labelledby="c4-story2-h">
        <div className="c4-wrap c4-story-in is-reverse">
          <div className="c4-story-img is-right"><Image src={photo('brake-glow')} alt={t('brakeAlt')} width={1536} height={1024} sizes="(max-width: 900px) 92vw, 50vw" /></div>
          <div className="c4-story-copy">
            <h2 id="c4-story2-h" className="c4-h2 is-light">{t('story2H')}</h2>
            <p className="c4-lead is-light">{t('story2P')}</p>
            <Link href={R.category('brake-fluid')} className="c4-btn c4-btn-red"><span>{t('story2Cta')}</span></Link>
          </div>
        </div>
      </section>

      <section className="c4-featured" aria-labelledby="c4-feat-h">
        <div className="c4-wrap">
          <h2 id="c4-feat-h" className="c4-h2">{t('featuredTitle')}</h2>
          <ul className="c4-grid c4-grid-4">{featured.map((product) => <li key={product.sku}><ProductCard product={product} /></li>)}</ul>
        </div>
      </section>

      <section className="c4-pro" aria-labelledby="c4-pro-h">
        <div className="c4-wrap c4-pro-in">
          <div className="c4-pro-copy">
            <h2 id="c4-pro-h" className="c4-h2 is-light">{t('proBandH')}</h2>
            <p className="c4-lead is-light">{t('proBandP')}</p>
            <ul className="c4-pro-list">
              <li><Chevrons size={16} /><span>{t('pro1')}</span></li>
              <li><Chevrons size={16} /><span>{t('pro2')}</span></li>
              <li><Chevrons size={16} /><span>{t('pro3')}</span></li>
              <li><Chevrons size={16} /><span>{t('pro4')}</span></li>
            </ul>
            <div className="c4-hero-cta">
              <Link href={R.account} className="c4-btn c4-btn-red"><span>{t('proCta')}</span></Link>
              <Link href={R.quickOrder} className="c4-btn c4-btn-ghost is-light"><span>{COMMERCE.quickOrder[locale]}</span></Link>
            </div>
          </div>
          <div className="c4-pro-img"><Image src={photo('hub-garage')} alt={t('garageAlt')} width={1536} height={1024} sizes="(max-width: 900px) 92vw, 46vw" /></div>
        </div>
      </section>
    </>
  )
}
