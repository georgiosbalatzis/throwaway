import { Suspense } from 'react'
import { Listing } from '@/concepts/01/Listing'
import { Loading } from '@/concepts/01/ui'

export default function Page() {
  return <Suspense fallback={<Loading />}><Listing /></Suspense>
}
