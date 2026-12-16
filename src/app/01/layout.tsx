import type { ReactNode } from 'react'
import { ConceptStateProvider } from '@/shared/state'
import { LabBar } from '@/shared/lab-bar/LabBar'

export default function Layout({ children }: { children: ReactNode }) {
  return <ConceptStateProvider conceptId="01">{children}<LabBar /></ConceptStateProvider>
}
