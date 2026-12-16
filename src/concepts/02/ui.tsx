'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { assetPath } from '@/shared/config/paths'
import { usePriceDisplay, usePricing } from '@/shared/state'
import { TID, conceptRoutes } from '@/shared/testing/contract'
import type { Product } from '@/shared/domain/types'
import { alt, useCopy } from './copy'

export const routes = conceptRoutes('02')

export function Photo({ name, sizes, priority = false, decorative = false }: {
  name: string; sizes: string; priority?: boolean; decorative?: boolean
}) {
  const { locale } = useCopy()
  return <Image src={assetPath(`/images/concepts/02/${name}.webp`)} alt={decorative ? '' : alt[name]?.[locale] ?? ''} fill sizes={sizes} preload={priority} fetchPriority={priority ? 'high' : undefined} />
}

export function Page({ title, children, className = '' }: { title: string; children?: ReactNode; className?: string }) {
  return <div className={`frame page ${className}`}><h1>{title}</h1>{children}</div>
}

export function ActionLink({ href, children, testId }: { href: string; children: ReactNode; testId?: string }) {
  return <Link className="button primary" href={href} data-testid={testId}>{children}</Link>
}

export function Modal({ title, onClose, children, className = '', testId, nonModal = false }: {
  title: string; onClose: () => void; children: ReactNode; className?: string; testId?: string; nonModal?: boolean
}) {
  const { c } = useCopy()
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    if (nonModal) dialog?.show()
    else dialog?.showModal()
    dialog?.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => {
      const restore = !nonModal || dialog?.contains(document.activeElement)
      if (dialog?.open) dialog.close()
      if (restore && previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [nonModal])
  useEffect(() => {
    if (!nonModal) return
    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector(':modal')) onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [nonModal, onClose])
  return (
    <dialog ref={ref} className={`modal ${className}`} aria-labelledby={id} onKeyDown={(event) => {
      if (nonModal || event.key !== 'Tab') return
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
      )).filter((control) => !control.matches(':disabled') && control.getClientRects().length > 0)
      const boundary = event.shiftKey ? controls[0] : controls.at(-1)
      if (event.target === boundary) {
        event.preventDefault()
        const next = event.shiftKey ? controls.at(-1) : controls[0]
        next?.focus()
      }
    }} onCancel={(event) => {
      event.preventDefault()
      onClose()
    }} data-testid={testId}>
      <div className="modal-head">
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon" aria-label={c('close')} onClick={onClose}><X aria-hidden="true" strokeWidth={1.5} /></button>
      </div>
      {children}
    </dialog>
  )
}

export function VatToggle() {
  const { t } = useCopy()
  const { vatMode, toggleVatMode } = usePriceDisplay()
  return <button type="button" className="vat-toggle" data-testid={TID.vatToggle} data-mode={vatMode} onClick={toggleVatMode}>{t(vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</button>
}

export function Price({ cents, testId }: { cents: number; testId?: string }) {
  const price = usePricing()
  return <span className="money" data-testid={testId} data-cents={cents}>{price.format(cents)}</span>
}

export function ProductCard({ product, favorite = false, children, sizes = 'auto, (max-width: 760px) 43vw, (min-width: 1742px) 487px, 28vw' }: { product: Product; favorite?: boolean; children?: ReactNode; sizes?: string }) {
  const { locale, t } = useCopy()
  const pricing = usePricing()
  return (
    <article className="product-card" data-testid={favorite ? TID.favoriteItem : TID.productCard} data-sku={product.sku}>
      <Link href={routes.product(product.slug)} data-testid={TID.productCardLink}>
        <div className="plate card-image">
          <Image src={product.images[0]} alt="" fill sizes={sizes} />
        </div>
        <p className="product-brand">{product.brand}</p>
        <h3>{product.title[locale]}</h3>
        <p className="price-line">
          <Price cents={pricing.unitPrice(product)} />
          <small>{product.packaging[locale]} · {t(pricing.context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</small>
        </p>
      </Link>
      {children}
    </article>
  )
}

type QuantityIds = { input: string; inc: string; dec: string }

export function Quantity({ value, max, onChange, ids }: {
  value: number; max: number; onChange: (value: number) => void; ids: QuantityIds
}) {
  const { c, t } = useCopy()
  const [blank, setBlank] = useState(false)
  function change(next: number) {
    setBlank(false)
    onChange(next)
  }
  return <div className="quantity">
    <button type="button" aria-label={c('decrease')} data-testid={ids.dec} disabled={value <= 1} onClick={() => change(value - 1)}><Minus size={16} aria-hidden="true" /></button>
    <input type="number" min={1} max={Math.max(1, max)} aria-label={t('quantity')} value={blank ? '' : value} onBlur={() => setBlank(false)}
      data-testid={ids.input} onChange={(event) => {
        const next = event.target.valueAsNumber
        if (event.target.value === '') setBlank(true)
        else if (Number.isSafeInteger(next) && next >= 1) change(Math.min(next, Math.max(1, max)))
      }} />
    <button type="button" aria-label={c('increase')} data-testid={ids.inc} disabled={value >= max} onClick={() => change(value + 1)}><Plus size={16} aria-hidden="true" /></button>
  </div>
}
