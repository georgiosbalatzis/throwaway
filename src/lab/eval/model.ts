import { CONCEPT_IDS, type ConceptId } from '@/shared/config/concepts'

export const SCHEMA = 'motora-lab-evaluation'
export const SCHEMA_VERSION = 1

export const ROLES = [
  { id: 'owner', el: 'Επιχειρηματικός ιδιοκτήτης' },
  { id: 'technical', el: 'Τεχνικός υπεύθυνος' },
  { id: 'other', el: 'Άλλος' },
] as const
export type RoleId = (typeof ROLES)[number]['id']
export const roleLabel = (id: RoleId) => ROLES.find((role) => role.id === id)!.el

export const DIMENSIONS = [
  { id: 'first-impression', el: 'Συνολική πρώτη εντύπωση' },
  { id: 'brand-identity', el: 'Ταυτότητα μάρκας' },
  { id: 'logo', el: 'Λογότυπο' },
  { id: 'palette', el: 'Χρωματική παλέτα' },
  { id: 'typography', el: 'Τυπογραφία' },
  { id: 'header', el: 'Κεφαλίδα' },
  { id: 'navigation', el: 'Πλοήγηση' },
  { id: 'home', el: 'Αρχική σελίδα' },
  { id: 'search', el: 'Αναζήτηση' },
  { id: 'vehicle', el: 'Επιλογή οχήματος' },
  { id: 'categories', el: 'Οργάνωση κατηγοριών' },
  { id: 'product-cards', el: 'Κάρτες προϊόντων' },
  { id: 'product-page', el: 'Σελίδα προϊόντος' },
  { id: 'photography', el: 'Φωτογραφία προϊόντων' },
  { id: 'price-visibility', el: 'Ορατότητα τιμών' },
  { id: 'credibility', el: 'Επαγγελματική αξιοπιστία' },
  { id: 'cart', el: 'Καλάθι' },
  { id: 'checkout', el: 'Ολοκλήρωση αγοράς' },
  { id: 'pro-orders', el: 'Επαγγελματικές παραγγελίες' },
  { id: 'mobile', el: 'Εμπειρία κινητού' },
  { id: 'ease', el: 'Ευκολία χρήσης' },
  { id: 'desire', el: 'Επιθυμία αγοράς' },
  { id: 'overall-preference', el: 'Συνολική προτίμηση' },
] as const
export type DimensionId = (typeof DIMENSIONS)[number]['id']
export const DIMENSION_IDS = DIMENSIONS.map(({ id }) => id) as DimensionId[]
export const dimensionLabel = (id: DimensionId) => DIMENSIONS.find((dimension) => dimension.id === id)!.el

export const COMPONENTS = [
  { id: 'header', el: 'Κεφαλίδα' },
  { id: 'logo', el: 'Λογότυπο' },
  { id: 'hero', el: 'Κεντρική περιοχή (hero)' },
  { id: 'search', el: 'Αναζήτηση' },
  { id: 'vehicle-selector', el: 'Επιλογή οχήματος' },
  { id: 'category-navigation', el: 'Πλοήγηση κατηγοριών' },
  { id: 'product-card', el: 'Κάρτα προϊόντος' },
  { id: 'product-page', el: 'Σελίδα προϊόντος' },
  { id: 'cart', el: 'Καλάθι' },
  { id: 'checkout', el: 'Ολοκλήρωση αγοράς' },
  { id: 'quick-order', el: 'Γρήγορη παραγγελία' },
  { id: 'account', el: 'Λογαριασμός' },
  { id: 'footer', el: 'Υποσέλιδο' },
  { id: 'mobile-menu', el: 'Μενού κινητού' },
  { id: 'photography', el: 'Φωτογραφία' },
  { id: 'typography', el: 'Τυπογραφία' },
  { id: 'colours', el: 'Χρώματα' },
] as const
export type ComponentId = (typeof COMPONENTS)[number]['id']
export const COMPONENT_IDS = COMPONENTS.map(({ id }) => id) as ComponentId[]
export const componentLabel = (id: ComponentId) => COMPONENTS.find((component) => component.id === id)!.el

/** Dimensions that map to an element of a possible hybrid direction. */
export const HYBRID_ELEMENTS: { dimension: DimensionId; el: string }[] = [
  { dimension: 'header', el: 'κεφαλίδα' },
  { dimension: 'search', el: 'αναζήτηση' },
  { dimension: 'vehicle', el: 'επιλογή οχήματος' },
  { dimension: 'categories', el: 'οργάνωση κατηγοριών' },
  { dimension: 'product-cards', el: 'κάρτες προϊόντων' },
  { dimension: 'product-page', el: 'σελίδα προϊόντος' },
  { dimension: 'cart', el: 'καλάθι' },
  { dimension: 'checkout', el: 'ολοκλήρωση αγοράς' },
  { dimension: 'pro-orders', el: 'επαγγελματικές παραγγελίες' },
  { dimension: 'mobile', el: 'εμπειρία κινητού' },
  { dimension: 'palette', el: 'χρωματική παλέτα' },
  { dimension: 'typography', el: 'τυπογραφία' },
  { dimension: 'photography', el: 'φωτογραφία προϊόντων' },
]

export interface ConceptEvaluation {
  /** Absent key = unanswered. Never defaulted to a number. */
  ratings: Partial<Record<DimensionId, number>>
  components: ComponentId[]
  comments: string
  positives: string
  negatives: string
}

export interface Profile {
  id: string
  name: string
  role: RoleId
  blindSeed: number
  createdAt: string
  concepts: Record<ConceptId, ConceptEvaluation>
  preferred: ConceptId | null
  runnerUp: ConceptId | null
}

export interface EvalState {
  version: number
  activeId: string | null
  profiles: Profile[]
}

export const emptyConceptEvaluation = (): ConceptEvaluation => ({
  ratings: {}, components: [], comments: '', positives: '', negatives: '',
})

export const emptyConcepts = () =>
  Object.fromEntries(CONCEPT_IDS.map((id) => [id, emptyConceptEvaluation()])) as Record<ConceptId, ConceptEvaluation>

export function newProfile(name: string, role: RoleId, id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`): Profile {
  return {
    id, name: name.trim(), role, blindSeed: Math.floor(Math.random() * 2 ** 31),
    createdAt: new Date().toISOString(), concepts: emptyConcepts(), preferred: null, runnerUp: null,
  }
}

export const EMPTY_STATE: EvalState = { version: SCHEMA_VERSION, activeId: null, profiles: [] }

export function answeredCount(profile: Profile) {
  return CONCEPT_IDS.reduce((total, id) => total + Object.keys(profile.concepts[id].ratings).length, 0)
}
export const TOTAL_RATINGS = CONCEPT_IDS.length * DIMENSIONS.length

/** Deterministic seeded shuffle (mulberry32) giving a stable order per evaluator. */
export function blindOrder(seed: number): ConceptId[] {
  let t = seed >>> 0
  const random = () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
  const order = [...CONCEPT_IDS]
  for (let index = order.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[order[index], order[swap]] = [order[swap], order[index]]
  }
  return order
}

export const BLIND_LETTERS = ['Α', 'Β', 'Γ', 'Δ', 'Ε'] as const
export function blindLabels(seed: number): Record<ConceptId, string> {
  const order = blindOrder(seed)
  return Object.fromEntries(order.map((id, index) => [id, `Πρόταση ${BLIND_LETTERS[index]}`])) as Record<ConceptId, string>
}
