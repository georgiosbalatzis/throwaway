'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, Menu, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Fragment, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { CATEGORIES } from '@/shared/data/categories'
import { suggest } from '@/shared/domain/search'
import { useAuth, useCart, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { Modal, Photo, Price, routes, VatToggle } from './ui'

function Wordmark() {
  return <span className="wordmark">
    <svg aria-hidden="true" width="31" height="22" viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 19a14 14 0 0 1 28 0M8 19a8 8 0 0 1 16 0" />
    </svg>
    {BRAND.name}
  </span>
}

function CatalogMenu({ onClose }: { onClose: () => void }) {
  const { c, t, locale } = useCopy()
  const photos = ['oil-pour', 'engine-bay', 'oil-pour', 'hands-cabin', 'engine-bay', 'still-timing', 'dusk-workshop']
  const [active, setActive] = useState(0)
  return <Modal title={c('catalog')} onClose={onClose} className="fullscreen catalog-menu" testId={TID.mobileMenu}>
    <div className="menu-grid">
      <nav aria-label={c('catalog')}>
        {CATEGORIES.map((category, index) => <Link key={category.id} href={routes.category(category.slug)}
          onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={onClose}>{category.name[locale]}</Link>)}
        <div className="menu-utility">
          <Link href={routes.account} onClick={onClose}>{c('account')}</Link>
          <Link href={routes.quickOrder} onClick={onClose}>{t('quickOrder')}</Link>
          <Link href={routes.contact} onClick={onClose}>{t('contact')}</Link>
        </div>
      </nav>
      <div className="menu-photo"><Photo name={photos[active]} sizes="40vw" decorative /></div>
    </div>
  </Modal>
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { c, t, locale } = useCopy()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const [dismissed, setDismissed] = useState(false)
  const pricing = usePricing()
  const matches = query.trim() ? suggest(query, 4) : null
  const options = matches ? [
    ...matches.products.map((product) => ({ kind: 'product' as const, product, label: product.title[locale], detail: product.sku, url: routes.product(product.slug) })),
    ...matches.categories.map((category) => ({ kind: 'category' as const, product: undefined, label: category.name[locale], detail: c('category'), url: routes.category(category.slug) })),
    ...matches.brands.map((brand) => ({ kind: 'brand' as const, product: undefined, label: brand, detail: c('brand'), url: routes.search(brand) })),
    ...matches.hints.map(({ query }) => ({ kind: 'code' as const, product: undefined, label: query, detail: t('searchByCode'), url: routes.search(query) })),
  ] : []
  const open = !dismissed && options.length > 0
  function go(url = routes.search(query.trim())) {
    router.push(url)
    onClose()
  }
  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!options.length) return
      event.preventDefault()
      setDismissed(false)
      const direction = event.key === 'ArrowDown' ? 1 : -1
      const next = active < 0 && direction < 0 ? options.length - 1 : (active + direction + options.length) % options.length
      setActive(next)
      requestAnimationFrame(() => document.getElementById(`c02-option-${next}`)?.scrollIntoView({ block: 'nearest' }))
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setDismissed(true)
      setActive(-1)
    }
  }
  return <Modal title={t('search')} onClose={onClose} className="fullscreen search-overlay">
    <form className="search-form" role="search" onSubmit={(event) => {
      event.preventDefault()
      go(open && active >= 0 ? options[active]?.url : undefined)
    }}>
      <label htmlFor="c02-search">{c('searchHelp')}</label>
      <div className="search-field">
        <input id="c02-search" name="q" spellCheck={false} data-initial-focus data-testid={TID.searchInput} role="combobox"
          aria-autocomplete="list" aria-expanded={open} aria-controls={open ? 'c02-options' : undefined}
          aria-activedescendant={open && active >= 0 ? `c02-option-${active}` : undefined}
          autoComplete="off" type="search" value={query} onChange={(event) => {
            setQuery(event.target.value)
            setActive(-1)
            setDismissed(false)
          }} onKeyDown={navigate} />
        <button type="submit" className="icon" aria-label={c('searchAll')}><Search aria-hidden="true" strokeWidth={1.5} /></button>
      </div>
      {open && <ul id="c02-options" role="listbox" aria-label={c('suggestions')} data-testid={TID.searchSuggestions}>
        {options.map((option, index) => {
          const heading = option.kind !== options[index - 1]?.kind && option.kind !== 'code'
            ? { product: c('products'), category: c('categories'), brand: c('brands') }[option.kind] : null
          return <Fragment key={`${option.url}-${index}`}>
            {heading && <li role="presentation" className="suggest-heading">{heading}</li>}
            <li id={`c02-option-${index}`} role="option" className={`suggest-${option.kind}`}
              aria-selected={active === index} data-testid={TID.searchSuggestion} onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)} onClick={() => go(option.url)}>
              {option.product && <span className="plate suggest-thumb"><Image src={option.product.images[0]} alt="" fill sizes="64px" /></span>}
              <span className="suggest-label">{option.label}</span>
              {option.product ? <span className="suggest-meta"><small>{option.detail}</small><Price cents={pricing.unitPrice(option.product)} /></span> : option.kind === 'code' && <small>{option.detail}</small>}
            </li>
          </Fragment>
        })}
      </ul>}
      <button className="button primary" type="submit" onClick={(event) => { event.preventDefault(); go() }}>{c('searchAll')}</button>
    </form>
  </Modal>
}

