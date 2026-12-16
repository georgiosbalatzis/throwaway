# Concept 03 — Automotive Marketplace (Αγορά Ανταλλακτικών)

## Design philosophy
The most conventional, fastest path from "I need X" to "in cart": a search hub first, transparent price, stock and delivery on every card, no decorative friction.

## Audience
Retail drivers and DIY buyers who know a code or a vehicle; professionals can switch to a simulated pro account (collaborative prices, VAT excl., quick order, saved lists, sample invoices marked ΔΕΙΓΜΑ).

## Visual references (principles, not copies)
Large general-purpose parts marketplaces: dense but ordered product cards, a persistent search/vehicle bar, a category mega menu, a compare tray.

## Palette
- #102A43 navy: header strip, footer, headings
- #0066CC action blue: links, primary buttons, focus
- #FF6B00 orange: price emphasis only (underline accent), never text on white
- #F5F7FA canvas; #FFFFFF cards
- #136B43 stock green (always paired with text), #A32626 errors

## Typography
Roboto (text) and Roboto Condensed (display, prices, numerals), both loaded via next/font with the greek subset in the concept layout. Greek verification: `artifacts/screenshots/03/greek-glyphs-1440.png` and all page screenshots show correct Greek glyphs with tonos, no fallback.

## Layout, navigation, search
Promo strip with delivery facts, header with scope select + search + cart total, nav bar with "Όλες οι κατηγορίες" mega menu and vehicle chip, VAT chip. Search offers a keyboard-accessible listbox of suggestions and resolves SKU, manufacturer ref, EAN and brand. Listings keep filters, sort and page in the URL.

## Product presentation
Cards show brand and SKU, key spec line, price with value per litre, stock status with text and lead time, add to cart and compare. PDP: gallery, quantity, wishlist, quote request, specs/compatibility/description tabs, related items.

## B2B experience
Pro login (no credentials) adds a blue "Τιμές συνεργείου" band, pro pricing, VAT excl./incl. toggle, order history with repeat, saved lists, sample invoices, quick order with paste.

## Mobile
Bottom app bar, filter drawer, 44 px targets, wrapping titles; no horizontal overflow checked at 390 and 768.

## Strengths
Familiar, fast, transparent, strongly testable.

## Tradeoffs and limitations
Visually the least distinctive concept by design; dense listings on small screens are long; compare tray limited to 3 products; all data is simulated. The shared Lab button overlaps content at the left edge (shared component). Local builds in a symlinked worktree need `next build --webpack` (Turbopack cannot resolve the symlinked node_modules).

## Refinement Pass 1 (composition, typography, identity, layout)

- Home: the three stacked best-seller rows are now one "Ευπώλητα" row with chip tabs (low price per litre, filters, batteries, belts); on mobile only four cards show per tab.
- Identity: prices use Saira Semi Condensed (replacing Roboto Condensed). The €/λίτρο figure is a price-tag chip with a bolt-head hole. Category tiles carry a tag-corner notch. Brand tiles became a typographic brand line with orange diamond separators.
- Search suggestions: grouped (Προϊόντα, Κατηγορίες, Μάρκες, Κωδικός); product hits show a thumbnail, brand and SKU, price and stock.
- PDP "Συνδυάστε με" renamed "Παρόμοια προϊόντα".
- Mega menu verified and finished: right column shows featured products with prices plus category brands. Compare tray reworked into three slots with thumbnails and per-slot remove; the comparison table shows images.
- Cart delivery: method tiles (ETA, name, price, "Δωρεάν") first, destination and Pieria below. Account: "Η αγορά μου" dashboard with last-order repeat, quick-order and quote tiles, a vertical tab rail with counts in a new order (Παραγγελίες, Προσφορές, Τιμολόγια, Λίστες); the guest page leads with the pro pitch and a slim guest strip.

## Refinement Pass 2

- The product detail tabs scroll horizontally on narrow screens. A fixed price and purchase bar stays above the bottom navigation on phones and at the bottom of the viewport on tablets. Availability, quantity and stock rules govern the same purchase controls at each width.
- Related catalog variants appear under “Εναλλακτικές επιλογές”. Workshop products omit the section because the shared related lists group different types of supplies.
- The mobile filter sheet shows the draft result count as selections change. “Εφαρμογή” commits the draft to the URL. Escape and dismissal discard it. Shared facets and the pack volume control list multi-value facets before single-value facets.
- Home service tiles show delivery estimates from the shipping data, payment options from checkout and instructions for submitting a return request. The shared demo data has no return window, fees or eligibility terms.
- Cart rows use consistent quantity and total columns, with a second row for controls when the cart column is narrow. Product cards display delivery metadata at 13 px. At tablet widths the header gives search its own row. The Lab control sits below the footer on compact screens.
- Category menus and the filter sheet use the same focus-trapping dialog primitive as vehicle selection, comparisons and quotes. Escape restores focus to the opener. Search restores arrow navigation after dismissal. The account tab orientation follows its layout. Form errors, checkout progress and empty quote history use localized feedback. Toast motion respects the reduced-motion preference.
- The Webpack static export generated 5,230 pages using the font assets from the parent worktree’s existing export. This local build used Next’s font-response override after the sandbox rejected Google Fonts requests. The six requested concept routes were checked on disk.
- The browser review is pending. The sandbox denied the static server bind on port 3330 and the Playwright socket connection on port 9323. The approval tool rejected the retries. The desktop and mobile contract runs, responsive measurements and screenshot review require browser access.

## Pass 2 QA

- Kept desktop filter checkboxes responsive while the listing URL updates, so the selected state is visible immediately.
- The responsive sweep reported no horizontal overflow or touch targets below 24 px. Its seed query parameters did not populate the cart or enable the professional account, so those screenshot states require separate setup.
