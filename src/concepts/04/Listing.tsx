'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { withBase } from '@/shared/config/paths'
import { ALL_CATEGORIES, CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCTS } from '@/shared/data/catalog'
import { COMMERCE } from '@/shared/i18n'
import {
  addFilter, applyFilters, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, sortProducts,
  SORTS, type Facet, type ListingQuery,
} from '@/shared/domain/filters'
import { searchProducts } from '@/shared/domain/search'
import type { Product } from '@/shared/domain/types'
import { usePricing, useVehicle } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { Chevrons } from './Glyphs'
import { vehicleLabel } from './Garage'
import { ProductCard } from './ProductCard'
import { useT } from './hooks'

const R = conceptRoutes('04')
const PAGE_SIZE = 24

function PriceFields({ min, max, onApply }: { min?: number; max?: number; onApply: (min: string, max: string) => void }) {
  const { t } = useT()
  const [minText, setMinText] = useState(min !== undefined ? String(min / 100) : '')
  const [maxText, setMaxText] = useState(max !== undefined ? String(max / 100) : '')
  return (
    <fieldset className="c4-fieldset">
      <legend>{t('priceRange')}</legend>
      <div className="c4-range">
        <label><span>{t('min')}</span><input inputMode="decimal" value={minText} onChange={(event) => setMinText(event.target.value)} placeholder="0" /></label>
        <label><span>{t('max')}</span><input inputMode="decimal" value={maxText} onChange={(event) => setMaxText(event.target.value)} placeholder="∞" /></label>
      </div>
      <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" onClick={() => onApply(minText, maxText)}><span>{t('apply')}</span></button>
    </fieldset>
  )
}

