import { Suspense } from 'react'
import { Confirmation } from '@/concepts/01/Checkout'
import { Loading } from '@/concepts/01/ui'

export default function Page() {
  return <Suspense fallback={<Loading />}><Confirmation /></Suspense>
}
