'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { CONCEPTS, type ConceptId } from '@/shared/config/concepts'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useLabFlags } from '@/shared/state/lab'
import { BLIND_LETTERS, blindOrder } from './eval/model'
import { useEvalState } from './eval/store'

interface LabContextValue {
  blind: boolean
  revealed: boolean
  setRevealed: (value: boolean) => void
  /** Concepts in the order the evaluator should see them (stable shuffle in blind mode). */
  order: ConceptId[]
  /** Display name: the concept name, or "Πρόταση Α" while blind mode hides it. */
  label: (id: ConceptId, locale?: 'el' | 'en') => string
  /** True when names, descriptions and recommendations must stay hidden. */
  hidden: boolean
}

const LabContext = createContext<LabContextValue | null>(null)

export function LabProvider({ children }: { children: ReactNode }) {
  const { blindMode } = useLabFlags()
  const { locale } = useLocale()
  const { profiles, activeId } = useEvalState()
  const [revealed, setRevealed] = useState(false)
  const seed = profiles.find((profile) => profile.id === activeId)?.blindSeed ?? 20261216
  const shuffled = useMemo(() => blindOrder(seed), [seed])
  const hidden = blindMode && !revealed
  const label = useCallback((id: ConceptId, as = locale) => {
    if (hidden) return `${as === 'el' ? 'Πρόταση' : 'Proposal'} ${BLIND_LETTERS[shuffled.indexOf(id)]}`
    return CONCEPTS.find((concept) => concept.id === id)!.name[as]
  }, [hidden, shuffled, locale])
  const value = useMemo<LabContextValue>(() => ({
    blind: blindMode, revealed, setRevealed, hidden, label,
    order: blindMode ? shuffled : CONCEPTS.map(({ id }) => id),
  }), [blindMode, revealed, hidden, label, shuffled])
  return <LabContext.Provider value={value}>{children}</LabContext.Provider>
}

export function useLab() {
  const value = useContext(LabContext)
  if (!value) throw new Error('useLab requires LabProvider')
  return value
}
