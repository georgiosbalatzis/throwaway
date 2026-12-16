'use client'

import Link from 'next/link'
import { ArrowDownRight } from 'lucide-react'
import { CATEGORIES } from '@/shared/data/categories'
import { CURATED_PRODUCTS } from '@/shared/data/products'
import { usePricing } from '@/shared/state'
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
  return <>
    <section className="hero">
      <Photo name="hero-car" sizes="100vw" priority decorative />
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
        <div className="editorial-products">{oils.map((product) => <ProductCard key={product.sku} product={product} />)}</div>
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
        <div className="kit-grid">
          {kits.map((kit) => {
            const products = kit.refs.flatMap((ref) => {
              const product = CURATED_PRODUCTS.find((item) => item.manufacturerRef === ref)
              return product ? [product] : []
            })
            return <article key={kit.title} className="kit">
              <h3>{c(kit.title)}</h3>
              <ul>{products.map((product) => <li key={product.sku}><Link href={routes.product(product.slug)}>{product.title[locale]}</Link></li>)}</ul>
              <p>{c('kitPrice')} <Price cents={products.reduce((sum, product) => sum + pricing.unitPrice(product), 0)} /></p>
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
