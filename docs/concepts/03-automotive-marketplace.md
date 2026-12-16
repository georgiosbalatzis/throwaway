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
