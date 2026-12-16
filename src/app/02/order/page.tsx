'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useLocale } from '@/shared/i18n/LocaleProvider'

function OrderReference() {
  const orderId = useSearchParams().get('id')
  return orderId ? <p>{orderId}</p> : null
}

export default function Page() {
  const { locale } = useLocale()
  return (
    <main>
      <h1>{locale === 'el' ? 'Παραγγελία' : 'Order'}</h1>
      <Suspense fallback={null}><OrderReference /></Suspense>
    </main>
  )
}
