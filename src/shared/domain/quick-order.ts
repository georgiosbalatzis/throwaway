import { maxQuantity, MAX_CART_QTY } from './cart'
import { resolveProductCode } from './search'
import type { Product } from './types'

export interface QuickOrderLine { sku: string; qty: number; product: Product }
export interface QuickOrderIssue {
  row: number
  code: string
  reason: 'unknown' | 'quantity' | 'stock'
  max?: number
}

export function parseQuickOrder(input: string) {
  const resolved = new Map<string, QuickOrderLine>()
  const issues: QuickOrderIssue[] = []
  input.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim()
    if (!line || /^(sku|code|κωδικός)[\s;,]+(?:qty|quantity|ποσότητα)$/iu.test(line)) return
    const [code, amount] = line.split(/\s*[,;\t]\s*|\s+[x×]\s*|\s+/iu)
    const match = /^([\w-]+)(?:\s*[,;\t]\s*|\s+[x×]\s*|\s+)(\+?\d+)$/iu.exec(line)
    const row = index + 1
    const product = resolveProductCode(code)
    const qty = Number(match?.[2])
    if (!product) issues.push({ row, code, reason: 'unknown' })
    else if (!match || !amount || !Number.isSafeInteger(qty) || qty < 1 || qty > MAX_CART_QTY) {
      issues.push({ row, code, reason: 'quantity', max: MAX_CART_QTY })
    } else {
      const sum = (resolved.get(product.sku)?.qty ?? 0) + qty
      const max = maxQuantity(product)
      if (sum > max) issues.push({ row, code, reason: max === 0 ? 'stock' : 'quantity', max })
      else resolved.set(product.sku, { sku: product.sku, qty: sum, product })
    }
  })
  return {
    lines: [...resolved.values()], issues,
    unknownCodes: issues.filter(({ reason }) => reason === 'unknown').map(({ code }) => code),
    quantityErrors: issues.filter(({ reason }) => reason === 'quantity'),
  }
}
