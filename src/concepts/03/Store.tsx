'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowRight, CarFront, ChevronDown, Grid2X2, Heart, House, MapPin, Menu, Search, ShoppingCart, Truck, UserRound, X } from 'lucide-react'
import { BRAND } from '@/shared/config/brand'
import { assetPath } from '@/shared/config/paths'
import { CATEGORIES } from '@/shared/data/categories'
import { CATALOG_BRANDS, PRODUCTS } from '@/shared/data/catalog'
import { VEHICLES, VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { suggest } from '@/shared/domain/search'
import { useAuth, useCart, usePriceDisplay, usePricing, useVehicle, useWishlist } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'
import { TID } from '@/shared/testing/contract'
import { Modal, NoticeProvider, productUrl, routes, useCopy } from './common'
import { Cards, CompareProvider, volumeOf } from './Products'

export function SearchBox({ primary = false }: { primary?: boolean }) {
  const { c, locale } = useCopy()
  const router = useRouter()
  const id = useId()
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const matches = open && query.trim().length > 1 ? suggest(query, 4) : null
  const listing = (value: string) => routes.search(value.trim()) + (scope ? '&category=' + encodeURIComponent(scope) : '')
  const options = matches ? [
    ...matches.products.filter((item) => !scope || item.categoryId === scope).map((item) => ({ name: item.title[locale], note: item.sku, href: productUrl(item) })),
    ...matches.categories.slice(0, 2).map((item) => ({ name: item.name[locale], note: c('categories'), href: routes.category(item.slug) })),
    ...matches.brands.slice(0, 1).map((brand) => ({ name: brand, note: c('make'), href: listing(brand) })),
    ...matches.hints.map(({ query: code }) => ({ name: code, note: c('code'), href: listing(code) })),
  ] : []
  const expanded = open && options.length > 0
  function navigate(href: string) {
    setOpen(false)
    setActive(-1)
    router.push(href)
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    navigate(expanded && active >= 0 ? options[active].href : listing(query))
  }
  function keydown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      setOpen(false)
      setActive(-1)
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (options.length) {
        const direction = event.key === 'ArrowDown' ? 1 : -1
        const next = active < 0 && direction < 0 ? options.length - 1 : (active + direction + options.length) % options.length
        setActive(next)
        document.getElementById(id + next)?.scrollIntoView({ block: 'nearest' })
      }
    }
  }
  return <form className="searchbox" role="search" aria-label={primary ? c('catalog') : c('find')} onSubmit={submit}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setActive(-1) } }}>
    {primary && <select aria-label={c('scope')} value={scope} onChange={(event) => { setScope(event.target.value); setActive(-1) }}>
      <option value="">{c('allCategories')}</option>
      {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.name[locale]}</option>)}
    </select>}
    <input id={primary ? 'c03-search' : undefined} type="text" role="combobox" aria-label={c('placeholder')} aria-autocomplete="list"
      aria-expanded={expanded} aria-controls={expanded ? id : undefined} aria-activedescendant={expanded && active >= 0 ? id + active : undefined}
      autoComplete="off" placeholder={c('placeholder')} value={query} data-testid={primary ? TID.searchInput : undefined}
      onFocus={() => setOpen(true)} onKeyDown={keydown}
      onChange={(event) => { setQuery(event.target.value); setOpen(true); setActive(-1) }} />
    <button className="btn primary" type="submit" aria-label={c('search')}><Search size={20} aria-hidden />{!primary && <span>{c('search')}</span>}</button>
    {expanded && <ul className="suggestions" id={id} role="listbox" aria-label={c('search')} data-testid={primary ? TID.searchSuggestions : undefined}>
      {options.map((option, index) => <li key={option.href + index} id={id + index} role="option" aria-selected={index === active}
        data-testid={primary ? TID.searchSuggestion : undefined} onMouseDown={(event) => event.preventDefault()} onClick={() => navigate(option.href)}>
        <span>{option.name}</span><small>{option.note}</small>
      </li>)}
    </ul>}
  </form>
}

