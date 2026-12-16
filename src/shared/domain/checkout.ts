import type { Audience, Country, Locale } from './types'

export const PAYMENT_METHODS = [
  { id: 'card', label: { el: 'Κάρτα (προσομοίωση)', en: 'Card (simulated)' } },
  { id: 'bank-transfer', label: { el: 'Τραπεζική μεταφορά', en: 'Bank transfer' } },
  { id: 'cash-on-delivery', label: { el: 'Αντικαταβολή', en: 'Cash on delivery' } },
  { id: 'account-credit', label: { el: 'Πίστωση λογαριασμού', en: 'Account credit' } },
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['id']

export const paymentMethods = (audience: Audience) => PAYMENT_METHODS.filter(({ id }) => id !== 'account-credit' || audience === 'pro')

export interface CheckoutDraft {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
  country: Country
  invoice: boolean
  vatNumber: string
  paymentMethod: PaymentMethod
}

export const EMPTY_CHECKOUT: CheckoutDraft = {
  firstName: '', lastName: '', email: '', phone: '', address: '', city: '', postalCode: '',
  country: 'GR', invoice: false, vatNumber: '', paymentMethod: 'card',
}

export const VALIDATION_MESSAGES = {
  required: { el: 'Συμπληρώστε το πεδίο.', en: 'Complete this field.' },
  email: { el: 'Πληκτρολογήστε έγκυρη διεύθυνση email.', en: 'Enter a valid email address.' },
  phoneGR: { el: 'Πληκτρολογήστε 10ψήφιο ελληνικό αριθμό τηλεφώνου.', en: 'Enter a 10-digit Greek phone number.' },
  phoneCY: { el: 'Πληκτρολογήστε 8ψήφιο κυπριακό αριθμό τηλεφώνου.', en: 'Enter an 8-digit Cypriot phone number.' },
  postcodeGR: { el: 'Ο ταχυδρομικός κώδικας πρέπει να έχει 5 ψηφία.', en: 'Enter a 5-digit postal code.' },
  postcodeCY: { el: 'Ο ταχυδρομικός κώδικας πρέπει να έχει 4 ψηφία.', en: 'Enter a 4-digit postal code.' },
  country: { el: 'Επιλέξτε Ελλάδα ή Κύπρο.', en: 'Choose Greece or Cyprus.' },
  vatNumber: { el: 'Πληκτρολογήστε 9ψήφιο ΑΦΜ.', en: 'Enter a 9-digit VAT number.' },
  payment: { el: 'Επιλέξτε διαθέσιμο τρόπο πληρωμής.', en: 'Choose an available payment method.' },
}

export type CheckoutErrors = Partial<Record<keyof CheckoutDraft, string>>

export function validateCheckout(draft: CheckoutDraft, locale: Locale = 'el', audience: Audience = 'retail'): CheckoutErrors {
  const errors: CheckoutErrors = {}
  const assign = (field: keyof CheckoutDraft, key: keyof typeof VALIDATION_MESSAGES) => {
    errors[field] ??= VALIDATION_MESSAGES[key][locale]
  }
  for (const field of ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'] as const) {
    if (!draft[field]?.trim()) assign(field, 'required')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) assign('email', 'email')
  const phone = draft.phone.replace(/[\s()-]/g, '')
  if (draft.country === 'GR') {
    if (!/^(?:(?:\+|00)30)?(?:2\d{9}|69\d{8})$/.test(phone)) assign('phone', 'phoneGR')
    if (!/^\d{5}$/.test(draft.postalCode.replace(/\s/g, ''))) assign('postalCode', 'postcodeGR')
  } else if (draft.country === 'CY') {
    if (!/^(?:(?:\+|00)357)?\d{8}$/.test(phone)) assign('phone', 'phoneCY')
    if (!/^\d{4}$/.test(draft.postalCode.trim())) assign('postalCode', 'postcodeCY')
  } else assign('country', 'country')
  if (draft.invoice && !/^\d{9}$/.test(draft.vatNumber.trim())) assign('vatNumber', draft.vatNumber.trim() ? 'vatNumber' : 'required')
  if (!paymentMethods(audience).some(({ id }) => id === draft.paymentMethod)) assign('paymentMethod', 'payment')
  return errors
}
