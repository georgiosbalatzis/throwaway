import { Listing } from '@/concepts/02/Listing'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <Listing key={slug} slug={slug} />
}
