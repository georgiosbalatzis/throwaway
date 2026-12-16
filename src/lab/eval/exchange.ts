import { CONCEPT_IDS, CONCEPTS, type ConceptId } from '@/shared/config/concepts'
import {
  COMPONENT_IDS, COMPONENTS, DIMENSION_IDS, DIMENSIONS, ROLES, SCHEMA, SCHEMA_VERSION,
  emptyConcepts, roleLabel, type ComponentId, type DimensionId, type EvalState, type Profile, type RoleId,
} from './model'
import { categoryWinners, componentTally, conceptMean, hybridSuggestion, hybridText, preferenceTally, ranking } from './scoring'

export function toJSON(state: EvalState, exportedAt = new Date().toISOString()) {
  return JSON.stringify({ schema: SCHEMA, version: SCHEMA_VERSION, exportedAt, activeId: state.activeId, profiles: state.profiles }, null, 2)
}

const csvCell = (value: string | number) => {
  const text = String(value)
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** One row per evaluator × concept × dimension. Unanswered ratings are an empty cell. */
export function toCSV(profiles: Profile[]) {
  const rows = [['evaluator_id', 'evaluator', 'role', 'concept_id', 'concept', 'dimension_id', 'dimension', 'rating']]
  for (const profile of profiles) {
    for (const concept of CONCEPTS) {
      for (const dimension of DIMENSIONS) {
        rows.push([profile.id, profile.name, roleLabel(profile.role), concept.id, concept.name.el, dimension.id, dimension.el,
          String(profile.concepts[concept.id].ratings[dimension.id] ?? '')])
      }
    }
  }
  return `﻿${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`
}

const fixed = (value: number | null) => (value === null ? '—' : value.toFixed(2).replace('.', ','))
const nameOf = (id: ConceptId) => CONCEPTS.find((concept) => concept.id === id)!.name.el

export function toMarkdown(profiles: Profile[], generatedAt = new Date().toISOString()) {
  const lines: string[] = ['# Αναφορά αξιολόγησης πρωτοτύπων', '',
    `Δημιουργήθηκε: ${generatedAt.slice(0, 10)} · Αξιολογητές: ${profiles.length}`, '',
    '> Οι τιμές, τα αποθέματα, οι μάρκες και οι συμβατότητες στα πρωτότυπα είναι ενδεικτικά. Η ονομασία MOTORA είναι προσωρινή.', '']
  lines.push('## Συνολική κατάταξη', '', '| Θέση | Πρόταση | Μέσος όρος | Απαντήσεις |', '| --- | --- | --- | --- |')
  for (const row of ranking(profiles)) lines.push(`| ${row.rank ?? '—'} | ${row.concept} ${nameOf(row.concept)} | ${fixed(row.mean)} | ${row.count} |`)
  lines.push('', '## Μέσοι όροι ανά κατηγορία', '', `| Κατηγορία | ${CONCEPT_IDS.join(' | ')} |`, `| --- | ${CONCEPT_IDS.map(() => '---').join(' | ')} |`)
  for (const dimension of DIMENSIONS) {
    lines.push(`| ${dimension.el} | ${CONCEPT_IDS.map((id) => fixed(conceptMean(profiles, id, dimension.id).mean)).join(' | ')} |`)
  }
  lines.push('', '## Νικητές ανά κατηγορία', '')
  for (const winner of categoryWinners(profiles)) {
    const label = DIMENSIONS.find((dimension) => dimension.id === winner.dimension)!.el
    lines.push(`- ${label}: ${winner.concepts.length ? `${winner.concepts.map(nameOf).join(' / ')}${winner.concepts.length > 1 ? ' (ισοβαθμία)' : ''} (${fixed(winner.mean)})` : '—'}`)
  }
  lines.push('', '## Προτιμήσεις', '', '| Πρόταση | Προτιμώμενη | Δεύτερη επιλογή |', '| --- | --- | --- |')
  for (const row of preferenceTally(profiles)) lines.push(`| ${row.concept} ${nameOf(row.concept)} | ${row.preferred} | ${row.runnerUp} |`)
  lines.push('', '## Αγαπημένα στοιχεία', '', `| Στοιχείο | ${CONCEPT_IDS.join(' | ')} |`, `| --- | ${CONCEPT_IDS.map(() => '---').join(' | ')} |`)
  for (const row of componentTally(profiles)) {
    const label = COMPONENTS.find((component) => component.id === row.component)!.el
    lines.push(`| ${label} | ${CONCEPT_IDS.map((id) => row.counts[id]).join(' | ')} |`)
  }
  lines.push('', '## Προτεινόμενη υβριδική κατεύθυνση', '',
    '_Παράγεται αυτόματα από τις βαθμολογίες· δεν αποτελεί σύσταση των δημιουργών._', '', hybridText(hybridSuggestion(profiles), nameOf), '')
  lines.push('## Ανά αξιολογητή', '')
  for (const profile of profiles) {
    lines.push(`### ${profile.name} (${roleLabel(profile.role)})`, '',
      `Προτιμώμενη: ${profile.preferred ? nameOf(profile.preferred) : '—'} · Δεύτερη επιλογή: ${profile.runnerUp ? nameOf(profile.runnerUp) : '—'}`, '')
    for (const id of CONCEPT_IDS) {
      const entry = profile.concepts[id]
      const notes = [['Σχόλια', entry.comments], ['Θετικά', entry.positives], ['Αρνητικά', entry.negatives]].filter(([, text]) => text.trim())
      const components = entry.components.map((component) => COMPONENTS.find((item) => item.id === component)!.el)
      if (!notes.length && !components.length && !Object.keys(entry.ratings).length) continue
      lines.push(`**${id} ${nameOf(id)}** — μέσος όρος ${fixed(conceptMean([profile], id).mean)}${components.length ? ` · αγαπημένα: ${components.join(', ')}` : ''}`)
      for (const [label, text] of notes) lines.push(`- ${label}: ${text.replace(/\s+/g, ' ').trim()}`)
      lines.push('')
    }
  }
  return `${lines.join('\n')}\n`
}

export type ImportResult = { ok: true; profiles: Profile[]; activeId: string | null } | { ok: false; errors: string[] }

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown) => (typeof value === 'string' ? value : null)

