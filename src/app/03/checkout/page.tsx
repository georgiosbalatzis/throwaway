import { Suspense } from 'react'
import { Checkout } from '@/concepts/03/Commerce'
import { Loading } from '@/concepts/03/common'

export default function Page() {
  return <Suspense fallback={<Loading />}><Checkout /></Suspense>
}
