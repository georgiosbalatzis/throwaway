import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createConceptStore, resetAllDemos, resetDemo } from '../../src/shared/state/store'
import { TEST_FIXTURES as fixtures } from '../../src/shared/testing/fixtures'

function memoryStorage() {
  const entries = new Map<string, string>()
  return { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => entries.set(key, value), removeItem: (key: string) => entries.delete(key) }
}

function fakeWindow() {
  const window = Object.assign(new EventTarget(), {
    location: { search: '' },
    localStorage: memoryStorage(),
    sessionStorage: memoryStorage(),
  })
  return Object.assign(window, { self: window, top: window as EventTarget })
}

let browser: ReturnType<typeof fakeWindow>
beforeEach(() => {
  browser = fakeWindow()
  vi.stubGlobal('window', browser)
})
afterEach(() => vi.unstubAllGlobals())

const line = { sku: fixtures.inStock.sku, qty: 2 }

describe('concept state', () => {
  it('hydrates persistently and isolates concept IDs', () => {
    const initial = createConceptStore('03')
    const stopInitial = initial.subscribe(() => {})
    initial.update(() => ({ cart: [line] }))
    stopInitial()
    const reloaded = createConceptStore('03')
    const other = createConceptStore('04')
    expect(reloaded.getServerSnapshot().cart).toEqual([])
    const stopReloaded = reloaded.subscribe(() => {})
    const stopOther = other.subscribe(() => {})
    expect(reloaded.getSnapshot().cart).toEqual([line])
    expect(other.getSnapshot().cart).toEqual([])
    resetAllDemos()
    expect(reloaded.getSnapshot().cart).toEqual([])
    stopReloaded()
    stopOther()
  })

  it('keeps preview updates in session storage through navigation and reset', () => {
    const regular = createConceptStore('03')
    regular.update(() => ({ cart: [line] }))
    browser.location.search = '?preview=1'
    const preview = createConceptStore('03')
    const unsubscribe = preview.subscribe(() => {})
    expect(preview.getSnapshot().cart).toEqual([])
    preview.update(() => ({ cart: [{ ...line, qty: 3 }] }))
    browser.location.search = ''
    preview.refreshMode()
    expect(preview.isPreview()).toBe(true)
    expect(JSON.parse(browser.sessionStorage.getItem('motora-lab:preview:03:cart')!)).toEqual([{ ...line, qty: 3 }])
    expect(JSON.parse(browser.localStorage.getItem('motora-lab:v1:03:cart')!)).toEqual([line])
    resetDemo('03', true)
    expect(preview.getSnapshot().cart).toEqual([])
    unsubscribe()
  })

  it('uses preview storage in an iframe and persists only checkout controls', () => {
    browser.top = new EventTarget()
    const store = createConceptStore('03')
    store.update(({ checkout }) => ({ checkout: { ...checkout, ...fixtures.checkout, invoice: true } }))
    const persisted = JSON.parse(browser.sessionStorage.getItem('motora-lab:preview:03:checkout')!)
    expect(persisted).toMatchObject({ firstName: '', email: '', invoice: true })
    expect(store.getSnapshot().checkout.email).toBe(fixtures.checkout.email)
    expect(browser.localStorage.getItem('motora-lab:v1:03:checkout')).toBeNull()
  })
})
