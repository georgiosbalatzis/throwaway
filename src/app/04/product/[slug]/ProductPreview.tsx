'use client'

import Image from 'next/image'
import { useProductBySlug } from '@/shared/data/useProductBySlug'
import { useLocale } from '@/shared/i18n/LocaleProvider'

export default function ProductPreview({ slug }: { slug: string }) {
  const product = useProductBySlug(slug)
  const { locale } = useLocale()
  if (!product) return <main><h1>{locale === 'el' ? 'Προϊόν' : 'Product'}</h1></main>

  return (
    <main>
      <h1>{product.title[locale]}</h1>
      <Image src={product.images[0]} alt={product.title[locale]} width={1200} height={1200}
        style={{ width: 'min(100%, 24rem)', height: 'auto' }} />
    </main>
  )
}