function Logo() {
  return <Link className="logo" href={routes.home} aria-label={BRAND.name}>
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36">
      <path fill="currentColor" d="M4 13 14 3h16a3 3 0 0 1 3 3v16L20 35 4 19a4 4 0 0 1 0-6Z"/>
      <path fill="white" d="m23 8 4 2.3v4.6L23 17l-4-2.1v-4.6L23 8Z"/>
    </svg>
    <span>{BRAND.name.toLocaleLowerCase('en')}</span>
  </Link>
}

export function VehiclePicker({ onApply }: { onApply?: () => void }) {
  const { c } = useCopy()
  const { vehicleId, setVehicle } = useVehicle()
  const current = VEHICLE_APPLICATIONS.find((entry) => entry.engineId === vehicleId)
  const [make, setMake] = useState(current?.makeId ?? '')
  const [model, setModel] = useState(current?.modelId ?? '')
  const [engine, setEngine] = useState(current?.engineId ?? '')
  const models = VEHICLES.find((item) => item.id === make)?.models ?? []
  const engines = models.find((item) => item.id === model)?.engines ?? []
  return <form className="vehicle-form" data-testid={TID.vehicleSelector} onSubmit={(event) => { event.preventDefault(); if (engine) { setVehicle(engine); onApply?.() } }}>
    <select aria-label={c('make')} data-testid={TID.vehicleMake} value={make} onChange={(event) => { setMake(event.target.value); setModel(''); setEngine('') }}>
      <option value="">{c('make')}</option>{VEHICLES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
    <select aria-label={c('model')} data-testid={TID.vehicleModel} value={model} disabled={!make} onChange={(event) => { setModel(event.target.value); setEngine('') }}>
      <option value="">{c('model')}</option>{models.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
    <select aria-label={c('engine')} data-testid={TID.vehicleEngine} value={engine} disabled={!model} onChange={(event) => setEngine(event.target.value)}>
      <option value="">{c('engine')}</option>{engines.map((item) => <option key={item.id} value={item.id}>{item.label} · {item.years.join('–')}</option>)}
    </select>
    <button className="btn primary" data-testid={TID.vehicleApply} disabled={!engine}>{c('applyVehicle')}<ArrowRight size={17} aria-hidden /></button>
  </form>
}

function CategoryMenu({ mobile, open, onClose }: { mobile: boolean; open: boolean; onClose: () => void }) {
  const { c, locale, t } = useCopy()
  const [category, setCategory] = useState(CATEGORIES[0])
  if (!open) return null
  const featured = PRODUCTS.find((item) => item.categoryId === category.id)!
  return <div id={mobile ? 'c03-mobile-menu' : 'c03-mega'} className={mobile ? 'mobile-menu' : 'mega'} data-testid={mobile ? TID.mobileMenu : undefined}>
    <div className="mega-index">
      {CATEGORIES.map((item) => <button key={item.id} aria-pressed={item.id === category.id} onClick={() => setCategory(item)}>{item.name[locale]}<ChevronDown size={16} aria-hidden /></button>)}
    </div>
    <div className="mega-sub">
      <Link className="mega-all" href={routes.category(category.slug)} onClick={onClose}>{category.name[locale]} <ArrowRight size={16} aria-hidden /></Link>
      {category.children?.map((item) => <Link key={item.id} href={routes.category(item.slug)} onClick={onClose}>{item.name[locale]}</Link>)}
      <Link href={routes.search()} onClick={onClose}>{c('catalog')}</Link>
      {mobile && <Link href={routes.quickOrder} onClick={onClose}>{t('quickOrder')}</Link>}
    </div>
    {!mobile && <div className="mega-feature">
      <Link href={productUrl(featured)} onClick={onClose}><Image src={featured.images[0]} alt="" width={100} height={100} sizes="100px" />{featured.title[locale]}</Link>
      <Link href={routes.search(featured.brand)} onClick={onClose}>{featured.brand} <ArrowRight size={16} aria-hidden /></Link>
    </div>}
  </div>
}

function Header() {
  const { c, t, locale, setLocale } = useCopy()
  const { count, items } = useCart()
  const { products } = useWishlist()
  const { isPro } = useAuth()
  const { vatMode, toggleVatMode } = usePriceDisplay()
  const { totals, format } = usePricing()
  const { vehicleId, clearVehicle } = useVehicle()
  const current = VEHICLE_APPLICATIONS.find((entry) => entry.engineId === vehicleId)
  const [vehicleOpen, setVehicleOpen] = useState(false)
  const [menu, setMenu] = useState<'desktop' | 'mobile' | null>(null)
  const desktopToggle = useRef<HTMLButtonElement>(null)
  const mobileToggle = useRef<HTMLButtonElement>(null)
  function closeMenu() { setMenu(null) }
  return <>
    <header onKeyDown={(event) => {
      if (event.key === 'Escape' && menu) {
        closeMenu()
        const toggle = menu === 'desktop' ? desktopToggle : mobileToggle
        toggle.current?.focus()
      }
    }}>
      <div className="promo"><div className="wrap promo-inner">
        <span><Truck size={16} aria-hidden /> {c('shippingStrip')}</span>
        <span className="promo-pickup"><MapPin size={16} aria-hidden /> {c('pickup')}</span>
        <div className="languages" role="group" aria-label={c('language')}>
          <button type="button" lang="el" aria-label="EL Ελληνικά" aria-pressed={locale === 'el'} data-testid={TID.langEl} onClick={() => setLocale('el')}>EL</button>
          <button type="button" lang="en" aria-label="EN English" aria-pressed={locale === 'en'} data-testid={TID.langEn} onClick={() => setLocale('en')}>EN</button>
        </div>
      </div></div>
      <div className="header-main"><div className="wrap header-inner">
        <Logo />
        <SearchBox primary />
        <div className="header-actions">
          <Link className="icon-btn" href={routes.favorites} aria-label={t('favorites')} data-testid={TID.wishlistLink}><Heart size={21} aria-hidden />{products.length > 0 && <span className="count">{products.length}</span>}</Link>
          <Link className="icon-btn" href={routes.account} aria-label={c('account')} data-testid={TID.accountLink}><UserRound size={21} aria-hidden /></Link>
          <Link className="cart-link" href={routes.cart} data-testid={TID.cartLink}>
            <ShoppingCart size={21} aria-hidden /><span className="sr-only">{t('cart')}</span><span className="count" data-count={count} data-testid={TID.cartCount}>{count}</span>
            <strong>{format(totals(items).subtotalCents)}</strong>
          </Link>
        </div>
      </div></div>
      <div className="catalog-nav"><div className="wrap nav-inner">
        <button className="btn menu-main" ref={desktopToggle} onClick={() => setMenu(menu === 'desktop' ? null : 'desktop')}
          aria-controls={menu === 'desktop' ? 'c03-mega' : undefined} aria-expanded={menu === 'desktop'}><Menu size={19} aria-hidden />{c('allCategories')}<ChevronDown size={16} aria-hidden /></button>
        <div className="nav-links">{[CATEGORIES[0], CATEGORIES[3], CATEGORIES[4], CATEGORIES[5]].map((item) => <Link key={item.id} href={routes.category(item.slug)} onClick={closeMenu}>{item.name[locale]}</Link>)}</div>
        <div className="vehicle-chip">
          <button type="button" className="btn" onClick={() => setVehicleOpen(true)}><CarFront size={19} aria-hidden />
            {current ? <span data-testid={TID.vehicleCurrent}>{current.make} {current.model}</span> : c('vehicle')}
          </button>
          {current && <button className="icon-btn" aria-label={c('clear') + ' · ' + c('vehicle')} data-testid={TID.vehicleClear} onClick={clearVehicle}><X size={15} aria-hidden /></button>}
        </div>
        <button className="btn vat" data-testid={TID.vatToggle} data-mode={vatMode} onClick={toggleVatMode}>{t(vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</button>
        <CategoryMenu mobile={false} open={menu === 'desktop'} onClose={closeMenu} />
      </div></div>
      {isPro && <div className="probar"><div className="wrap"><span><UserRound size={17} aria-hidden /> {c('trade')}</span><Link href={routes.account}>{c('account')}</Link><Link href={routes.quickOrder} data-testid={TID.quickOrderLink}>{t('quickOrder')} <ArrowRight size={16} aria-hidden /></Link></div></div>}
      <nav className="bottom-nav" aria-label={c('catalog')}>
        <Link href={routes.home} onClick={closeMenu}><House size={21} aria-hidden />{c('home')}</Link>
        <button ref={mobileToggle} data-testid={TID.mobileMenuToggle} aria-expanded={menu === 'mobile'} aria-controls={menu === 'mobile' ? 'c03-mobile-menu' : undefined}
          onClick={() => setMenu(menu === 'mobile' ? null : 'mobile')}><Grid2X2 size={21} aria-hidden />{c('categories')}</button>
        <button data-testid={TID.searchToggle} onClick={() => { closeMenu(); document.getElementById('c03-search')?.focus() }}><Search size={21} aria-hidden />{c('search')}</button>
        <Link href={routes.cart} onClick={closeMenu}><ShoppingCart size={21} aria-hidden />{t('cart')}</Link>
        <Link href={routes.account} onClick={closeMenu}><UserRound size={21} aria-hidden />{c('account')}</Link>
      </nav>
      <CategoryMenu mobile open={menu === 'mobile'} onClose={closeMenu} />
    </header>
    <Modal open={vehicleOpen} onOpenChange={setVehicleOpen} title={c('vehicle')}>
      <VehiclePicker onApply={() => setVehicleOpen(false)} />
      {current && <Link className="btn" href={routes.search() + '&vehicle=' + encodeURIComponent(current.engineId)} onClick={() => setVehicleOpen(false)}>{c('vehicleResults')} <ArrowRight size={17} aria-hidden /></Link>}
    </Modal>
  </>
}

function Footer() {
  const { c, t, locale } = useCopy()
  return <footer className="footer"><div className="wrap footer-grid">
    <div><Logo /><p>{c('demoFooter')}</p></div>
    <section><h2>{c('shop')}</h2>{[CATEGORIES[0], CATEGORIES[3], CATEGORIES[4]].map((item) => <Link key={item.id} href={routes.category(item.slug)}>{item.name[locale]}</Link>)}</section>
    <section><h2>{c('account')}</h2><Link href={routes.account}>{t('proAccount')}</Link><Link href={routes.quickOrder}>{t('quickOrder')}</Link><Link href={routes.favorites}>{t('favorites')}</Link></section>
    <section><h2>{c('support')}</h2><Link href={routes.contact}>{t('contact')}</Link><Link href={routes.cart}>{c('delivery')}</Link><Link href={routes.contact}>{c('returns')}</Link></section>
  </div></footer>
}

export function Store({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { c } = useCopy()
  return <NoticeProvider><CompareProvider>
    <a className="skip" href="#c03-main">{c('skip')}</a>
    <Header key={pathname} />
    <main id="c03-main" tabIndex={-1}>{children}</main>
    <Footer />
    <div className="lab-slot"><LabBar /></div>
  </CompareProvider></NoticeProvider>
}

const categoryTiles = [CATEGORIES[0], ...CATEGORIES[3].children!, CATEGORIES[4], CATEGORIES[1], CATEGORIES[5], ...CATEGORIES[2].children!, CATEGORIES[6]]

export function Home() {
  const { c, t, locale } = useCopy()
  const { vehicleId } = useVehicle()
  const { unitPrice } = usePricing()
  const value = PRODUCTS.filter((item) => item.categoryId === 'engine-oils' && volumeOf(item) && item.isCurated && item.stock.status !== 'out_of_stock')
    .sort((a, b) => unitPrice(a) / volumeOf(a) - unitPrice(b) / volumeOf(b)).slice(0, 6)
  return <>
    <section className="hero"><div className="wrap hero-grid">
      <div className="hub">
        <h1>{c('find')}</h1>
        <p>{c('searchIntro')}</p>
        <SearchBox />
        <div className="popular"><span>{c('popular')}</span>{['5W-30', CATEGORIES[3].children![0].name[locale], 'KORVEX'].map((term) => <Link key={term} href={routes.search(term)}>{term}</Link>)}</div>
        <div className="hero-vehicle">
          <h2><CarFront size={22} aria-hidden />{c('vehicle')}</h2>
          <VehiclePicker key={vehicleId} />
          {vehicleId && <Link className="fit-link" href={routes.search() + '&vehicle=' + encodeURIComponent(vehicleId)}>{c('vehicleResults')} <ArrowRight size={16} aria-hidden /></Link>}
        </div>
      </div>
      <Link className="dispatch" href={routes.cart}>
        <Image src={assetPath('/images/concepts/03/van-dispatch.webp')} alt="" fill sizes="(max-width: 760px) 100vw, 36vw" priority />
        <div><Truck size={22} aria-hidden /><h2>{c('dispatch')}</h2><p>{c('dispatchIntro')}</p><ArrowRight className="dispatch-arrow" size={22} aria-hidden /></div>
      </Link>
    </div></section>
    <div className="wrap home-body">
      <section>
        <div className="section-head"><h2>{c('byCategory')}</h2><Link href={routes.search()}>{c('catalog')} <ArrowRight size={17} aria-hidden /></Link></div>
        <div className="category-tiles">
          {categoryTiles.map((item) => {
            const image = PRODUCTS.find((product) => product.categoryId === item.id || product.subcategoryId === item.id)?.images[0]
            return <Link key={item.id} href={routes.category(item.slug)}>
              {image && <Image src={image} alt="" width={88} height={88} sizes="88px" />}<span>{item.name[locale]}</span>
            </Link>
          })}
        </div>
      </section>
      {value.length > 0 && <section><div className="section-head"><h2>{c('value')}</h2><Link href={routes.category('engine-oils')}>{c('viewAll')} <ArrowRight size={17} aria-hidden /></Link></div><Cards products={value} /></section>}
      {[CATEGORIES[3], CATEGORIES[4]].map((item) => <section key={item.id}>
        <div className="section-head"><h2>{item.name[locale]}</h2><Link href={routes.category(item.slug)}>{c('viewAll')} <ArrowRight size={17} aria-hidden /></Link></div>
        <Cards products={PRODUCTS.filter((product) => product.categoryId === item.id && product.isCurated).slice(0, 6)} />
      </section>)}
      <section><div className="section-head"><h2>{c('brands')}</h2></div><div className="brand-strip">{CATALOG_BRANDS.map((brand) => <Link key={brand} href={routes.search(brand)}>{brand}</Link>)}</div></section>
      <div className="service-strip surface">
        <div><Truck size={23} aria-hidden /><div><strong>{c('dispatch')}</strong><p>{c('dispatchIntro')}</p></div></div>
        <div><ShoppingCart size={23} aria-hidden /><div><strong>{c('payment')}</strong><p>{t('simulated')}</p></div></div>
        <div><MapPin size={23} aria-hidden /><div><strong>{c('returns')}</strong><p>{c('returnsInfo')}</p></div></div>
      </div>
      <section className="help"><div><h2>{c('help')}</h2><p>{c('helpIntro')}</p></div><Link className="btn primary" href={routes.contact}>{t('contact')}<ArrowRight size={17} aria-hidden /></Link></section>
    </div>
  </>
}
