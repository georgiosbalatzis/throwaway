# Concept 05 — Professional Supply Platform (Επαγγελματική Πλατφόρμα Προμηθειών)

## Philosophy and audience
A procurement tool a workshop owner would use every morning, with a public storefront that is honest about what it is: calm, fast, exact. Audience: independent garages, small fleets and retail visitors who arrive by part number. All data, login, invoices and quotes are simulated (invoices are marked ΔΕΙΓΜΑ).

## Visual references (principles)
Trade-counter ordering systems and modern B2B procurement tools: dense tabular listings, strong numerals, no marketing gradients, no logo walls, no feature-card trio.

## Palette
- #103C37 deep green: ink, hero, workspace sub-bar
- #176F61 green: links, primary actions, availability
- #D7F348 lime: selection, accent button, active workspace item (never text on white)
- #F6F8F5 canvas; #E7EFEA wash; #CBD9D1 lines (green-tinted neutrals)

## Typography
IBM Plex Sans via next/font (greek + latin subsets), tabular numerals for prices and quantities, no mono labels. Greek verification: Greek headings, listing rows, cart and account were inspected in 390/768/1440 px screenshots; diacritics and capitals (ΔΕΙΓΜΑ) render correctly with no fallback glyphs.

## Layout and navigation
Top bar with command search, quick-order shortcut, favorites, account, cart; a category strip carries role (retail / professional), VAT mode and language. After simulated professional login the layout switches to a workspace: the sub-bar turns deep green, a sticky sidebar (overview, quick order, lists, orders, invoices, quotes, fleet) appears from 1024 px, and a horizontal tab strip replaces it below that. An overview strip shows counts per section.

## Search
Command search with a keyboard-accessible listbox (arrows, Enter, `/` focuses). Matches SKU, manufacturer reference, EAN, brand and title.

## Product presentation
Listing is a table: image, reference, title, availability, unit price (VAT note), quantity stepper and add. PDP has gallery, price, stock/lead time, quantity, wishlist, RFQ, specs with copyable codes, cross references and illustrative compatibility.

## B2B experience
Professional pricing, VAT excl/incl toggle, quick order (typed row, pasted lines by SKU/EAN/manufacturer ref, CSV read client-side), repeat order, saved lists, sample invoices, RFQ, fleet vehicles. Retail mode stays a plain, simple storefront.

## Mobile
Menu sheet (dialog) with workspace and catalog links, full-width search, 44 px targets, stacked rows, sticky quick-order action for pros.

## Strengths / tradeoffs / limitations
Strong at repeat purchasing and precision lookups; visually restrained, so less emotive for retail browsing. Production build in a git worktree with a symlinked node_modules needs `next build --webpack` (Turbopack rejects the out-of-root symlink). Account and fleet data are local demo state only.

## Pass 1 refinement (composition, typography, identity, layout)

- Home: seven distinct category icons (droplet, cog, flask, filter, battery, belt, wrench) replace the repeated cube; "κωδικοί" lowercased; logistics photo switched to `pallet-prep.webp` (working warehouse, no plant-lined aisle).
- Listing reads as a procurement table: sticky dark header with sortable columns (Είδη, Διαθεσιμότητα, Τιμή), per-row checkbox with a "Προσθήκη επιλεγμένων" multi-add bar, pack-size hint, "in cart" count, a tier-price column (with the active break highlighted) in trade mode, and a row highlight when qty is changed or the row is selected. The native sort select and all test ids are kept.
- Quick order: the sticky pro bar is hidden on the quick-order route; the card heading is now "Καταχώριση γραμμών" with a keyboard hint (code, Tab, qty, Enter); entry and paste/CSV sit side by side on desktop; CSV uses a localised styled label with the selected file name instead of the native English file input.
- Cart delivery: a method table (method, estimate, cost) with the selected row marked, and the Pieria option as a modifier below it.
- Search suggestions: grouped (Είδη, Κατηγορία, Μάρκα, Κωδικός) with thumbnails, price and stock for products, category icons, and a keyboard hint footer.
- Account: sections follow the sidebar order in a dashboard grid (orders + lists, invoices + fleet, quotes) with table headers on orders and invoices; the mobile workspace tab strip fades at the right edge.
