'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'
import { Dialog } from 'radix-ui'
import { Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import { BRAND } from '@/shared/config/brand'
import { CATEGORIES } from '@/shared/data/categories'
import { SHIPPING_METHODS } from '@/shared/data/shipping'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useAuth, useCart, usePriceDisplay, useVehicle, useWishlist } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { Chevrons, Garage, LogoMark } from './Glyphs'
import { GarageSelector, vehicleLabel } from './Garage'
import { SearchBox } from './SearchBox'
import { useT } from './hooks'
import { DEMO_PRO_ACCOUNT } from '@/shared/data/pro-account'
import { COMMERCE } from '@/shared/i18n'

const R = conceptRoutes('04')
const SHORT: Record<string, 'navEngine' | 'navTransmission' | 'navFluids' | 'navFilters' | 'navBatteries' | 'navBelts' | 'navWorkshop'> = {
  'engine-oils': 'navEngine', 'transmission-oils': 'navTransmission', fluids: 'navFluids', filters: 'navFilters',
  batteries: 'navBatteries', belts: 'navBelts', workshop: 'navWorkshop',
}

const noopSubscribe = () => () => {}
function useRoot() {
  return useSyncExternalStore(noopSubscribe, () => document.querySelector<HTMLElement>('.c04'), () => null)
}

export function Logo({ onDark = true }: { onDark?: boolean }) {
  return (
    <span className={`c4-logo${onDark ? '' : ' on-light'}`}>
      <LogoMark size={30} />
      <span className="c4-logo-word">{BRAND.name}</span>
    </span>
  )
}

