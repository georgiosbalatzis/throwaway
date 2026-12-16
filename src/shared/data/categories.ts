import type { Category } from '../domain/types'

function category(id: string, el: string, en: string, icon: string, imageKey: string, children?: Category[]): Category {
  return { id, slug: id, name: { el, en }, icon, imageKey, children }
}

export const CATEGORIES = [
  category('engine-oils', 'Λιπαντικά κινητήρα', 'Engine oils', 'Droplet', 'oil-velnor-5w30-5l', [
    category('passenger-oils', 'Λιπαντικά επιβατικών', 'Passenger car oils', 'Car', 'oil-velnor-5w30-5l'),
    category('heavy-duty-oils', 'Λιπαντικά βαρέων οχημάτων', 'Heavy-duty oils', 'Truck', 'oil-velnor-15w40-20l'),
  ]),
  category('transmission-oils', 'Λιπαντικά μετάδοσης', 'Transmission oils', 'Cog', 'gear-drava-75w90-1l', [
    category('gear-oils', 'Βαλβολίνες', 'Gear oils', 'Cog', 'gear-drava-75w90-1l'),
    category('atf', 'Υγρά αυτόματης μετάδοσης', 'Automatic transmission fluids', 'Droplet', 'atf-drava-1l'),
  ]),
  category('fluids', 'Γράσα και υγρά', 'Greases and fluids', 'FlaskConical', 'coolant-drava-5l', [
    category('grease', 'Γράσα', 'Greases', 'Droplet', 'grease-drava-400g'),
    category('coolant', 'Ψυκτικά υγρά', 'Coolants', 'Thermometer', 'coolant-drava-5l'),
    category('brake-fluid', 'Υγρά φρένων', 'Brake fluids', 'Droplet', 'brakefluid-drava-500ml'),
  ]),
  category('filters', 'Φίλτρα', 'Filters', 'Layers', 'filter-oil-korvex-spinon', [
    category('oil-filters', 'Φίλτρα λαδιού', 'Oil filters', 'Cylinder', 'filter-oil-korvex-spinon'),
    category('air-filters', 'Φίλτρα αέρα', 'Air filters', 'Wind', 'filter-air-puralis-panel'),
    category('fuel-filters', 'Φίλτρα καυσίμου', 'Fuel filters', 'Fuel', 'filter-fuel-korvex-diesel'),
    category('cabin-filters', 'Φίλτρα καμπίνας', 'Cabin filters', 'Fan', 'filter-cabin-puralis'),
  ]),
  category('batteries', 'Μπαταρίες', 'Batteries', 'BatteryCharging', 'battery-voltark-60', [
    category('passenger-batteries', 'Μπαταρίες επιβατικών', 'Passenger car batteries', 'Car', 'battery-voltark-60'),
    category('commercial-batteries', 'Μπαταρίες επαγγελματικών', 'Commercial vehicle batteries', 'Truck', 'battery-voltark-hd-180'),
  ]),
  category('belts', 'Ιμάντες και κιτ', 'Belts and kits', 'CircleDashed', 'kit-torvik-timing', [
    category('drive-belts', 'Ιμάντες βοηθητικών', 'Drive belts', 'CircleDashed', 'belt-torvik-ribbed'),
    category('timing-belts', 'Ιμάντες χρονισμού', 'Timing belts', 'Timer', 'belt-torvik-timing'),
    category('timing-kits', 'Κιτ χρονισμού', 'Timing kits', 'Package', 'kit-torvik-timing'),
  ]),
  category('workshop', 'Αναλώσιμα συνεργείου', 'Workshop consumables', 'Wrench', 'werka-brake-cleaner', [
    category('cleaners', 'Καθαριστικά', 'Cleaners', 'SprayCan', 'werka-brake-cleaner'),
    category('supplies', 'Υλικά συνεργείου', 'Workshop supplies', 'Package', 'werka-nitrile-gloves'),
  ]),
]

export const ALL_CATEGORIES = CATEGORIES.flatMap((entry) => [entry, ...entry.children ?? []])
export const CATEGORY_BY_ID = new Map(ALL_CATEGORIES.map((entry) => [entry.id, entry]))

export function allCategorySlugs() {
  return ALL_CATEGORIES.map(({ slug }) => ({ slug }))
}
