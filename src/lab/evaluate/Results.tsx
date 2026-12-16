'use client'

import { useMemo, useState } from 'react'
import { CONCEPT_IDS } from '@/shared/config/concepts'
import { useLab } from '../context'
import { COMPONENTS, DIMENSIONS, roleLabel, type Profile } from '../eval/model'
import {
  categoryWinners, componentTally, conceptMean, hybridSuggestion, hybridText, preferenceTally, profilesByRole, ranking,
} from '../eval/scoring'
import styles from '../lab.module.css'

const fmt = (value: number | null) => (value === null ? '—' : value.toFixed(2).replace('.', ','))

function Ranking({ profiles, caption }: { profiles: Profile[]; caption: string }) {
  const { label } = useLab()
  return (
    <table className={styles.table}>
      <caption>{caption}</caption>
      <thead><tr><th scope="col">Θέση</th><th scope="col">Πρόταση</th><th scope="col" className={styles.num}>Μέσος όρος</th><th scope="col" className={styles.num}>Απαντήσεις</th></tr></thead>
      <tbody>
        {ranking(profiles).map((row) => (
          <tr key={row.concept}>
            <td>{row.rank ?? '—'}</td>
            <th scope="row">{label(row.concept, 'el')}</th>
            <td className={styles.num}>{fmt(row.mean)}</td>
            <td className={styles.num}>{row.count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Preferences({ profiles }: { profiles: Profile[] }) {
  const { label } = useLab()
  return (
    <table className={styles.table}>
      <caption>Προτιμώμενη πρόταση και δεύτερη επιλογή (πλήθος αξιολογητών)</caption>
      <thead><tr><th scope="col">Πρόταση</th><th scope="col" className={styles.num}>Προτιμώμενη</th><th scope="col" className={styles.num}>Δεύτερη επιλογή</th></tr></thead>
      <tbody>
        {preferenceTally(profiles).map((row) => (
          <tr key={row.concept}><th scope="row">{label(row.concept, 'el')}</th><td className={styles.num}>{row.preferred}</td><td className={styles.num}>{row.runnerUp}</td></tr>
        ))}
      </tbody>
    </table>
  )
}

function Hybrid({ profiles }: { profiles: Profile[] }) {
  const { label } = useLab()
  const text = hybridText(hybridSuggestion(profiles), (id) => label(id, 'el'))
  return (
    <div className={styles.hybrid}>
      <h3>Προτεινόμενη υβριδική κατεύθυνση</h3>
      <p>{text}</p>
      <p className={styles.muted}>Παράγεται αυτόματα και μόνο από τις βαθμολογίες που καταχωρήθηκαν. Δεν αποτελεί σύσταση των δημιουργών.</p>
    </div>
  )
}

function Full({ profiles }: { profiles: Profile[] }) {
  const { label } = useLab()
  const winners = categoryWinners(profiles)
  const tally = componentTally(profiles)
  return (
    <>
      <Ranking profiles={profiles} caption="Συνολική κατάταξη (μέσος όρος των απαντημένων βαθμών)" />
      <table className={styles.table}>
        <caption>Μέσοι όροι ανά κατηγορία και πρόταση (— = καμία απάντηση)</caption>
        <thead>
          <tr><th scope="col">Κατηγορία</th>{CONCEPT_IDS.map((id) => <th key={id} scope="col" className={styles.num}>{label(id, 'el')}</th>)}<th scope="col">Νικήτρια</th></tr>
        </thead>
        <tbody>
          {DIMENSIONS.map((dimension, index) => {
            const winner = winners[index]
            return (
              <tr key={dimension.id}>
                <th scope="row">{dimension.el}</th>
                {CONCEPT_IDS.map((id) => {
                  const { mean, count } = conceptMean(profiles, id, dimension.id)
                  const best = winner.concepts.includes(id)
                  return <td key={id} className={`${styles.num} ${best ? styles.best : ''}`}>{best ? <strong>{fmt(mean)}</strong> : fmt(mean)}{count ? <small> ({count})</small> : null}</td>
                })}
                <td>{winner.concepts.length ? `${winner.concepts.map((id) => label(id, 'el')).join(' / ')}${winner.concepts.length > 1 ? ' — ισοβαθμία' : ''}` : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <Preferences profiles={profiles} />
      <table className={styles.table}>
        <caption>Αγαπημένα στοιχεία (πλήθος αξιολογητών που τα επέλεξαν)</caption>
        <thead><tr><th scope="col">Στοιχείο</th>{CONCEPT_IDS.map((id) => <th key={id} scope="col" className={styles.num}>{label(id, 'el')}</th>)}</tr></thead>
        <tbody>
          {tally.map((row) => {
            const max = Math.max(...Object.values(row.counts))
            const label_ = COMPONENTS.find((component) => component.id === row.component)!.el
            return (
              <tr key={row.component}><th scope="row">{label_}</th>
                {CONCEPT_IDS.map((id) => <td key={id} className={`${styles.num} ${max > 0 && row.counts[id] === max ? styles.best : ''}`}>{max > 0 && row.counts[id] === max ? <strong>{row.counts[id]}</strong> : row.counts[id]}</td>)}
              </tr>
            )
          })}
        </tbody>
      </table>
      <Hybrid profiles={profiles} />
    </>
  )
}

export function Results({ profiles }: { profiles: Profile[] }) {
  const { blind, hidden, setRevealed } = useLab()
  const [scope, setScope] = useState<'all' | 'one' | 'roles'>('all')
  const [oneId, setOneId] = useState<string>(profiles[0]?.id ?? '')
  const selected = profiles.find((profile) => profile.id === oneId) ?? profiles[0]
  const roles = useMemo(() => profilesByRole(profiles), [profiles])
  if (!profiles.length) return <p className={styles.empty}>Δεν υπάρχουν ακόμη αξιολογητές. Δημιουργήστε ένα προφίλ για να δείτε αποτελέσματα.</p>
  const answered = profiles.some((profile) => Object.values(profile.concepts).some((entry) => Object.keys(entry.ratings).length))
  return (
    <div className={styles.results}>
      <div className={styles.resultsBar}>
        <fieldset className={styles.segment}>
          <legend>Προβολή αποτελεσμάτων</legend>
          <label><input type="radio" name="scope" checked={scope === 'all'} onChange={() => setScope('all')} /><span>Όλοι (συνδυασμένα)</span></label>
          <label><input type="radio" name="scope" checked={scope === 'one'} onChange={() => setScope('one')} /><span>Ανά αξιολογητή</span></label>
          <label><input type="radio" name="scope" checked={scope === 'roles'} onChange={() => setScope('roles')} /><span>Ιδιοκτήτης και τεχνικός</span></label>
        </fieldset>
        {scope === 'one' && (
          <label>Αξιολογητής
            <select value={selected?.id} onChange={(event) => setOneId(event.target.value)}>
              {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} ({roleLabel(profile.role)})</option>)}
            </select>
          </label>
        )}
        {blind && (
          <button type="button" className={styles.secondary} onClick={() => setRevealed(hidden)}>{hidden ? 'Αποκάλυψη ονομάτων' : 'Απόκρυψη ονομάτων'}</button>
        )}
      </div>
      {!answered && <p className={styles.empty}>Δεν έχει δοθεί καμία βαθμολογία ακόμη. Οι πίνακες εμφανίζουν «—» μέχρι να υπάρξουν απαντήσεις.</p>}
      {scope === 'all' && <Full profiles={profiles} />}
      {scope === 'one' && selected && <Full profiles={[selected]} />}
      {scope === 'roles' && (
        <div className={styles.roleGrid}>
          {([['Επιχειρηματικός ιδιοκτήτης', roles.owner], ['Τεχνικός υπεύθυνος', roles.technical]] as const).map(([title, group]) => (
            <section key={title} aria-label={title}>
                <h3>{title} <small>({group.length} {group.length === 1 ? 'αξιολογητής' : 'αξιολογητές'})</small></h3>
                {group.length ? (
                  <>
                    <Ranking profiles={[...group]} caption={`Κατάταξη — ${title}`} />
                    <Preferences profiles={[...group]} />
                    <Hybrid profiles={[...group]} />
                  </>
                ) : <p className={styles.empty}>Δεν υπάρχει αξιολογητής με αυτόν τον ρόλο.</p>}
              </section>
          ))}
        </div>
      )}
    </div>
  )
}
