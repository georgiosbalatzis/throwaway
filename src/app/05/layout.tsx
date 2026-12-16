import type { ReactNode } from 'react'
import { IBM_Plex_Sans } from 'next/font/google'
import { ConceptStateProvider } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'
import { DeliveryProvider } from '@/concepts/05/Delivery'
import { Shell } from '@/concepts/05/Shell'
import '@/concepts/05/supply.css'

const plex = IBM_Plex_Sans({
  subsets: ['greek', 'latin'], weight: ['400', '500', '600', '700'], variable: '--c05-font', display: 'swap',
})

export default function Layout({ children }: { children: ReactNode }) {
  return <ConceptStateProvider conceptId="05"><div className={`c05 ${plex.variable}`}><DeliveryProvider><Shell>{children}</Shell></DeliveryProvider></div><LabBar /></ConceptStateProvider>
}
