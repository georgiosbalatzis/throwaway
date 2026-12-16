'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, SlidersHorizontal, X } from 'lucide-react'
import { Suspense, useEffect, useRef, useSyncExternalStore, type ComponentProps, type FormEvent } from 'react'
import { withBase } from '@/shared/config/paths'
import { ALL_CATEGORIES, CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCTS } from '@/shared/data/catalog'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { FACETS, SORTS, addFilter, applyFilters, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, sortProducts, type Facet, type ListingQuery, type Sort } from '@/shared/domain/filters'
import { searchProducts } from '@/shared/domain/search'
import { usePricing, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import type { Stock } from '@/shared/domain/types'
import { ProductLedger } from './ProductLedger'
import { ButtonLink, cycleDialogFocus, Loading, PageHeading, VehicleCurrent, routes, useCopy } from './ui'

function FacetCheckbox({ selected, ...props }: ComponentProps<'input'> & { selected: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.checked = selected
  }, [selected])
  return <input {...props} type="checkbox" ref={ref} defaultChecked={selected} />
}

const stockValues = new Set(['in_stock', 'low_stock', 'on_request', 'out_of_stock'])
const facetOrder = ['brand', 'availability', 'viscosity', 'category', 'vehicle', 'spec'] as const
const desktopQuery = '(min-width: 900px)'
function subscribeToDesktop(change: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}

export function Listing({ slug }: { slug?: string }) {
  return <div className="listing-shell"><Suspense fallback={<Loading />}><ListingContent slug={slug} /></Suspense></div>
}

