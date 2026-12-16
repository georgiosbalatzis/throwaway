import { CONCEPT_IDS, type ConceptId } from '../config/concepts'
import { EMPTY_CHECKOUT, type CheckoutDraft } from '../domain/checkout'
import type { Cart } from '../domain/cart'
import type { Order, Quote } from '../domain/orders'
import type { Country, VatMode, VehicleId } from '../domain/types'
import { DEMO_PRO_ACCOUNT, type SavedList } from '../data/pro-account'
import { applyPreviewSeed } from './preview-seed'

interface DemoState {
  cart: Cart
  wishlist: string[]
  auth: boolean
  pricing: { vatMode: VatMode; country: Country }
  vehicle: VehicleId | null
  orders: Order[]
  quotes: Quote[]
  lists: SavedList[]
  checkout: CheckoutDraft
}

const defaults: DemoState = {
  cart: [], wishlist: [], auth: false, pricing: { vatMode: 'incl', country: 'GR' },
  vehicle: null, orders: [], quotes: [], lists: DEMO_PRO_ACCOUNT.savedLists, checkout: EMPTY_CHECKOUT,
}
type Slice = keyof DemoState
const slices = Object.keys(defaults) as Slice[]
const resetEvent = 'motora-lab:reset'

export function isPreview() {
  return typeof window !== 'undefined' && (window.self !== window.top || new URLSearchParams(window.location.search).get('preview') === '1')
}

function storage(usePreview: boolean) {
  return usePreview ? window.sessionStorage : window.localStorage
}

function key(id: ConceptId, slice: Slice, preview: boolean) {
  return `motora-lab:${preview ? 'preview' : 'v1'}:${id}:${slice}`
}

function safeCheckout(draft: CheckoutDraft): CheckoutDraft {
  // Persist controls only. Contact details remain in memory for the current simulated checkout.
  return { ...EMPTY_CHECKOUT, country: draft.country, invoice: draft.invoice, paymentMethod: draft.paymentMethod }
}

export function resetDemo(id: ConceptId, preview = isPreview()) {
  if (typeof window === 'undefined') return
  try {
    for (const slice of slices) storage(preview).removeItem(key(id, slice, preview))
  } catch { /* The in-memory store still resets. */ }
  window.dispatchEvent(new CustomEvent(resetEvent, { detail: { id, preview } }))
}

export function resetAllDemos() {
  for (const id of CONCEPT_IDS) resetDemo(id)
}

export function createConceptStore(id: ConceptId) {
  let snapshot = defaults
  let preview: boolean | undefined
  let stop: (() => void) | undefined
  const listeners = new Set<() => void>()

  function publish(next: DemoState) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function read<K extends Slice>(slice: K, mode: boolean): DemoState[K] {
    try {
      const raw = storage(mode).getItem(key(id, slice, mode))
      if (raw !== null) {
        const value = JSON.parse(raw) as DemoState[K]
        return slice === 'checkout' ? safeCheckout(value as CheckoutDraft) as DemoState[K] : value
      }
    } catch { /* Use the default when storage is inaccessible or malformed. */ }
    return defaults[slice]
  }

  function refreshMode() {
    const mode = preview === true || isPreview()
    if (mode === preview) return
    preview = mode
    if (mode) applyPreviewSeed(id)
    publish(Object.fromEntries(slices.map((slice) => [slice, read(slice, mode)])) as unknown as DemoState)
  }

  function attach() {
    function onStorage(event: StorageEvent) {
      if (preview === undefined) return
      try { if (event.storageArea !== storage(preview)) return } catch { return }
      const mode = preview
      const changed = slices.find((slice) => event.key === key(id, slice, mode))
      if (changed) {
        if (changed === 'checkout' && event.newValue !== null) {
          const controls = read('checkout', mode)
          publish({ ...snapshot, checkout: { ...snapshot.checkout, country: controls.country, invoice: controls.invoice, paymentMethod: controls.paymentMethod } })
        } else publish({ ...snapshot, [changed]: read(changed, mode) })
      } else if (event.key === null) publish(defaults)
    }
    function onReset(event: Event) {
      const detail = (event as CustomEvent<{ id: ConceptId; preview: boolean }>).detail
      if (detail.id === id && detail.preview === preview) publish(defaults)
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener(resetEvent, onReset)
    window.addEventListener('popstate', refreshMode)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(resetEvent, onReset)
      window.removeEventListener('popstate', refreshMode)
    }
  }

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => defaults,
    refreshMode,
    isPreview: () => preview ?? true,
    subscribe(listener: () => void) {
      listeners.add(listener)
      refreshMode()
      stop ??= attach()
      return () => {
        listeners.delete(listener)
        if (!listeners.size) {
          stop?.()
          stop = undefined
        }
      }
    },
    update(change: (state: DemoState) => Partial<DemoState>) {
      refreshMode()
      const mode = preview!
      const patch = change(snapshot)
      for (const slice of slices) {
        const value = patch[slice]
        if (value === undefined || value === snapshot[slice]) continue
        try {
          const payload = slice === 'checkout' ? safeCheckout(value as CheckoutDraft) : value
          storage(mode).setItem(key(id, slice, mode), JSON.stringify(payload))
        } catch { /* Continue in memory when persistence fails. */ }
      }
      publish({ ...snapshot, ...patch })
    },
  }
}
