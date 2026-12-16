'use client'

import { useLocale } from '@/shared/i18n/LocaleProvider'

export default function Page() {
  const { locale } = useLocale()
  return <main><h1>{locale === 'el' ? 'Πρωτότυπο 03 υπό ανάπτυξη' : 'Prototype 03 under construction'}</h1></main>
}
