'use client'

import Link from 'next/link'
import { ArrowDownRight, Heart, Menu, Search, ShoppingCart, UserRound } from 'lucide-react'
import { Fragment, useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { BRAND } from '@/shared/config/brand'
import { CATEGORIES, CATEGORY_BY_ID } from '@/shared/data/categories'
import { SHIPPING_METHODS } from '@/shared/data/shipping'
import { resolveProductCode, suggest } from '@/shared/domain/search'
import { useAuth, useCart, usePriceDisplay, usePricing, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Dialog, routes, useCopy, Wordmark } from './ui'

export const sections = [
  { code: '10', key: 'oils', categories: CATEGORIES.slice(0, 3) },
  { code: '20', key: null, categories: [CATEGORIES[3]] },
  { code: '30', key: null, categories: [CATEGORIES[4]] },
  { code: '40', key: 'belts', categories: [CATEGORIES[5]] },
  { code: '50', key: 'consumables', categories: [CATEGORIES[6]] },
] as const

export function sectionHref(section: typeof sections[number]) {
  const params = new URLSearchParams({ catalog: '1' })
  for (const { id } of section.categories) params.append('category', id)
  return section.categories.length > 1 ? `${routes.search()}&${params}` : routes.category(section.categories[0].slug)
}

export function SearchBox({ primary = false }: { primary?: boolean }) {
  const { c, locale } = useCopy()
  const { vehicleId } = useVehicle()
  const router = useRouter()
  const pricing = usePricing()
  const id = useId()
  const [mode, setMode] = useState<'code' | 'keyword'>('code')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const trimmed = query.trim()
  const data = trimmed.length >= 2 ? suggest(trimmed, 4) : null
  const exact = mode === 'code' ? resolveProductCode(trimmed) : undefined
  const results = routes.search(trimmed)
  const scoped = (url: string) => vehicleId ? `${url}${url.includes('?') ? '&' : '?'}vehicle=${encodeURIComponent(vehicleId)}` : url
  type Suggestion = { kind: 'exact' | 'product' | 'index' | 'brand' | 'hint'; label: string; lead: string; detail: string; price?: string; href: string }
  const sectionOf = (id: string) => sections.find(({ categories }) => categories.some((entry) => entry.id === id || entry.children?.some((child) => child.id === id)))?.code ?? '··'
  const suggestions: Suggestion[] = data ? [
    ...(exact ? [exact, ...data.products.filter((entry) => entry.sku !== exact.sku)] : data.products).map((entry): Suggestion => ({
      kind: exact?.sku === entry.sku ? 'exact' : 'product', label: entry.title[locale], lead: entry.sku,
      detail: (CATEGORY_BY_ID.get(entry.subcategoryId ?? entry.categoryId)?.name[locale] ?? '') + ' · ' + entry.manufacturerRef, price: pricing.format(pricing.unitPrice(entry)), href: routes.product(entry.slug),
    })),
    ...data.categories.map((entry): Suggestion => ({ kind: 'index', label: entry.name[locale], lead: sectionOf(entry.id), detail: c('category'), href: scoped(routes.category(entry.slug)) })),
    ...data.brands.map((entry): Suggestion => ({ kind: 'brand', label: entry, lead: '→', detail: c('brand'), href: scoped(routes.search(entry)) })),
    ...data.hints.map((entry): Suggestion => ({ kind: 'hint', label: entry.query, lead: '#', detail: c('codeSearch'), href: results })),
  ] : []
  const groupTitle = { exact: 'exactCode', product: 'suggestProducts', index: 'suggestIndex', brand: 'suggestBrands', hint: 'codeSearch' } as const
  const visible = open && suggestions.length > 0
  useEffect(() => {
    if (visible && active >= 0) document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, id, visible])
  function navigate(url: string) {
    setOpen(false)
    setActive(-1)
    router.push(url)
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    navigate(visible && suggestions[active] ? suggestions[active].href : (exact ? results : scoped(results)))
  }
  return <form className="searchbox" role="search" aria-label={primary ? c('catalog') : c('code')} onSubmit={submit}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setActive(-1) } }}>
    {primary && <div className="search-modes" role="group" aria-label={c('search')}>
      {(['code', 'keyword'] as const).map((entry) => <button key={entry} type="button" aria-pressed={mode === entry} onClick={() => { setMode(entry); setActive(-1) }}>{c(entry)}</button>)}
    </div>}
    <div className="search-control">
      <input id={id} role="combobox" aria-label={mode === 'code' ? c('codeHint') : c('keyword')} aria-autocomplete="list" aria-expanded={visible}
        aria-controls={visible ? `${id}-suggestions` : undefined} aria-activedescendant={visible && suggestions[active] ? `${id}-option-${active}` : undefined}
        data-testid={primary ? TID.searchInput : undefined} name="q" placeholder={mode === 'code' ? c('codeHint') : c('keyword')} value={query} autoComplete="off" spellCheck={false}
        onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setActive(-1); setOpen(true) }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && visible) {
            event.preventDefault()
            event.stopPropagation()
            setActive(-1)
            setOpen(false)
          }
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          if (!suggestions.length) return
          event.preventDefault()
          setOpen(true)
          setActive((index) => event.key === 'ArrowDown' ? (index + 1) % suggestions.length : (index <= 0 ? suggestions.length - 1 : index - 1))
        }} />
      <button className="btn btn-primary" type="submit" aria-label={c('search')}><Search size={20} /></button>
      {visible && <ul className="suggestions" id={`${id}-suggestions`} data-testid={primary ? TID.searchSuggestions : undefined} role="listbox" aria-label={c('suggestions')}>
        {suggestions.map((entry, index) => <Fragment key={`${entry.href}-${index}`}>
          {(index === 0 || suggestions[index - 1].kind !== entry.kind && !(entry.kind === 'product' && suggestions[index - 1].kind === 'exact')) && <li role="presentation" className="suggest-group">{c(groupTitle[entry.kind])}</li>}
          <li role="option" aria-selected={active === index} id={`${id}-option-${index}`} data-kind={entry.kind}
            data-testid={primary ? TID.searchSuggestion : undefined} onPointerDown={(event) => event.preventDefault()} onClick={() => navigate(entry.href)}>
            <code>{entry.lead}</code><span><b>{entry.label}</b><small>{entry.detail}</small></span>{entry.price && <strong className="money">{entry.price}</strong>}
          </li>
        </Fragment>)}
      </ul>}
    </div>
  </form>
}

