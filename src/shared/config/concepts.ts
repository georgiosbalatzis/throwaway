export const CONCEPT_IDS = ['01', '02', '03', '04', '05'] as const
export type ConceptId = (typeof CONCEPT_IDS)[number]

export interface Concept {
  id: ConceptId
  slug: string
  name: { el: string; en: string }
  palette: string[]
  fonts: { display: string; text: string }
  descriptionEl: string
  descriptionEn: string
}

const entries: [ConceptId, string, string, string][] = [
  ['01', 'precision-engineering', 'Τεχνική Ακρίβεια', 'Precision Engineering'],
  ['02', 'premium-automotive', 'Premium Αυτοκίνηση', 'Premium Automotive'],
  ['03', 'automotive-marketplace', 'Αγορά Ανταλλακτικών', 'Automotive Marketplace'],
  ['04', 'racing-dna', 'Αγωνιστικό DNA', 'Racing DNA'],
  ['05', 'professional-supply-platform', 'Επαγγελματική Πλατφόρμα Προμηθειών', 'Professional Supply Platform'],
]

export const CONCEPTS: Concept[] = entries.map(([id, slug, el, en]) => ({
  id, slug, name: { el, en }, palette: [], fonts: { display: '', text: '' },
  descriptionEl: '', descriptionEn: '',
}))
