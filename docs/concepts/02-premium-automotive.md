# 02 · Premium Automotive

## Design philosophy and audience

An automotive magazine opens into a parts catalog. One full-bleed photograph sets the mood, then the store shifts to fitment, browsing, and visible prices. The concept serves owners planning routine maintenance and workshops that already know the codes they need. The same catalog serves both audiences, with workshop pricing and purchasing tools enabled by a clearly marked demo profile.

The home page takes its editorial pacing from automotive magazines and Porsche’s progression from imagery to a short model summary. The separation between storytelling and task links draws on Mercedes-Benz’s navigation. The photography and interface were composed for this concept using the lab’s existing assets. See the [design research](../design-research.md).

## Palette and type

| Color | Role |
| --- | --- |
| `#111315` Carbon | Masthead, menu, professional account banner, primary text |
| `#25282C` Graphite | Footer and dark supporting surfaces |
| `#C5A572` Champagne | Wordmark arcs, selected language, focus on dark surfaces |
| `#F7F6F3` Porcelain | Main reading surface and text on dark backgrounds |
| `#E7E3DC` Warm stone | Product plates, order summaries, and service-kit band |

Commissioner variable supplies the headlines, wordmark, and vehicle sentence. Manrope variable supplies copy, controls, and tabular figures. Both families load through `next/font` in the concept layout with the Greek and Latin subsets.

## Layout and navigation

The hero holds the headline and a single link into the vehicle selector. The home sequence then alternates a split oil feature, a direct category index, a two-part service strip with actual catalog prices, a timing story, and a workshop entry. The catalog retains broad gutters and three columns at desktop widths. The product page pairs a large gallery with a narrower buy column, then puts specification and fitment notes below.

The masthead transitions from transparent over the hero to carbon as the hero leaves view. A full-screen category index uses large links, with a related photograph that changes on hover or keyboard focus on wider viewports. The vehicle sentence uses three native selects. Applying it keeps the chosen vehicle visible in listings and narrows matching results to its illustrative fitment.

## Search and product presentation

The search overlay supports names, brands, SKU, manufacturer reference, and EAN. The suggestion list includes matching products, categories, brands, and code hints. Arrow keys move through suggestions and Enter opens the selection or submits the typed query. Listing filters, sorting, and pagination use query parameters so the current view can be revisited. A wide viewport places filters in a side panel. On narrow screens the panel is a modal sheet.

Product cards keep price near the name. The detail page exposes alternative product photos when the catalog provides them, packaging, references, specs, stock, and illustrative compatibility. Items available on request show their lead time. An unavailable item offers a simulated notification request. Cart preview is available after adding an item. The full cart includes editable quantities, delivery options by destination, and net, VAT, and payable totals.

## Workshop and mobile experience

The professional profile opens without credentials. It activates workshop pricing, VAT-exclusive display by default, quantity breaks, quick order from pasted codes, order repetition, saved purchasing lists, sample invoices, and quotation requests. A workshop advisor entry leads to the demo RFQ form. Guest checkout shows a sample-data prompt and never requests payment credentials.

The mobile header keeps search, account, and cart within reach. Its category index opens full-screen. The hero changes crop and headline measure, vehicle selects stack, and the catalog uses two columns. Product details, shipping, and order forms move to a single reading column on narrow screens. Native dialogs, visible focus, and reduced-motion styles support keyboard navigation and motion preferences.

## Strengths, tradeoffs, and limits

The imagery and typography establish a distinct storefront while preserving visible prices and clear entry points to part codes and vehicle fitment. Large product plates leave fewer results above the fold, and narrow layouts put purchase controls below the gallery. The professional tools stay within a single account page, which is easy to enter but grows vertically with order history and saved lists. Delivery-method selection is retained during storefront navigation and resets to the destination default after a full reload. Catalog data, invoices, compatibility, contact, quotes, notifications, and orders are illustrative. Form submissions have no external recipients.

## Pass 1 refinement

- Hero now uses `engine-bay` (parts, not a concept car), headline low-left over a stronger left/bottom scrim.
- Product cards: price 17.6 px in the text face, with pack size and "Με ΦΠΑ"/"Χωρίς ΦΠΑ" on the same line.
- Listing: visible facet row above the grid (viscosity chips with counts, "Άμεσα διαθέσιμα"); the side sheet keeps the full set.
- Home service kits: horizontal editorial strips with product photos, parts total and a "Προσθήκη κιτ" action.
- Arrow pills reduced to the hero CTA; `ActionLink` is now a plain primary button.
- Cart: delivery is a "Μεταφορικά" section under the lines (selectable option cards, Pieria toggle after the methods); the summary holds totals only.
- Search suggestions: grouped (Προϊόντα with thumbnail, SKU and price; Κατηγορίες and Μάρκες as large type).
- Account: latest order with Reorder first, then lists, history with visible "Επανάληψη" buttons, then invoices and quotes side by side.

## Pass 2

- The vehicle sentence wraps inline on phones. The apply button has an outlined disabled state and names the next required selection.
- The home oil selection uses two columns on phones and at the narrow tablet breakpoint. Service-kit names wrap in full.
- The phone product page keeps the unit price, VAT mode and purchase or notification action in a fixed bottom bar. The bar uses the same quantity and cart state as the rest of the page and shows the action result beside the price.
- Filter groups with multiple choices appear before groups with one. The desktop filter panel supports Escape and stays open while users adjust chips. On phones it traps focus as a modal. The catalog and search dialogs cycle focus and restore it on close. Search scrolls the active keyboard suggestion into view.
- The latest order and history keep their visible reorder buttons. Their accessible names now include the order number.
- Disabled controls, checkout progress, PDP feedback and low stock have distinct treatments. Concept copy was reviewed in Greek and English. The service kits pair actual kit contents. The PDP has no accessory or alternatives section.

TypeScript and concept ESLint passed. The webpack export completed using locally cached copies of the storefront fonts after the sandbox denied access to Google Fonts. The sandbox also denied the localhost listener on port 3320 and the connection to the shared Chromium server. The desktop and mobile contract runs, responsive measurements and screenshot review are pending.

## Pass 2 QA

- Mobile kit contents wrap; kit and result counts use singular and plural forms.
