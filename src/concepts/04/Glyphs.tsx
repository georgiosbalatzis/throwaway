import type { SVGProps } from 'react'

/** Symbol: three parallel slashes rising to the right, read as a forward arrow. */
export function LogoMark({ size = 32, ...props }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false" {...props}>
      <path d="M2 36 L11 36 L17 18 L8 18 Z" fill="currentColor" opacity=".55" />
      <path d="M14 36 L23 36 L31 12 L22 12 Z" fill="currentColor" opacity=".8" />
      <path d="M26 36 L35 36 L40 21 L40 4 Z" fill="var(--red)" />
    </svg>
  )
}

export function Slash({ className }: { className?: string }) {
  return <span className={`c4-slash ${className ?? ''}`} aria-hidden="true" />
}

export function Chevrons({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M3 3 L9 10 L3 17 L6.5 17 L12.5 10 L6.5 3 Z" fill="currentColor" />
      <path d="M10 3 L16 10 L10 17 L13.5 17 L19.5 10 L13.5 3 Z" fill="currentColor" />
    </svg>
  )
}

export function Garage({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      <path d="M2 10 L12 3 L22 10 V21 H2 Z" />
      <path d="M6 21 V13 H18 V21" />
      <path d="M6 16.5 H18" />
    </svg>
  )
}

export function Gauge({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <path d="M3 17 A9 9 0 1 1 21 17" />
      <path d="M12 14 L17 7" />
    </svg>
  )
}
