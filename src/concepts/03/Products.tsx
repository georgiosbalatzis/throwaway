'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, GitCompareArrows, Grid2X2, Heart, List, ShoppingCart, SlidersHorizontal, X } from 'lucide-react'
import { Tabs } from 'radix-ui'
import { withBase } from '@/shared/config/paths'
import { CATEGORIES, CATEGORY_BY_ID } from '@/shared/data/categories'
import { PRODUCTS, PRODUCT_BY_SKU } from '@/shared/data/catalog'
import { useProductBySlug } from '@/shared/data/useProductBySlug'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { maxQuantity } from '@/shared/domain/cart'
import { addFilter, applyFilters, FACETS, getFacets, paginate, parseListingQuery, removeFilter, serializeListingQuery, SORTS, sortProducts, type Facet, type ListingQuery } from '@/shared/domain/filters'
import { unitPrice as calculateUnitPrice } from '@/shared/domain/pricing'
import { searchProducts } from '@/shared/domain/search'
import type { Category, Product, StockStatus } from '@/shared/domain/types'
import { useAuth, usePricing, useVehicle, useWishlist } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { Crumbs, Empty, Loading, Modal, Price, Quantity, Stock, productUrl, routes, useAddLines, useCopy, useNotice } from './common'
import { MessageForm } from './Account'

export function volumeOf(product: Product) {
  const match = /([\d.,]+)\s*(mL|L)\b/i.exec(product.packaging.en)
  if (!match) return 0
  return Number(match[1].replace(',', '.')) / (match[2].toLowerCase() === 'ml' ? 1000 : 1)
}

const Compare = createContext<{ has: (sku: string) => boolean; toggle: (sku: string) => void }>({ has: () => false, toggle: () => {} })

