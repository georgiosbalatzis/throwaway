'use client'

import { usePathname, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { CATEGORIES } from '@/shared/data/categories'
import { suggest } from '@/shared/domain/search'
import { useAuth, useCart, useConceptPreview, usePriceDisplay, usePricing } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { categoryIcons, Icon, previewHref, routes, StoreLink, useCopy } from './core'

export function CommandSearch({ primary = false }: { primary?: boolean }) {
  const { w, t, locale } = useCopy()
  const { unitPrice, format } = usePricing()
  const router = useRouter()
  const preview = useConceptPreview()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const matches = open && query.trim().length >= 2 ? suggest(query, 4) : null
  const options = matches ? [
    ...matches.products.map((item) => ({ kind: 'product' as const, href: routes.product(item.slug), text: item.title[locale], detail: item.sku, product: item })),
    ...matches.categories.map((item) => ({ kind: 'category' as const, href: routes.category(item.slug), text: item.name[locale], detail: w('category'), product: undefined, categoryId: item.id })),
    ...matches.brands.map((brand) => ({ kind: 'brand' as const, href: routes.search(brand), text: brand, detail: w('brand'), product: undefined })),
    ...matches.hints.map(({ query }) => ({ kind: 'code' as const, href: routes.search(query), text: query, detail: w('code'), product: undefined })),
  ].slice(0, 8) : []
  const expanded = options.length > 0
  useEffect(() => {
    if (!primary) return
    const handle = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || !(event.target instanceof HTMLElement)
        || event.target.closest('input,textarea,select,[contenteditable],dialog')) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [primary])
  function go(href: string) {
    setOpen(false)
    setCursor(-1)
    input.current?.blur()
    router.push(previewHref(href, preview))
  }
  return <form className="command" role="search" aria-label={primary ? w('catalog') : w('searchGo')} onSubmit={(event) => {
    event.preventDefault()
    go(options[cursor]?.href ?? routes.search(query.trim()))
  }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setCursor(-1) } }}>
    <Icon name="search" />
    <input ref={input} value={query} aria-label={w('search')} placeholder={w('search')} data-testid={primary ? TID.searchInput : undefined}
      role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={expanded} aria-controls={expanded ? id : undefined}
      aria-activedescendant={expanded && cursor >= 0 ? id + '-' + cursor : undefined} autoComplete="off" type="text"
      onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); setCursor(-1) }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { setCursor(-1); setOpen(false); event.stopPropagation() }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          if (!expanded) { setOpen(true); return }
          const direction = event.key === 'ArrowDown' ? 1 : -1
          const next = cursor < 0 ? (direction === 1 ? 0 : options.length - 1) : (cursor + direction + options.length) % options.length
          setCursor(next)
          document.getElementById(id + '-' + next)?.scrollIntoView({ block: 'nearest' })
        }
      }} />
    {primary && <kbd aria-hidden="true">/</kbd>}
    <button type="submit" className="search-submit" aria-label={w('searchGo')}><Icon name="arrow" /></button>
    {expanded && <ul id={id} role="listbox" aria-label={w('suggestions')} data-testid={primary ? TID.searchSuggestions : undefined}>
      {options.map((option, index) => <Fragment key={option.href + option.detail}>
        {(index === 0 || options[index - 1].kind !== option.kind) && <li role="presentation" className="sg-head">{w(option.kind === 'product' ? 'products' : option.kind === 'category' ? 'category' : option.kind === 'brand' ? 'brand' : 'code')}</li>}
        <li id={id + '-' + index} role="option" className={'sg-' + option.kind}
        aria-selected={cursor === index} data-testid={primary ? TID.searchSuggestion : undefined}
        onMouseDown={(event) => event.preventDefault()} onClick={() => go(option.href)}>
        {option.product ? <><span className="sg-photo"><Image src={option.product.images[0]} alt="" width={80} height={80} /></span>
          <span className="sg-main"><span>{option.text}</span><small>{option.detail} · {option.product.brand}</small></span>
          <span className="sg-price"><strong>{format(unitPrice(option.product))}</strong><small>{t(option.product.stock.status)}</small></span></>
          : <><span className="sg-icon"><Icon name={option.kind === 'category' ? categoryIcons[option.categoryId ?? ''] ?? 'box' : option.kind === 'code' ? 'search' : 'box'} /></span>
            <span className="sg-main"><span>{option.text}</span></span></>}
      </li></Fragment>)}
      <li role="presentation" className="sg-foot">{w('searchPick')}</li>
    </ul>}
  </form>
}

function Wordmark() {
  const { locale } = useCopy()
  const name = BRAND.name.slice(0, 1) + BRAND.name.slice(1).toLocaleLowerCase(locale)
  return <StoreLink href={routes.home} className="wordmark"><span aria-hidden="true" className="bins"><i /><i /><i /><i /></span>{name}</StoreLink>
}

