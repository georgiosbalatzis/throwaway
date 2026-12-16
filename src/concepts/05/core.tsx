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
  sort: 'M8 4v16m0 0-3-3m3 3 3-3M16 20V4m0 0-3 3m3-3 3 3',
  upload: 'M12 16V4m0 0-4 4m4-4 4 4M4 16v4h16v-4',
  droplet: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z',
  cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9',
  filter: 'M4 5h16M6 10h12M8 15h8M10 20h4',
  battery: 'M3 8h15v10H3zM7 8V5h3v3m4 0V5h3v3M8 13h4m-2-2v4',
  belt: 'M7 6h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 6ZM9 10h6v2H9z',
  wrench: 'M14.7 6.3a4 4 0 0 0 5 5L10 21l-3-3L17 8.3M14.7 6.3a4 4 0 0 1 3-3l-2 3 1 1 3-2',
} as const

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

export const categoryIcons: Record<string, keyof typeof icons> = {
  'engine-oils': 'droplet', 'transmission-oils': 'cog', fluids: 'flask', filters: 'filter', batteries: 'battery', belts: 'belt', workshop: 'wrench',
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
  return <Image src={product.images[index] ?? product.images[0]} alt={decorative ? '' : product.title[locale]} width={800} height={800} data-testid={testId} sizes={sizes} preload={priority} fetchPriority={priority ? 'high' : undefined} />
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
