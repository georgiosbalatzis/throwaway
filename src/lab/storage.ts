'use client'

import { useSyncExternalStore } from 'react'

/** Tiny localStorage-backed external store with a stable snapshot per raw string. */
export function createJsonStore<T>(key: string, fallback: T, normalise: (value: unknown) => T = (value) => value as T) {
  const event = `${key}:change`
  let raw: string | null | undefined
  let snapshot = fallback

  function read() {
    let next: string | null = null
    try { next = window.localStorage.getItem(key) } catch { /* Storage may be disabled. */ }
    if (next !== raw) {
      raw = next
      try { snapshot = next === null ? fallback : normalise(JSON.parse(next)) } catch { snapshot = fallback }
    }
    return snapshot
  }

  function write(value: T) {
    snapshot = value
    try {
      raw = JSON.stringify(value)
      window.localStorage.setItem(key, raw)
    } catch { /* Keep the in-memory value when persistence fails. */ }
    window.dispatchEvent(new Event(event))
  }

  function subscribe(listener: () => void) {
    window.addEventListener(event, listener)
    window.addEventListener('storage', listener)
    return () => { window.removeEventListener(event, listener); window.removeEventListener('storage', listener) }
  }

  return {
    get: read,
    set: write,
    update: (change: (current: T) => T) => write(change(read())),
    use: () => useSyncExternalStore(subscribe, read, () => fallback),
  }
}
