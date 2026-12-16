'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { withBase } from '@/shared/config/paths'
import { PRODUCTS } from '@/shared/data/catalog'
import { CATEGORY_BY_ID, CATEGORIES } from '@/shared/data/categories'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { addFilter, applyFilters, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, sortProducts, FACETS, SORTS, type Facet, type ListingQuery } from '@/shared/domain/filters'
import { searchProducts } from '@/shared/domain/search'
import { formatNumber } from '@/shared/i18n'
import { usePricing, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { Modal, Page, ProductCard, routes } from './ui'
import { VehicleCurrent } from './Vehicle'

const facets = ['brand', 'availability', 'viscosity', 'category'] as const

function ListingContent({ slug }: { slug?: string }) {
  const { c, t, locale } = useCopy()
  const params = useSearchParams()
  const [filterOpen, setFilterOpen] = useState<'modal' | 'panel' | null>(null)
  const { vehicleId } = useVehicle()
  const pricing = usePricing()
  const paramString = params.toString()
  const [optimistic, setOptimistic] = useState<{ base: string; filters: ListingQuery['filters'] } | null>(null)
  const parsed = parseListingQuery(paramString)
  const listing = optimistic && optimistic.base === paramString ? { ...parsed, filters: optimistic.filters } : parsed
  const category = slug ? CATEGORY_BY_ID.get(slug) : undefined
  const root = slug ? routes.category(slug) : routes.search().split('?')[0]
  const source = slug
    ? PRODUCTS.filter((product) => product.categoryId === slug || product.subcategoryId === slug)
    : listing.query.trim() ? searchProducts(listing.query) : PRODUCTS
  const fitted = vehicleId ? applyFilters(source, { vehicle: [vehicleId] }) : source
  const options = getFacets(fitted, listing.filters, pricing.unitPrice)
  const visibleFacets = facets.filter((facet) => options[facet].length > 0)
    .sort((a, b) => Number(options[a].length === 1) - Number(options[b].length === 1))
  const matching = sortProducts(applyFilters(fitted, listing.filters, pricing.unitPrice), listing.sort, locale, pricing.unitPrice)
  const result = paginate(matching, listing.page, 12)
  const active = FACETS.flatMap((facet) => (listing.filters[facet] ?? []).map((value) => ({ facet, value })))
  const parent = category && (category.children ? category : CATEGORIES.find((entry) => entry.children?.includes(category)))

  function url(patch: Partial<ListingQuery>) {
    const next = serializeListingQuery({ ...listing, ...patch })
    if (params.get('preview') === '1') next.set('preview', '1')
    return `${root}${next.size ? `?${next}` : (!slug ? '?q=' : '')}`
  }
  function update(patch: Partial<ListingQuery>) {
    if (patch.filters) setOptimistic({ base: paramString, filters: patch.filters })
    window.history.pushState(null, '', withBase(url({ page: 1, ...patch })))
  }
  function label(facet: Facet, value: string) {
    if (facet === 'availability' && (value === 'in_stock' || value === 'low_stock' || value === 'on_request' || value === 'out_of_stock')) return t(value)
    if (facet === 'category') return CATEGORY_BY_ID.get(value)?.name[locale] ?? value
    if (facet === 'vehicle') {
      const match = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === value)
      return match ? `${match.make} ${match.model} ${match.label}` : value
    }
    return value
  }

  return <Page title={category?.name[locale] ?? (listing.query ? `${c('results')}: «${listing.query}»` : c('catalog'))} className="listing">
    <VehicleCurrent />
    {parent?.children && <nav className="subcategories" aria-label={c('category')}>
      {parent.children.map((entry) => <Link className="text-link" key={entry.id} href={routes.category(entry.slug)} aria-current={entry.id === slug ? 'page' : undefined}>{entry.name[locale]}</Link>)}
    </nav>}
    <div className="listing-tools">
      <p data-testid={TID.resultsCount} data-count={result.total}>{formatNumber(result.total, locale)} {result.total === 1 ? (locale === 'el' ? 'προϊόν' : 'product') : c('items')}</p>
      <button type="button" className="button secondary" data-testid={TID.filterToggle} aria-haspopup="dialog" aria-expanded={Boolean(filterOpen)} onClick={() => {
        setFilterOpen(filterOpen ? null : window.matchMedia('(max-width: 760px)').matches ? 'modal' : 'panel')
      }}>
        <SlidersHorizontal size={17} strokeWidth={1.5} aria-hidden="true" />{t('filters')}
      </button>
      <label className="sort-label">{c('sort')}
        <select data-testid={TID.sortSelect} value={listing.sort} onChange={(event) => {
          const sort = SORTS.find((item) => item === event.target.value)
          if (sort) update({ sort })
        }}>{SORTS.map((sort) => <option key={sort} value={sort}>{c(sort)}</option>)}</select>
      </label>
    </div>
    <div className="facet-row">
      {options.viscosity.length > 0 && <div className="chip-group" role="group" aria-label={c('viscosityRow')}>
        <span>{c('viscosityRow')}</span>
        {options.viscosity.slice(0, 6).map(({ value, count }) => {
          const on = listing.filters.viscosity?.includes(value) ?? false
          return <button key={value} type="button" className="chip" aria-pressed={on}
            onClick={() => update({ filters: (on ? removeFilter : addFilter)(listing.filters, 'viscosity', value) })}>{value} <small>{count}</small></button>
        })}
      </div>}
      {(() => {
        const stock = options.availability.find(({ value }) => value === 'in_stock')
        if (!stock) return null
        const on = listing.filters.availability?.includes('in_stock') ?? false
        return <button type="button" className="chip" aria-pressed={on}
          onClick={() => update({ filters: (on ? removeFilter : addFilter)(listing.filters, 'availability', 'in_stock') })}>{c('inStockOnly')} <small>{stock.count}</small></button>
      })()}
    </div>
    {active.length > 0 && <div className="active-filters">
      {active.map(({ facet, value }) => <button key={`${facet}-${value}`} className="button secondary" type="button"
        data-testid={TID.activeFilter} data-facet={facet} data-value={value} onClick={() => update({ filters: removeFilter(listing.filters, facet, value) })}>
        {label(facet, value)} <span aria-hidden="true">×</span>
      </button>)}
      <button type="button" className="text-link" data-testid={TID.clearFilters} onClick={() => update({ filters: {} })}>{c('clearFilters')}</button>
    </div>}
    {result.total > 0 ? <div className="product-grid">
      {result.items.map((product) => <ProductCard key={product.sku} product={product} />)}
    </div> : <div className="empty" data-testid={TID.emptyResults}><h2>{t('emptyResults')}</h2><p>{c('tryAgain')}</p><Link className="text-link" href={routes.search()}>{c('browse')}</Link></div>}
    {result.pageCount > 1 && <nav className="pagination" aria-label={c('page')}>
      {result.page > 1 && <Link className="button secondary" href={url({ page: result.page - 1 })}>{c('previous')}</Link>}
      <span>{c('page')} {result.page} / {result.pageCount}</span>
      {result.page < result.pageCount && <Link className="button secondary" href={url({ page: result.page + 1 })} data-testid={TID.paginationNext}>{c('next')}</Link>}
    </nav>}
    {filterOpen && <Modal title={t('filters')} onClose={() => setFilterOpen(null)} className="side-sheet filter-sheet" testId={TID.filterPanel} nonModal={filterOpen === 'panel'}>
      {visibleFacets.map((facet) => <fieldset className="filter-field" key={facet}>
        <legend>{c(facet)}</legend>
        {options[facet].map(({ value, count }) => <label className="check-row" key={value}>
          <input type="checkbox" checked={listing.filters[facet]?.includes(value) ?? false}
            data-testid={TID.filterOption} data-facet={facet} data-value={value} onChange={(event) => {
              update({ filters: (event.target.checked ? addFilter : removeFilter)(listing.filters, facet, value) })
            }} />
          <span>{label(facet, value)}</span><small>{count}</small>
        </label>)}
      </fieldset>)}
      <button type="button" className="button primary" onClick={() => setFilterOpen(null)}>{c('done')}</button>
    </Modal>}
  </Page>
}

function ListingFallback() {
  const { c } = useCopy()
  return <Page title={c('catalog')}><p role="status">{c('loading')}</p></Page>
}

export function Listing({ slug }: { slug?: string }) {
  return <div className="listing-shell"><Suspense fallback={<ListingFallback />}><ListingContent slug={slug} /></Suspense></div>
}
