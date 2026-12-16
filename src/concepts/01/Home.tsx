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
import { ButtonLink, VehicleCurrent, routes, useCopy } from './ui'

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

function PartDrawing({ code }: { code: string }) {
  return <svg viewBox="0 0 64 54" width="64" height="54" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    {code === '10' && <><path d="M12 16l12-9h29v11l-5 5v25H12zM24 7V2h15v5M16 21l11-8h14v4l-10 8H16zM21 32h19v10H21z" /><path d="M52 6h6v10h-5" /></>}
    {code === '20' && <><ellipse cx="32" cy="12" rx="18" ry="8" /><ellipse cx="32" cy="12" rx="5" ry="3" /><path d="M14 12v30c0 12 36 12 36 0V12M20 20v23m6-21v24m6-23v24m6-25v24m6-26v23" /></>}
    {code === '30' && <path d="M7 17h50v31H7zM7 24h50M13 17v-6h10v6m18 0v-6h10v6M15 35h10m-5-5v10m19-5h10M4 48h56" />}
    {code === '40' && <><path d="M18 45A15 15 0 0 1 11 18l29-10a11 11 0 0 1 11 18L32 44a15 15 0 0 1-14 1Z" /><circle cx="23" cy="31" r="9" /><circle cx="44" cy="18" r="6" /><path d="m8 24 6 3M14 43l4-5m13 7-3-7M38 10l2 5m12-2-5 3" /></>}
    {code === '50' && <path d="M13 20l19-9 19 9v24l-19 8-19-8zm0 0 19 9 19-9M32 29v23M22 16l19 9v10m-23 0 9 4" />}
  </svg>
}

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
      <label>{c('model')}<select data-testid={TID.vehicleModel} value={modelId} disabled={!make} onChange={(event) => setDraft({ makeId, modelId: event.target.value, engineId: '' })}>
        <option value="">{c('choose')}</option>{make?.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label>{c('engine')}<select data-testid={TID.vehicleEngine} value={engineId} disabled={!model} onChange={(event) => setDraft({ makeId, modelId, engineId: event.target.value })}>
        <option value="">{c('choose')}</option>{model?.engines.map((entry) => <option key={entry.id} value={entry.id}>{entry.label} ({entry.years.join('–')})</option>)}
      </select></label>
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
    <Image src={assetPath('/images/concepts/01/hero-flatlay.webp')} alt={c('figure')} fill priority sizes="(min-width: 1280px) 57vw, (min-width: 900px) 52vw, 100vw" />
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
    <section className="container shortcut-section" aria-label={c('tools')}>
      {shortcuts.map(({ icon: Icon, key, href }) => <Link key={key} href={href}><Icon size={20} /><span>{key === 'quickOrder' || key === 'requestQuote' ? t(key) : c(key)}</span><ArrowRight size={16} /></Link>)}
    </section>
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
      <div className="service-grid">{SHIPPING_METHODS.slice(0, 4).map((entry, index) => {
        const Icon = [Warehouse, Truck, PackageCheck, PackageCheck][index]
        return <div key={entry.id}><Icon size={23} /><div><b>{entry.name[locale]}</b><span>{index === 1 ? c('fleet') : entry.estimate[locale]}</span></div></div>
      })}</div>
    </section>
  </>
}
