'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { ALL_CATEGORIES, CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCTS } from '@/shared/data/catalog'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { maxQuantity } from '@/shared/domain/cart'
import { addFilter, applyFilters, FACETS, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, sortProducts, SORTS, type Facet, type ListingQuery, type Sort } from '@/shared/domain/filters'
import { searchProducts } from '@/shared/domain/search'
import type { Product, StockStatus } from '@/shared/domain/types'
import { withBase } from '@/shared/config/paths'
import { useCart, usePricing, useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Icon, PageTitle, Photo, Quantity, routes, Stock, StoreLink, useCopy, VehiclePicker } from './core'

const stockValues = new Set(['in_stock', 'low_stock', 'on_request', 'out_of_stock'])

function ProductRow({ product }: { product: Product }) {
  const { w, t, locale } = useCopy()
  const { unitPrice, format, context } = usePricing()
  const cart = useCart()
  const [qty, setQty] = useState(1)
  const [message, setMessage] = useState('')
  const remaining = maxQuantity(product) - (cart.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0)
  return <li className="catalog-row" data-testid={TID.productCard} data-sku={product.sku}>
    <div className="row-product">
      <div className="row-photo"><Photo product={product} sizes="64px" decorative /></div>
      <div><small>{product.brand} · {product.sku}</small><StoreLink data-testid={TID.productCardLink} href={routes.product(product.slug)}>{product.title[locale]}</StoreLink>
      <small>{product.manufacturerRef}</small></div>
    </div>
    <div className="row-stock"><Stock product={product} /><small>{product.packaging[locale]}</small></div>
    <div className="row-price"><strong>{format(unitPrice(product, qty))}</strong><small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></div>
    <div className="row-buy">
      {remaining > 0 && <><Quantity value={Math.min(qty, remaining)} onChange={setQty} max={remaining} label={t('quantity') + ' ' + product.sku} />
        <button type="button" className="button icon-button" data-testid={TID.productCardAdd} aria-label={t('addToCart') + ' ' + product.sku} onClick={() => {
          cart.add(product.sku, Math.min(qty, remaining)); setMessage(w('added'))
        }}><Icon name="plus" /></button></>}
      {message && <small className="row-feedback" role="status">{message}</small>}
    </div>
  </li>
}