function ListingInner({ slug, searchMode }: { slug?: string; searchMode?: boolean }) {
  const { t, locale } = useT()
  const pricing = usePricing()
  const { vehicleId } = useVehicle()
  const pathname = usePathname()
  const params = useSearchParams()
  const spString = params.toString()
  const [lq, setLq] = useState<ListingQuery>(() => parseListingQuery(spString))
  const written = useRef(spString)
  const [panelOpen, setPanelOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (spString !== written.current) { written.current = spString; setLq(parseListingQuery(spString)) }
  }, [spString])

  function commit(next: ListingQuery, scroll = false) {
    setLq(next)
    const qs = serializeListingQuery(next).toString()
    written.current = qs
    window.history.pushState(null, '', withBase(`${pathname}${qs ? `?${qs}` : ''}`))
    if (scroll) top.current?.scrollIntoView({ block: 'start' })
  }

  const category = slug ? CATEGORY_BY_ID.get(slug) : undefined
  const base = useMemo<Product[]>(() => {
    if (searchMode) return lq.query ? searchProducts(lq.query) : []
    return PRODUCTS.filter((product) => product.categoryId === slug || product.subcategoryId === slug)
  }, [searchMode, lq.query, slug])

  const price = (product: Product) => pricing.unitPrice(product, 1)
  const priceKey = pricing.context.vatMode + pricing.context.audience
  const facets = useMemo(() => getFacets(base, lq.filters, price), [base, lq.filters, priceKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = useMemo(() => applyFilters(base, lq.filters, price), [base, lq.filters, priceKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = useMemo(() => sortProducts(filtered, lq.sort, locale, price), [filtered, lq.sort, locale, priceKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const page = paginate(sorted, lq.page, PAGE_SIZE)

  const facetOrder: Facet[] = searchMode ? ['category', 'brand', 'availability', 'viscosity'] : ['brand', 'availability', 'viscosity']
  const facetLabel = (facet: Facet, value: string) => {
    if (facet === 'category') return CATEGORY_BY_ID.get(value)?.name[locale] ?? value
    if (facet === 'availability') return COMMERCE[value as 'in_stock'][locale]
    if (facet === 'vehicle') { const v = vehicleLabel(value); return v ? `${v.make} ${v.model}` : value }
    return value
  }
  const active = (['category', 'brand', 'availability', 'viscosity', 'vehicle'] as Facet[]).flatMap((facet) =>
    (lq.filters[facet] ?? []).map((value) => ({ facet: facet as string, value })))
  const hasPrice = lq.filters.minPrice !== undefined || lq.filters.maxPrice !== undefined
  const anyFilter = active.length > 0 || hasPrice

  function toggleFacet(facet: Facet, value: string, on: boolean) {
    const filters = on ? addFilter(lq.filters, facet, value) : removeFilter(lq.filters, facet, value)
    commit({ ...lq, filters, page: 1 })
  }
  function clearOne(facet: string, value: string) {
    if (facet === 'minPrice' || facet === 'maxPrice') {
      const filters = { ...lq.filters }
      delete filters[facet]
      return commit({ ...lq, filters, page: 1 })
    }
    commit({ ...lq, filters: removeFilter(lq.filters, facet as Facet, value), page: 1 })
  }

  function applyPrice(minText: string, maxText: string) {
    const filters = { ...lq.filters }
    const min = Number(minText.replace(',', '.')); const max = Number(maxText.replace(',', '.'))
    if (minText.trim() && Number.isFinite(min) && min >= 0) filters.minPrice = Math.round(min * 100); else delete filters.minPrice
    if (maxText.trim() && Number.isFinite(max) && max >= 0) filters.maxPrice = Math.round(max * 100); else delete filters.maxPrice
    commit({ ...lq, filters, page: 1 })
  }

  const title = searchMode
    ? (lq.query ? `${t('searchResults')} «${lq.query}»` : t('searchTitle'))
    : category?.name[locale] ?? ''
  const parent = category && !category.children ? ALL_CATEGORIES.find((entry) => entry.children?.some((child) => child.id === category.id)) : undefined
  const subs = category?.children ?? parent?.children
  const pages = Array.from({ length: page.pageCount }, (_, index) => index + 1)
  const near = pages.filter((n) => n === 1 || n === page.pageCount || Math.abs(n - page.page) <= 1)
  const vehicleOn = vehicleId ? (lq.filters.vehicle ?? []).includes(vehicleId) : false
  const vInfo = vehicleLabel(vehicleId)

  return (
    <div className="c4-listing">
      <div className="c4-listing-head">
        <div className="c4-wrap">
          <nav aria-label={t('breadcrumb')} className="c4-crumbs">
            <Link href={R.home}>{t('home')}</Link><Chevrons size={12} />
            {parent && <><Link href={R.category(parent.slug)}>{parent.name[locale]}</Link><Chevrons size={12} /></>}
            <span aria-current="page">{searchMode ? t('search') : title}</span>
          </nav>
          <h1 className="c4-h1">{title}</h1>
          {subs && (
            <ul className="c4-subcats" aria-label={t('subcategories')}>
              {category?.children && <li><Link href={R.category(category.slug)} aria-current="page"><span>{t('all')}</span></Link></li>}
              {parent && <li><Link href={R.category(parent.slug)}><span>{t('all')}</span></Link></li>}
              {subs.map((child) => (
                <li key={child.id}><Link href={R.category(child.slug)} aria-current={child.id === category?.id ? 'page' : undefined}><span>{child.name[locale]}</span></Link></li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="c4-wrap c4-listing-grid" ref={top}>
        <aside className="c4-filters-wrap" aria-label={t('filters')}>
          <button type="button" ref={toggle} className="c4-btn c4-btn-ghost c4-filter-toggle" data-testid={TID.filterToggle}
            aria-expanded={panelOpen} aria-controls="c4-filter-panel" onClick={() => setPanelOpen((v) => !v)}>
            <SlidersHorizontal aria-hidden="true" size={18} /><span>{t('filters')}{anyFilter ? ` (${active.length + (hasPrice ? 1 : 0)})` : ''}</span>
          </button>
          <div id="c4-filter-panel" data-testid={TID.filterPanel} className={`c4-filter-panel${panelOpen ? ' is-open' : ''}`}
            onKeyDown={(event) => { if (event.key === 'Escape' && panelOpen) { setPanelOpen(false); toggle.current?.focus() } }}>
            {facetOrder
              .map((facet) => ({
                facet,
                entries: facets[facet].filter((entry) => entry.count > 0 || (lq.filters[facet] ?? []).includes(entry.value)),
              }))
              .filter(({ entries }) => entries.length > 0)
              .sort((a, b) => Number(a.entries.length === 1) - Number(b.entries.length === 1))
              .map(({ facet, entries }) => (
                <fieldset className="c4-fieldset" key={facet}>
                  <legend>{t(`facet_${facet}` as 'facet_brand')}</legend>
                  {entries.slice(0, 14).map((entry) => (
                    <label className="c4-check" key={entry.value}>
                      <input type="checkbox" data-testid={TID.filterOption} data-facet={facet} data-value={entry.value}
                        checked={(lq.filters[facet] ?? []).includes(entry.value)}
                        onChange={(event) => toggleFacet(facet, entry.value, event.target.checked)} />
                      <span>{facetLabel(facet, entry.value)}</span><em>{entry.count}</em>
                    </label>
                  ))}
                </fieldset>
              ))}
            {vehicleId && vInfo && (
              <fieldset className="c4-fieldset">
                <legend>{t('garage')}</legend>
                <label className="c4-check">
                  <input type="checkbox" data-testid={TID.filterOption} data-facet="vehicle" data-value={vehicleId} checked={vehicleOn}
                    onChange={(event) => toggleFacet('vehicle', vehicleId, event.target.checked)} />
                  <span>{t('onlyFits')} <b>{vInfo.make} {vInfo.model}</b></span>
                </label>
              </fieldset>
            )}
            <PriceFields key={`${lq.filters.minPrice ?? ''}-${lq.filters.maxPrice ?? ''}`} min={lq.filters.minPrice} max={lq.filters.maxPrice} onApply={applyPrice} />
            {anyFilter && (
              <button type="button" className="c4-btn c4-btn-ghost c4-btn-sm" data-testid={TID.clearFilters}
                onClick={() => commit({ ...lq, filters: {}, page: 1 })}><span>{t('clearAll')}</span></button>
            )}
          </div>
        </aside>

        <section className="c4-results" aria-label={t('results')}>
          <div className="c4-toolbar">
            <p className="c4-count" aria-live="polite">
              <b data-testid={TID.resultsCount} data-count={sorted.length}>{sorted.length}</b> {t('products')}
            </p>
            <label className="c4-sort">
              <span>{t('sort')}</span>
              <select data-testid={TID.sortSelect} value={lq.sort} onChange={(event) => commit({ ...lq, sort: event.target.value as ListingQuery['sort'], page: 1 })}>
                {SORTS.map((value) => <option key={value} value={value}>{t(`sort_${value}` as 'sort_name')}</option>)}
              </select>
            </label>
          </div>
          {anyFilter && (
            <ul className="c4-active" aria-label={t('activeFilters')}>
              {active.map(({ facet, value }) => (
                <li key={`${facet}:${value}`}>
                  <button type="button" data-testid={TID.activeFilter} data-facet={facet} data-value={value} onClick={() => clearOne(facet, value)}>
                    <span>{facetLabel(facet as Facet, value)}</span><X aria-hidden="true" size={14} /><span className="c4-vh">{t('remove')}</span>
                  </button>
                </li>
              ))}
              {lq.filters.minPrice !== undefined && <li><button type="button" data-testid={TID.activeFilter} data-facet="minPrice" data-value={String(lq.filters.minPrice)} onClick={() => clearOne('minPrice', '')}><span>≥ {pricing.format(lq.filters.minPrice)}</span><X aria-hidden="true" size={14} /><span className="c4-vh">{t('remove')}</span></button></li>}
              {lq.filters.maxPrice !== undefined && <li><button type="button" data-testid={TID.activeFilter} data-facet="maxPrice" data-value={String(lq.filters.maxPrice)} onClick={() => clearOne('maxPrice', '')}><span>≤ {pricing.format(lq.filters.maxPrice)}</span><X aria-hidden="true" size={14} /><span className="c4-vh">{t('remove')}</span></button></li>}
            </ul>
          )}

          {sorted.length === 0 ? (
            <div className="c4-empty" data-testid={TID.emptyResults} role="status">
              <p className="c4-empty-big">{searchMode && !lq.query ? t('searchHint') : COMMERCE.emptyResults[locale]}</p>
              <p>{searchMode && lq.query ? t('emptyTip') : anyFilter ? t('emptyFilterTip') : t('searchHintSub')}</p>
              <div className="c4-empty-actions">
                {anyFilter && <button type="button" className="c4-btn c4-btn-red" onClick={() => commit({ ...lq, filters: {}, page: 1 })}><span>{t('clearAll')}</span></button>}
                <Link href={R.quickOrder} className="c4-btn c4-btn-ghost"><span>{t('quickOrder')}</span></Link>
                <Link href={R.contact} className="c4-btn c4-btn-ghost"><span>{t('askUs')}</span></Link>
              </div>
            </div>
          ) : (
            <ul className="c4-grid">
              {page.items.map((product, index) => (
                <li key={product.sku} className={index === 0 && page.page === 1 ? 'is-feature' : undefined}>
                  <ProductCard product={product} feature={index === 0 && page.page === 1} priority={index < 2} />
                </li>
              ))}
            </ul>
          )}

          {page.pageCount > 1 && (
            <nav className="c4-pager" aria-label={t('pagination')}>
              <button type="button" className="c4-btn c4-btn-ghost" disabled={page.page <= 1} onClick={() => commit({ ...lq, page: page.page - 1 }, true)}><span>{t('prev')}</span></button>
              <ul>
                {near.map((n, i) => (
                  <li key={n}>
                    {i > 0 && n - near[i - 1] > 1 && <span aria-hidden="true">…</span>}
                    <button type="button" className="c4-page-n" aria-current={n === page.page ? 'page' : undefined} aria-label={`${t('page')} ${n}`}
                      onClick={() => commit({ ...lq, page: n }, true)}>{n}</button>
                  </li>
                ))}
              </ul>
              <button type="button" className="c4-btn c4-btn-red" data-testid={TID.paginationNext} disabled={page.page >= page.pageCount}
                onClick={() => commit({ ...lq, page: page.page + 1 }, true)}><span>{t('next')}</span></button>
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}

export function ListingView(props: { slug?: string; searchMode?: boolean }) {
  const { t } = useT()
  return <div className="c4-listing-shell"><Suspense fallback={<div className="c4-wrap c4-loading" role="status">{t('loadingResults')}</div>}><ListingInner {...props} /></Suspense></div>
}
