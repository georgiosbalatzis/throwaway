import { Listing } from '@/concepts/01/Listing'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <Listing slug={slug} />
}