export function CompareProvider({ children }: { children: ReactNode }) {
  const { c, t, locale } = useCopy()
  const notice = useNotice()
  const [picked, setPicked] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const products = picked.flatMap((sku) => PRODUCT_BY_SKU.get(sku) ?? [])
  function toggle(sku: string) {
    if (picked.includes(sku)) setPicked(picked.filter((item) => item !== sku))
    else if (picked.length < 3) setPicked([...picked, sku])
    else notice(c('compareLimit'))
  }
  return <Compare.Provider value={{ has: (sku) => picked.includes(sku), toggle }}>
    {children}
    {picked.length > 0 && <aside className="compare-tray" aria-label={c('compareTitle')}>
      <span className="compare-head"><GitCompareArrows size={20} aria-hidden /> {c('compare')} <strong>{picked.length}/3</strong></span>
      <ul className="compare-slots">{[0, 1, 2].map((slot) => {
        const item = products[slot]
        return <li key={slot} className={item ? 'filled' : 'empty-slot'}>
          {item ? <>
            <Image src={item.images[0]} alt="" width={40} height={40} sizes="40px" />
            <span className="compare-codes">{item.sku}</span>
            <button type="button" className="slot-remove" aria-label={c('clear') + ' · ' + item.sku} onClick={() => toggle(item.sku)}><X size={14} aria-hidden /></button>
          </> : <span aria-hidden>+</span>}
        </li>
      })}</ul>
      <button className="btn primary" onClick={() => setOpen(true)}>{c('compare')}</button>
      <button className="icon-btn" aria-label={c('clear') + ' · ' + c('compare')} onClick={() => setPicked([])}><X size={20} aria-hidden /></button>
    </aside>}
    <Modal open={open} onOpenChange={setOpen} title={c('compareTitle')}>
      {products.length < 2 && <p>{c('comparePrompt')}</p>}
      <div className="table-scroll"><table className="data-table comparison">
        <thead><tr><th scope="col">{c('code')}</th>{products.map((item) => <th scope="col" key={item.sku}><Image src={item.images[0]} alt="" width={72} height={72} sizes="72px" /><Link href={productUrl(item)} onClick={() => setOpen(false)}>{item.title[locale]}</Link></th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">SKU</th>{products.map((item) => <td key={item.sku}>{item.sku}</td>)}</tr>
          <tr><th scope="row">{c('price')}</th>{products.map((item) => <td key={item.sku}><Price product={item} /></td>)}</tr>
          <tr><th scope="row">{c('stock')}</th>{products.map((item) => <td key={item.sku}><Stock product={item} /></td>)}</tr>
          <tr><th scope="row">{c('package')}</th>{products.map((item) => <td key={item.sku}>{item.packaging[locale]}</td>)}</tr>
          <tr><th scope="row">{t('specs')}</th>{products.map((item) => <td key={item.sku}>{item.specs.map(({ value }) => typeof value === 'string' ? value : value[locale]).join(' · ')}</td>)}</tr>
        </tbody>
      </table></div>
    </Modal>
  </Compare.Provider>
}

function ProductCard({ product, favorite = false }: { product: Product; favorite?: boolean }) {
  const { c, t, locale } = useCopy()
  const { vehicleId } = useVehicle()
  const { isPro } = useAuth()
  const { context, unitPrice, format } = usePricing()
  const add = useAddLines()
  const { toggle, has } = useContext(Compare)
  const wishlist = useWishlist()
  const volume = volumeOf(product)
  return <article className="product-card" data-testid={favorite ? TID.favoriteItem : TID.productCard} data-sku={product.sku}>
    <Link className="card-link" href={productUrl(product)} data-testid={TID.productCardLink}>
      <div className="card-image"><Image src={product.images[0]} alt="" fill sizes="(max-width: 550px) 44vw, (max-width: 1050px) 25vw, 220px" /></div>
      <div className="card-description">
        <small className="card-code">{product.brand} <span>·</span> {product.manufacturerRef}</small>
        <h3>{product.title[locale]}</h3>
        <p>{product.shortDescription[locale]}</p>
      </div>
    </Link>
    <div className="card-decision">
      <div className="card-price"><Price product={product} />
        {isPro && <small>{c('trade')}</small>}
        {context.vatMode === 'excl' && <small>{t('vatExcl')}</small>}
        {volume > 0 && <small className="litre-tag">{format(Math.round(unitPrice(product) / volume))} / {c('perLitre')}</small>}
      </div>
      <Stock product={product} />
      {product.stock.status !== 'out_of_stock' && product.stock.status !== 'on_request' && <small>{product.deliveryEstimate[locale]}</small>}
      {vehicleId && <small className="fit">{c(product.compatibility.includes(vehicleId) ? 'compatible' : 'checkFit')}</small>}
    </div>
    <div className="card-controls">
      {product.stock.status !== 'out_of_stock'
        ? <button className="btn primary" data-testid={TID.productCardAdd} onClick={() => add([{ sku: product.sku, qty: 1 }])}><ShoppingCart size={16} aria-hidden /> {c('add')}</button>
        : <Link className="btn" href={productUrl(product)}>{c('notify')}</Link>}
      <button className="icon-btn" title={c(favorite ? 'unfavorite' : 'compare')} aria-label={c(favorite ? 'unfavorite' : 'compare') + ' · ' + product.sku}
        aria-pressed={favorite ? undefined : has(product.sku)} onClick={() => favorite ? wishlist.remove(product.sku) : toggle(product.sku)}>
        {favorite ? <Heart size={18} fill="currentColor" aria-hidden /> : <GitCompareArrows size={18} aria-hidden />}
      </button>
    </div>
  </article>
}

export function Cards({ products, list = false, favorite = false }: { products: Product[]; list?: boolean; favorite?: boolean }) {
  return <div className={list ? 'cards list' : 'cards'} data-testid={favorite ? TID.favoritesList : undefined}>
    {products.map((product) => <ProductCard key={product.sku} product={product} favorite={favorite} />)}
  </div>
}

const GRIDS = { grid: Grid2X2, list: List }
const sortKeys = ['relevance', 'priceAsc', 'priceDesc', 'nameSort'] as const
const facetKeys = { category: 'categories', brand: 'make', availability: 'stock', viscosity: 'viscosity', spec: 'specification', vehicle: 'vehicle' } as const

export function Listing({ category }: { category?: Category }) {
  const query = useSearchParams()
  const { c, t, locale } = useCopy()
  const { context } = usePricing()
  const { vehicleId } = useVehicle()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [mobile, setMobile] = useState(false)
  const state = parseListingQuery(query.toString())
  const path = category ? routes.category(category.slug) : routes.search().split('?')[0]
  const selectedVolume = query.get('volume') ?? ''
  const products = useMemo(() => category
    ? PRODUCTS.filter((product) => product.categoryId === category.id || product.subcategoryId === category.id)
    : state.query.trim() ? searchProducts(state.query) : PRODUCTS, [category, state.query])
  const base = products.filter((item) => !vehicleId || item.compatibility.includes(vehicleId))
  const volumes = [...new Set(base.map(volumeOf).filter(Boolean))].sort((a, b) => a - b)
  const volumeBase = selectedVolume ? base.filter((item) => String(volumeOf(item)) === selectedVolume) : base
  const price = (item: Product) => calculateUnitPrice(item, 1, context)
  const facets = getFacets(volumeBase, state.filters, price)
  const filtered = sortProducts(applyFilters(volumeBase, state.filters, price), state.sort, locale, price)
  const pages = paginate(filtered, state.page, 24)
  const parent = category && CATEGORIES.find((entry) => entry.children?.includes(category))
  const title = category?.name[locale] ?? (state.query ? c('searchFor') + ' «' + state.query + '»' : c('catalog'))
  const active = FACETS.flatMap((facet) => (state.filters[facet] ?? []).map((value) => ({ facet, value })))
  const hasFilters = active.length > 0 || state.filters.minPrice !== undefined || state.filters.maxPrice !== undefined || !!selectedVolume
  function navigate(patch: Partial<ListingQuery>, volume = selectedVolume) {
    const params = serializeListingQuery({ ...state, page: 1, ...patch })
    if (volume) params.set('volume', volume)
    if (query.get('preview') === '1') params.set('preview', '1')
    window.history.pushState(null, '', withBase(path + (params.size ? '?' + params : '')))
  }
  function facetValue(facet: Facet, value: string) {
    if (facet === 'availability') return t(value as StockStatus)
    if (facet === 'category') return CATEGORY_BY_ID.get(value)?.name[locale] ?? value
    if (facet === 'vehicle') {
      const match = VEHICLE_APPLICATIONS.find((item) => item.engineId === value)
      return match ? `${match.make} ${match.model} ${match.label}` : value
    }
    return value
  }
  function priceFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const cents = (key: string) => form.get(key) ? Math.round(Number(form.get(key)) * 100) : undefined
    navigate({ filters: { ...state.filters, minPrice: cents('min'), maxPrice: cents('max') } })
  }
  function changePage(page: number) {
    navigate({ page })
    document.getElementById('c03-results')?.focus()
    document.getElementById('c03-results')?.scrollIntoView({ block: 'start' })
  }
  return <div className="wrap page-space listing">
    <Crumbs current={title} parent={parent && { href: routes.category(parent.slug), name: parent.name[locale] }} />
    <h1 id="c03-results" tabIndex={-1}>{title}</h1>
    {category?.children && <div className="subcategories">{category.children.map((item) => <Link className="btn" key={item.id} href={routes.category(item.slug)}>{item.name[locale]}<ArrowRight size={15} aria-hidden /></Link>)}</div>}
    <div className="listing-layout">
      <aside className={'filters surface' + (mobile ? ' filters-open' : '')} data-testid={TID.filterPanel} id="c03-filters" aria-label={t('filters')}
        onKeyDown={(event) => { if (mobile && event.key === 'Escape') { setMobile(false); document.getElementById('c03-filter-toggle')?.focus() } }}>
        <div className="filter-head"><h2><SlidersHorizontal size={19} aria-hidden /> {t('filters')}</h2>
          {hasFilters && <button className="text-button" data-testid={TID.clearFilters} onClick={() => navigate({ filters: {} }, '')}>{c('clear')}</button>}</div>
        {(['brand', 'availability', 'viscosity', 'spec', 'category', 'vehicle'] as const).map((facet) => facets[facet].length > 0 && (
          <details key={facet} open={facet === 'brand' || facet === 'availability' || active.some((item) => item.facet === facet) || undefined}>
            <summary>{c(facetKeys[facet])}</summary>
            <div className="filter-options">{facets[facet].map(({ value, count }) => {
              const checked = state.filters[facet]?.includes(value) ?? false
              return <label key={value + checked}><input type="checkbox" defaultChecked={checked} data-testid={TID.filterOption} data-facet={facet} data-value={value}
                onChange={() => navigate({ filters: checked ? removeFilter(state.filters, facet, value) : addFilter(state.filters, facet, value) })} />
                <span>{facetValue(facet, value)}</span><small>{count}</small>
              </label>
            })}</div>
          </details>
        ))}
        {(volumes.length > 0 || selectedVolume) && <label className="volume-filter">{c('volume')}<select value={selectedVolume} onChange={(event) => navigate({}, event.target.value)}>
          <option value="">{c('viewAll')}</option>{volumes.map((value) => <option key={value} value={value}>{value.toLocaleString(locale)} L</option>)}
        </select></label>}
        <form className="price-filter" key={String(state.filters.minPrice) + ':' + state.filters.maxPrice} onSubmit={priceFilter}>
          <div><label>{c('minPrice')}<input type="number" step=".01" min="0" name="min" defaultValue={state.filters.minPrice === undefined ? '' : state.filters.minPrice / 100} /></label>
            <label>{c('maxPrice')}<input type="number" step=".01" min="0" name="max" defaultValue={state.filters.maxPrice === undefined ? '' : state.filters.maxPrice / 100} /></label></div>
          <button className="btn" type="submit">{c('applyPrice')}</button>
        </form>
        <button className="btn primary filters-done" onClick={() => { setMobile(false); document.getElementById('c03-filter-toggle')?.focus() }}>{c('showResults')} ({pages.total})</button>
      </aside>
      <section className="result-pane" aria-label={title}>
        <div className="result-bar">
          <strong data-testid={TID.resultsCount} data-count={pages.total} aria-live="polite">{pages.total.toLocaleString(locale)} {c('products')}</strong>
          <button id="c03-filter-toggle" className="btn filter-toggle" data-testid={TID.filterToggle} aria-expanded={mobile} aria-controls="c03-filters" onClick={() => setMobile(!mobile)}><SlidersHorizontal size={17} aria-hidden />{t('filters')}</button>
          <label className="sort"><span>{c('sort')}</span><select data-testid={TID.sortSelect} value={state.sort} onChange={(event) => navigate({ sort: event.target.value as ListingQuery['sort'] })}>
            {SORTS.map((sort, index) => <option key={sort} value={sort}>{c(sortKeys[index])}</option>)}
          </select></label>
          <div className="view-buttons">{(['grid', 'list'] as const).map((mode) => {
            const Icon = GRIDS[mode]
            return <button className="icon-btn" key={mode} aria-pressed={view === mode} aria-label={c(mode)} onClick={() => setView(mode)}><Icon size={18} aria-hidden /></button>
          })}</div>
        </div>
        {hasFilters && <div className="active-filters">
          {active.map(({ facet, value }) => <button className="btn" key={facet + value} data-testid={TID.activeFilter} data-facet={facet} data-value={value} onClick={() => navigate({ filters: removeFilter(state.filters, facet, value) })}>{facetValue(facet, value)} <X size={15} aria-hidden /></button>)}
          {selectedVolume && <button className="btn" onClick={() => navigate({}, '')}>{selectedVolume} L <X size={15} aria-hidden /></button>}
          {(['minPrice', 'maxPrice'] as const).map((key) => state.filters[key] !== undefined && <button className="btn" key={key} onClick={() => navigate({ filters: { ...state.filters, [key]: undefined } })}>{c(key)} {state.filters[key] / 100} <X size={15} aria-hidden /></button>)}
          <button className="text-button" onClick={() => navigate({ filters: {} }, '')}>{c('clearFilters')}</button>
        </div>}
        {pages.total ? <Cards products={pages.items} list={view === 'list'} /> :
          <Empty title={t('emptyResults')} testId={TID.emptyResults}><p>{c('emptyHint')}</p></Empty>}
        {pages.pageCount > 1 && <nav aria-label={c('pages')} className="pagination">
          <button className="btn" disabled={pages.page === 1} onClick={() => changePage(pages.page - 1)}><ArrowLeft size={17} aria-hidden />{c('prev')}</button>
          <span>{pages.page} / {pages.pageCount}</span>
          <button className="btn" data-testid={TID.paginationNext} disabled={pages.page === pages.pageCount} onClick={() => changePage(pages.page + 1)}>{c('next')}<ArrowRight size={17} aria-hidden /></button>
        </nav>}
      </section>
    </div>
  </div>
}

export function ProductPage({ slug }: { slug: string }) {
  const product = useProductBySlug(slug)
  return product ? <ProductDetail key={product.sku} product={product} /> : <Loading />
}

function ProductDetail({ product }: { product: Product }) {
  const { c, t, locale } = useCopy()
  const { vehicleId } = useVehicle()
  const wishlist = useWishlist()
  const { isPro } = useAuth()
  const { context, format, unitPrice } = usePricing()
  const add = useAddLines()
  const notice = useNotice()
  const [image, setImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [quote, setQuote] = useState(false)
  const category = CATEGORY_BY_ID.get(product.subcategoryId ?? product.categoryId)!
  const max = maxQuantity(product)
  const related = product.relatedSkus.flatMap((sku) => PRODUCT_BY_SKU.get(sku) ?? [])
  return <div className="wrap page-space">
    <Crumbs current={product.title[locale]} parent={{ href: routes.category(category.slug), name: category.name[locale] }} />
    <div className="pdp-grid">
      <div className="gallery surface" data-testid={TID.pdpGallery}>
        <div className="gallery-main"><Image data-testid={TID.pdpGalleryMain} src={product.images[image]} alt={product.title[locale]} fill sizes="(max-width: 760px) 92vw, 50vw" priority /></div>
        <div className="thumbs">{product.images.map((source, index) => <button key={source} type="button" aria-pressed={image === index} aria-label={c('image') + ' ' + (index + 1)}
          data-testid={TID.pdpGalleryThumb} onClick={() => setImage(index)}><Image src={source} alt="" width={56} height={56} sizes="56px" /></button>)}</div>
      </div>
      <section className="pdp-buy surface">
        <p className="pdp-brand"><Link href={routes.search(product.brand)}>{product.brand}</Link> · {product.manufacturerRef}</p>
        <h1 data-testid={TID.pdpTitle}>{product.title[locale]}</h1>
        <p className="muted">{product.shortDescription[locale]}</p>
        {vehicleId && <p className="fit">{c(product.compatibility.includes(vehicleId) ? 'compatible' : 'checkFit')}</p>}
        <div className="buy-stock"><Stock detail product={product} />{max > 0 && <small>{product.deliveryEstimate[locale]}</small>}</div>
        <div className="buy-price"><Price detail product={product} qty={qty} />
          <span>{isPro && c('trade') + ' · '}{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</span>
        </div>
        <div className="buy-actions">
          {max > 0 ? <>
            <Quantity detail qty={qty} max={max} onChange={setQty} />
            <button className="btn primary" data-testid={TID.pdpAddToCart} onClick={() => add([{ sku: product.sku, qty }])}><ShoppingCart size={20} aria-hidden /> {t('addToCart')}</button>
          </> : <button className="btn primary" data-testid={TID.pdpNotify} onClick={() => notice(c('notifyDone'))}>{c('notify')}</button>}
          <button className="icon-btn" data-testid={TID.pdpWishlist} aria-label={c(wishlist.has(product.sku) ? 'unfavorite' : 'favorite')} aria-pressed={wishlist.has(product.sku)} onClick={() => wishlist.toggle(product.sku)}><Heart size={21} fill={wishlist.has(product.sku) ? 'currentColor' : 'none'} aria-hidden /></button>
        </div>
        {isPro && product.quantityBreaks.length > 0 && <table className="data-table tier-table"><caption>{c('tiers')}</caption>
          <thead><tr><th scope="col">{t('quantity')}</th><th scope="col">{c('unitPrice')}</th></tr></thead>
          <tbody>{product.quantityBreaks.map(({ minQty }) => <tr key={minQty}><td>{minQty}+</td><td>{format(unitPrice(product, minQty))}</td></tr>)}</tbody>
        </table>}
        <button className="text-button" data-testid={TID.pdpQuote} onClick={() => setQuote(true)}>{t('requestQuote')} <ArrowRight size={17} aria-hidden /></button>
      </section>
    </div>
    <Tabs.Root className="detail-tabs surface" defaultValue="specs">
      <Tabs.List className="tablist" aria-label={product.title[locale]}>
        <Tabs.Trigger value="specs">{t('specs')}</Tabs.Trigger>
        <Tabs.Trigger value="fit">{t('compatibleVehicles')}</Tabs.Trigger>
        <Tabs.Trigger value="description">{c('overview')}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="specs"><section className="detail-content" data-testid={TID.pdpSpecs}>
        <dl className="specs">
          <div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>{c('reference')}</dt><dd>{product.manufacturerRef}</dd></div>
          <div><dt>EAN</dt><dd>{product.ean}</dd></div><div><dt>{c('package')}</dt><dd>{product.packaging[locale]}</dd></div>
          {product.specs.map(({ label, value }) => <div key={label.en}><dt>{label[locale]}</dt><dd>{typeof value === 'string' ? value : value[locale]}</dd></div>)}
        </dl></section>
        <details className="fit-preview" data-testid={TID.pdpCompatibility}><summary>{t('compatibleVehicles')}</summary><FitDetails product={product} /></details>
      </Tabs.Content>
      <Tabs.Content value="fit" className="detail-content"><FitDetails product={product} /></Tabs.Content>
      <Tabs.Content value="description" className="detail-content"><p>{product.description[locale]}</p></Tabs.Content>
    </Tabs.Root>
    {related.length > 0 && <section><div className="section-head"><h2>{c('oftenTogether')}</h2></div><Cards products={related} /></section>}
    <Modal open={quote} onOpenChange={setQuote} title={t('requestQuote')}><MessageForm quoteLines={[{ sku: product.sku, qty }]} /></Modal>
  </div>
}

function FitDetails({ product }: { product: Product }) {
  const { c } = useCopy()
  const vehicles = VEHICLE_APPLICATIONS.filter((item) => product.compatibility.includes(item.engineId))
  return <div><p>{c('fitNotice')}</p>{vehicles.length > 0 ? <ul>{vehicles.map((item) => <li key={item.engineId}>{item.make} {item.model} · {item.label} · {item.years.join('–')}</li>)}</ul> : <p>{c('noFit')}</p>}</div>
}

export function Favorites() {
  const { c, t } = useCopy()
  const { products } = useWishlist()
  return <div className="wrap page-space"><Crumbs current={t('favorites')} /><h1>{t('favorites')}</h1>
    {products.length ? <Cards products={products} favorite /> : <Empty title={c('emptyFavorites')} testId={TID.favoritesEmpty} />}
  </div>
}
