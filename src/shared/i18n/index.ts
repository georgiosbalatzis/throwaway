import { VALIDATION_MESSAGES } from '../domain/checkout'
import type { Locale, Localized } from '../domain/types'

export type { Locale, Localized }
export const DEFAULT_LOCALE: Locale = 'el'
export const LOCALE_STORAGE_KEY = 'motora-lab:v1:lang'
export const isLocale = (value: unknown): value is Locale => value === 'el' || value === 'en'
export const localized = (field: Localized, locale: Locale) => field[locale]
const region = (locale: Locale) => locale === 'el' ? 'el-GR' : 'en-IE'

export function formatDate(date: Date | string, locale: Locale, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) {
  return new Intl.DateTimeFormat(region(locale), { timeZone: 'Europe/Athens', ...options }).format(new Date(date))
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(region(locale), options).format(value)
}

export const COMMERCE = {
  search: { el: 'Αναζήτηση ανταλλακτικών', en: 'Search for parts' },
  searchByCode: { el: 'Αναζήτηση με κωδικό', en: 'Search by code' },
  chooseVehicle: { el: 'Επιλέξτε το όχημά σας', en: 'Select your vehicle' },
  engineOils: { el: 'Λιπαντικά κινητήρα', en: 'Engine oils' },
  oilFilters: { el: 'Φίλτρα λαδιού', en: 'Oil filters' },
  in_stock: { el: 'Άμεσα διαθέσιμο', en: 'In stock' },
  low_stock: { el: 'Περιορισμένο απόθεμα', en: 'Low stock' },
  on_request: { el: 'Κατόπιν παραγγελίας', en: 'Available on request' },
  out_of_stock: { el: 'Εξαντλημένο', en: 'Out of stock' },
  addToCart: { el: 'Προσθήκη στο καλάθι', en: 'Add to cart' },
  proAccount: { el: 'Επαγγελματικός λογαριασμός', en: 'Professional account' },
  quickOrder: { el: 'Γρήγορη παραγγελία', en: 'Quick order' },
  requestQuote: { el: 'Ζητήστε προσφορά', en: 'Request a quote' },
  specs: { el: 'Τεχνικά χαρακτηριστικά', en: 'Technical specifications' },
  compatibleVehicles: { el: 'Συμβατά οχήματα', en: 'Compatible vehicles' },
  repeatOrders: { el: 'Επαναλαμβανόμενες παραγγελίες', en: 'Repeat orders' },
  cart: { el: 'Καλάθι', en: 'Cart' },
  emptyCart: { el: 'Το καλάθι σας είναι άδειο.', en: 'Your cart is empty.' },
  checkout: { el: 'Ολοκλήρωση παραγγελίας', en: 'Checkout' },
  shipping: { el: 'Μεταφορικά', en: 'Shipping' },
  subtotal: { el: 'Μερικό σύνολο', en: 'Subtotal' },
  total: { el: 'Σύνολο', en: 'Total' },
  vat: { el: 'ΦΠΑ', en: 'VAT' },
  vatIncl: { el: 'Με ΦΠΑ', en: 'Including VAT' },
  vatExcl: { el: 'Χωρίς ΦΠΑ', en: 'Excluding VAT' },
  quantity: { el: 'Ποσότητα', en: 'Quantity' },
  unit: { el: 'τεμ.', en: 'pc' },
  pack: { el: 'συσκ.', en: 'pack' },
  litres: { el: 'λίτρα', en: 'litres' },
  businessDays: { el: 'εργάσιμες ημέρες', en: 'business days' },
  favorites: { el: 'Αγαπημένα', en: 'Favorites' },
  remove: { el: 'Αφαίρεση', en: 'Remove' },
  filters: { el: 'Φίλτρα', en: 'Filters' },
  emptyResults: { el: 'Δεν βρέθηκαν προϊόντα.', en: 'No products found.' },
  contact: { el: 'Επικοινωνία', en: 'Contact' },
  simulated: { el: 'Λειτουργία επίδειξης. Χρησιμοποιήστε ενδεικτικά στοιχεία.', en: 'Demo mode. Use sample details.' },
  ...VALIDATION_MESSAGES,
} satisfies Record<string, Localized>

export type CommerceTerm = keyof typeof COMMERCE
