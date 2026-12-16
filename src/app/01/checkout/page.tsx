import { Suspense } from 'react'
import { Checkout } from '@/concepts/01/Checkout'
import { Loading } from '@/concepts/01/ui'

export default function Page() {
  return <Suspense fallback={<Loading />}><Checkout /></Suspense>
}
