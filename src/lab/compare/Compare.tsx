'use client'

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CONCEPT_IDS, CONCEPTS, type ConceptId } from '@/shared/config/concepts'
import { withBase } from '@/shared/config/paths'
import { useLocale } from '@/shared/i18n/LocaleProvider'
import { useLabFlags } from '@/shared/state/lab'
import { useLab } from '../context'
import { LabShell } from '../LabShell'
import { PreviewImage } from '../PreviewImage'
import { DEVICES, PAGES, pageRoute, previewRoute, type DeviceId, type PageId } from './pages'
import styles from '../lab.module.css'

const isConcept = (value: string | null): value is ConceptId => CONCEPT_IDS.includes(value as ConceptId)
const isPage = (value: string | null): value is PageId => PAGES.some((page) => page.id === value)
const isDevice = (value: string | null): value is DeviceId => value !== null && value in DEVICES

function Pane({ id, side, page, device, mode, register, onLoaded }: {
  id: ConceptId; side: 'A' | 'B'; page: PageId; device: DeviceId; mode: 'live' | 'screenshots'
  register: (index: number, node: HTMLIFrameElement | null) => void; onLoaded: () => void
}) {
  const { locale } = useLocale()
  const { label } = useLab()
  const el = locale === 'el'
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const spec = DEVICES[device]
  const [loadedSrc, setLoadedSrc] = useState('')
  useEffect(() => {
    const node = box.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const scale = width ? Math.min(1, width / spec.width) : 1
  const src = withBase(previewRoute(id, page))
  const index = side === 'A' ? 0 : 1
  const loaded = loadedSrc === src
  const name = label(id)
  return (
    <section className={styles.pane} aria-label={`${side}: ${name}`}>
      <div className={styles.paneHead}>
        <h2>{side}. {name}</h2>
        <a href={withBase(pageRoute(id, page))} target="_blank" rel="noreferrer">{el ? 'Άνοιγμα σελίδας σε νέα καρτέλα' : 'Open this page in a new tab'}</a>
      </div>
      <div ref={box} className={styles.paneBox}>
        <div className={styles.viewport} style={{ width: spec.width * scale, height: spec.height * scale }} data-device={device}>
          {mode === 'live' ? (
            <>
              {!loaded && <p className={styles.loading} role="status">{el ? 'Φόρτωση…' : 'Loading…'}</p>}
              <iframe
                key={src}
                ref={(node) => register(index, node)}
                src={src}
                title={`${side}: ${name} — ${PAGES.find((p) => p.id === page)![locale]} (${spec.width}px)`}
                width={spec.width} height={spec.height}
                style={{ width: spec.width, height: spec.height, transform: `scale(${scale})` }}
                onLoad={() => { setLoadedSrc(src); onLoaded() }}
              />
            </>
          ) : (
            <PreviewImage className={styles.shot} path={`/lab/compare/${id}-${page}-${device}.webp`} width={spec.width} height={spec.height}
              alt={`${side}: ${name}`}
              missing={el ? 'Η εικόνα δεν έχει δημιουργηθεί ακόμη. Χρησιμοποιήστε τη ζωντανή προβολή.' : 'This screenshot has not been generated yet. Use the live view.'} />
          )}
        </div>
      </div>
    </section>
  )
}

function CompareInner() {
  const params = useSearchParams()
  const { locale } = useLocale()
  const { label, order } = useLab()
  const { presentationMode } = useLabFlags()
  const el = locale === 'el'
  const initialA = params.get('a')
  const initialB = params.get('b')
  const firstA: ConceptId = isConcept(initialA) ? initialA : '01'
  const [a, setA] = useState<ConceptId>(firstA)
  const [b, setB] = useState<ConceptId>(isConcept(initialB) && initialB !== firstA ? initialB : firstA === '02' ? '01' : '02')
  const [page, setPage] = useState<PageId>(isPage(params.get('page')) ? (params.get('page') as PageId) : 'home')
  const [device, setDevice] = useState<DeviceId>(isDevice(params.get('device')) ? (params.get('device') as DeviceId) : 'desktop')
  const [mode, setMode] = useState<'live' | 'screenshots'>(params.get('mode') === 'screenshots' ? 'screenshots' : 'live')
  const [sync, setSync] = useState(false)
  const [frameVersion, setFrameVersion] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [native, setNative] = useState(false)
  const usedNative = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const iframes = useRef<(HTMLIFrameElement | null)[]>([null, null])
  const detach = useRef<(() => void)[]>([() => {}, () => {}])
  const locked = useRef(false)

  useEffect(() => {
    const query = new URLSearchParams({ a, b, page, device })
    if (mode === 'screenshots') query.set('mode', mode)
    window.history.replaceState(null, '', `?${query}`)
  }, [a, b, page, device, mode])

  const attach = useCallback((index: number) => {
    detach.current[index]()
    detach.current[index] = () => {}
    const frame = iframes.current[index]
    const other = iframes.current[1 - index]
    if (!sync || !frame?.contentWindow) return
    try {
      const source = frame.contentWindow
      const handler = () => {
        if (locked.current) return
        const target = other?.contentWindow
        if (!target) return
        const from = source.document.documentElement
        const to = target.document.documentElement
        const ratio = from.scrollHeight - source.innerHeight > 0 ? source.scrollY / (from.scrollHeight - source.innerHeight) : 0
        locked.current = true
        target.scrollTo(0, ratio * Math.max(0, to.scrollHeight - target.innerHeight))
        requestAnimationFrame(() => requestAnimationFrame(() => { locked.current = false }))
      }
      source.addEventListener('scroll', handler, { passive: true })
      detach.current[index] = () => { try { source.removeEventListener('scroll', handler) } catch { /* Frame navigated away. */ } }
    } catch { /* Cross-origin frames cannot be synchronised. */ }
  }, [sync])

  useEffect(() => {
    const fns = detach.current
    attach(0)
    attach(1)
    return () => { fns.forEach((fn) => fn()) }
  }, [attach, frameVersion])

  const register = useCallback((index: number, node: HTMLIFrameElement | null) => { iframes.current[index] = node }, [])
  const onLoaded = useCallback(() => setFrameVersion((value) => value + 1), [])

  useEffect(() => {
    const onChange = () => {
      const active = document.fullscreenElement === stage.current
      setNative(active)
      if (!active && usedNative.current) { usedNative.current = false; setFullscreen(false) }
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false) }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('fullscreenchange', onChange); document.removeEventListener('keydown', onKey) }
  }, [])

  async function toggleFullscreen() {
    if (fullscreen) {
      setFullscreen(false)
      if (document.fullscreenElement) { usedNative.current = false; await document.exitFullscreen().catch(() => {}) }
      return
    }
    setFullscreen(true)
    try { await stage.current?.requestFullscreen(); usedNative.current = true } catch { /* The CSS fallback stays active. */ }
  }

  const pickA = (next: ConceptId) => { setA(next); if (next === b) setB(a) }
  const pickB = (next: ConceptId) => { setB(next); if (next === a) setA(b) }
  const conceptOptions = useMemo(() => order.map((id) => CONCEPTS.find((concept) => concept.id === id)!), [order])
  const swap = () => { setA(b); setB(a) }

  return (
    <>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>{el ? 'Σύγκριση' : 'Compare'}</p>
        <h1 className={styles.h1}>{el ? 'Δύο προτάσεις, δίπλα-δίπλα' : 'Two proposals, side by side'}</h1>
        {!presentationMode && <p className={styles.lead}>{el
          ? 'Κάθε πλαίσιο φορτώνει την πραγματική σελίδα της πρότασης στο πλάτος της συσκευής που επιλέγετε, και απλώς σμικρύνεται για να χωρέσει. Η σύγκριση δεν αλλάζει το καλάθι ή τον λογαριασμό που έχετε στις προτάσεις.'
          : 'Each frame loads the real page of the proposal at the width of the chosen device and is only scaled down to fit. Comparing never changes the cart or account you have in the proposals.'}</p>}
      </section>
      <div className={`${styles.toolbar} ${presentationMode ? styles.toolbarQuiet : ''}`} role="group" aria-label={el ? 'Επιλογές σύγκρισης' : 'Comparison options'}>
        <label>{el ? 'Πρόταση Α' : 'Proposal A'}
          <select value={a} onChange={(event) => pickA(event.target.value as ConceptId)}>
            {conceptOptions.map((concept) => <option key={concept.id} value={concept.id}>{label(concept.id)}</option>)}
          </select>
        </label>
        <button type="button" className={styles.ghost} onClick={swap} aria-label={el ? 'Αντιμετάθεση Α και Β' : 'Swap A and B'}>⇄</button>
        <label>{el ? 'Πρόταση Β' : 'Proposal B'}
          <select value={b} onChange={(event) => pickB(event.target.value as ConceptId)}>
            {conceptOptions.map((concept) => <option key={concept.id} value={concept.id}>{label(concept.id)}</option>)}
          </select>
        </label>
        <label>{el ? 'Σελίδα' : 'Page'}
          <select value={page} onChange={(event) => setPage(event.target.value as PageId)}>
            {PAGES.map((entry) => <option key={entry.id} value={entry.id}>{entry[locale]}</option>)}
          </select>
        </label>
        <fieldset className={styles.segment}>
          <legend>{el ? 'Συσκευή' : 'Device'}</legend>
          {(Object.keys(DEVICES) as DeviceId[]).map((id) => (
            <label key={id}><input type="radio" name="device" value={id} checked={device === id} onChange={() => setDevice(id)} />
              <span>{DEVICES[id][locale]} <small>{DEVICES[id].width}</small></span></label>
          ))}
        </fieldset>
        <fieldset className={styles.segment}>
          <legend>{el ? 'Προβολή' : 'View'}</legend>
          <label><input type="radio" name="mode" value="live" checked={mode === 'live'} onChange={() => setMode('live')} /><span>{el ? 'Ζωντανή' : 'Live'}</span></label>
          <label><input type="radio" name="mode" value="screenshots" checked={mode === 'screenshots'} onChange={() => setMode('screenshots')} /><span>{el ? 'Στιγμιότυπα' : 'Screenshots'}</span></label>
        </fieldset>
        <label className={styles.check}><input type="checkbox" checked={sync} disabled={mode !== 'live'} onChange={(event) => setSync(event.target.checked)} />
          {el ? 'Συγχρονισμένη κύλιση' : 'Synchronised scrolling'}</label>
        <button type="button" className={styles.primary} onClick={toggleFullscreen} aria-pressed={fullscreen}>
          {fullscreen ? (el ? 'Έξοδος από πλήρη οθόνη' : 'Exit fullscreen') : (el ? 'Πλήρης οθόνη' : 'Fullscreen')}
        </button>
      </div>
      <div ref={stage} className={`${styles.compare} ${fullscreen ? styles.full : ''}`} data-fullscreen={fullscreen ? (native ? 'native' : 'fallback') : undefined}>
        {fullscreen && <button type="button" className={styles.exit} onClick={toggleFullscreen}>{el ? 'Έξοδος από πλήρη οθόνη (Esc)' : 'Exit fullscreen (Esc)'}</button>}
        <Pane id={a} side="A" page={page} device={device} mode={mode} register={register} onLoaded={onLoaded} />
        <Pane id={b} side="B" page={page} device={device} mode={mode} register={register} onLoaded={onLoaded} />
      </div>
    </>
  )
}

export function ComparePage() {
  return (
    <LabShell active="compare">
      <Suspense fallback={null}><CompareInner /></Suspense>
    </LabShell>
  )
}
