export type Locale = 'el' | 'en'
export type Localized = Record<Locale, string>
export type Country = 'GR' | 'CY'
export type Audience = 'retail' | 'pro'
export type VatMode = 'incl' | 'excl'
export type StockStatus = 'in_stock' | 'low_stock' | 'on_request' | 'out_of_stock'
export type VehicleId = string

export interface PriceContext {
  audience: Audience
  vatMode: VatMode
  country: Country
  tierDiscount?: number
}

export interface Stock {
  status: StockStatus
  qty?: number
  leadTimeDays?: [number, number]
}

export interface Product {
  sku: string
  slug: string
  manufacturerRef: string
  ean: string
  brand: string
  title: Localized
  shortDescription: Localized
  description: Localized
  categoryId: string
  subcategoryId?: string
  retailPriceCents: number
  proPriceCents: number
  quantityBreaks: { minQty: number; proPriceCents: number }[]
  vatRate: 0.24
  stock: Stock
  packaging: Localized
  unit: string
  packSize?: number
  weightKg: number
  images: string[]
  specs: { label: Localized; value: Localized | string }[]
  compatibility: VehicleId[]
  crossReferences: { brand: string; ref: string }[]
  relatedSkus: string[]
  deliveryEstimate: Localized
  tags: string[]
  isCurated: boolean
}

export interface Category {
  id: string
  slug: string
  name: Localized
  icon: string
  imageKey: string
  children?: Category[]
}

export interface CartLine { sku: string; qty: number }
export interface VehicleEngine { id: VehicleId; label: string; years: [number, number] }
export interface VehicleModel { id: string; name: string; engines: VehicleEngine[] }
export interface VehicleMake { id: string; name: string; models: VehicleModel[] }
