'use client'

import { useLocale } from '@/shared/i18n/LocaleProvider'

export default function Page() {
  const { locale } = useLocale()
  return <main><h1>{locale === 'el' ? 'Πρωτότυπο 02 υπό ανάπτυξη' : 'Prototype 02 under construction'}</h1></main>
}
