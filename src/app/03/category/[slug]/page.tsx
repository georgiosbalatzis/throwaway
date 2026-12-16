import { ALL_CATEGORIES } from '@/shared/data/categories'
import { Listing } from '@/concepts/03/Products'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = ALL_CATEGORIES.find((entry) => entry.slug === slug)
  return <Listing category={category} />
}
