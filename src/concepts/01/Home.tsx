'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowDownRight, ArrowRight, ClipboardList, ListPlus, PackageCheck, RotateCcw, Truck, Warehouse } from 'lucide-react'
import { useState } from 'react'
import { assetPath } from '@/shared/config/paths'
import { PRODUCTS } from '@/shared/data/catalog'
import { SHIPPING_METHODS } from '@/shared/data/shipping'
import { VEHICLES, VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { usePricing, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { ProductLedger } from './ProductLedger'
import { SearchBox, sections, sectionHref } from './Storefront'
import { ButtonLink, PartDrawing, VehicleCurrent, routes, useCopy } from './ui'

const catalog = sections.map((entry) => ({
  ...entry,
  products: PRODUCTS.filter((product) => entry.categories.some(({ id }) => product.categoryId === id)),
}))
const featured = sections.flatMap((entry) => PRODUCTS.find((product) => product.isCurated && product.stock.status === 'in_stock' && entry.categories.some(({ id }) => product.categoryId === id)) ?? [])
const shortcuts = [
  { icon: ListPlus, key: 'quickOrder', href: routes.quickOrder },
  { icon: RotateCcw, key: 'repeat', href: `${routes.account}#orders` },
  { icon: ClipboardList, key: 'lists', href: `${routes.account}#lists` },
  { icon: ArrowDownRight, key: 'requestQuote', href: `${routes.account}?quote=1#quote` },
] as const

function VehiclePick() {
  const { c } = useCopy()
  const { vehicleId, setVehicle } = useVehicle()
  const [draft, setDraft] = useState<{ makeId: string; modelId: string; engineId: string } | null>(null)
  const current = VEHICLE_APPLICATIONS.find((entry) => entry.engineId === vehicleId)
  const { makeId = '', modelId = '', engineId = '' } = draft ?? current ?? {}
  const make = VEHICLES.find((entry) => entry.id === makeId)
  const model = make?.models.find((entry) => entry.id === modelId)
  return <div data-testid={TID.vehicleSelector} className="vehicle-picker">
    <div className="vehicle-fields">
      <label>{c('make')}<select data-testid={TID.vehicleMake} value={makeId} onChange={(event) => setDraft({ makeId: event.target.value, modelId: '', engineId: '' })}>
        <option value="">{c('choose')}</option>{VEHICLES.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label>{c('model')}<select data-testid={TID.vehicleModel} value={modelId} disabled={!make} aria-describedby={!make ? 'c01-make-hint' : undefined} onChange={(event) => setDraft({ makeId, modelId: event.target.value, engineId: '' })}>
        <option value="">{c('choose')}</option>{make?.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select>{!make && <small id="c01-make-hint" className="select-hint">{c('chooseMakeFirst')}</small>}</label>
      <label>{c('engine')}<select data-testid={TID.vehicleEngine} value={engineId} disabled={!model} aria-describedby={!model ? 'c01-model-hint' : undefined} onChange={(event) => setDraft({ makeId, modelId, engineId: event.target.value })}>
        <option value="">{c('choose')}</option>{model?.engines.map((entry) => <option key={entry.id} value={entry.id}>{entry.label} ({entry.years.join('–')})</option>)}
      </select>{!model && <small id="c01-model-hint" className="select-hint">{c('chooseModelFirst')}</small>}</label>
    </div>
    <button className="btn btn-primary" type="button" data-testid={TID.vehicleApply} disabled={!engineId} onClick={() => { setVehicle(engineId); setDraft(null) }}>{c('applyVehicle')} <ArrowRight size={18} /></button>
    <VehicleCurrent onClear={() => setDraft(null)} />
    {current && <ButtonLink href={`${routes.search()}&vehicle=${encodeURIComponent(current.engineId)}`}>{c('findCompatible')}</ButtonLink>}
  </div>
}

function Finder() {
  const { c, locale } = useCopy()
  const [tab, setTab] = useState<'vehicle' | 'code' | 'category'>('vehicle')
  return <div className="finder">
    <div className="finder-title"><h1>{c('headline')}</h1></div>
    <div className="finder-tabs" role="group" aria-label={c('search')}>
      {(['vehicle', 'code', 'category'] as const).map((item) => <button type="button" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{c(item)}</button>)}
    </div>
    <div className="finder-body">
      {tab === 'vehicle' && <VehiclePick />}
      {tab === 'code' && <SearchBox />}
      {tab === 'category' && <div className="finder-categories">{sections.map((entry) => <Link key={entry.code} href={sectionHref(entry)}><code>{entry.code}</code>{entry.key ? c(entry.key) : entry.categories[0].name[locale]} <ArrowRight size={16} /></Link>)}</div>}
    </div>
  </div>
}

function HeroPlate() {
  const { c, locale } = useCopy()
  const pricing = usePricing()
  const callouts = [catalog[1], catalog[0], catalog[3]]
  return <figure className="hero-plate">
    <Image src={assetPath('/images/concepts/01/hero-flatlay.webp')} alt={c('figure')} fill preload fetchPriority="high" sizes="(min-width: 1632px) 896px, (min-width: 1200px) calc(58.33vw - 56px), (min-width: 900px) calc(58.33vw - 37px), (min-width: 700px) calc(58.33vw - 28px), (min-width: 650px) calc(100vw - 48px), calc(100vw - 32px)" />
    <svg viewBox="0 0 900 506" preserveAspectRatio="xMidYMid slice" className="leaders" aria-hidden="true">
      <path d="M91 125H119l39-31h67M425 409v-32l32-32v-42M802 164h-28l-31 34h-50" />
      <circle cx="225" cy="94" r="4" /><circle cx="457" cy="303" r="4" /><circle cx="693" cy="198" r="4" />
    </svg>
    {callouts.map((entry, index) => <Link className={`plate-label plate-${index}`} key={entry.code} href={sectionHref(entry)}>
      <b>{entry.key ? c(entry.key) : entry.categories[0].name[locale]}</b>
      <span>{c('from')} {pricing.format(entry.products.reduce((min, product) => Math.min(min, pricing.unitPrice(product)), Infinity))}</span>
    </Link>)}
  </figure>
}

export function Home() {
  const { c, t, locale } = useCopy()
  return <>
    <div className="container hero"><Finder /><HeroPlate /></div>
    <nav className="container tool-strip" aria-label={c('tools')}>
      <span className="tool-strip-label">{c('tools')}</span>
      {shortcuts.map(({ icon: Icon, key, href }) => <Link key={key} href={href}><Icon size={18} /><span>{key === 'quickOrder' || key === 'requestQuote' ? t(key) : c(key)}</span></Link>)}
    </nav>
    <section className="container home-section">
      <div className="section-rule"><h2>{c('catalog')}</h2><span>{PRODUCTS.length.toLocaleString(locale === 'el' ? 'el-GR' : 'en-IE')} {c('items')}</span></div>
      <div className="category-index">{catalog.map((entry) => <article key={entry.code}>
        <Link className="category-mark" href={sectionHref(entry)}><code>{entry.code}</code><PartDrawing code={entry.code} /><ArrowDownRight size={18} /></Link>
        <h3><Link href={sectionHref(entry)}>{entry.key ? c(entry.key) : entry.categories[0].name[locale]}</Link></h3>
        <span className="index-count">{entry.products.length} {c('items')}</span>
        <ul>{entry.categories.flatMap((category) => entry.categories.length > 1 ? [category] : category.children ?? []).map((category) => <li key={category.id}><Link href={routes.category(category.slug)}>{category.name[locale]}</Link></li>)}</ul>
      </article>)}</div>
    </section>
    <section className="container home-section">
      <div className="section-rule"><h2>{c('featured')}</h2></div>
      <ProductLedger products={featured} />
    </section>
    <section className="container home-section">
      <div className="section-rule"><h2>{c('services')}</h2></div>
      <dl className="service-sheet">{SHIPPING_METHODS.slice(0, 4).map((entry, index) => {
        const Icon = [Warehouse, Truck, PackageCheck, PackageCheck][index]
        return <div key={entry.id}><dt><Icon size={18} aria-hidden="true" /><code>{String(index + 1).padStart(2, '0')}</code>{entry.name[locale]}</dt><dd>{index === 1 ? c('fleet') : entry.estimate[locale]}</dd></div>
      })}</dl>
    </section>
  </>
}
