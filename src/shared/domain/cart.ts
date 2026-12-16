import { PRODUCT_BY_SKU } from '../data/catalog'
import type { CartLine, Product } from './types'

export const MAX_CART_QTY = 999
export type Cart = CartLine[]
export type CartAction =
  | { type: 'add'; sku: string; qty?: number }
  | { type: 'remove'; sku: string }
  | { type: 'setQty'; sku: string; qty: number }
  | { type: 'clear' }
  | { type: 'merge'; lines: readonly CartLine[] }

export function maxQuantity(product: Product) {
  if (product.stock.status === 'out_of_stock') return 0
  return Math.min(MAX_CART_QTY, product.stock.qty ?? MAX_CART_QTY)
}

export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case 'clear': return []
    case 'merge': return action.lines.reduce((state, line) => cartReducer(state, { type: 'add', ...line }), cart)
    case 'remove': return cart.filter(({ sku }) => sku !== action.sku)
    case 'add':
    case 'setQty': {
      const current = cart.find((line) => line.sku === action.sku)
      const product = PRODUCT_BY_SKU.get(action.sku)
      const requested = action.qty ?? 1
      if (!product || !Number.isSafeInteger(requested) || requested < 0) return cart
      if (action.type === 'add' && requested === 0) return cart
      const qty = Math.min(maxQuantity(product), requested + (action.type === 'add' ? current?.qty ?? 0 : 0))
      if (qty === 0) return current ? cartReducer(cart, { type: 'remove', sku: action.sku }) : cart
      if (qty === current?.qty) return cart
      return current ? cart.map((line) => line.sku === action.sku ? { ...line, qty } : line) : [...cart, { sku: action.sku, qty }]
    }
  }
}

export const cartCount = (cart: readonly CartLine[]) => cart.reduce((total, line) => total + line.qty, 0)

export function cartItems(cart: readonly CartLine[]) {
  return cart.flatMap((line) => {
    const product = PRODUCT_BY_SKU.get(line.sku)
    return product ? [{
      ...line, product, onRequest: product.stock.status === 'on_request', leadTimeDays: product.stock.leadTimeDays,
    }] : []
  })
}