function WorkspaceNav({ className = 'workspace-nav' }: { className?: string }) {
  const { t, w } = useCopy()
  const pathname = usePathname()
  return <nav className={className} aria-label={w('workspace')}>
    <StoreLink href={routes.account} aria-current={pathname === routes.account ? 'page' : undefined}>{w('overview')}</StoreLink>
    <StoreLink href={routes.quickOrder} aria-current={pathname.replace(/\/$/, '').endsWith('/quick-order') ? 'page' : undefined}>{t('quickOrder')}</StoreLink>
    {(['lists', 'orders', 'invoices', 'quotes', 'fleet'] as const).map((section) => <StoreLink key={section} href={routes.account + '#' + section}>{w(section)}</StoreLink>)}
  </nav>
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, w, locale, setLocale } = useCopy()
  const pathname = usePathname()
  const { isPro, account, logout } = useAuth()
  const { count } = useCart()
  const pricing = usePriceDisplay()
  const menu = useRef<HTMLDialogElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => { menu.current?.close(); setMenuOpen(false) }
  return <>
    <a className="skip" href="#c05-main">{w('skip')}</a>
    <header className={isPro ? 'top is-pro' : 'top'}>
      <div className="top-inner">
        <button type="button" className="menu-toggle" aria-label={w('menu')} aria-haspopup="dialog" aria-expanded={menuOpen} data-testid={TID.mobileMenuToggle}
          onClick={() => { menu.current?.showModal(); setMenuOpen(true) }}><Icon name="menu" /></button>
        <Wordmark />
        <CommandSearch primary />
        <div className="tools">
          <StoreLink className="quick-top" href={routes.quickOrder} data-testid={TID.quickOrderLink}><Icon name="bolt" /><span className="quick-label">{t('quickOrder')}</span></StoreLink>
          <StoreLink className="tool favorite-top" href={routes.favorites} aria-label={t('favorites')} data-testid={TID.wishlistLink}><Icon name="heart" /></StoreLink>
          <StoreLink className="tool" href={routes.account} aria-label={w('account')} data-testid={TID.accountLink}><Icon name="account" /></StoreLink>
          <StoreLink className="tool" href={routes.cart} aria-label={t('cart') + ' · ' + count} data-testid={TID.cartLink}><Icon name="cart" /><span className="cart-count" data-testid={TID.cartCount} data-count={count}>{count}</span></StoreLink>
        </div>
      </div>
      <div className="sub-nav"><div className="sub-inner">
        <nav className="catalog-nav" aria-label={w('catalog')}>
          {CATEGORIES.map((category) => <StoreLink href={routes.category(category.slug)} key={category.id}>{category.name[locale]}</StoreLink>)}
        </nav>
        <div className="site-settings">
          {isPro ? <><button type="button" className="mode-active" onClick={logout}>{w('retail')}</button><StoreLink href={routes.account} className="active-role">{w('tradeDemo')}</StoreLink></>
            : <><span className="active-role">{w('retail')}</span><StoreLink className="mode-active" href={routes.account}>{w('trade')}</StoreLink></>}
          <button type="button" className="vat" data-testid={TID.vatToggle} data-mode={pricing.vatMode} onClick={pricing.toggleVatMode}>{t(pricing.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</button>
          <div className="languages" role="group" aria-label={locale === 'el' ? 'Γλώσσα' : 'Language'}>
            {(['el', 'en'] as const).map((lang) => <button key={lang} type="button" lang={lang} aria-pressed={locale === lang}
              data-testid={lang === 'el' ? TID.langEl : TID.langEn} onClick={() => setLocale(lang)}>{lang.toUpperCase()}</button>)}
          </div>
        </div>
      </div></div>
    </header>
    <dialog ref={menu} className="menu-sheet" data-testid={TID.mobileMenu} aria-label={isPro ? w('workspace') : w('menu')}
      onClose={() => setMenuOpen(false)} onClick={(event) => { if ((event.target as HTMLElement).closest('a')) closeMenu() }}>
      <div className="sheet-head"><Wordmark /><button type="button" aria-label={w('close')} className="tool" onClick={closeMenu}><Icon name="close" /></button></div>
      {isPro && <WorkspaceNav />}
      <nav className="workspace-nav" aria-label={w('catalog')}>
        {CATEGORIES.map((category) => <StoreLink href={routes.category(category.slug)} key={category.id}>{category.name[locale]}</StoreLink>)}
        <StoreLink href={routes.favorites}>{t('favorites')}</StoreLink><StoreLink href={routes.quickOrder}>{t('quickOrder')}</StoreLink><StoreLink href={routes.contact}>{t('contact')}</StoreLink>
      </nav>
    </dialog>
    <div className={isPro ? 'site-layout pro-layout' : 'site-layout'}>
      {isPro && <aside className="workspace-side">
        <div className="workspace-identity"><Icon name="box" /><strong>{w('workspace')}</strong><small>{account?.company}</small></div>
        <WorkspaceNav />
      </aside>}
      <div className="site-content">
        {isPro && <WorkspaceNav className="workspace-tabs" />}
        <main className="content" id="c05-main" tabIndex={-1}>{children}</main>
        <footer className="footer">
          <div><Wordmark /><p>{w('illustrative')}</p></div>
          <nav aria-label={t('contact')}><StoreLink href={routes.search()}>{w('catalog')}</StoreLink><StoreLink href={routes.account}>{w('account')}</StoreLink><StoreLink href={routes.contact}>{t('contact')}</StoreLink></nav>
          <span>{locale === 'el' ? BRAND.city : BRAND.cityEn} · {BRAND.email}</span>
        </footer>
      </div>
    </div>
    {isPro && !/\/(quick-order|product\/[^/]+)$/.test(pathname.replace(/\/$/, '')) && <StoreLink className="sticky-order" href={routes.quickOrder}><Icon name="bolt" />{t('quickOrder')}</StoreLink>}
  </>
}
