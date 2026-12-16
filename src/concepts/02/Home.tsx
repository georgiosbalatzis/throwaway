'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowDownRight } from 'lucide-react'
import { CATEGORIES } from '@/shared/data/categories'
import { CURATED_PRODUCTS } from '@/shared/data/products'
import { useCart, usePricing } from '@/shared/state'
import { useCopy } from './copy'
import { ActionLink, Photo, Price, ProductCard, routes } from './ui'
import { VehicleSelector } from './Vehicle'

const oils = CURATED_PRODUCTS.filter(({ categoryId }) => categoryId === 'engine-oils').slice(0, 3)
const kits = [
  { title: 'smallCar', refs: ['VN-S530C3-5', 'KV-O681', 'PU-C215'] },
  { title: 'timingChange', refs: ['TV-K116'] },
] as const

export function Home() {
  const { c, t, locale } = useCopy()
  const pricing = usePricing()
  const cart = useCart()
  const [added, setAdded] = useState<string | null>(null)
  return <>
    <section className="hero">
      <Photo name="engine-bay" sizes="100vw" priority decorative />
      <div className="frame hero-content">
        <h1>{c('hero')}</h1>
        <a className="button hero-button" href="#c02-vehicle">{c('heroCta')}<span className="button-icon"><ArrowDownRight aria-hidden="true" size={18} strokeWidth={1.5} /></span></a>
      </div>
    </section>
    <VehicleSelector />
    <section className="frame editorial">
      <div className="editorial-photo"><Photo name="oil-pour" sizes="(max-width: 760px) 100vw, 37vw" /></div>
      <div className="editorial-copy">
        <h2>{t('engineOils')}</h2>
        <p>{c('oilIntro')}</p>
        <div className="editorial-products">{oils.map((product) => <ProductCard key={product.sku} product={product} sizes="auto, (max-width: 599px) 43vw, (max-width: 760px) 28vw, (max-width: 899px) 24vw, 16vw" />)}</div>
        <Link className="text-link" href={routes.category('engine-oils')}>{c('viewOils')}</Link>
      </div>
    </section>
    <section className="frame families">
      <h2>{c('families')}</h2>
      <nav aria-label={c('families')}>
        {CATEGORIES.map((category) => <Link href={routes.category(category.slug)} key={category.id}>
          {category.name[locale]}<ArrowDownRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </Link>)}
      </nav>
    </section>
    <section className="service-band">
      <div className="frame">
        <h2>{c('kits')}</h2>
        <div className="kit-strip">
          {kits.map((kit) => {
            const products = kit.refs.flatMap((ref) => {
              const product = CURATED_PRODUCTS.find((item) => item.manufacturerRef === ref)
              return product ? [product] : []
            })
            return <article key={kit.title} className="kit">
              <div className="kit-head">
                <h3>{c(kit.title)}</h3>
                <p className="muted">{products.length} {locale === 'el' ? (products.length === 1 ? 'υλικό' : 'υλικά') : (products.length === 1 ? 'item' : 'items')}</p>
              </div>
              <ul className="kit-parts">{products.map((product) => <li key={product.sku}>
                <Link href={routes.product(product.slug)}>
                  <span className="plate kit-thumb"><Image src={product.images[0]} alt="" fill sizes="120px" /></span>
                  <span className="kit-name">{product.title[locale]}</span>
                </Link>
              </li>)}</ul>
              <div className="kit-buy">
                <p><span className="muted">{c('kitPrice')}</span> <Price cents={products.reduce((sum, product) => sum + pricing.unitPrice(product), 0)} /></p>
                <button type="button" className="button secondary" onClick={() => {
                  products.forEach((product) => cart.add(product.sku, 1))
                  setAdded(kit.title)
                }}>{c('addKit')}</button>
                {added === kit.title && <p role="status" className="feedback">{c('kitAdded')}</p>}
              </div>
            </article>
          })}
        </div>
      </div>
    </section>
    <section className="story">
      <Photo name="still-timing" sizes="100vw" />
      <div className="frame story-copy">
        <h2>{c('timingStory')}</h2>
        <p>{c('timingIntro')}</p>
        <Link className="text-link" href={routes.category('timing-kits')}>{CATEGORIES.find(({ id }) => id === 'belts')?.children?.find(({ id }) => id === 'timing-kits')?.name[locale]}</Link>
      </div>
    </section>
    <section className="pro-band">
      <div className="frame pro-band-grid">
        <div><h2>{c('proTitle')}</h2><p>{c('proIntro')}</p><ActionLink href={routes.account}>{t('proAccount')}</ActionLink></div>
        <div className="workshop-photo"><Photo name="dusk-workshop" sizes="(max-width: 760px) 100vw, 47vw" /></div>
      </div>
    </section>
  </>
}
