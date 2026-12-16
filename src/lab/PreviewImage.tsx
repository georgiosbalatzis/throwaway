'use client'

import { useEffect, useRef, useState } from 'react'
import { assetPath } from '@/shared/config/paths'
import styles from './lab.module.css'

/** A generated image from public/lab. A missing file shows an honest message, never a mock. */
export function PreviewImage({ path, alt, missing, className, width, height }: {
  path: string; alt: string; missing: string; className?: string; width?: number; height?: number
}) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const image = ref.current
    if (image?.complete && image.naturalWidth === 0) setFailed(true)
  }, [path])
  if (failed) return <div className={`${styles.missing} ${className ?? ''}`} role="img" aria-label={missing}><span>{missing}</span></div>
  // eslint-disable-next-line @next/next/no-img-element -- static export with generated previews
  return <img ref={ref} className={className} src={assetPath(path)} alt={alt} width={width} height={height}
    loading="lazy" decoding="async" onError={() => setFailed(true)} />
}
