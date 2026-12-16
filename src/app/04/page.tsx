'use client'

import { useLocale } from '@/shared/i18n/LocaleProvider'

export default function Page() {
  const { locale } = useLocale()
  return <main><h1>{locale === 'el' ? 'Πρωτότυπο 04 υπό ανάπτυξη' : 'Prototype 04 under construction'}</h1></main>
}
