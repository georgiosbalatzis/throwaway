import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from '@/shared/i18n'
import { LocaleProvider } from '@/shared/i18n/LocaleProvider'
import './globals.css'

export const metadata: Metadata = { title: `${BRAND.name} Design Lab`, robots: { index: false, follow: false } }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value
  const locale = isLocale(value) ? value : DEFAULT_LOCALE
  return <html lang={locale}><body><LocaleProvider locale={locale}>{children}</LocaleProvider></body></html>
}
