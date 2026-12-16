import type { ReactNode } from 'react'
import { Inter, JetBrains_Mono, Roboto_Condensed } from 'next/font/google'
import { ConceptStateProvider } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'
import { Storefront } from '@/concepts/01/Storefront'
import '@/concepts/01/precision.css'

const display = Roboto_Condensed({ subsets: ['greek', 'latin'], variable: '--c01-display' })
const text = Inter({ subsets: ['greek', 'latin'], variable: '--c01-text' })
const mono = JetBrains_Mono({ subsets: ['greek', 'latin'], variable: '--c01-mono', preload: false })

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ConceptStateProvider conceptId="01">
      <div className={`c01 ${display.variable} ${text.variable} ${mono.variable}`}>
        <Storefront>{children}</Storefront>
      </div>
      <LabBar />
    </ConceptStateProvider>
  )
}
