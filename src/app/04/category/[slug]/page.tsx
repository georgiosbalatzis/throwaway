import { ListingView } from '@/concepts/04/Listing'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ListingView key={slug} slug={slug} />
}
