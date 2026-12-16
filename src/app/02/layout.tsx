import type { ReactNode } from 'react'
import { Commissioner, Manrope } from 'next/font/google'
import { ConceptStateProvider } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'
import { DeliveryProvider } from '@/concepts/02/Delivery'
import { Storefront } from '@/concepts/02/Storefront'
import '@/concepts/02/premium.css'

const display = Commissioner({ subsets: ['greek', 'latin'], variable: '--c02-display' })
const text = Manrope({ subsets: ['greek', 'latin'], variable: '--c02-text' })

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ConceptStateProvider conceptId="02">
      <div className={`c02 ${display.variable} ${text.variable}`}>
        <DeliveryProvider><Storefront>{children}</Storefront></DeliveryProvider>
      </div>
      <LabBar />
    </ConceptStateProvider>
  )
}
