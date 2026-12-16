import { Suspense } from 'react'
import { Confirmation } from '@/concepts/03/Commerce'
import { Loading } from '@/concepts/03/common'

export default function Page() {
  return <Suspense fallback={<Loading />}><Confirmation /></Suspense>
}
