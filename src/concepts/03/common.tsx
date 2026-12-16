'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { CircleCheck, Minus, Plus, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useCart, usePricing } from '@/shared/state'
import { cartReducer } from '@/shared/domain/cart'
import type { CartLine, Product } from '@/shared/domain/types'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { copy, type CopyKey } from './copy'

export const routes = conceptRoutes('03')
export const productUrl = (product: Product) => routes.product(product.slug)

export function useCopy() {
  const { locale, t, setLocale } = useLocale()
  return { locale, t, setLocale, c: (key: CopyKey) => copy[key][locale === 'el' ? 0 : 1] }
}

const Notice = createContext<(text: string) => void>(() => {})
export const useNotice = () => useContext(Notice)

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ text: string }>()
  const { c } = useCopy()
  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(undefined), 4500)
    return () => window.clearTimeout(timeout)
  }, [notice])
  return <Notice.Provider value={(text) => setNotice({ text })}>
    {children}
    <div className="toast-region" role="status">{notice && <div className="toast">
      <CircleCheck size={19} aria-hidden /> <span>{notice.text}</span>
      <button className="icon-btn" type="button" aria-label={c('close')} onClick={() => setNotice(undefined)}><X size={18} aria-hidden /></button>
    </div>}</div>
  </Notice.Provider>
}

export function useAddLines() {
  const { cart, merge } = useCart()
  const notice = useNotice()
  const { c } = useCopy()
  return (lines: CartLine[]) => {
    const next = cartReducer(cart, { type: 'merge', lines })
    const applied = lines.every(({ sku, qty }) =>
      (next.find((line) => line.sku === sku)?.qty ?? 0) - (cart.find((line) => line.sku === sku)?.qty ?? 0) === qty,
    )
    merge(lines)
    notice(c(applied ? 'added' : next === cart ? 'stockLimit' : 'adjusted'))
  }
}

export function Loading() {
  const { c } = useCopy()
  return <div className="wrap page-space" role="status">{c('loading')}</div>
}

export function Crumbs({ current, parent }: { current: string; parent?: { href: string; name: string } }) {
  const { c } = useCopy()
  return <nav className="crumbs" aria-label={c('catalog')}>
    <Link href={routes.home}>{c('home')}</Link>
    {parent && <><span aria-hidden> / </span><Link href={parent.href}>{parent.name}</Link></>}
    <span aria-hidden> / </span><span aria-current="page">{current}</span>
  </nav>
}

export function Empty({ title, children, testId }: { title: string; children?: ReactNode; testId?: string }) {
  const { c } = useCopy()
  return <div className="surface empty" data-testid={testId}>
    <h2>{title}</h2>{children}<Link className="btn primary" href={routes.search()}>{c('continue')}</Link>
  </div>
}

export function Stock({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { t } = useCopy()
  const { stock } = product
  return <span className="stock" data-testid={detail ? TID.pdpStock : undefined} data-status={stock.status}>
    <span className="stock-dot" aria-hidden />{t(stock.status)}
    {stock.leadTimeDays && <span> · {stock.leadTimeDays.join('–')} {t('businessDays')}</span>}
  </span>
}

export function Price({ product, qty = 1, detail = false }: { product: Product; qty?: number; detail?: boolean }) {
  const { unitPrice, format } = usePricing()
  const cents = unitPrice(product, qty)
  return <strong className="price" data-testid={detail ? TID.pdpPrice : undefined} data-cents={cents}>{format(cents)}</strong>
}

export function Quantity({ qty, max, onChange, detail = false }: {
  qty: number; max: number; onChange: (qty: number) => void; detail?: boolean;
}) {
  const { t, c } = useCopy()
  return <div className="stepper">
    <button type="button" aria-label={c('qtyLess')} disabled={qty <= 1} data-testid={detail ? TID.pdpQtyDec : TID.cartLineDec} onClick={() => onChange(qty - 1)}><Minus size={16} aria-hidden /></button>
    <input type="number" aria-label={t('quantity')} min={1} max={max} inputMode="numeric"
      data-testid={detail ? TID.pdpQtyInput : TID.cartLineQty} value={qty}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => {
        const value = event.currentTarget.valueAsNumber
        if (Number.isInteger(value)) onChange(Math.min(max, Math.max(1, value)))
      }} />
    <button type="button" aria-label={c('qtyMore')} disabled={qty >= max} data-testid={detail ? TID.pdpQtyInc : TID.cartLineInc} onClick={() => onChange(qty + 1)}><Plus size={16} aria-hidden /></button>
  </div>
}

export function Modal({ open, onOpenChange, title, children, className = '', id, returnFocus, containerId = 'c03-root' }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode;
  className?: string; id?: string; returnFocus?: RefObject<HTMLElement | null>; containerId?: string;
}) {
  const { c } = useCopy()
  const opener = useRef<HTMLElement | null>(null)
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal container={typeof document === 'undefined' ? undefined : document.getElementById(containerId)}>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content id={id} className={`dialog ${className}`} aria-describedby={undefined}
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            const target = returnFocus?.current ?? opener.current
            if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true })
            else document.getElementById('c03-main')?.focus({ preventScroll: true })
          }}>
          <div className="section-head"><Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label={c('close')}><X size={20} aria-hidden /></Dialog.Close></div>
          {children}
        </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
