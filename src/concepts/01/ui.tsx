'use client'

import Link from 'next/link'
import { ArrowRight, Check, Minus, Plus } from 'lucide-react'
import { useId, useState, type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useCart, useVehicle } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import type { Product } from '@/shared/domain/types'
import { translate, type CopyKey } from './copy'

export const routes = conceptRoutes('01')

export function useCopy() {
  const { locale, t, setLocale } = useLocale()
  return { locale, t, setLocale, c: (key: CopyKey) => translate(locale, key) }
}

export function Wordmark() {
  return <Link className="wordmark" href={routes.home}>
    <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
      <path d="M2 2h32v32H2zM9 10v16m6-10v10m6-16v16m6-10v10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M21 2h13v6H21z" fill="#FFB800" />
    </svg>
    {BRAND.name}
  </Link>
}

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  const { c } = useCopy()
  return <header className="page-heading">
    <nav className="breadcrumb" aria-label={c('catalog')}><Link href={routes.home}>{c('home')}</Link><span aria-hidden="true">/</span><span>{title}</span></nav>
    <h1>{title}</h1>{children}
  </header>
}

export function Empty({ children, testId }: { children: ReactNode; testId?: string }) {
  const { c } = useCopy()
  return <section className="empty-sheet" data-testid={testId}><h2>{children}</h2><Link className="btn btn-primary" href={routes.home}>{c('continue')} <ArrowRight size={17} /></Link></section>
}

export function Loading() {
  const { c } = useCopy()
  return <div className="container content"><p className="loading-sheet" role="status">{c('loading')}</p></div>
}

export function VehicleCurrent({ onClear }: { onClear?: () => void }) {
  const { c } = useCopy()
  const { vehicleId, clearVehicle } = useVehicle()
  const current = VEHICLE_APPLICATIONS.find((entry) => entry.engineId === vehicleId)
  if (!current) return null
  return <div className="vehicle-current"><span data-testid={TID.vehicleCurrent}><b>{current.make} {current.model}</b> · {current.label} ({current.years.join('–')})</span><button type="button" className="text-button" data-testid={TID.vehicleClear} onClick={() => { clearVehicle(); onClear?.() }}>{c('clearVehicle')}</button></div>
}

export function Stock({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { t } = useCopy()
  const { status, leadTimeDays } = product.stock
  return <span className="stock" data-testid={detail ? TID.pdpStock : undefined} data-status={status}>
    <i aria-hidden="true" />{t(status)}{leadTimeDays && <> · {leadTimeDays.join('–')} {t('businessDays')}</>}
  </span>
}

export function Quantity({ value, max, onChange, kind }: { value: number; max: number; onChange: (value: number) => void; kind: 'pdp' | 'cart' | 'row' }) {
  const { t, c } = useCopy()
  const ids = kind === 'pdp' ? [TID.pdpQtyDec, TID.pdpQtyInput, TID.pdpQtyInc] : kind === 'cart' ? [TID.cartLineDec, TID.cartLineQty, TID.cartLineInc] : []
  const [edit, setEdit] = useState<{ value: number; text: string } | null>(null)
  return <span className="quantity">
    <button type="button" data-testid={ids[0]} aria-label={c('dec')} disabled={value <= 1} onClick={() => { setEdit(null); onChange(value - 1) }}><Minus size={16} /></button>
    <input type="number" aria-label={t('quantity')} inputMode="numeric" min={1} max={Math.max(1, max)} disabled={max < 1} data-testid={ids[1]}
      value={edit?.value === value ? edit.text : value} onBlur={() => setEdit(null)} onChange={(event) => {
        const input = event.currentTarget.value
        const qty = Number(input)
        if (!input || !Number.isSafeInteger(qty) || qty < 1) { setEdit({ value, text: input }); return }
        setEdit(null)
        onChange(Math.min(max, qty))
      }} />
    <button type="button" data-testid={ids[2]} aria-label={c('inc')} disabled={value >= max} onClick={() => { setEdit(null); onChange(value + 1) }}><Plus size={16} /></button>
  </span>
}

export function useCartFeedback() {
  const cart = useCart()
  const { c } = useCopy()
  type Notice = CopyKey | ((translate: typeof c) => string)
  const [notice, setNotice] = useState<{ message?: Notice; id: number }>({ id: 0 })
  const feedback = { text: typeof notice.message === 'function' ? notice.message(c) : notice.message ? c(notice.message) : '', id: notice.id }
  function report(message?: Notice) { setNotice((previous) => ({ message, id: previous.id + 1 })) }
  return { cart, feedback, report, add: (sku: string, qty: number) => { cart.add(sku, qty); report('added') } }
}

export function Feedback({ text, id }: { text: string; id: number }) {
  return <div role="status" className="feedback">{text && <span key={id}><Check size={16} aria-hidden="true" />{text}</span>}</div>
}

export function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: ReactNode }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}{error && <span className="field-error" id={`${id}-error`}>{error}</span>}</div>
}

