import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY } from '@/shared/i18n'
import { LocaleProvider } from '@/shared/i18n/LocaleProvider'
import './globals.css'

export const metadata: Metadata = { title: `${BRAND.name} Design Lab`, robots: { index: false, follow: false } }

const restoreDocumentLanguage = `try {
  var language = localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});
  if (language === 'el' || language === 'en') document.documentElement.lang = language;
} catch {}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={DEFAULT_LOCALE} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreDocumentLanguage }} /></head>
      <body><LocaleProvider>{children}</LocaleProvider></body>
    </html>
  )
}
