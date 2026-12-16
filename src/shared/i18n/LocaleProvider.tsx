'use client'

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { COMMERCE, DEFAULT_LOCALE, isLocale, LOCALE_STORAGE_KEY, type CommerceTerm, type Locale } from './index'

interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: CommerceTerm) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

const localeChange = 'motora-lab:locale-change'
let sessionLocale: Locale | undefined

function getLocale() {
  if (sessionLocale) return sessionLocale
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch { /* Storage may be disabled. */ }
  return DEFAULT_LOCALE
}

function setLocale(next: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    sessionLocale = undefined
  } catch {
    sessionLocale = next
  }
  window.dispatchEvent(new Event(localeChange))
}

function subscribe(listener: () => void) {
  window.addEventListener(localeChange, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(localeChange, listener)
    window.removeEventListener('storage', listener)
  }
}

const getServerLocale = () => DEFAULT_LOCALE

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getLocale, getServerLocale)
  useEffect(() => { document.documentElement.lang = getLocale() }, [locale])
  const value = useMemo(() => ({ locale, setLocale, t: (key: CommerceTerm) => COMMERCE[key][locale] }), [locale])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const value = useContext(LocaleContext)
  if (!value) throw new Error('useLocale requires LocaleProvider')
  return value
}