export function Dialog({ trigger, title, children, drawer, testId }: { trigger: (open: (event: MouseEvent<HTMLButtonElement>) => void, id: string) => ReactNode; title: string; children: (close: () => void) => ReactNode; drawer?: boolean; testId?: string }) {
  const { c } = useCopy()
  const id = useId()
  const dialog = () => document.getElementById(id) as HTMLDialogElement | null
  const close = () => dialog()?.close()
  function open(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true })
    dialog()?.showModal()
  }
  return <>
    {trigger(open, id)}
    <dialog id={id} aria-labelledby={`${id}-title`} className={drawer ? 'dialog drawer' : 'dialog'} data-testid={testId} onKeyDown={cycleDialogFocus}>
      <div className="dialog-heading"><h2 id={`${id}-title`}>{title}</h2><button className="btn" type="button" onClick={close}>{c('close')}</button></div>
      {children(close)}
    </dialog>
  </>
}

export function cycleDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, summary, [tabindex]',
  )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.checkVisibility({ checkVisibilityCSS: true }))
  const first = items[0]
  const last = items.at(-1)
  if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
    event.preventDefault()
    const next = event.shiftKey ? last : first
    next?.focus()
  }
}

export function ButtonLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={`btn ${className ?? ''}`} {...props} />
}

export function PartDrawing({ code }: { code: string }) {
  return <svg viewBox="0 0 64 54" width="64" height="54" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    {code === '10' && <><path d="M12 16l12-9h29v11l-5 5v25H12zM24 7V2h15v5M16 21l11-8h14v4l-10 8H16zM21 32h19v10H21z" /><path d="M52 6h6v10h-5" /></>}
    {code === '20' && <><ellipse cx="32" cy="12" rx="18" ry="8" /><ellipse cx="32" cy="12" rx="5" ry="3" /><path d="M14 12v30c0 12 36 12 36 0V12M20 20v23m6-21v24m6-23v24m6-25v24m6-26v23" /></>}
    {code === '30' && <path d="M7 17h50v31H7zM7 24h50M13 17v-6h10v6m18 0v-6h10v6M15 35h10m-5-5v10m19-5h10M4 48h56" />}
    {code === '40' && <><path d="M18 45A15 15 0 0 1 11 18l29-10a11 11 0 0 1 11 18L32 44a15 15 0 0 1-14 1Z" /><circle cx="23" cy="31" r="9" /><circle cx="44" cy="18" r="6" /><path d="m8 24 6 3M14 43l4-5m13 7-3-7M38 10l2 5m12-2-5 3" /></>}
    {code === '50' && <path d="M13 20l19-9 19 9v24l-19 8-19-8zm0 0 19 9 19-9M32 29v23M22 16l19 9v10m-23 0 9 4" />}
  </svg>
}
