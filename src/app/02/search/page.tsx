'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useLocale } from '@/shared/i18n/LocaleProvider'

function SearchQuery() {
  const query = useSearchParams().get('q')
  return query ? <p>{query}</p> : null
}

export default function Page() {
  const { t } = useLocale()
  return (
    <main>
      <h1>{t('search')}</h1>
      <Suspense fallback={null}><SearchQuery /></Suspense>
    </main>
  )
}