function Language() {
  const { c, locale, setLocale } = useCopy()
  return <div className="language" role="group" aria-label={c('language')}>
    <button type="button" lang="el" aria-label="EL Ελληνικά" aria-pressed={locale === 'el'} data-testid={TID.langEl} onClick={() => setLocale('el')}>EL</button>
    <button type="button" lang="en" aria-label="EN English" aria-pressed={locale === 'en'} data-testid={TID.langEn} onClick={() => setLocale('en')}>EN</button>
  </div>
}

export function Storefront({ children }: { children: ReactNode }) {
  const { c, t, locale } = useCopy()
  const [overlay, setOverlay] = useState<'catalog' | 'search' | null>(null)
  const [cover, setCover] = useState(true)
  const path = usePathname()
  const home = path === '/02/' || path === '/02'
  const { count } = useCart()
  const { isPro } = useAuth()
  useEffect(() => {
    const target = document.querySelector('.c02 .hero')
    if (!home || !target) return
    const observer = new IntersectionObserver(([entry]) => setCover(entry.isIntersecting), { rootMargin: '-82px 0px 0px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [home])
  return <>
    <a className="skip" href="#c02-main">{c('skip')}</a>
    <header className={`masthead ${home && cover ? 'over-hero' : ''}`}>
      <div className="masthead-inner">
        <button type="button" className="icon menu-toggle" data-testid={TID.mobileMenuToggle} aria-label={c('catalog')}
          aria-haspopup="dialog" aria-expanded={overlay === 'catalog'} onClick={() => setOverlay('catalog')}>
          <Menu aria-hidden="true" strokeWidth={1.45} /><span>{c('catalog')}</span>
        </button>
        <Link className="brand-link" href={routes.home} aria-label={`${BRAND.name} · ${c('home')}`}><Wordmark /></Link>
        <nav className="utilities" aria-label={c('account')}>
          <button type="button" className="icon" data-testid={TID.searchToggle} aria-label={c('search')}
            aria-haspopup="dialog" onClick={() => setOverlay('search')}><Search aria-hidden="true" strokeWidth={1.45} /></button>
          <Link className="icon utility-favorite" aria-label={t('favorites')} href={routes.favorites} data-testid={TID.wishlistLink}><Heart aria-hidden="true" strokeWidth={1.45} /></Link>
          <Link className="icon" aria-label={c('account')} href={routes.account} data-testid={TID.accountLink}><UserRound aria-hidden="true" strokeWidth={1.45} /></Link>
          <Link className="icon bag" href={routes.cart} data-testid={TID.cartLink}>
            <ShoppingBag aria-hidden="true" strokeWidth={1.45} /><span className="bag-label">{t('cart')}</span><span data-testid={TID.cartCount} data-count={count}>{count}</span>
          </Link>
        </nav>
      </div>
    </header>
    <main id="c02-main" tabIndex={-1} className={home ? 'home-main' : 'inner-main'}>
      {!home && <div className={`frame display-bar ${isPro ? 'is-pro' : ''}`}>
        {isPro && <span>{c('proPrices')}</span>}
        <VatToggle />
      </div>}
      {children}
    </main>
    <footer className="footer">
      <div className="frame">
        <div className="footer-row">
          <Link href={routes.home}><Wordmark /></Link>
          <nav aria-label={c('catalog')}>
            <Link href={routes.contact}>{t('contact')}</Link>
            <Link href={routes.favorites}>{t('favorites')}</Link>
            <Link href={routes.account}>{c('account')}</Link>
          </nav>
          <Language />
        </div>
        <p>{locale === 'el' ? BRAND.city : BRAND.cityEn} / {c('demoFooter')}</p>
      </div>
    </footer>
    {overlay === 'catalog' && <CatalogMenu onClose={() => setOverlay(null)} />}
    {overlay === 'search' && <SearchOverlay onClose={() => setOverlay(null)} />}
  </>
}
