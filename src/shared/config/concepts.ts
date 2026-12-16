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

export const CONCEPTS: Concept[] = [
  {
    id: '01', slug: 'precision-engineering',
    name: { el: 'Τεχνική Ακρίβεια', en: 'Precision Engineering' },
    palette: ['#101820', '#263746', '#FFB800', '#F4F5F6', '#4B5D6A'],
    fonts: { display: 'Roboto Condensed', text: 'Inter' },
    descriptionEl: 'Κατάλογος-εργαλείο για ακριβή αναζήτηση: αναζήτηση με κωδικό, πίνακες προϊόντων με τεχνικά στοιχεία και ισχυρή γρήγορη παραγγελία για συνεργεία.',
    descriptionEn: 'A catalogue tool built for exact lookup: code-first search, ledger-style product tables and a strong quick-order workflow for workshops.',
  },
  {
    id: '02', slug: 'premium-automotive',
    name: { el: 'Premium Αυτοκίνηση', en: 'Premium Automotive' },
    palette: ['#111315', '#25282C', '#C5A572', '#F7F6F3', '#E7E3DC'],
    fonts: { display: 'Commissioner', text: 'Manrope' },
    descriptionEl: 'Εκδοτική κομψότητα για ανταλλακτικά: πρώτα η φωτογραφία, μετά το όχημα και οι καθαρές τιμές, με ξεχωριστό περιβάλλον για συνεργεία.',
    descriptionEn: 'Editorial elegance for parts: photography first, then the vehicle and clear prices, with a distinct environment for workshops.',
  },
  {
    id: '03', slug: 'automotive-marketplace',
    name: { el: 'Αγορά Ανταλλακτικών', en: 'Automotive Marketplace' },
    palette: ['#102A43', '#0066CC', '#FF6B00', '#F5F7FA', '#136B43'],
    fonts: { display: 'Roboto Condensed', text: 'Roboto' },
    descriptionEl: 'Η πιο άμεση διαδρομή από το «χρειάζομαι» στο καλάθι: κεντρική αναζήτηση, καθαρή τιμή, διαθεσιμότητα και χρόνος παράδοσης σε κάθε προϊόν.',
    descriptionEn: 'The most direct route from "I need it" to the cart: central search, with clear price, stock and delivery time on every product.',
  },
  {
    id: '04', slug: 'racing-dna',
    name: { el: 'Αγωνιστικό DNA', en: 'Racing DNA' },
    palette: ['#111111', '#252525', '#E10600', '#F2F2F2', '#8A8A8A'],
    fonts: { display: 'Fira Sans Extra Condensed', text: 'Fira Sans' },
    descriptionEl: 'Ενέργεια μηχανοκίνησης με διαγώνιες τομές, μεγάλα νούμερα προδιαγραφών και το κόκκινο ως σήμα δράσης: γκαράζ οχήματος, γρήγορη παραγγελία και καθαρές τιμές για συνεργεία.',
    descriptionEn: 'Motorsport energy with diagonal cuts, giant spec numerals and red as the action signal: a vehicle garage, quick order and clear prices for workshops.',
  },
  {
    id: '05', slug: 'professional-supply-platform',
    name: { el: 'Επαγγελματική Πλατφόρμα Προμηθειών', en: 'Professional Supply Platform' },
    palette: ['#103C37', '#176F61', '#D7F348', '#F6F8F5', '#E7EFEA'],
    fonts: { display: 'IBM Plex Sans', text: 'IBM Plex Sans' },
    descriptionEl: 'Ο χώρος προμηθειών του συνεργείου: αναζήτηση με κωδικό, γρήγορη παραγγελία, λίστες και επανάληψη παραγγελιών, με σαφή διάκριση λιανικής και επαγγελματικής χρήσης.',
    descriptionEn: "The workshop's purchasing workspace: search by part number, quick order, saved lists and repeat orders, with a clear split between retail and professional use.",
  },
]
