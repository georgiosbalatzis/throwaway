import { Suspense } from 'react'
import { Account } from '@/concepts/01/Workshop'
import { Loading } from '@/concepts/01/ui'

export default function Page() {
  return <Suspense fallback={<Loading />}><Account /></Suspense>
}
