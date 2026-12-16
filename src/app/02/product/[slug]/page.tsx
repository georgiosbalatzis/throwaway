import { ProductDetail } from '@/concepts/02/ProductDetail'

export { allProductSlugs as generateStaticParams } from '@/shared/data/catalog'
export const dynamicParams = false

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ProductDetail slug={slug} />
}
