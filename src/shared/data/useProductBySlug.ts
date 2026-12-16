'use client'

import { useSyncExternalStore } from 'react'
import { PRODUCT_BY_SLUG } from './catalog'

const subscribe = () => () => {}
const getServerSnapshot = () => undefined

/** Look up a product after hydration, keeping the prerendered payload to the slug. */
export function useProductBySlug(slug: string) {
  return useSyncExternalStore(subscribe, () => PRODUCT_BY_SLUG.get(slug), getServerSnapshot)
}