function Header() {
  const { c, t, locale, setLocale } = useCopy()
  const { isPro } = useAuth()
  const { count } = useCart()
  const { vatMode, toggleVatMode } = usePriceDisplay()
  return <header className="site-header">
    <div className="utility"><div className="container utility-inner">
      <span className="market">{locale === 'el' ? BRAND.city : BRAND.cityEn} / GR</span>
      <span className="trade-mark" data-pro={isPro}>{c(isPro ? 'pro' : 'guest')}</span>
      <button className="utility-button" type="button" data-testid={TID.vatToggle} data-mode={vatMode} onClick={toggleVatMode}>{t(vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</button>
      <div className="languages" role="group" aria-label={c('language')}>
        <button type="button" lang="el" aria-label="EL — Ελληνικά" aria-pressed={locale === 'el'} data-testid={TID.langEl} onClick={() => setLocale('el')}>EL</button>
        <button type="button" lang="en" aria-label="EN — English" aria-pressed={locale === 'en'} data-testid={TID.langEn} onClick={() => setLocale('en')}>EN</button>
      </div>
    </div></div>
    <div className="container masthead">
      <div className="identity">
        <Dialog drawer title={c('menu')} testId={TID.mobileMenu} trigger={(open, id) => <button className="mobile-toggle icon-button" type="button" aria-haspopup="dialog" aria-label={c('menu')} aria-controls={id} data-testid={TID.mobileMenuToggle} onClick={open}><Menu size={23} /></button>}>
          {(close) => <nav className="drawer-nav" aria-label={c('catalog')}>
            {sections.map((entry) => <div key={entry.code}>
              <Link className="index-link" href={sectionHref(entry)} onClick={close}><code>{entry.code}</code> {entry.key ? c(entry.key) : entry.categories[0].name[locale]} <ArrowDownRight size={17} /></Link>
              <div className="drawer-categories">{entry.categories.flatMap((category) => entry.categories.length > 1 ? [category, ...category.children ?? []] : category.children ?? []).map((category) => <Link key={category.id} href={routes.category(category.slug)} onClick={close}>{category.name[locale]}</Link>)}</div>
            </div>)}
            <Link href={routes.quickOrder} onClick={close}>{t('quickOrder')}</Link>
            <Link href={routes.contact} onClick={close}>{t('contact')}</Link>
          </nav>}
        </Dialog>
        <Wordmark />
      </div>
      <SearchBox primary />
      <nav className="header-actions" aria-label={c('account')}>
        {isPro && <Link className="header-quick" href={routes.quickOrder}>{t('quickOrder')}</Link>}
        <Link data-testid={TID.accountLink} href={routes.account} aria-label={c('account')} title={c('account')}><UserRound size={20} /></Link>
        <Link data-testid={TID.wishlistLink} href={routes.favorites} aria-label={t('favorites')} title={t('favorites')}><Heart size={20} /></Link>
        <Link data-testid={TID.cartLink} href={routes.cart} title={t('cart')}><ShoppingCart size={20} /><span className="vh">{t('cart')}</span><span data-testid={TID.cartCount} data-count={count}>{count}</span></Link>
      </nav>
    </div>
    <nav className="catalog-nav" aria-label={c('catalog')}><div className="container">
      {sections.map((entry) => <Link className="index-link" key={entry.code} href={sectionHref(entry)}><code>{entry.code}</code><span>{entry.key ? c(entry.key) : entry.categories[0].name[locale]}</span><ArrowDownRight size={16} aria-hidden="true" /></Link>)}
    </div></nav>
  </header>
}

function Footer() {
  const { c, t, locale } = useCopy()
  return <footer className="site-footer"><div className="container footer-grid">
    <div><Wordmark /><p>{c('demo')}</p><dl>
      <div><dt>{c('city')}:</dt><dd>{locale === 'el' ? BRAND.city : BRAND.cityEn}</dd></div>
      <div><dt>{c('email')}:</dt><dd>{BRAND.email}</dd></div>
    </dl></div>
    <div><h2>{c('catalog')}</h2>{CATEGORIES.map((entry) => <Link key={entry.id} href={routes.category(entry.slug)}>{entry.name[locale]}</Link>)}</div>
    <div><h2>{c('tools')}</h2><Link href={routes.account}>{t('proAccount')}</Link><Link href={routes.quickOrder}>{t('quickOrder')}</Link><Link href={routes.contact}>{t('contact')}</Link></div>
    <div><h2>{c('services')}</h2>{SHIPPING_METHODS.slice(0, 4).map((entry) => <p key={entry.id}>{entry.name[locale]}</p>)}</div>
  </div></footer>
}

export function Storefront({ children }: { children: ReactNode }) {
  const { c } = useCopy()
  return <><a className="skip" href="#c01-main">{c('skip')}</a><Header /><main id="c01-main" tabIndex={-1}>{children}</main><Footer /></>
}
