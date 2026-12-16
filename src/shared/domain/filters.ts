import type { Locale, Product } from './types'

export const FACETS = ['category', 'brand', 'availability', 'viscosity', 'spec', 'vehicle'] as const
export type Facet = (typeof FACETS)[number]
export const SORTS = ['relevance', 'price-asc', 'price-desc', 'name'] as const
export type Sort = (typeof SORTS)[number]
export type Filters = Partial<Record<Facet, string[]>> & { minPrice?: number; maxPrice?: number }
export interface ListingQuery { filters: Filters; sort: Sort; page: number; query: string }

function values(product: Product, facet: Facet): string[] {
  switch (facet) {
    case 'category': return [product.categoryId, ...product.subcategoryId ? [product.subcategoryId] : []]
    case 'brand': return [product.brand]
    case 'availability': return [product.stock.status]
    case 'vehicle': return product.compatibility
    case 'viscosity': return product.tags.filter((tag) => /^\d{1,2}W(?:-\d{2})?$/.test(tag))
    case 'spec': return product.specs.map(({ value }) => typeof value === 'string' ? value : value.en)
  }
}

export function applyFilters(products: readonly Product[], filters: Filters, price = (p: Product) => p.retailPriceCents) {
  return products.filter((product) =>
    (filters.minPrice === undefined || price(product) >= filters.minPrice) &&
    (filters.maxPrice === undefined || price(product) <= filters.maxPrice) &&
    FACETS.every((facet) => {
      const selected = filters[facet]
      return !selected?.length || values(product, facet).some((value) => selected.includes(value))
    }))
}

export function getFacets(products: readonly Product[], filters: Filters = {}, price = (p: Product) => p.retailPriceCents) {
  return Object.fromEntries(FACETS.map((facet) => {
    const counts = new Map<string, number>((filters[facet] ?? []).map((value) => [value, 0]))
    for (const product of applyFilters(products, { ...filters, [facet]: undefined }, price)) {
      for (const value of new Set(values(product, facet))) counts.set(value, (counts.get(value) ?? 0) + 1)
    }
    return [facet, Array.from(counts, ([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value))]
  })) as Record<Facet, { value: string; count: number }[]>
}

export function addFilter(filters: Filters, facet: Facet, value: string): Filters {
  return { ...filters, [facet]: [...new Set([...(filters[facet] ?? []), value])] }
}

export function removeFilter(filters: Filters, facet: Facet, value: string): Filters {
  const next = { ...filters }
  const remaining = filters[facet]?.filter((current) => current !== value)
  if (remaining?.length) next[facet] = remaining
  else delete next[facet]
  return next
}

export function sortProducts(products: readonly Product[], sort: Sort, locale: Locale = 'el', price = (p: Product) => p.retailPriceCents) {
  switch (sort) {
    case 'price-asc': return [...products].sort((a, b) => price(a) - price(b))
    case 'price-desc': return [...products].sort((a, b) => price(b) - price(a))
    case 'name': return [...products].sort((a, b) => a.title[locale].localeCompare(b.title[locale], locale))
    default: return [...products]
  }
}

export function paginate<T>(items: readonly T[], page = 1, pageSize = 24) {
  const size = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 24
  const pageCount = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(pageCount, Math.max(1, Number.isSafeInteger(page) ? page : 1))
  return { items: items.slice((current - 1) * size, current * size), page: current, pageCount, total: items.length }
}

function readInt(value: string | null, min: number) {
  return value !== null && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) >= min ? Number(value) : undefined
}

export function parseListingQuery(input: URLSearchParams | string): ListingQuery {
  const params = new URLSearchParams(input)
  const filters: Filters = {}
  for (const facet of FACETS) {
    const selected = [...new Set(params.getAll(facet).filter(Boolean))]
    if (selected.length) filters[facet] = selected
  }
  const minPrice = readInt(params.get('minPrice'), 0)
  const maxPrice = readInt(params.get('maxPrice'), 0)
  if (minPrice !== undefined) filters.minPrice = minPrice
  if (maxPrice !== undefined) filters.maxPrice = maxPrice
  const sort = SORTS.find((option) => option === params.get('sort')) ?? 'relevance'
  return { filters, sort, page: readInt(params.get('page'), 1) ?? 1, query: params.get('q') ?? '' }
}

export function serializeListingQuery({ filters, sort, page, query }: ListingQuery) {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  for (const facet of FACETS) for (const value of filters[facet] ?? []) params.append(facet, value)
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice))
  if (sort !== 'relevance') params.set('sort', sort)
  if (page > 1) params.set('page', String(page))
  return params
}
