import type { ImageLoaderProps } from 'next/image'
import { assetPath } from './shared/config/paths'
import variants from './image-variants.json'

const widthsByPath: Readonly<Record<string, readonly number[]>> = variants
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export default function imageLoader({ src, width }: ImageLoaderProps) {
  const pathname = src.split(/[?#]/, 1)[0]
  const suffix = src.slice(pathname.length)
  const path = basePath && pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname
  if (!path.startsWith('/images/')) return src
  const widths = widthsByPath[path]
  if (!widths) return src

  const size = widths.find((candidate) => candidate >= width)
  return assetPath((size ? path.replace(/\.webp$/, `-w${size}.webp`) : path) + suffix)
}
