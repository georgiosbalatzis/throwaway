import { CONCEPT_IDS, type ConceptId } from '@/shared/config/concepts'
import {
  COMPONENT_IDS, DIMENSION_IDS, HYBRID_ELEMENTS, dimensionLabel,
  type DimensionId, type Profile,
} from './model'

export interface Mean { mean: number | null; count: number }

export function mean(values: number[]): Mean {
  if (!values.length) return { mean: null, count: 0 }
  return { mean: values.reduce((sum, value) => sum + value, 0) / values.length, count: values.length }
}

export function ratingsFor(profiles: Profile[], concept: ConceptId, dimension?: DimensionId) {
  const values: number[] = []
  for (const profile of profiles) {
    const { ratings } = profile.concepts[concept]
    for (const id of dimension ? [dimension] : DIMENSION_IDS) {
      const value = ratings[id]
      if (typeof value === 'number') values.push(value)
    }
  }
  return values
}

export const conceptMean = (profiles: Profile[], concept: ConceptId, dimension?: DimensionId) =>
  mean(ratingsFor(profiles, concept, dimension))

export interface RankRow { concept: ConceptId; mean: number | null; count: number; rank: number | null }

/** Rank by mean of answered ratings. Equal means share a rank; unanswered concepts have no rank. */
export function ranking(profiles: Profile[]): RankRow[] {
  const rows = CONCEPT_IDS.map((concept) => ({ concept, ...conceptMean(profiles, concept) }))
  const answered = rows.filter((row) => row.mean !== null).sort((a, b) => b.mean! - a.mean! || a.concept.localeCompare(b.concept))
  const result: RankRow[] = []
  answered.forEach((row, index) => {
    const previous = result[index - 1]
    const tied = previous && previous.mean !== null && Math.abs(previous.mean - row.mean!) < 1e-9
    result.push({ ...row, rank: tied ? previous.rank : index + 1 })
  })
  return [...result, ...rows.filter((row) => row.mean === null).map((row) => ({ ...row, rank: null }))]
}

export interface Winner { dimension: DimensionId; concepts: ConceptId[]; mean: number | null }

/** Concepts with the highest mean for a dimension. Ties are returned as several concepts. */
export function winnerFor(profiles: Profile[], dimension: DimensionId): Winner {
  let best = -1
  let concepts: ConceptId[] = []
  for (const concept of CONCEPT_IDS) {
    const { mean: value } = conceptMean(profiles, concept, dimension)
    if (value === null) continue
    if (value > best + 1e-9) { best = value; concepts = [concept] } else if (Math.abs(value - best) < 1e-9) concepts.push(concept)
  }
  return { dimension, concepts, mean: concepts.length ? best : null }
}
export const categoryWinners = (profiles: Profile[]) => DIMENSION_IDS.map((dimension) => winnerFor(profiles, dimension))

export function componentTally(profiles: Profile[]) {
  return COMPONENT_IDS.map((component) => {
    const counts = Object.fromEntries(CONCEPT_IDS.map((concept) => [
      concept, profiles.filter((profile) => profile.concepts[concept].components.includes(component)).length,
    ])) as Record<ConceptId, number>
    return { component, counts, total: Object.values(counts).reduce((sum, value) => sum + value, 0) }
  })
}

export function preferenceTally(profiles: Profile[]) {
  return CONCEPT_IDS.map((concept) => ({
    concept,
    preferred: profiles.filter((profile) => profile.preferred === concept).length,
    runnerUp: profiles.filter((profile) => profile.runnerUp === concept).length,
  }))
}

export interface HybridSuggestion {
  base: { concept: ConceptId; basis: DimensionId | 'overall'; tied: ConceptId[] } | null
  items: { element: string; dimension: DimensionId; concepts: ConceptId[]; tie: boolean }[]
}

/**
 * Deterministic hybrid direction derived only from the ratings. The base is the unique winner of
 * "Συνολική προτίμηση" (falling back to the best overall mean). Elements are taken from the winner of
 * the matching category when it differs from the base; ties are reported, never resolved silently.
 */
export function hybridSuggestion(profiles: Profile[]): HybridSuggestion {
  const preference = winnerFor(profiles, 'overall-preference')
  let base: HybridSuggestion['base'] = null
  if (preference.concepts.length) {
    base = { concept: preference.concepts[0], basis: 'overall-preference', tied: preference.concepts.slice(1) }
  } else {
    const [top] = ranking(profiles)
    if (top && top.rank !== null) {
      base = { concept: top.concept, basis: 'overall', tied: [] }
    }
  }
  if (!base) return { base: null, items: [] }
  const items: HybridSuggestion['items'] = []
  for (const { dimension, el } of HYBRID_ELEMENTS) {
    const winner = winnerFor(profiles, dimension)
    if (!winner.concepts.length || winner.concepts.includes(base.concept)) continue
    items.push({ element: el, dimension, concepts: winner.concepts, tie: winner.concepts.length > 1 })
  }
  return { base, items }
}

export function hybridText(suggestion: HybridSuggestion, label: (id: ConceptId) => string) {
  if (!suggestion.base) return 'Δεν υπάρχουν ακόμη βαθμολογίες.'
  const { base, items } = suggestion
  const basis = base.basis === 'overall-preference' ? 'τη νικήτρια της «Συνολικής προτίμησης»' : 'τη νικήτρια του συνολικού μέσου όρου'
  const parts = [`Βάση: ${label(base.concept)} (${basis}${base.tied.length ? `, ισοβαθμία με ${base.tied.map(label).join(', ')}` : ''}).`]
  for (const item of items) {
    parts.push(item.tie
      ? `${capital(item.element)}: ισοβαθμία ανάμεσα σε ${item.concepts.map(label).join(', ')} (${dimensionLabel(item.dimension)}).`
      : `${capital(item.element)}: από ${label(item.concepts[0])}.`)
  }
  if (!items.length) parts.push('Η νικήτρια βάση προηγείται ή ισοβαθμεί σε όλες τις κατηγορίες που σχετίζονται με στοιχεία του σχεδιασμού.')
  return parts.join(' ')
}
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function profilesByRole(profiles: Profile[]) {
  return {
    owner: profiles.filter((profile) => profile.role === 'owner'),
    technical: profiles.filter((profile) => profile.role === 'technical'),
  }
}
