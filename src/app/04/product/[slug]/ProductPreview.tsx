'use client'

import { Pdp } from '@/concepts/04/Pdp'

export default function ProductPreview({ slug }: { slug: string }) {
  return <Pdp slug={slug} />
}