function GarageChip() {
  const { t } = useT()
  const { vehicleId, clearVehicle } = useVehicle()
  const [open, setOpen] = useState(false)
  const root = useRoot()
  const pathname = usePathname()
  const info = vehicleLabel(vehicleId)
  const onHome = pathname === '/04' || pathname === '/04/'

  function focusHero() {
    const select = document.querySelector<HTMLSelectElement>(`[data-testid="${TID.vehicleMake}"]`)
    select?.scrollIntoView({ block: 'center', behavior: 'auto' })
    select?.focus()
  }
  const trigger = (
    <button type="button" className="c4-garage-btn" data-testid={info ? TID.vehicleCurrent : undefined}
      onClick={onHome ? focusHero : undefined}>
      <Garage />
      <span className="c4-garage-text">
        <span className="c4-garage-k">{t('garage')}</span>
        <span className="c4-garage-v">{info ? `${info.make} ${info.model} ${info.engine}` : t('garageAdd')}</span>
      </span>
    </button>
  )
  return (
    <div className="c4-garage">
      {onHome ? trigger : (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
          <Dialog.Portal container={root}>
            <Dialog.Overlay className="c4-overlay" />
            <Dialog.Content className="c4-modal" aria-describedby={undefined}>
              <Dialog.Title className="c4-modal-title">{t('garageTitle')}</Dialog.Title>
              <Dialog.Close className="c4-icon-btn c4-modal-close" aria-label={t('close')}><X aria-hidden="true" size={22} /></Dialog.Close>
              <GarageSelector onApplied={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {info && (
        <button type="button" className="c4-garage-clear" data-testid={TID.vehicleClear} aria-label={t('garageClear')} onClick={clearVehicle}>
          <X aria-hidden="true" size={18} />
        </button>
      )}
    </div>
  )
}

export function Header() {
  const { t, locale } = useT()
  const { setLocale } = useLocale()
  const { isPro, account } = useAuth()
  const { vatMode, toggleVatMode } = usePriceDisplay()
  const cart = useCart()
  const wish = useWishlist()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const root = useRoot()
  const freeFrom = SHIPPING_METHODS.find(({ id }) => id === 'courier-gr')?.freeAboveGrossCents ?? 0

  return (
    <header className={`c4-hd${isPro ? ' is-pro' : ''}`}>
      <a className="c4-skip" href="#c4-main">{t('skip')}</a>
      <div className="c4-strip">
        <div className="c4-wrap c4-strip-in">
          <p className="c4-strip-msg">
            {isPro
              ? <><strong>PRO</strong> · {account?.company ?? DEMO_PRO_ACCOUNT.company} · {t('proPrices')}</>
              : <>{t('stripMsg').replace('{amount}', new Intl.NumberFormat(locale === 'el' ? 'el-GR' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(freeFrom / 100))}</>}
          </p>
          <div className="c4-strip-tools">
            <div role="group" aria-label={t('language')} className="c4-lang">
              <button type="button" data-testid={TID.langEl} aria-pressed={locale === 'el'} lang="el" onClick={() => setLocale('el')}>EL</button>
              <button type="button" data-testid={TID.langEn} aria-pressed={locale === 'en'} lang="en" onClick={() => setLocale('en')}>EN</button>
            </div>
            <button type="button" className="c4-vat" data-testid={TID.vatToggle} data-mode={vatMode} onClick={toggleVatMode}
              aria-label={`${t('vatLabel')}: ${vatMode === 'incl' ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]}`}>
              <span aria-hidden="true" className="c4-vat-sw" />
              <span>{vatMode === 'incl' ? COMMERCE.vatIncl[locale] : COMMERCE.vatExcl[locale]}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="c4-main">
        <div className="c4-wrap c4-main-in">
          <Link href={R.home} className="c4-logo-link" aria-label={`${BRAND.name} — ${t('home')}`}><Logo /></Link>
          <SearchBox open={searchOpen} onClose={() => setSearchOpen(false)} />
          <GarageChip />
          <div className="c4-icons">
            <button type="button" className="c4-icon-btn c4-search-toggle" data-testid={TID.searchToggle} aria-expanded={searchOpen}
              aria-label={t('search')} onClick={() => setSearchOpen((value) => !value)}>
              {searchOpen ? <X aria-hidden="true" size={22} /> : <Search aria-hidden="true" size={22} />}
            </button>
            <Link href={R.favorites} className="c4-icon-btn" data-testid={TID.wishlistLink} aria-label={t('favorites')}>
              <Heart aria-hidden="true" size={22} />
              {wish.skus.length > 0 && <span className="c4-badge" aria-hidden="true">{wish.skus.length}</span>}
            </Link>
            <Link href={R.account} className="c4-icon-btn" data-testid={TID.accountLink} aria-label={isPro ? t('accountPro') : t('account')}>
              <User aria-hidden="true" size={22} />
              {isPro && <span className="c4-dot" aria-hidden="true" />}
            </Link>
            <Link href={R.cart} className="c4-icon-btn c4-cartbtn" data-testid={TID.cartLink}>
              <ShoppingCart aria-hidden="true" size={22} />
              <span className="c4-vh">{t('cart')}</span>
              <span className="c4-badge c4-cart-count" data-testid={TID.cartCount} data-count={cart.count}>{cart.count}</span>
            </Link>
            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <Dialog.Trigger asChild>
                <button type="button" className="c4-icon-btn c4-menu-toggle" data-testid={TID.mobileMenuToggle} aria-label={t('menu')}>
                  <Menu aria-hidden="true" size={24} />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal container={root}>
                <Dialog.Overlay className="c4-overlay" />
                <Dialog.Content className="c4-sheet" data-testid={TID.mobileMenu} aria-describedby={undefined}>
                  <div className="c4-sheet-head">
                    <Dialog.Title className="c4-sheet-title">{t('menu')}</Dialog.Title>
                    <Dialog.Close className="c4-icon-btn" aria-label={t('close')}><X aria-hidden="true" size={24} /></Dialog.Close>
                  </div>
                  <nav aria-label={t('menu')} className="c4-sheet-nav">
                    <ul>
                      {CATEGORIES.map((category) => (
                        <li key={category.id}>
                          <Link href={R.category(category.slug)} onClick={() => setMenuOpen(false)}><span>{category.name[locale]}</span><Chevrons size={16} /></Link>
                        </li>
                      ))}
                    </ul>
                    <ul className="c4-sheet-sub">
                      <li><Link href={R.quickOrder} onClick={() => setMenuOpen(false)}>{t('quickOrder')}</Link></li>
                      <li><Link href={R.favorites} onClick={() => setMenuOpen(false)}>{t('favorites')}</Link></li>
                      <li><Link href={R.account} onClick={() => setMenuOpen(false)}>{isPro ? t('accountPro') : t('accountLogin')}</Link></li>
                      <li><Link href={R.contact} onClick={() => setMenuOpen(false)}>{t('contact')}</Link></li>
                    </ul>
                  </nav>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </div>

      <div className="c4-navrow">
        <nav className="c4-wrap c4-nav" aria-label={t('categories')}>
          <ul>
            {CATEGORIES.map((category) => (
              <li key={category.id}><Link href={R.category(category.slug)}><span>{t(SHORT[category.id])}</span></Link></li>
            ))}
          </ul>
          <ul className="c4-nav-right">
            <li><Link href={R.quickOrder} className="c4-nav-hot" data-testid={TID.quickOrderLink}><span>{t('quickOrder')}</span></Link></li>
            <li><Link href={R.contact}><span>{t('contact')}</span></Link></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  const { t, locale } = useT()
  return (
    <footer className="c4-footer">
      <div className="c4-wrap c4-footer-in">
        <div className="c4-footer-brand">
          <Logo />
          <p>{t('footerTag')}</p>
        </div>
        <nav aria-label={t('categories')}>
          <h2 className="c4-footer-h">{t('categories')}</h2>
          <ul>{CATEGORIES.map((category) => <li key={category.id}><Link href={R.category(category.slug)}>{category.name[locale]}</Link></li>)}</ul>
        </nav>
        <nav aria-label={t('footerService')}>
          <h2 className="c4-footer-h">{t('footerService')}</h2>
          <ul>
            <li><Link href={R.quickOrder}>{t('quickOrder')}</Link></li>
            <li><Link href={R.account}>{t('accountPro')}</Link></li>
            <li><Link href={R.favorites}>{t('favorites')}</Link></li>
            <li><Link href={R.contact}>{t('contact')}</Link></li>
          </ul>
        </nav>
        <address className="c4-footer-co">
          <h2 className="c4-footer-h">{t('footerCompany')}</h2>
          <p>{BRAND.name} — {locale === 'el' ? BRAND.city : BRAND.cityEn}, {locale === 'el' ? BRAND.region : BRAND.regionEn}</p>
          <p>{BRAND.phone}</p>
          <p>{BRAND.email}</p>
        </address>
      </div>
      <div className="c4-wrap c4-footer-note"><p>{t('demoNote')}</p></div>
    </footer>
  )
}

