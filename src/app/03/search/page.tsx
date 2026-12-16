import { Suspense } from 'react'
import { Listing } from '@/concepts/03/Products'
import { Loading } from '@/concepts/03/common'

export default function Page() {
  return <Suspense fallback={<Loading />}><Listing /></Suspense>
}