function ListingContent({ slug }: { slug?: string }) {
  const { c, t, locale } = useCopy()
  const params = useSearchParams()
  const { vehicleId } = useVehicle()
  const pricing = usePricing()
  const desktop = useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(desktopQuery).matches, () => true)
  const sheet = useRef<HTMLDialogElement>(null)
  const filterToggle = useRef<HTMLButtonElement>(null)
  const query = parseListingQuery(params.toString())
  const category = ALL_CATEGORIES.find((entry) => entry.slug === slug)
  const path = category ? routes.category(category.slug) : routes.search().split('?')[0]
  const catalogMode = params.get('catalog') === '1'
  const title = category?.name[locale] ?? c(catalogMode ? 'catalog' : 'results')
  const parent = ALL_CATEGORIES.find((entry) => entry.children?.some((child) => child.id === category?.id))
  const base = category ? PRODUCTS.filter((entry) => entry.categoryId === category.id || entry.subcategoryId === category.id)
    : query.query.trim() ? searchProducts(query.query) : (catalogMode || Object.keys(query.filters).length) ? PRODUCTS : []
  const specNames = new Map(base.flatMap(({ specs }) => specs.flatMap(({ value }) =>
    typeof value === 'string' ? [] : [[value.en, value[locale]] as const],
  )))
  const exactScope = !query.filters.vehicle && category && vehicleId && params.get('allVehicles') !== '1' ? [vehicleId] : undefined
  const matching = { ...query.filters, vehicle: query.filters.vehicle ?? exactScope }
  const facets = getFacets(base, matching, pricing.unitPrice)
  const orderedFacets = facetOrder.filter((facet) => facets[facet].length > 0)
    .sort((a, b) => Number(facets[a].length === 1) - Number(facets[b].length === 1))
  const result = paginate(sortProducts(applyFilters(base, matching, pricing.unitPrice), query.sort, locale, pricing.unitPrice), query.page, 18)
  const active = FACETS.flatMap((facet) => (query.filters[facet] ?? []).map((value) => ({ facet, value })))
  const hasPrice = query.filters.minPrice !== undefined || query.filters.maxPrice !== undefined
  function navigate(update: Partial<ListingQuery>, scroll = false, allVehicles = params.get('allVehicles') === '1') {
    const next = serializeListingQuery({ ...query, page: 1, ...update })
    if (allVehicles) next.set('allVehicles', '1')
    if (catalogMode) next.set('catalog', '1')
    window.history.pushState(null, '', withBase(next.size ? `${path}?${next}` : path))
    if (scroll) window.scrollTo({ top: 0 })
  }
  function facetName(facet: Facet, value: string) {
    if (facet === 'category') return CATEGORY_BY_ID.get(value)?.name[locale] ?? value
    if (facet === 'availability' && stockValues.has(value)) return t(value as Stock['status'])
    if (facet === 'spec') return specNames.get(value) ?? value
    if (facet === 'vehicle') {
      const match = VEHICLE_APPLICATIONS.find((entry) => entry.engineId === value)
      if (match) return `${match.make} ${match.model} · ${match.label}`
    }
    return value
  }
  function updatePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const cents = (name: string) => {
      const value = form.get(name)?.toString().trim()
      return value ? Math.round(Number(value) * 100) : undefined
    }
    navigate({ filters: { ...query.filters, minPrice: cents('minPrice'), maxPrice: cents('maxPrice') } })
  }
  const facetFields = <>
    {orderedFacets.map((facet) => <details key={facet} open={facet === 'brand' || facet === 'availability' || !!query.filters[facet]?.length}>
      <summary>{c(facet)}</summary>
      {facets[facet].map(({ value, count }) => <label className="filter-option" key={value}>
        <FacetCheckbox data-testid={TID.filterOption} data-facet={facet} data-value={value} selected={(matching[facet] ?? []).includes(value)}
          onChange={(event) => {
            const before = facet === 'vehicle' ? matching : query.filters
            navigate({ filters: event.target.checked ? addFilter(before, facet, value) : removeFilter(before, facet, value) }, false, facet === 'vehicle' || params.get('allVehicles') === '1')
          }} />
        <span>{facetName(facet, value)}</span><small>{count}</small>
      </label>)}
    </details>)}
    <form className="facet-price" onSubmit={updatePrice} key={`${query.filters.minPrice}-${query.filters.maxPrice}`}>
      <b>{c('price')}</b>
      <div><label>{c('minPrice')}<input type="number" name="minPrice" min="0" step="0.01" defaultValue={query.filters.minPrice === undefined ? '' : query.filters.minPrice / 100} /></label>
      <label>{c('maxPrice')}<input type="number" name="maxPrice" min="0" step="0.01" defaultValue={query.filters.maxPrice === undefined ? '' : query.filters.maxPrice / 100} /></label></div>
      <button type="submit" className="btn">{c('apply')}</button>
    </form>
  </>
  return <div className="container content listing">
    <PageHeading title={title}>
      {query.query && <p className="query-label">«{query.query}»</p>}
      <VehicleCurrent onClear={() => {
        if (query.filters.vehicle || exactScope) navigate({ filters: { ...query.filters, vehicle: undefined } }, false, true)
      }} />
    </PageHeading>
    {(category?.children ?? parent?.children)?.length ? <nav className="subcategory-links" aria-label={c('category')}>
      {parent && <Link href={routes.category(parent.slug)}>{parent.name[locale]}</Link>}
      {(category?.children ?? parent?.children)?.map((entry) => <Link key={entry.id} href={routes.category(entry.slug)} aria-current={entry.id === category?.id ? 'page' : undefined}>{entry.name[locale]}</Link>)}
    </nav> : null}
    <div className="listing-grid">
      {desktop ? <aside className="facet-panel" id="c01-facets" data-testid={TID.filterPanel}>
        <h2>{t('filters')}</h2>{facetFields}
      </aside> : <>
        <button ref={filterToggle} className="btn filter-toggle" type="button" aria-haspopup="dialog" aria-controls="c01-facets"
          data-testid={TID.filterToggle} onClick={() => sheet.current?.showModal()}><SlidersHorizontal size={18} aria-hidden="true" />{t('filters')}</button>
        <dialog ref={sheet} className="dialog facet-panel facet-sheet" id="c01-facets" data-testid={TID.filterPanel} aria-labelledby="c01-filter-title"
          onKeyDown={cycleDialogFocus} onClose={() => filterToggle.current?.focus({ preventScroll: true })}>
          <div className="facet-sheet-head"><h2 id="c01-filter-title">{t('filters')}</h2>
            <button type="button" className="btn" aria-label={c('close')} onClick={() => sheet.current?.close()}><X size={18} aria-hidden="true" /></button>
          </div>
          <div className="facet-sheet-fields">{facetFields}</div>
          <div className="facet-sheet-foot"><button type="button" className="btn btn-primary" onClick={() => sheet.current?.close()}>
            <span aria-live="polite">{c('showResults').replace('{count}', result.total.toLocaleString(locale === 'el' ? 'el-GR' : 'en-IE'))}</span>
          </button></div>
        </dialog>
      </>}
      <section className="listing-results" aria-label={title}>
        <div className="listing-tools">
          <strong aria-live="polite" data-testid={TID.resultsCount} data-count={result.total}>{result.total} {c('items')}</strong>
          <label>{c('sort')} <select data-testid={TID.sortSelect} value={query.sort} onChange={(event) => navigate({ sort: event.target.value as Sort })}>
            {SORTS.map((sort) => <option key={sort} value={sort}>{c(sort)}</option>)}
          </select></label>
        </div>
        {(active.length > 0 || hasPrice || exactScope) && <div className="filter-tags">
          {[...active, ...(exactScope ?? []).map((value) => ({ facet: 'vehicle' as const, value }))].map(({ facet, value }) => <button key={`${facet}-${value}`} className="btn" type="button" data-testid={TID.activeFilter} data-facet={facet} data-value={value}
            onClick={() => navigate({ filters: removeFilter(query.filters, facet, value) }, false, facet === 'vehicle' || params.get('allVehicles') === '1')}>{facetName(facet, value)} <X size={15} /></button>)}
          {hasPrice && <button className="btn" type="button" onClick={() => navigate({ filters: { ...query.filters, minPrice: undefined, maxPrice: undefined } })}>
            {c('price')} {query.filters.minPrice !== undefined ? pricing.format(query.filters.minPrice) : ''} – {query.filters.maxPrice !== undefined ? pricing.format(query.filters.maxPrice) : ''} <X size={15} />
          </button>}
          <button className="text-button" type="button" data-testid={TID.clearFilters} onClick={() => navigate({ filters: {} }, false, true)}>{c('clear')}</button>
        </div>}
        {result.items.length ? <ProductLedger products={result.items} /> : <div className="empty-sheet" data-testid={TID.emptyResults}><h2>{t('emptyResults')}</h2><p>{c('emptyHint')}</p><ButtonLink href={routes.home}>{c('browse')}</ButtonLink></div>}
        {result.pageCount > 1 && <nav className="pagination" aria-label={c('pages')}>
          <button className="btn" type="button" disabled={result.page === 1} onClick={() => navigate({ page: result.page - 1 }, true)} aria-label={c('prev')}><ArrowLeft size={18} /></button>
          <span>{c('page')} <code>{result.page} / {result.pageCount}</code></span>
          <button className="btn" type="button" data-testid={TID.paginationNext} disabled={result.page === result.pageCount} onClick={() => navigate({ page: result.page + 1 }, true)} aria-label={c('next')}><ArrowRight size={18} /></button>
        </nav>}
      </section>
    </div>
  </div>
}
