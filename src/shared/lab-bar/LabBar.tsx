'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleProvider'
import { useConceptPreview, useDemoReset } from '../state'
import { useLabFlag } from '../state/lab'
import styles from './LabBar.module.css'

export function LabBar() {
  const [expanded, setExpanded] = useState(false)
  const [reset, setReset] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const root = useRef<HTMLElement>(null)
  const id = useId()
  const { locale } = useLocale()
  const resetDemo = useDemoReset()
  const presentation = useLabFlag('presentation')
  const preview = useConceptPreview()
  useEffect(() => {
    if (!expanded) return
    root.current?.querySelector<HTMLElement>('a')?.focus()
    const close = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setExpanded(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [expanded])
  if (presentation || preview) return null
  const el = locale === 'el'

  return (
    <aside ref={root} className={styles.bar} aria-label={el ? 'Εργαστήριο σχεδιασμού' : 'Design lab'} onKeyDown={(event) => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false)
        toggle.current?.focus()
      }
    }}>
      <div id={id} className={styles.panel} hidden={!expanded}>
        <Link href="/">{el ? 'Πίσω στη συλλογή' : 'Back to gallery'}</Link>
        <button type="button" data-testid="lab-reset" onClick={() => { resetDemo(); setReset(true) }}>
          {el ? 'Επαναφορά επίδειξης' : 'Reset demo'}
        </button>
        <p>{el
          ? 'Πρωτότυπο σχεδίασης: τιμές, διαθεσιμότητα, μάρκες και συμβατότητες είναι ενδεικτικά.'
          : 'Design prototype: prices, availability, brands and compatibility are illustrative.'}</p>
        <span role="status">{reset && (el ? 'Η επίδειξη επανήλθε στην αρχική κατάσταση.' : 'Demo state was reset.')}</span>
      </div>
      <button ref={toggle} type="button" className={styles.tab} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>Lab</button>
    </aside>
  )
}
