'use client'

import Link from 'next/link'
import { Suspense, useId, useRef, useState, type ChangeEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import { CONCEPT_IDS, type ConceptId } from '@/shared/config/concepts'
import { useLab } from '../context'
import { ConfirmDialog } from '../ConfirmDialog'
import { LabShell } from '../LabShell'
import { parseImport, toCSV, toJSON, toMarkdown } from '../eval/exchange'
import {
  COMPONENTS, DIMENSIONS, ROLES, TOTAL_RATINGS, answeredCount, roleLabel, type Profile, type RoleId,
} from '../eval/model'
import { evalActions, useEvalState } from '../eval/store'
import { Results } from './Results'
import styles from '../lab.module.css'

function download(name: string, mime: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function ProfileForm({ onDone, profile }: { onDone: () => void; profile?: Profile }) {
  const [name, setName] = useState(profile?.name ?? '')
  const [role, setRole] = useState<RoleId>(profile?.role ?? 'owner')
  const [error, setError] = useState('')
  const id = useId()
  return (
    <form className={styles.profileForm} noValidate onSubmit={(event) => {
      event.preventDefault()
      if (!name.trim()) { setError('Συμπληρώστε ένα όνομα.'); return }
      if (profile) evalActions.rename(profile.id, name, role)
      else evalActions.create(name, role)
      onDone()
    }}>
      <label htmlFor={`${id}-n`}>Όνομα αξιολογητή
        <input id={`${id}-n`} value={name} onChange={(event) => { setName(event.target.value); setError('') }} autoComplete="off"
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} />
      </label>
      <label htmlFor={`${id}-r`}>Ρόλος
        <select id={`${id}-r`} value={role} onChange={(event) => setRole(event.target.value as RoleId)}>
          {ROLES.map((entry) => <option key={entry.id} value={entry.id}>{entry.el}</option>)}
        </select>
      </label>
      <button type="submit" className={styles.primary}>{profile ? 'Αποθήκευση' : 'Δημιουργία προφίλ'}</button>
      {error && <p id={`${id}-e`} className={styles.error} role="alert">{error}</p>}
    </form>
  )
}

function Ratings({ profile, concept }: { profile: Profile; concept: ConceptId }) {
  const entry = profile.concepts[concept]
  return (
    <div className={styles.ratings}>
      {DIMENSIONS.map((dimension) => {
        const value = entry.ratings[dimension.id]
        const name = `${profile.id}-${concept}-${dimension.id}`
        return (
          <fieldset key={dimension.id} className={styles.rating} data-answered={value !== undefined}>
            <legend>{dimension.el}</legend>
            <div className={styles.scale}>
              {Array.from({ length: 10 }, (_, index) => index + 1).map((n) => (
                <label key={n}>
                  <input type="radio" name={name} value={n} checked={value === n}
                    onChange={() => evalActions.setRating(profile.id, concept, dimension.id, n)} />
                  <span>{n}</span>
                </label>
              ))}
            </div>
            <p className={styles.ratingState}>
              <output>{value === undefined ? '—' : `${value}/10`}</output>
              <span className={styles.sr}>{value === undefined ? 'Αναπάντητο' : ''}</span>
              {value !== undefined && (
                <button type="button" className={styles.link} onClick={() => evalActions.setRating(profile.id, concept, dimension.id, null)}>
                  Καθαρισμός<span className={styles.sr}>: {dimension.el}</span>
                </button>
              )}
            </p>
          </fieldset>
        )
      })}
    </div>
  )
}

function ConceptPanel({ profile, concept }: { profile: Profile; concept: ConceptId }) {
  const { label, hidden } = useLab()
  const entry = profile.concepts[concept]
  const answered = Object.keys(entry.ratings).length
  return (
    <div role="tabpanel" id={`panel-${concept}`} aria-labelledby={`tab-${concept}`} className={styles.panel}>
      <div className={styles.panelHead}>
        <h3>{label(concept, 'el')}</h3>
        <p>{answered} από {DIMENSIONS.length} βαθμοί</p>
        <Link href={`/${concept}`} target="_blank" rel="noreferrer">Άνοιγμα πρότασης σε νέα καρτέλα<span className={styles.sr}> ({label(concept, 'el')})</span></Link>
      </div>
      <h4>Βαθμολογίες (1–10)</h4>
      <p className={styles.muted}>Αν δεν απαντήσετε, η κατηγορία μένει «—» και δεν υπολογίζεται στους μέσους όρους.</p>
      <Ratings profile={profile} concept={concept} />
      <fieldset className={styles.checks}>
        <legend>Αγαπημένα στοιχεία αυτής της πρότασης</legend>
        {COMPONENTS.map((component) => (
          <label key={component.id}>
            <input type="checkbox" checked={entry.components.includes(component.id)} onChange={() => evalActions.toggleComponent(profile.id, concept, component.id)} />
            <span>{component.el}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.texts}>
        {([['positives', 'Θετικά'], ['negatives', 'Αρνητικά'], ['comments', 'Ελεύθερα σχόλια']] as const).map(([field, text]) => (
          <label key={field}>{text}
            <textarea rows={4} value={entry[field]} onChange={(event) => evalActions.setText(profile.id, concept, field, event.target.value)} />
          </label>
        ))}
      </div>
      {hidden && <p className={styles.muted}>Τυφλή αξιολόγηση ενεργή: η πρόταση εμφανίζεται ανώνυμα.</p>}
    </div>
  )
}

function Preferred({ profile }: { profile: Profile }) {
  const { label, order } = useLab()
  return (
    <section className={styles.preferred} aria-labelledby="pref-h">
      <h3 id="pref-h">Προτιμώμενη πρόταση</h3>
      <div className={styles.prefRow}>
        <label>Προτιμώμενη
          <select value={profile.preferred ?? ''} onChange={(event) => evalActions.setPreferred(profile.id, 'preferred', (event.target.value || null) as ConceptId | null)}>
            <option value="">— Δεν έχει επιλεγεί</option>
            {order.map((id) => <option key={id} value={id} disabled={profile.runnerUp === id}>{label(id, 'el')}</option>)}
          </select>
        </label>
        <label>Δεύτερη επιλογή
          <select value={profile.runnerUp ?? ''} onChange={(event) => evalActions.setPreferred(profile.id, 'runnerUp', (event.target.value || null) as ConceptId | null)}>
            <option value="">— Δεν έχει επιλεγεί</option>
            {order.map((id) => <option key={id} value={id} disabled={profile.preferred === id}>{label(id, 'el')}</option>)}
          </select>
        </label>
      </div>
      <p className={styles.muted}>Η δεύτερη επιλογή πρέπει να διαφέρει από την προτιμώμενη.</p>
    </section>
  )
}

function Files({ profiles, active }: { profiles: Profile[]; active: Profile | undefined }) {
  const [message, setMessage] = useState<{ ok: boolean; lines: string[] } | null>(null)
  const [confirm, setConfirm] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const stamp = new Date().toISOString().slice(0, 10)
  async function onImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const result = parseImport(await file.text())
    if (result.ok) {
      evalActions.merge(result.profiles, result.activeId)
      setMessage({ ok: true, lines: [`Η εισαγωγή ολοκληρώθηκε: ${result.profiles.length} αξιολογητ${result.profiles.length === 1 ? 'ής' : 'ές'}.`] })
    } else setMessage({ ok: false, lines: result.errors.slice(0, 12) })
    event.target.value = ''
  }
  return (
    <div className={styles.files}>
      <section>
        <h3>Εξαγωγή</h3>
        <p className={styles.muted}>Περιλαμβάνει όλους τους αξιολογητές αυτού του προγράμματος περιήγησης ({profiles.length}).</p>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} disabled={!profiles.length} onClick={() => download(`motora-evaluation-${stamp}.json`, 'application/json', toJSON({ version: 1, activeId: active?.id ?? null, profiles }))}>Λήψη JSON (πλήρες)</button>
          <button type="button" className={styles.secondary} disabled={!profiles.length} onClick={() => download(`motora-evaluation-${stamp}.csv`, 'text/csv', toCSV(profiles))}>Λήψη CSV</button>
          <button type="button" className={styles.secondary} disabled={!profiles.length} onClick={() => download(`motora-evaluation-${stamp}.md`, 'text/markdown', toMarkdown(profiles))}>Λήψη αναφοράς Markdown</button>
        </div>
      </section>
      <section>
        <h3>Εισαγωγή JSON</h3>
        <p className={styles.muted}>Αξιολογητές με ίδιο αναγνωριστικό αντικαθιστώνται, οι υπόλοιποι προστίθενται.</p>
        <label className={styles.file}>Αρχείο JSON
          <input ref={input} type="file" accept="application/json,.json" onChange={onImport} />
        </label>
        {message && (
          <div className={message.ok ? styles.okBox : styles.errorBox} role={message.ok ? 'status' : 'alert'}>
            {!message.ok && <p><strong>Η εισαγωγή απέτυχε. Δεν άλλαξε τίποτα.</strong></p>}
            <ul>{message.lines.map((line) => <li key={line}>{line}</li>)}</ul>
          </div>
        )}
      </section>
      <section>
        <h3>Επαναφορά</h3>
        <p className={styles.muted}>Διαγράφει όλες τις απαντήσεις του ενεργού αξιολογητή. Το προφίλ διατηρείται.</p>
        <button type="button" className={styles.danger} disabled={!active} onClick={() => setConfirm(true)}>Επαναφορά αξιολόγησης</button>
      </section>
      <ConfirmDialog open={confirm} title="Επαναφορά αξιολόγησης;"
        body={`Θα διαγραφούν όλες οι απαντήσεις του αξιολογητή «${active?.name ?? ''}». Αν δεν έχετε κάνει εξαγωγή, δεν μπορούν να ανακτηθούν.`}
        confirmLabel="Επαναφορά" onCancel={() => setConfirm(false)} onConfirm={() => { if (active) evalActions.reset(active.id); setConfirm(false) }} />
    </div>
  )
}

type Tab = 'rate' | 'results' | 'files'

function EvaluateInner() {
  const params = useSearchParams()
  const { profiles, activeId } = useEvalState()
  const { order, label, blind, hidden, setRevealed } = useLab()
  const active = profiles.find((profile) => profile.id === activeId) ?? profiles[0]
  const requested = params.get('concept') as ConceptId | null
  const [tab, setTab] = useState<Tab>('rate')
  const [concept, setConcept] = useState<ConceptId>(CONCEPT_IDS.includes(requested as ConceptId) ? requested! : order[0])
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(false)
  const [removing, setRemoving] = useState(false)

  const tabs: [Tab, string][] = [['rate', 'Αξιολόγηση'], ['results', 'Αποτελέσματα'], ['files', 'Εξαγωγή / εισαγωγή']]
  const done = active ? answeredCount(active) : 0

  return (
    <>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>Αξιολόγηση</p>
        <h1 className={styles.h1}>Βαθμολογήστε τις προτάσεις</h1>
        <p className={styles.lead}>Κάθε αξιολογητής έχει δικό του προφίλ. Οι απαντήσεις αποθηκεύονται αυτόματα σε αυτό το πρόγραμμα περιήγησης. Καμία κατηγορία δεν είναι προσυμπληρωμένη.</p>
      </section>

      <section className={styles.profiles} aria-label="Αξιολογητές">
        {profiles.length > 0 && !creating && (
          <div className={styles.profileBar}>
            <label>Ενεργός αξιολογητής
              <select value={active?.id ?? ''} onChange={(event) => evalActions.setActive(event.target.value)}>
                {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} — {roleLabel(profile.role)}</option>)}
              </select>
            </label>
            <button type="button" className={styles.secondary} onClick={() => { setCreating(true); setEditing(false) }}>Νέος αξιολογητής</button>
            <button type="button" className={styles.secondary} onClick={() => setEditing(!editing)} aria-expanded={editing}>Μετονομασία</button>
            <button type="button" className={styles.secondary} onClick={() => setRemoving(true)}>Διαγραφή</button>
          </div>
        )}
        {(creating || !profiles.length) && (
          <div className={styles.profileNew}>
            <h2>{profiles.length ? 'Νέος αξιολογητής' : 'Ξεκινήστε με ένα προφίλ αξιολογητή'}</h2>
            <ProfileForm onDone={() => setCreating(false)} />
            {profiles.length > 0 && <button type="button" className={styles.link} onClick={() => setCreating(false)}>Ακύρωση</button>}
          </div>
        )}
        {editing && active && !creating && <ProfileForm key={active.id} profile={active} onDone={() => setEditing(false)} />}
      </section>
      <ConfirmDialog open={removing} title="Διαγραφή αξιολογητή;" body={`Το προφίλ «${active?.name ?? ''}» και όλες οι απαντήσεις του θα διαγραφούν.`}
        confirmLabel="Διαγραφή" onCancel={() => setRemoving(false)} onConfirm={() => { if (active) evalActions.remove(active.id); setRemoving(false) }} />

      <div className={styles.tabs} role="tablist" aria-label="Ενότητες αξιολόγησης">
        {tabs.map(([id, text]) => (
          <button key={id} type="button" role="tab" id={`main-tab-${id}`} aria-selected={tab === id} aria-controls={`main-panel-${id}`} tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(event) => {
              const index = tabs.findIndex(([value]) => value === tab)
              const next = event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowLeft' ? index - 1 : null
              if (next === null) return
              event.preventDefault()
              const target = tabs[(next + tabs.length) % tabs.length][0]
              setTab(target)
              requestAnimationFrame(() => document.getElementById(`main-tab-${target}`)?.focus())
            }}>{text}</button>
        ))}
      </div>

      <div role="tabpanel" id={`main-panel-${tab}`} aria-labelledby={`main-tab-${tab}`} className={styles.mainPanel}>
        {tab === 'rate' && (active ? (
          <>
            <div className={styles.progress}>
              <label htmlFor="progress">Πρόοδος: {done} από {TOTAL_RATINGS} βαθμολογίες</label>
              <progress id="progress" value={done} max={TOTAL_RATINGS} />
              <span className={styles.muted}>Οι απαντήσεις αποθηκεύονται αυτόματα.</span>
            </div>
            {blind && (
              <p className={styles.blindBar}>{hidden ? 'Τυφλή αξιολόγηση: οι προτάσεις εμφανίζονται ως Α–Ε.' : 'Τα ονόματα έχουν αποκαλυφθεί.'}
                {' '}<button type="button" className={styles.link} onClick={() => setRevealed(hidden)}>{hidden ? 'Αποκάλυψη ονομάτων' : 'Απόκρυψη ξανά'}</button></p>
            )}
            <div className={styles.conceptTabs} role="tablist" aria-label="Προτάσεις" onKeyDown={(event) => {
              const index = order.indexOf(concept)
              const next = event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowLeft' ? index - 1 : null
              if (next === null) return
              event.preventDefault()
              const target = order[(next + order.length) % order.length]
              setConcept(target)
              requestAnimationFrame(() => document.getElementById(`tab-${target}`)?.focus())
            }}>
              {order.map((id) => {
                const count = Object.keys(active.concepts[id].ratings).length
                return (
                  <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={concept === id} aria-controls={`panel-${id}`} tabIndex={concept === id ? 0 : -1} onClick={() => setConcept(id)}>
                    {label(id, 'el')}<small>{count}/{DIMENSIONS.length}</small>
                  </button>
                )
              })}
            </div>
            <ConceptPanel key={`${active.id}-${concept}`} profile={active} concept={concept} />
            <Preferred profile={active} />
          </>
        ) : <p className={styles.empty}>Δημιουργήστε πρώτα ένα προφίλ αξιολογητή.</p>)}
        {tab === 'results' && <Results profiles={profiles} />}
        {tab === 'files' && <Files profiles={profiles} active={active} />}
      </div>
    </>
  )
}

export function EvaluatePage() {
  return (
    <LabShell active="evaluate">
      <Suspense fallback={null}><EvaluateInner /></Suspense>
    </LabShell>
  )
}
