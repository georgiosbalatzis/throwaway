import { Suspense } from 'react'
import { Listing } from '@/concepts/01/Listing'
import { Loading } from '@/concepts/01/ui'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <Suspense fallback={<Loading />}><Listing slug={slug} /></Suspense>
}
