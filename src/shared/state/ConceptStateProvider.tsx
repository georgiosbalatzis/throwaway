'use client'

import { createContext, Suspense, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { ConceptId } from '../config/concepts'
import { PRODUCT_BY_SKU } from '../data/catalog'
import { DEMO_PRO_ACCOUNT, type SavedList } from '../data/pro-account'
import { cartCount, cartItems, cartReducer, type CartAction } from '../domain/cart'
import { EMPTY_CHECKOUT, type CheckoutDraft } from '../domain/checkout'
import { createOrder, createQuote, repeatOrder, type Order, type Quote } from '../domain/orders'
import { cartTotals, formatPrice, linePrice, unitPrice } from '../domain/pricing'
import type { CartLine, Country, PriceContext, Product, VatMode, VehicleId } from '../domain/types'
import { useLocale } from '../i18n/LocaleProvider'
import { createConceptStore, resetDemo } from './store'

type Store = ReturnType<typeof createConceptStore>
const Context = createContext<{ conceptId: ConceptId; store: Store } | null>(null)

function ObserveNavigation({ store }: { store: Store }) {
  const pathname = usePathname()
  const query = useSearchParams()
  useEffect(() => { store.refreshMode() }, [store, pathname, query])
  return null
}

function ConceptStore({ conceptId, children }: { conceptId: ConceptId; children: ReactNode }) {
  const [store] = useState(() => createConceptStore(conceptId))
  return (
    <Context.Provider value={{ conceptId, store }}>
      <Suspense fallback={null}><ObserveNavigation store={store} /></Suspense>
      {children}
    </Context.Provider>
  )
}

export function ConceptStateProvider({ conceptId, children }: { conceptId: ConceptId; children: ReactNode }) {
  return <ConceptStore key={conceptId} conceptId={conceptId}>{children}</ConceptStore>
}

function useStore() {
  const context = useContext(Context)
  if (!context) throw new Error('Concept state hooks require ConceptStateProvider')
  return context
}

function useDemoState() {
  const { store } = useStore()
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  return [state, store.update] as const
}

export function useCart() {
  const [state, update] = useDemoState()
  const dispatch = (action: CartAction) => update(({ cart }) => ({ cart: cartReducer(cart, action) }))
  return {
    cart: state.cart, items: cartItems(state.cart), count: cartCount(state.cart), dispatch,
    add: (sku: string, qty = 1) => dispatch({ type: 'add', sku, qty }),
    remove: (sku: string) => dispatch({ type: 'remove', sku }),
    setQty: (sku: string, qty: number) => dispatch({ type: 'setQty', sku, qty }),
    clear: () => dispatch({ type: 'clear' }),
    merge: (lines: CartLine[]) => dispatch({ type: 'merge', lines }),
  }
}

export function useWishlist() {
  const [{ wishlist }, update] = useDemoState()
  function remove(sku: string) {
    update((state) => ({ wishlist: state.wishlist.filter((value) => value !== sku) }))
  }
  function toggle(sku: string) {
    if (!PRODUCT_BY_SKU.has(sku)) return
    update((state) => ({
      wishlist: state.wishlist.includes(sku) ? state.wishlist.filter((value) => value !== sku) : [...state.wishlist, sku],
    }))
  }
  return {
    skus: wishlist, products: wishlist.flatMap((sku) => PRODUCT_BY_SKU.get(sku) ?? []),
    has: (sku: string) => wishlist.includes(sku), toggle, remove,
  }
}

export function useAuth() {
  const [state, update] = useDemoState()
  return {
    audience: state.auth ? 'pro' as const : 'retail' as const,
    isPro: state.auth,
    account: state.auth ? DEMO_PRO_ACCOUNT : null,
    loginAsDemoPro: () => update(({ auth, pricing }) => auth ? {} : { auth: true, pricing: { ...pricing, vatMode: 'excl' } }),
    logout: () => update(({ pricing, checkout }) => ({
      auth: false, pricing: { ...pricing, vatMode: 'incl' },
      checkout: checkout.paymentMethod === 'account-credit' ? { ...checkout, paymentMethod: 'card' } : checkout,
    })),
  }
}

export function usePriceDisplay() {
  const [state, update] = useDemoState()
  return {
    ...state.pricing,
    setVatMode: (vatMode: VatMode) => update(({ pricing }) => ({ pricing: { ...pricing, vatMode } })),
    toggleVatMode: () => update(({ pricing }) => ({ pricing: { ...pricing, vatMode: pricing.vatMode === 'incl' ? 'excl' : 'incl' } })),
    setCountry: (country: Country) => update(({ pricing, checkout }) => ({ pricing: { ...pricing, country }, checkout: { ...checkout, country } })),
  }
}

function priceContext(auth: boolean, pricing: { vatMode: VatMode; country: Country }): PriceContext {
  return { ...pricing, audience: auth ? 'pro' : 'retail', tierDiscount: auth ? DEMO_PRO_ACCOUNT.tier.discount : undefined }
}

export function usePricing() {
  const { locale } = useLocale()
  const [{ auth, pricing }] = useDemoState()
  const context = priceContext(auth, pricing)
  return {
    context, format: (cents: number) => formatPrice(cents, locale),
    unitPrice: (product: Product, qty = 1) => unitPrice(product, qty, context),
    linePrice: (product: Product, qty: number) => linePrice(product, qty, context),
    totals: (items: Parameters<typeof cartTotals>[0], delivery?: Parameters<typeof cartTotals>[2]) => cartTotals(items, context, delivery),
  }
}

export function useVehicle() {
  const [state, update] = useDemoState()
  return {
    vehicleId: state.vehicle,
    setVehicle: (vehicle: VehicleId | null) => update(() => ({ vehicle })),
    clearVehicle: () => update(() => ({ vehicle: null })),
  }
}

export function useOrders() {
  const [state, update] = useDemoState()
  function placeOrder(delivery?: Parameters<typeof createOrder>[3]): Order {
    let order: Order | undefined
    update(({ cart, orders, auth, pricing }) => {
      const sequence = orders.length ? Number(orders[0].id.split('-').at(-1)) + 1 : 1
      order = createOrder(cart, priceContext(auth, pricing), sequence, delivery)
      return { orders: [order, ...orders], cart: [], checkout: { ...EMPTY_CHECKOUT, country: pricing.country } }
    })
    return order!
  }
  function repeat(order: Order) {
    const result = repeatOrder(order)
    update(({ cart }) => ({ cart: cartReducer(cart, { type: 'merge', lines: result.lines }) }))
    return result
  }
  return { orders: state.orders, previousOrders: state.auth ? DEMO_PRO_ACCOUNT.previousOrders : [], placeOrder, repeat }
}

export function useQuotes() {
  const [state, update] = useDemoState()
  function requestQuote(lines: CartLine[], note = '') {
    let quote: Quote | undefined
    update(({ quotes }) => {
      quote = createQuote(lines, note, quotes.length + 1)
      return { quotes: [quote, ...quotes] }
    })
    return quote!
  }
  return { quotes: [...state.quotes, ...state.auth ? DEMO_PRO_ACCOUNT.quotes : []], requestQuote }
}

export function useSavedLists() {
  const [state, update] = useDemoState()
  return {
    lists: state.lists,
    save: (list: SavedList) => update(({ lists }) => ({ lists: [...lists.filter(({ id }) => id !== list.id), list] })),
    remove: (id: string) => update(({ lists }) => ({ lists: lists.filter((list) => list.id !== id) })),
    addToCart: (id: string) => update(({ lists, cart }) => ({
      cart: cartReducer(cart, { type: 'merge', lines: lists.find((list) => list.id === id)?.lines ?? [] }),
    })),
  }
}

export function useCheckoutDraft() {
  const [{ checkout }, update] = useDemoState()
  return {
    draft: checkout,
    updateDraft: (patch: Partial<CheckoutDraft>) => update(({ checkout, pricing }) => ({
      checkout: { ...checkout, ...patch }, ...(patch.country ? { pricing: { ...pricing, country: patch.country } } : {}),
    })),
    clearDraft: () => update(({ pricing }) => ({
      checkout: { ...EMPTY_CHECKOUT, country: pricing.country },
    })),
  }
}

export function useDemoReset() {
  const { conceptId, store } = useStore()
  return () => { store.refreshMode(); resetDemo(conceptId, store.isPreview()) }
}

export function useConceptPreview() {
  const { store } = useStore()
  return useSyncExternalStore(store.subscribe, store.isPreview, () => true)
}
