# Concept 01 — Precision Engineering

## Philosophy
A parts counter, not a magazine: the interface behaves like a technical catalogue. Rigid grid, hairline rules, tabular product ledgers, monospaced references (SKU / manufacturer ref / EAN) always visible. Differentiation comes from density and exactness rather than imagery.

## Audience
Workshop buyers and informed DIY owners who search by reference first and want fast repeat ordering; retail visitors are served by the vehicle finder and category index.

## Visual references (principles)
Engineering drawings (callout leaders, index numbers), parts-room labelling, datasheet tables.

## Palette
- Graphite `#101820` — header, footer, text
- Steel `#263746` — catalog nav, table heads, professional banner
- Signal `#FFB800` — primary actions only
- Paper `#F4F5F6` — page ground; White `#FFFFFF` — panels
- Muted `#4B5D6A`, Rule `#D5D9DD`, Green `#245738` (stock), Red `#943322` (errors)

## Typography
Roboto Condensed (display), Inter (text), JetBrains Mono (references/prices in ledgers), all loaded via `next/font` in the concept layout with the `greek` subset. Greek verification: `artifacts/screenshots/01/greek-glyphs.png` and every page screenshot show tonos, diaeresis and capitals rendering with the intended faces (no fallback).

## Layout
Framed container (max 1536px) with 32/48/64/96px gutters; hairline-bordered modules; numbered category index (10–50); product lists are ledgers (image / title+refs / specs / availability / price+add) on desktop and stacked rows on mobile.

## Navigation
Utility bar (retail/pro toggle, VAT mode, language), search-led masthead, steel catalog bar with numbered categories, mobile menu toggle, quick-order link in the header.

## Search
Reference-first search with a suggestions listbox (keyboard accessible), a scope tab for code vs product/brand, SKU / manufacturer ref / EAN / brand matching.

## Product presentation
Ledger rows, spec tables, tiered quantity pricing, cross-reference codes, compatibility list, order-slip style buy box on the PDP, photo / schematic gallery tabs.

## B2B
Simulated pro login switches to the steel banner, ex-VAT prices with a VAT toggle, tier pricing, quick order (paste), repeat order, saved lists, sample invoices marked ΔΕΙΓΜΑ, quote requests.

## Mobile
Single-column content on phones, stacked ledger rows, a filter sheet and a fixed product order bar below the desktop breakpoint.

## Strengths
Very fast for known-part buying; strong B2B feel; distinct from the other concepts.

## Tradeoffs / limitations
Less emotional and image-driven than the retail-oriented concepts; dense ledgers need care for long Greek titles; concept is built and tested with the webpack builder inside the worktree (Turbopack rejects the symlinked node_modules).

## Pass 1 refinement (composition, typography, identity, layout)

- Quick order is now a true order-form grid (A/A, code, auto-filled description, qty, pack, net line total, delete); Enter moves between cells and adds rows, pasting multi-line text into a code cell or the paste box (kept open below, native textarea) fills rows. Errors are inline per row.
- Account is an account statement: credit meter, spec-sheet meta row, then ruled tables (invoices, orders, quotes, lists) with column headers, right-aligned condensed amounts, totals rows and shape+text status markers. Section order differs from the other concepts.
- Listing rows: category line drawing + section code column, labelled spec cells (e.g. Ιξώδες | κατηγορία | Συσκ.) at 12px, sticky column header.
- Home: tool shortcuts are one strip; service facts are a spec-sheet table.
- Cart: delivery is a method/estimate/cost sheet under the order lines; totals ends in a graphite payable band; fixed stepper tracks (D9).
- Search suggestions: grouped index sheet with code column, category, price, exact-code highlight.
- Mono is limited to codes; prices and counts use the condensed face with tabular numerals.

## Pass 2 refinement (interaction, responsive, accessibility, polish)

- The product order bar stays at the bottom of the viewport below 900px. It uses the same price, quantity, add-to-cart and notify controls as the desktop order sheet. Cart confirmation and quantity-limit feedback appear alongside the controls.
- Mobile filters open in a native modal sheet. Facets update the listing as they change. The results button shows the current count and closes the sheet. Single-value facets follow multi-value facets on both layouts.
- Cart steppers use fixed-width tracks. Listing spec labels have a 12px minimum, dependent vehicle selects explain which selection comes first, and footer contact details use label–value pairs.
- The mobile menu and dialogs close on Escape and restore focus. The search listbox brings the active result into view during arrow navigation. Order form errors identify their fields, and checkout and cart feedback are localized.
- The PDP has no recommendation section. Availability uses a text label and a shape for each stock state.

## Pass 2 QA

- Mobile quick-order rows retain visible code and quantity labels.

- Stacked product ledger rows below 1200px on both the home and listing pages, giving product names and labelled specifications room to wrap naturally. Specification cells now wrap as a group without splitting Greek words on narrow screens.