/** Validate an exported JSON file. Collects readable (Greek) errors instead of throwing. */
export function parseImport(source: string): ImportResult {
  let raw: unknown
  try { raw = JSON.parse(source) } catch { return { ok: false, errors: ['Το αρχείο δεν είναι έγκυρο JSON.'] } }
  if (!isRecord(raw)) return { ok: false, errors: ['Το αρχείο δεν έχει την αναμενόμενη δομή (αντικείμενο JSON).'] }
  const errors: string[] = []
  if (raw.schema !== SCHEMA) errors.push(`Άγνωστο σχήμα αρχείου (αναμένεται «${SCHEMA}»).`)
  if (raw.version !== SCHEMA_VERSION) errors.push(`Μη υποστηριζόμενη έκδοση σχήματος: ${String(raw.version)} (υποστηρίζεται η ${SCHEMA_VERSION}).`)
  if (!Array.isArray(raw.profiles)) errors.push('Λείπει η λίστα «profiles».')
  if (errors.length) return { ok: false, errors }

  const profiles: Profile[] = []
  const ids = new Set<string>()
  ;(raw.profiles as unknown[]).forEach((entry, index) => {
    const where = `Αξιολογητής ${index + 1}`
    if (!isRecord(entry)) { errors.push(`${where}: μη έγκυρη εγγραφή.`); return }
    const id = text(entry.id)
    const name = text(entry.name)?.trim()
    if (!id) errors.push(`${where}: λείπει το «id».`)
    else if (ids.has(id)) errors.push(`${where}: διπλό id «${id}».`)
    if (!name) errors.push(`${where}: λείπει το όνομα.`)
    if (!ROLES.some((role) => role.id === entry.role)) errors.push(`${where}: άγνωστος ρόλος «${String(entry.role)}».`)
    if (typeof entry.blindSeed !== 'number' || !Number.isFinite(entry.blindSeed)) errors.push(`${where}: μη έγκυρο «blindSeed».`)
    const preferred = entry.preferred ?? null
    const runnerUp = entry.runnerUp ?? null
    for (const [field, value] of [['preferred', preferred], ['runnerUp', runnerUp]] as const) {
      if (value !== null && !CONCEPT_IDS.includes(value as ConceptId)) errors.push(`${where}: άγνωστη πρόταση στο «${field}»: «${String(value)}».`)
    }
    if (preferred !== null && preferred === runnerUp) errors.push(`${where}: η προτιμώμενη και η δεύτερη επιλογή πρέπει να διαφέρουν.`)
    const concepts = emptyConcepts()
    if (!isRecord(entry.concepts)) errors.push(`${where}: λείπει το «concepts».`)
    else {
      for (const [conceptId, value] of Object.entries(entry.concepts)) {
        if (!CONCEPT_IDS.includes(conceptId as ConceptId)) { errors.push(`${where}: άγνωστη πρόταση «${conceptId}».`); continue }
        if (!isRecord(value)) { errors.push(`${where}/${conceptId}: μη έγκυρη εγγραφή.`); continue }
        const target = concepts[conceptId as ConceptId]
        if (isRecord(value.ratings)) {
          for (const [dimension, rating] of Object.entries(value.ratings)) {
            if (!DIMENSION_IDS.includes(dimension as DimensionId)) errors.push(`${where}/${conceptId}: άγνωστη κατηγορία βαθμολογίας «${dimension}».`)
            else if (!Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 10) errors.push(`${where}/${conceptId}/${dimension}: η βαθμολογία πρέπει να είναι ακέραιος 1–10 (βρέθηκε ${JSON.stringify(rating)}).`)
            else target.ratings[dimension as DimensionId] = rating as number
          }
        } else if (value.ratings !== undefined) errors.push(`${where}/${conceptId}: μη έγκυρο «ratings».`)
        if (Array.isArray(value.components)) {
          for (const component of value.components) {
            if (!COMPONENT_IDS.includes(component as ComponentId)) errors.push(`${where}/${conceptId}: άγνωστο στοιχείο «${String(component)}».`)
            else if (!target.components.includes(component as ComponentId)) target.components.push(component as ComponentId)
          }
        } else if (value.components !== undefined) errors.push(`${where}/${conceptId}: μη έγκυρο «components».`)
        for (const field of ['comments', 'positives', 'negatives'] as const) {
          if (value[field] === undefined) continue
          if (typeof value[field] !== 'string') errors.push(`${where}/${conceptId}: το «${field}» πρέπει να είναι κείμενο.`)
          else target[field] = value[field] as string
        }
      }
    }
    if (id) ids.add(id)
    if (id && name) {
      profiles.push({
        id, name, role: entry.role as RoleId, blindSeed: Number(entry.blindSeed) || 0,
        createdAt: text(entry.createdAt) ?? new Date(0).toISOString(), concepts,
        preferred: preferred as ConceptId | null, runnerUp: runnerUp as ConceptId | null,
      })
    }
  })
  if (errors.length) return { ok: false, errors }
  const activeId = text(raw.activeId)
  return { ok: true, profiles, activeId: activeId && ids.has(activeId) ? activeId : profiles[0]?.id ?? null }
}
