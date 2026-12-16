import { ALL_CATEGORIES, CATEGORY_BY_ID } from '../data/categories'
import { CATALOG_BRANDS, PRODUCTS } from '../data/catalog'
import type { Category, Product } from './types'

export function normalizeSearch(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').trim()
}

const greek: Record<string, string> = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l',
  μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o',
}
const synonyms: Record<string, string> = {
  ladi: 'oil', ladia: 'oil', ladiou: 'oil', ladioy: 'oil', oils: 'oil', lipantiko: 'oil', lipantika: 'oil', lubricant: 'oil',
  filtro: 'filter', filtra: 'filter', filters: 'filter',
}
const transliterate = (value: string) => normalizeSearch(value).replace(/[α-ω]/g, (letter) => greek[letter] ?? letter)
const tokenize = (value: string) => (transliterate(value).match(/[a-z0-9]+/g) ?? []).map((token) => synonyms[token] ?? token)
export const normalizeCode = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')

const codeIndex = new Map<string, Product[]>()
const primaryCodeIndex = new Map<string, Product>()
const index = PRODUCTS.map((product) => {
  const { sku, ean, manufacturerRef, crossReferences } = product
  const codes = [sku, ean, manufacturerRef, ...crossReferences.map(({ ref }) => ref)].map(normalizeCode)
  for (const code of new Set(codes)) {
    const matches = codeIndex.get(code) ?? []
    matches.push(product)
    codeIndex.set(code, matches)
  }
  for (const code of codes.slice(0, 3)) primaryCodeIndex.set(code, product)
  const categories = [product.categoryId, product.subcategoryId ?? ''].flatMap((id) => {
    const category = CATEGORY_BY_ID.get(id)
    return category ? Object.values(category.name) : []
  })
  return {
    product,
    title: new Set(tokenize([product.title.el, product.title.en, product.brand].join(' '))),
    context: new Set(tokenize([sku, ean, manufacturerRef, ...categories, ...product.tags,
      ...crossReferences.flatMap(({ brand, ref }) => [brand, ref])].join(' '))),
  }
})

export function resolveProductCode(value: string) {
  const code = normalizeCode(value)
  const matches = codeIndex.get(code)
  return primaryCodeIndex.get(code) ?? (matches?.length === 1 ? matches[0] : undefined)
}

function tokenScore(term: string, title: Set<string>, context: Set<string>) {
  if (title.has(term)) return 12
  if (context.has(term)) return 7
  if (term.length < 2) return 0
  if ([...title].some((entry) => entry.startsWith(term))) return 5
  return [...context].some((entry) => entry.startsWith(term)) ? 2 : 0
}

export function searchProducts(query: string, limit = Infinity): Product[] {
  const terms = [...new Set(tokenize(query))]
  if (!terms.length) return []
  const exact = new Set(codeIndex.get(normalizeCode(query)) ?? [])
  return index.flatMap(({ product, title, context }) => {
    if (exact.has(product)) return [{ product, score: 1000 }]
    const scores = terms.map((term) => tokenScore(term, title, context))
    return scores.every(Boolean) ? [{ product, score: scores.reduce<number>((sum, n) => sum + n, 0) }] : []
  }).sort((a, b) => b.score - a.score || Number(b.product.isCurated) - Number(a.product.isCurated))
    .slice(0, limit).map(({ product }) => product)
}

const categoryIndex = ALL_CATEGORIES.map((category) => ({
  category, text: new Set(tokenize(`${category.name.el} ${category.name.en} ${category.slug}`)),
}))
const brandIndex = CATALOG_BRANDS.map((brand) => ({ brand, text: new Set(tokenize(brand)) }))

export function suggest(query: string, limit = 6): {
  products: Product[]; categories: Category[]; brands: string[]; hints: { type: 'code'; query: string }[]
} {
  const terms = tokenize(query)
  const matches = (tokens: Set<string>) => terms.length > 0 && terms.every((term) => [...tokens].some((token) => token.startsWith(term)))
  return {
    products: searchProducts(query, limit),
    categories: categoryIndex.filter(({ text }) => matches(text)).slice(0, limit).map(({ category }) => category),
    brands: brandIndex.filter(({ text }) => matches(text)).slice(0, limit).map(({ brand }) => brand),
    hints: /\d/.test(query) ? [{ type: 'code', query: query.trim() }] : [],
  }
}
