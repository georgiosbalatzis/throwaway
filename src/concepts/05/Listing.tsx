'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useId, useState, type FormEvent } from 'react'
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

const stockRank: Record<string, number> = { in_stock: 0, low_stock: 1, on_request: 2, out_of_stock: 3 }

function ProductRow({ product, qty, setQty, picked, onPick }: { product: Product; qty: number; setQty: (qty: number) => void; picked: boolean; onPick: (value: boolean) => void }) {
  const { w, t, locale } = useCopy()
  const { unitPrice, format, context } = usePricing()
  const cart = useCart()
  const [message, setMessage] = useState('')
  const inCart = cart.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0
  const remaining = maxQuantity(product) - inCart
  const isPro = context.audience === 'pro'
  const breaks = product.quantityBreaks.slice(0, 3)
  return <li className="catalog-row" data-testid={TID.productCard} data-sku={product.sku} data-edited={qty > 1 || picked ? 'true' : undefined}>
    <label className="row-pick"><input type="checkbox" aria-label={w('selectRow') + ' ' + product.sku} checked={picked} disabled={remaining <= 0} onChange={(event) => onPick(event.target.checked)} /></label>
    <div className="row-product">
      <div className="row-photo"><Photo product={product} sizes="48px" decorative /></div>
      <div><small className="row-code">{product.sku}</small><StoreLink data-testid={TID.productCardLink} href={routes.product(product.slug)}>{product.title[locale]}</StoreLink>
      <small>{product.brand} · {product.manufacturerRef}</small></div>
    </div>
    <div className="row-stock"><Stock product={product} /><small>{product.packaging[locale]}{product.packSize && product.packSize > 1 ? ' · ' + w('packOf') + ' ' + product.packSize : ''}</small>{inCart > 0 && <small className="in-cart">{w('inCart')}: {inCart}</small>}</div>
    <div className="row-price"><strong>{format(unitPrice(product, qty))}</strong><small>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small></div>
    {isPro && <div className="row-tiers">{breaks.length ? breaks.map((entry) => <span key={entry.minQty} data-active={qty >= entry.minQty ? 'true' : undefined}>{entry.minQty}+ <b>{format(unitPrice(product, entry.minQty))}</b></span>) : <small>—</small>}</div>}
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
  return <div className="listing-shell"><Suspense fallback={null}><ListingContent slug={slug} /></Suspense></div>
}

function ListingContent({ slug }: { slug?: string }) {
  const { locale, w, t } = useCopy()
  const params = useSearchParams()
  const pathname = usePathname()
  const { unitPrice, format, context } = usePricing()
  const vehicle = useVehicle()
  const currentVehicle = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === vehicle.vehicleId)
  const [panel, setPanel] = useState(false)
  const [qtys, setQtys] = useState<Record<string, number>>({})
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [availDir, setAvailDir] = useState<'asc' | 'desc' | null>(null)
  const [bulkMessage, setBulkMessage] = useState('')
  const cartApi = useCart()
  const id = useId()
  const category = slug ? ALL_CATEGORIES.find((entry) => entry.slug === slug) : undefined
  const listing = parseListingQuery(params.toString())
  const { filters, sort, query } = listing
  const effective = { ...filters, vehicle: filters.vehicle ?? (vehicle.vehicleId ? [vehicle.vehicleId] : undefined) }
  const products = slug
    ? PRODUCTS.filter((product) => product.categoryId === slug || product.subcategoryId === slug)
    : query.trim() ? searchProducts(query) : PRODUCTS
  const facets = getFacets(products, effective, unitPrice)
  const sorted = sortProducts(applyFilters(products, effective, unitPrice), sort, locale, unitPrice)
  const ordered = availDir ? [...sorted].sort((a, b) => (stockRank[a.stock.status] - stockRank[b.stock.status]) * (availDir === 'asc' ? 1 : -1)) : sorted
  const result = paginate(ordered, listing.page, 12)
  const isPro = context.audience === 'pro'
  const sortHead = (target: Sort, label: string) => {
    const active = !availDir && (sort === target || (target === 'price-asc' && sort === 'price-desc'))
    const next: Sort = target === 'price-asc' && sort === 'price-asc' ? 'price-desc' : target
    return <button type="button" className="sort-head" data-active={active ? 'true' : undefined} aria-label={w('sort') + ': ' + label}
      aria-pressed={active} onClick={() => { setAvailDir(null); update({ sort: next }) }}>{label}<Icon name="sort" />{active && target !== 'name' && <i className="sr-dir">{sort === 'price-desc' ? '↓' : '↑'}</i>}</button>
  }
  function addPicked() {
    let count = 0
    for (const product of result.items) {
      if (!picked.has(product.sku)) continue
      const room = maxQuantity(product) - (cartApi.cart.find(({ sku }) => sku === product.sku)?.qty ?? 0)
      const amount = Math.min(qtys[product.sku] ?? 1, room)
      if (amount > 0) { cartApi.add(product.sku, amount); count += 1 }
    }
    setPicked(new Set())
    setBulkMessage(w('addedQty') + ': ' + count + ' ' + w('lines'))
  }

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
      <label>{w('sort')} <select data-testid={TID.sortSelect} value={sort} onChange={(event) => { setAvailDir(null); update({ sort: event.target.value as Sort }) }}>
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
        {FACETS.filter((facet) => facet !== 'vehicle' && facets[facet].length > 0).sort((a, b) => Number(facets[a].length === 1) - Number(facets[b].length === 1)).map((facet) => <details key={facet} open={facet === 'brand' || facet === 'availability' ? true : undefined}>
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
          <div className="catalog-head" data-pro={isPro ? 'true' : undefined}><span className="head-pick" /><span>{sortHead('name', w('products'))}</span>
            <span><button type="button" className="sort-head" data-active={availDir ? 'true' : undefined} aria-pressed={availDir !== null} aria-label={w('sort') + ': ' + w('availability')} onClick={() => setAvailDir(availDir === 'asc' ? 'desc' : 'asc')}>{w('availability')}<Icon name="sort" />{availDir && <i className="sr-dir">{availDir === 'asc' ? '↑' : '↓'}</i>}</button></span>
            <span className="head-price">{sortHead('price-asc', w(isPro ? 'proPrice' : 'unitPrice'))}</span>{isPro && <span>{w('tiers')}</span>}<span>{t('quantity')}</span></div>
          <ul className="catalog-list" data-pro={isPro ? 'true' : undefined}>{result.items.map((product) => <ProductRow product={product} key={product.sku} qty={qtys[product.sku] ?? 1} setQty={(value) => setQtys((current) => ({ ...current, [product.sku]: value }))}
            picked={picked.has(product.sku)} onPick={(value) => setPicked((current) => { const next = new Set(current); if (value) next.add(product.sku); else next.delete(product.sku); return next })} />)}</ul>
          <div className="bulk-bar" data-open={picked.size > 0 ? 'true' : undefined}><span>{picked.size} {w('selected')}</span>
            <button type="button" className="button accent" disabled={!picked.size} onClick={addPicked}><Icon name="plus" />{w('addSelected')}</button>{bulkMessage && <small role="status">{bulkMessage}</small>}</div>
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
