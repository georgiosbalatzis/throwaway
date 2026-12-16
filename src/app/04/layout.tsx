import type { Metadata } from 'next'
import { Fira_Sans, Fira_Sans_Extra_Condensed } from 'next/font/google'
import type { ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { ConceptStateProvider } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'
import { Footer, Header } from '@/concepts/04/Shell'
import { ShipProvider } from '@/concepts/04/hooks'
import '@/concepts/04/c04.css'

const display = Fira_Sans_Extra_Condensed({
  subsets: ['greek', 'latin'], weight: ['600', '800', '900'], style: ['italic', 'normal'], variable: '--font-display', display: 'swap',
})
const text = Fira_Sans({
  subsets: ['greek', 'latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-text', display: 'swap', preload: false,
})

export const metadata: Metadata = { title: `${BRAND.name} — Racing DNA` }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`c04 ${display.variable} ${text.variable}`}>
      <ConceptStateProvider conceptId="04">
        <ShipProvider>
          <Header />
          <main id="c4-main" tabIndex={-1}>{children}</main>
          <Footer />
          <div className="c4-lab-dock"><LabBar /></div>
        </ShipProvider>
      </ConceptStateProvider>
    </div>
  )
}