export default function Listing({ slug }: { slug?: string }) {
  const { locale, w, t } = useCopy()
  const params = useSearchParams()
  const pathname = usePathname()
  const { unitPrice, format, context } = usePricing()
  const vehicle = useVehicle()
  const currentVehicle = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === vehicle.vehicleId)
  const [panel, setPanel] = useState(false)
  const id = useId()
  const category = slug ? ALL_CATEGORIES.find((entry) => entry.slug === slug) : undefined
  const listing = parseListingQuery(params.toString())
  const { filters, sort, query } = listing
  const effective = { ...filters, vehicle: filters.vehicle ?? (vehicle.vehicleId ? [vehicle.vehicleId] : undefined) }
  const products = slug
    ? PRODUCTS.filter((product) => product.categoryId === slug || product.subcategoryId === slug)
    : query.trim() ? searchProducts(query) : PRODUCTS
  const facets = getFacets(products, effective, unitPrice)
  const result = paginate(sortProducts(applyFilters(products, effective, unitPrice), sort, locale, unitPrice), listing.page, 12)

  function update(patch: Partial<ListingQuery>) {
    const next = serializeListingQuery({ ...listing, page: 1, ...patch })
    if (params.get('preview') === '1') next.set('preview', '1')
    window.history.pushState(null, '', withBase(pathname + (next.size ? '?' + next.toString() : '')))
  }
  function facetName(facet: Facet, value: string) {
    if (facet === 'availability' && stockValues.has(value)) return t(value as StockStatus)
    if (facet === 'category') return CATEGORY_BY_ID.get(value)?.name[locale] ?? value
    if (facet === 'vehicle') {
      const row = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === value)
      if (row) return row.make + ' ' + row.model + ' · ' + row.label
    }
    return value
  }
  function setPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const cents = (name: string) => {
      const amount = String(form.get(name) ?? '').trim().replace(',', '.')
      return amount ? Math.round(Number(amount) * 100) : undefined
    }
    update({ filters: { ...filters, minPrice: cents('minPrice'), maxPrice: cents('maxPrice') } })
  }

  return <>
    <PageTitle title={category?.name[locale] ?? (query ? w('listing') : w('catalog'))}>
      {query && !category && <p className="query-label">«{query}»</p>}
      {category?.children && <nav className="category-links" aria-label={w('assortment')}>{category.children.map((entry) => <StoreLink href={routes.category(entry.slug)} key={entry.id}>{entry.name[locale]}</StoreLink>)}</nav>}
    </PageTitle>
    <div className="listing-tools">
      <strong data-testid={TID.resultsCount} data-count={result.total}>{result.total} {w('results')}</strong>
      {currentVehicle && <span className="vehicle-strip" data-testid={TID.vehicleCurrent}>{[currentVehicle.make, currentVehicle.model, currentVehicle.label].join(' · ')}</span>}
      <label>{w('sort')} <select data-testid={TID.sortSelect} value={sort} onChange={(event) => update({ sort: event.target.value as Sort })}>
        {SORTS.map((value) => <option value={value} key={value}>{w(value)}</option>)}
      </select></label>
      <button className="button" type="button" data-testid={TID.filterToggle} aria-expanded={panel} aria-controls={id} onClick={() => setPanel(!panel)}>{t('filters')}</button>
    </div>
    <div className="active-filters">
      {FACETS.flatMap((facet) => filters[facet]?.map((value) => <button type="button" className="quiet" key={facet + value} data-testid={TID.activeFilter} data-facet={facet} data-value={value}
        onClick={() => { if (facet === 'vehicle' && value === vehicle.vehicleId) vehicle.clearVehicle(); update({ filters: removeFilter(filters, facet, value) }) }}><Icon name="close" />{facetName(facet, value)}</button>) ?? [])}
      {(['minPrice', 'maxPrice'] as const).map((field) => filters[field] !== undefined && <button type="button" className="quiet" key={field} data-testid={TID.activeFilter} data-facet={field} data-value={filters[field]} onClick={() => update({ filters: { ...filters, [field]: undefined } })}>
        <Icon name="close" />{w(field)} {format(filters[field])}</button>)}
      {(Object.keys(filters).length > 0 || currentVehicle) && <button type="button" className="quiet" data-testid={TID.clearFilters} onClick={() => { vehicle.clearVehicle(); update({ filters: {} }) }}>{w('clear')}</button>}
    </div>
    <div className="listing-layout">
      <aside id={id} className={panel ? 'filter-panel is-open' : 'filter-panel'} aria-label={t('filters')} data-testid={TID.filterPanel}
        onKeyDown={(event) => { if (event.key === 'Escape') { setPanel(false); document.querySelector<HTMLButtonElement>('.c05 [data-testid="filter-toggle"]')?.focus() } }}>
        <h2>{t('filters')}</h2>
        <details><summary>{w('vehicle')}</summary><VehiclePicker currentMarker={false}
          onApply={(value) => update({ filters: { ...filters, vehicle: [value] } })}
          onClear={() => update({ filters: { ...filters, vehicle: undefined } })} /></details>
        {FACETS.filter((facet) => facet !== 'vehicle' && facets[facet].length > 0).map((facet) => <details key={facet} open={facet === 'brand' || facet === 'availability' ? true : undefined}>
          <summary>{w(facet)}</summary><div className="facet-options">{facets[facet].map(({ value, count }) => <label key={value}>
            <input type="checkbox" data-testid={TID.filterOption} data-facet={facet} data-value={value}
              key={String(filters[facet]?.includes(value) ?? false)} defaultChecked={filters[facet]?.includes(value) ?? false} onChange={(event) => update({ filters: event.target.checked ? addFilter(filters, facet, value) : removeFilter(filters, facet, value) })} />
            <span>{facetName(facet, value)}</span><small>{count}</small>
          </label>)}</div>
        </details>)}
        <details><summary>{w('priceRange')}</summary>
          <form className="price-range" onSubmit={setPrice} key={String(filters.minPrice) + '-' + String(filters.maxPrice)}>
            <label>{w('minPrice')}<input type="number" step=".01" min="0" name="minPrice" defaultValue={filters.minPrice === undefined ? '' : filters.minPrice / 100} /></label>
            <label>{w('maxPrice')}<input type="number" step=".01" min="0" name="maxPrice" defaultValue={filters.maxPrice === undefined ? '' : filters.maxPrice / 100} /></label>
            <button type="submit" className="button">{w('apply')}</button>
          </form>
        </details>
      </aside>
      <div className="result-table">
        {result.items.length ? <>
          <div className="catalog-head" aria-hidden="true"><span>{w('products')}</span><span>{w('availability')}</span><span>{w(context.audience === 'pro' ? 'proPrice' : 'unitPrice')}</span><span>{t('quantity')}</span></div>
          <ul className="catalog-list">{result.items.map((product) => <ProductRow product={product} key={product.sku} />)}</ul>
        </> : <div className="empty" data-testid={TID.emptyResults}><Icon name="search" /><h2>{t('emptyResults')}</h2><p>{w('searchHelp')}</p><StoreLink href={routes.search()} className="button">{w('catalog')}</StoreLink></div>}
        {result.pageCount > 1 && <nav className="pagination" aria-label={w('listing')}>
          <button type="button" className="button" disabled={result.page === 1} onClick={() => { update({ page: result.page - 1 }); document.getElementById('c05-main')?.scrollIntoView() }}>{w('previous')}</button>
          <span>{result.page} / {result.pageCount}</span>
          <button type="button" className="button" data-testid={TID.paginationNext} disabled={result.page === result.pageCount} onClick={() => { update({ page: result.page + 1 }); document.getElementById('c05-main')?.scrollIntoView() }}>{w('next')}</button>
        </nav>}
      </div>
    </div>
  </>
}
