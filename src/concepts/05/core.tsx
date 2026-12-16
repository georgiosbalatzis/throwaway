'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useId, useState, type ReactNode } from 'react'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { VEHICLE_APPLICATIONS, VEHICLES } from '@/shared/data/vehicles'
import { useConceptPreview, useVehicle } from '@/shared/state'
import type { Product } from '@/shared/domain/types'
import { phrase } from './copy'

export const routes = conceptRoutes('05')
export function useCopy() {
  const values = useLocale()
  return { ...values, w: (key: Parameters<typeof phrase>[1]) => phrase(values.locale, key) }
}

export function previewHref(href: string, preview: boolean) {
  if (!preview) return href
  const [url, hash] = href.split('#', 2)
  return `${url}${url.includes('?') ? '&' : '?'}preview=1${hash ? '#' + hash : ''}`
}

export function StoreLink({ href, ...props }: Omit<React.ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const preview = useConceptPreview()
  return <Link href={previewHref(href, preview)} {...props} />
}

const icons = {
  cart: 'M2 3h3l3 13h11l3-9H6M9 21h.01M18 21h.01',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  search: 'm21 21-4-4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  account: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7z',
  close: 'm6 6 12 12M18 6 6 18',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
} as const

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

export function Breadcrumb({ current, parent }: { current: string; parent?: { href: string; label: string } }) {
  const { w } = useCopy()
  return <nav className="trail" aria-label={w('catalog')}><StoreLink href={routes.home}>{w('home')}</StoreLink><span aria-hidden="true">/</span>{parent && <><StoreLink href={parent.href}>{parent.label}</StoreLink><span aria-hidden="true">/</span></>}<span aria-current="page">{current}</span></nav>
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="page-title"><Breadcrumb current={title} /><h1>{title}</h1>{children}</div>
}

export function Stock({ product, detail }: { product: Product; detail?: boolean }) {
  const { t } = useCopy()
  const { status, leadTimeDays } = product.stock
  return <span className="stock-label" data-testid={detail ? TID.pdpStock : undefined} data-status={status}>
    {t(status)}{leadTimeDays && <> · {leadTimeDays.join('–')} {t('businessDays')}</>}
  </span>
}

export function Photo({ product, index = 0, priority = false, sizes, decorative = false, testId }: {
  product: Product; index?: number; priority?: boolean; sizes: string; decorative?: boolean; testId?: string
}) {
  const { locale } = useCopy()
  return <Image src={product.images[index] ?? product.images[0]} alt={decorative ? '' : product.title[locale]} width={800} height={800} data-testid={testId} sizes={sizes} priority={priority} />
}

export function Quantity({ value, max, onChange, test, label }: {
  value: number; max: number; onChange: (value: number) => void; test?: 'pdp' | 'cart'; label?: string
}) {
  const { t, w } = useCopy()
  const [draft, setDraft] = useState<string | null>(null)
  const input = test === 'pdp' ? TID.pdpQtyInput : test === 'cart' ? TID.cartLineQty : undefined
  const dec = test === 'pdp' ? TID.pdpQtyDec : test === 'cart' ? TID.cartLineDec : undefined
  const inc = test === 'pdp' ? TID.pdpQtyInc : test === 'cart' ? TID.cartLineInc : undefined
  function step(next: number) { setDraft(null); onChange(next) }
  return <div className="qty">
    <button type="button" data-testid={dec} aria-label={w('dec')} disabled={value <= 1} onClick={() => step(value - 1)}><Icon name="minus" /></button>
    <input type="number" inputMode="numeric" min={1} max={max} aria-label={label ?? t('quantity')} data-testid={input} value={draft ?? value}
      onChange={(event) => {
        const { value: raw } = event.target
        const number = Number(raw)
        setDraft(raw)
        if (Number.isInteger(number) && number >= 1 && number <= max) onChange(number)
      }}
      onBlur={() => setDraft(null)} onKeyDown={(event) => { if (event.key === 'Enter' && draft !== null) { event.preventDefault(); setDraft(null) } }} />
    <button type="button" data-testid={inc} aria-label={w('inc')} disabled={value >= max} onClick={() => step(value + 1)}><Icon name="plus" /></button>
  </div>
}

export function VehiclePicker({ browse = false, currentMarker = true, onApply, onClear }: { browse?: boolean; currentMarker?: boolean; onApply?: (id: string) => void; onClear?: () => void }) {
  const { w } = useCopy()
  const { vehicleId, setVehicle, clearVehicle } = useVehicle()
  const current = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === vehicleId)
  const [selection, setSelection] = useState<{ makeId: string; modelId: string; engineId: string } | null>(null)
  const { makeId = '', modelId = '', engineId = '' } = selection ?? current ?? {}
  const make = VEHICLES.find(({ id }) => id === makeId)
  const model = make?.models.find(({ id }) => id === modelId)
  const id = useId()
  return <div data-testid={TID.vehicleSelector} className="vehicle-picker">
    {current && <div className="vehicle-current"><strong data-testid={currentMarker ? TID.vehicleCurrent : undefined}>{[current.make, current.model, current.label].join(' · ')}</strong>
      <button type="button" className="quiet" data-testid={TID.vehicleClear} onClick={() => { clearVehicle(); setSelection(null); onClear?.() }}>{w('clearVehicle')}</button></div>}
    <div className="vehicle-fields">
      <label htmlFor={id + 'make'}>{w('make')}<select id={id + 'make'} data-testid={TID.vehicleMake} value={makeId} onChange={(e) => setSelection({ makeId: e.target.value, modelId: '', engineId: '' })}>
        <option value="">—</option>{VEHICLES.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label htmlFor={id + 'model'}>{w('model')}<select id={id + 'model'} data-testid={TID.vehicleModel} disabled={!make} value={modelId} onChange={(e) => setSelection({ makeId, modelId: e.target.value, engineId: '' })}>
        <option value="">—</option>{make?.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label htmlFor={id + 'engine'}>{w('engine')}<select id={id + 'engine'} data-testid={TID.vehicleEngine} disabled={!model} value={engineId} onChange={(e) => setSelection({ makeId, modelId, engineId: e.target.value })}>
        <option value="">—</option>{model?.engines.map((entry) => <option key={entry.id} value={entry.id}>{entry.label} ({entry.years.join('–')})</option>)}
      </select></label>
      <button type="button" className="button" data-testid={TID.vehicleApply} disabled={!engineId} onClick={() => { setVehicle(engineId); setSelection(null); onApply?.(engineId) }}>{w('applyVehicle')}</button>
    </div>
    {browse && current && <StoreLink className="text-link" href={routes.search()}>{w('browseFit')} <Icon name="arrow" /></StoreLink>}
  </div>
}
