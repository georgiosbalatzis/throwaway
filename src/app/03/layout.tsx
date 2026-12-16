import type { ReactNode } from 'react'
import { Roboto, Saira_Semi_Condensed } from 'next/font/google'
import { ConceptStateProvider } from '@/shared/state'
import { Store } from '@/concepts/03/Store'
import '@/concepts/03/store.css'

const text = Roboto({ subsets: ['greek', 'latin'], variable: '--c03-text' })
const display = Saira_Semi_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--c03-display' })

export default function Layout({ children }: { children: ReactNode }) {
  return <ConceptStateProvider conceptId="03">
    <div id="c03-root" className={`c03 ${text.variable} ${display.variable}`}><Store>{children}</Store></div>
  </ConceptStateProvider>
}
