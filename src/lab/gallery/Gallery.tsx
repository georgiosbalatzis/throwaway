'use client'

import Link from 'next/link'
import { CONCEPTS, type Concept } from '@/shared/config/concepts'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useLabFlags } from '@/shared/state/lab'
import { BRAND } from '@/shared/config/brand'
import { useLab } from '../context'
import { createJsonStore } from '../storage'
import { PreviewImage } from '../PreviewImage'
import { LabShell } from '../LabShell'
import styles from '../lab.module.css'

const favorites = createJsonStore<string[]>('motora-lab:v1:lab:favorites', [], (value) => (Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []))

function Card({ concept, other }: { concept: Concept; other: string }) {
  const { locale } = useLocale()
  const { hidden, label, blind } = useLab()
  const { presentationMode } = useLabFlags()
  const favs = favorites.use()
  const el = locale === 'el'
  const isFav = favs.includes(concept.id)
  const name = label(concept.id)
  const description = el ? concept.descriptionEl : concept.descriptionEn
  const missing = el ? 'Η προεπισκόπηση δεν έχει δημιουργηθεί ακόμη' : 'The preview has not been generated yet'
  const letter = blind ? name.split(' ').at(-1) : concept.id
  const typeSample = !hidden && concept.fonts.display
  return (
    <article className={styles.card} aria-labelledby={`c-${concept.id}`} data-concept={concept.id}>
      <div className={styles.stage}>
        <PreviewImage className={styles.shotDesktop} path={`/lab/previews/${concept.id}-desktop.webp`} width={1440} height={1000}
          alt={el ? `Προεπισκόπηση υπολογιστή: ${name}` : `Desktop preview: ${name}`} missing={missing} />
        <PreviewImage className={styles.shotMobile} path={`/lab/previews/${concept.id}-mobile.webp`} width={390} height={844}
          alt={el ? `Προεπισκόπηση κινητού: ${name}` : `Mobile preview: ${name}`} missing={el ? 'Δεν υπάρχει ακόμη' : 'Not generated yet'} />
      </div>
      <div className={styles.cardBody}>
        <p className={styles.index} aria-hidden="true">{letter}</p>
        <h2 id={`c-${concept.id}`} className={styles.cardTitle}>{name}</h2>
        {!hidden && (description
          ? <p className={styles.desc}>{description}</p>
          : <p className={`${styles.desc} ${styles.muted}`}>{el ? 'Η περιγραφή θα προστεθεί όταν ολοκληρωθεί το πρωτότυπο.' : 'The description will be added when the prototype is complete.'}</p>)}
        <ul className={styles.swatches} aria-label={el ? 'Παλέτα χρωμάτων' : 'Colour palette'}>
          {concept.palette.map((hex) => (
            <li key={hex}><span style={{ background: hex }} aria-hidden="true" /><code>{hex}</code></li>
          ))}
        </ul>
        {typeSample && (
          <div className={styles.type}>
            <PreviewImage className={styles.typeImg} path={`/lab/previews/${concept.id}-type.webp`} width={560} height={120}
              alt={el ? `Δείγμα τυπογραφίας: ${concept.fonts.display}` : `Type sample: ${concept.fonts.display}`}
              missing={el ? 'Το δείγμα τυπογραφίας δεν έχει δημιουργηθεί ακόμη' : 'Type sample not generated yet'} />
            <p className={styles.muted}>{concept.fonts.display} / {concept.fonts.text}</p>
          </div>
        )}
        <div className={styles.actions}>
          <Link className={styles.primary} href={`/${concept.id}`} aria-label={`${el ? 'Άνοιγμα' : 'Open'}: ${name}`}>{el ? 'Άνοιγμα' : 'Open'}</Link>
          {!presentationMode && <>
            <Link className={styles.secondary} href={`/compare?a=${concept.id}&b=${other}`} aria-label={`${el ? 'Σύγκριση' : 'Compare'}: ${name}`}>{el ? 'Σύγκριση' : 'Compare'}</Link>
            <Link className={styles.secondary} href={`/evaluate?concept=${concept.id}`} aria-label={`${el ? 'Αξιολόγηση' : 'Evaluate'}: ${name}`}>{el ? 'Αξιολόγηση' : 'Evaluate'}</Link>
          </>}
          <button type="button" className={styles.fav} aria-pressed={isFav}
            onClick={() => favorites.set(isFav ? favs.filter((id) => id !== concept.id) : [...favs, concept.id])}>
            <span aria-hidden="true">{isFav ? '★' : '☆'}</span> {el ? 'Αγαπημένο' : 'Favourite'}<span className={styles.sr}>: {name}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function Gallery() {
  const { locale } = useLocale()
  const { blind, hidden, setRevealed, order } = useLab()
  const { presentationMode } = useLabFlags()
  const el = locale === 'el'
  const ordered = order.map((id) => CONCEPTS.find((concept) => concept.id === id)!)
  return (
    <>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>{el ? 'Φάση 0 · Επιλογή κατεύθυνσης' : 'Phase 0 · Choosing a direction'}</p>
        <h1 className={styles.h1}>{el ? `Πέντε προτάσεις για το ηλεκτρονικό κατάστημα ${BRAND.name}` : `Five proposals for the ${BRAND.name} online store`}</h1>
        <p className={styles.lead}>{el
          ? 'Πέντε ανεξάρτητα σχεδιασμένα πρωτότυπα καταστήματος ανταλλακτικών και αναλώσιμων αυτοκινήτου, ώστε η απόφαση να βασιστεί σε κάτι που μπορείτε να δείτε και να δοκιμάσετε.'
          : 'Five independently designed prototypes of an automotive parts and consumables store, so the decision rests on something you can see and try.'}</p>
        {!presentationMode && (
          <ol className={styles.steps}>
            <li><strong>{el ? 'Δείτε' : 'Look'}</strong> {el ? 'κάθε πρόταση στην κάρτα της και ανοίξτε την για να τη δοκιμάσετε: αναζήτηση, καλάθι, ολοκλήρωση αγοράς, επαγγελματικός λογαριασμός.' : 'at each proposal on its card and open it to try search, cart, checkout and the professional account.'}</li>
            <li><strong>{el ? 'Συγκρίνετε' : 'Compare'}</strong> {el ? 'δύο προτάσεις δίπλα-δίπλα, στην ίδια σελίδα και την ίδια συσκευή.' : 'two proposals side by side, on the same page and device.'}</li>
            <li><strong>{el ? 'Αξιολογήστε' : 'Evaluate'}</strong> {el ? 'με βαθμούς 1–10, και εξάγετε τα αποτελέσματα.' : 'with scores from 1 to 10, then export the results.'}</li>
          </ol>
        )}
        {!presentationMode && (
          <p className={styles.notice}>{el
            ? `Προσοχή: πρόκειται για πρωτότυπα. Οι τιμές, τα αποθέματα, οι μάρκες και οι συμβατότητες είναι ενδεικτικές και φανταστικές, δεν γίνονται πραγματικές παραγγελίες ή πληρωμές, και το όνομα ${BRAND.name} είναι προσωρινό.`
            : `These are prototypes. Prices, stock, brands and compatibility are illustrative and fictional, no real orders or payments are made, and the name ${BRAND.name} is temporary.`}</p>
        )}
        {blind && (
          <p className={styles.blindBar} role="status">
            {hidden
              ? (el ? 'Τυφλή αξιολόγηση: τα ονόματα και οι περιγραφές είναι κρυμμένα.' : 'Blind mode: names and descriptions are hidden.')
              : (el ? 'Τα ονόματα έχουν αποκαλυφθεί.' : 'Names are revealed.')}
            {' '}<button type="button" className={styles.link} onClick={() => setRevealed(hidden)}>
              {hidden ? (el ? 'Αποκάλυψη ονομάτων' : 'Reveal names') : (el ? 'Απόκρυψη ξανά' : 'Hide again')}
            </button>
          </p>
        )}
      </section>
      <section className={styles.grid} aria-label={el ? 'Προτάσεις' : 'Proposals'}>
        {ordered.map((concept, index) => (
          <Card key={concept.id} concept={concept} other={ordered[(index + 1) % ordered.length].id} />
        ))}
      </section>
    </>
  )
}

export function GalleryPage() {
  return <LabShell active="gallery"><Gallery /></LabShell>
}
