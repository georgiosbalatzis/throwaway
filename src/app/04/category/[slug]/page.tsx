import { ALL_CATEGORIES } from '@/shared/data/categories'

export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = ALL_CATEGORIES.find((entry) => entry.slug === slug)
  return <main><h1>{category?.name.el ?? 'Κατηγορία'}</h1></main>
}
