'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { BRAND } from '@/shared/config/brand'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useLabFlags } from '@/shared/state/lab'
import { LabProvider, useLab } from './context'
import { labDisplay, labText } from './fonts'
import styles from './lab.module.css'

export type LabPage = 'gallery' | 'compare' | 'evaluate'

function Shell({ active, children }: { active: LabPage; children: ReactNode }) {
  const { locale, setLocale } = useLocale()
  const { presentationMode, setPresentationMode, blindMode, setBlindMode } = useLabFlags()
  const { setRevealed } = useLab()
  const el = locale === 'el'
  const nav: [LabPage, string, string][] = [
    ['gallery', '/', el ? 'Συλλογή' : 'Gallery'],
    ['compare', '/compare', el ? 'Σύγκριση' : 'Compare'],
    ['evaluate', '/evaluate', el ? 'Αξιολόγηση' : 'Evaluate'],
  ]
  return (
    <div className={`${labDisplay.variable} ${labText.variable} ${styles.lab}`} data-presentation={presentationMode || undefined}>
      <a className={styles.skip} href="#lab-main">{el ? 'Μετάβαση στο περιεχόμενο' : 'Skip to content'}</a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>{BRAND.name}<span>{el ? 'Εργαστήριο σχεδιασμού' : 'Design Lab'}</span></Link>
        <nav aria-label={el ? 'Κύρια πλοήγηση εργαστηρίου' : 'Lab navigation'} className={styles.nav}>
          {nav.map(([id, href, text]) => (
            <Link key={id} href={href} aria-current={active === id ? 'page' : undefined}>{text}</Link>
          ))}
        </nav>
        <div className={styles.tools} role="group" aria-label={el ? 'Εργαλεία προβολής' : 'View tools'}>
          {presentationMode ? (
            <button type="button" className={styles.ghost} onClick={() => setPresentationMode(false)}>
              {el ? 'Έξοδος από παρουσίαση' : 'Exit presentation'}
            </button>
          ) : (
            <>
              <button type="button" className={styles.toggle} aria-pressed={blindMode} onClick={() => { setRevealed(false); setBlindMode(!blindMode) }}
                title={el ? 'Κρύβει ονόματα και περιγραφές. Οι προτάσεις εμφανίζονται ως Α–Ε.' : 'Hides names and descriptions; proposals show as A–E.'}>
                {el ? 'Τυφλή αξιολόγηση' : 'Blind mode'}
              </button>
              <button type="button" className={styles.toggle} aria-pressed={false} onClick={() => setPresentationMode(true)}
                title={el ? 'Κρύβει τα τεχνικά στοιχεία ελέγχου' : 'Hides technical controls'}>
                {el ? 'Παρουσίαση' : 'Presentation'}
              </button>
              <span className={styles.langs} role="group" aria-label={el ? 'Γλώσσα' : 'Language'}>
                <button type="button" aria-pressed={locale === 'el'} onClick={() => setLocale('el')} lang="el">EL</button>
                <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')} lang="en">EN</button>
              </span>
            </>
          )}
        </div>
      </header>
      <main id="lab-main" className={styles.main} tabIndex={-1}>{children}</main>
      <footer className={styles.footer}>
        <p>{el
          ? `Πρωτότυπα σχεδίασης · τιμές, διαθεσιμότητα, μάρκες και συμβατότητες είναι ενδεικτικά · το όνομα ${BRAND.name} είναι προσωρινό.`
          : `Design prototypes · prices, availability, brands and compatibility are illustrative · the name ${BRAND.name} is temporary.`}</p>
      </footer>
    </div>
  )
}

export function LabShell(props: { active: LabPage; children: ReactNode }) {
  return <LabProvider><Shell {...props} /></LabProvider>
}
