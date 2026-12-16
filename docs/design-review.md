# MOTORA design lab: independent design review (Phase G)

Reviewer: an independent reviewer who did not build any concept. Date: 2026-12-16.
The scores below diagnose problems. They do not rank the concepts, and this review does not name a winner.

## 1. Method and evidence

- **Briefs read:** `PRODUCT.md`, `orchestration/concept-briefs.md` (differentiation matrix) and `docs/design-research.md`. Criteria were applied from web-design-guidelines, accessibility (WCAG 2.1 A/AA, visible issues only), impeccable `critique.md` and frontend-design.
- **Screenshots:** canonical captures from `artifacts/screenshots/0N/<page>-<w>x<h>[-full].png`. I viewed home, category, product, cart, account and quick-order at 1440 and 390 for all five concepts, plus home and category at 768. Downscaled and stitched copies are in `artifacts/review/j/`. Note that the captures load `?preview=1`, which hides the shared Lab bar. Lab overlap therefore had to be checked on the live site.
- **Live checks:** run with Playwright (Chromium) against `http://127.0.0.1:3100/throwaway`. The scripts are in the session scratchpad and their output is in `artifacts/review/{lab,ix}/`. They covered:
  - Lab-bar hit-testing while scrolling each page at 390 and 1440.
  - Horizontal-overflow detection at 390 and 768.
  - Header search suggestions, including an all-caps query without accents.
  - Mobile menus, mobile filters, the guest account screen and the 05 pro login.
  - Computed contrast for suspect text.
- **Orchestrator observations checked:**
  - **02 and 04 share a hero formula: confirmed.** Both use a dark ¾ car beauty shot on the right with a 4-line headline and CTA on the left (`public/lab/previews/02-desktop.webp`, `04-desktop.webp`; `artifacts/review/j/hero-24.png`).
  - **The Lab button overlaps content: confirmed at 390 in every concept.** There is no overlap at 1440 except passing scroll content (§6.1).
  - **Gallery type crops cut headlines: confirmed for 02 and 04.** 01 loses its descenders and 03 shows a sliver of the subtitle (`artifacts/review/j/types.png`). The cause is `scripts/capture.mjs` `captureTypeSample`, which caps the crop height with `Math.min(220, …)` regardless of line breaks. This is a lab-script fix, not a concept fix.

## 2. Per-concept scorecard (1–5, diagnostic)

| Criterion | 01 Precision | 02 Premium | 03 Marketplace | 04 Racing | 05 Supply |
|---|---|---|---|---|---|
| Distinctiveness | 4. Gauge-block logo, numbered catalogue bar and mono codes are unique (`01/home-1440x1000-full`) | 3. Its own identity, but the hero formula matches 04 (`02/home-1440x1000`) | 3. Deliberately conventional; the blue search band is generic (`03/home-1440x1000`) | 4. Chamfered dark cards and spec numerals are unique; the hero is not (`04/home-1440x1000`) | 4. The calm green app shell and real UI excerpts are unique (`05/home-1440x1000`) |
| Visual hierarchy | 4. Finder, catalogue and spec table read in order | 4. One idea per band, though prices sink | 3. Equal weight everywhere; home runs to 6,759 px on mobile | 3. Everything is uppercase, red and huge, so nothing leads | 4. Hero, quick order and categories are clear |
| Typography | 4. Condensed display with functional mono; table labels are 11 px | 4. Commissioner-style display is confident; grid prices are 12 px | 3. Roboto/Condensed is serviceable but anonymous | 3. Condensed italic all-caps Greek through nav, buttons and spec labels; outline numerals | 4. Plex is legible and tabular |
| Greek language quality | 4. Correct trade terms; the footer shows "Πόλη / Κατερίνη / Email" as bare labels | 4. Natural headline; "Οδηγώ ένα" works | 4. Correct; payment and returns copy is meta-text ("Λειτουργία επίδειξης…") | 3. "70AH" (should be Ah), "ΑΝΑΛΥΣΗ ΓΡΑΜΜΩΝ", the nav "ΚΙΝΗΤΗΡΑΣ" for engine oils, "116T"/"141T" | 4. "120 Κωδικοί" is wrongly capitalised; the native file input shows "Choose File / No file chosen" in English (`05/quick-order-1440x1000`) |
| Photography | 4. The flat-lay with leader lines answers "what do you sell" | 3. Generic unbranded render of a concept car; oil pour, belt and dusk shots are strong | 3. The van-dispatch tile is good; the rest is packshots | 3. Dramatic but AI-generic (glowing disc, moody mechanic) | 3. The warehouse aisle with potted plants feels staged |
| Brand credibility | 4. Instrument-like, precise | 4. Premium and restrained | 3. Reads as a template marketplace | 3. Energetic but borders on gaming-poster | 4. Feels like a trustworthy tool |
| Commercial credibility | 4. Prices, stock and qty+add on every row | 3. Prices are small (12–13 px) with no unit price, and filters sit behind a sheet | 5. Price, €/λίτρο, stock, delivery line, compare and free-shipping bar | 4. Kits with totals and clear prices | 4. Pack size, "Με ΦΠΑ" and warehouse stock |
| Automotive relevance | 4 | 3. Car beauty shots, not parts | 4 | 5 | 3. Could be any B2B supply store |
| Search usability | 5. Code / product-or-brand mode tabs with code-first placeholder (`ix/01-search-suggest.png`) | 3. Full-screen overlay works, but the hero gives no search field | 5. Scope select, popular searches, large field | 4. Suggestions include "Αναζήτηση κωδικού" | 4. `/` hint and command field; truncated to "Κωδικός," at 768 (`j/t5-home.png`) |
| Product discovery | 4. Numbered catalogue index and subcategory lists | 2. Typographic category list; listing shows no facets | 5. Mega menu, 12-tile categories, compare, grid/list toggle | 4. Category blades and numeral cards | 3. Compact category list with counts and "Από" prices |
| Conversion potential | 4 | 3 | 5 | 4 | 4 |
| B2B usefulness | 3. A paste box instead of the briefed order-form grid; the account is a list stack | 2. Discreet; repeat order is a text link | 3. Tabbed account and paste box | 3. Shortcuts panel (repeat, lists) beside the paste box is useful | 5. Workspace sidebar, stats, SKU+qty entry, paste, CSV, fleet |
| Mobile usability | 3. Price and CTA fall below the fold on the PDP; filters expand inline | 3. Mad-libs collapses to stacked selects; the 3-up product row is cramped (`02/home-390x844-full`) | 4. Bottom tab bar; PDP tabs wrap and pages are very long | 3. 1 px horizontal overflow on every page and 5 px on the 768 cart | 3. Sticky pro bar is covered by Lab and repeats on the quick-order page itself |
| Accessibility (visible) | 3. 11 px grey spec labels; dependent selects look disabled | 3. 12 px prices; disabled CTA dimmed to 0.58 opacity | 3. Dense small text on cards | 2. Long all-caps Greek labels; the 11 px garage label; disabled pink "ΕΦΑΡΜΟΓΗ ΣΤΟ ΓΚΑΡΑΖ" | 4. Good contrast; disabled buttons at 0.63 opacity look like primary buttons |
| Visual consistency | 4 | 4 | 4 | 4 | 4 |

## 3. Pairwise matrix and findings

"Different agency?" asks whether the two concepts still read as different agencies at a glance (home + listing + PDP).

| Pair | Different agency? | Shared patterns observed | Verdict |
|---|---|---|---|
| 01–02 | Yes | Only the shared cart delivery block | OK |
| 01–03 | Yes | Same facet sidebar (disclosure triangles, same order and counts), same suggestion list anatomy, same outlined subcategory buttons under H1 | OK, watch facets |
| 01–04 | Mostly | Account page has the same section stack and row anatomy (orders with "Επανάληψη", lists, invoices, RFQ) (`01/04 account-1440x1000-full`) | Minor |
| **01–05** | **Borderline** | Both light with a left facet sidebar and a listing table (thumb, name, SKU, availability, price, qty, add); same outlined subcategory buttons; same paste-textarea quick order; same account order rows | **Problematic.** Weaker: **01** on B2B (it drifted to 03/05's paste box instead of its briefed ledger and order-form grid) |
| 02–03 | Yes | None of note | OK |
| **02–04** | **No (hero)** | Same hero formula: dark full-bleed car beauty shot, ¾ view, 4-line headline left, CTA below. Both choose a sleek unbranded coupé (`j/hero-24.png`) | **Problematic.** Weaker: **04**. Its brief asks for an angled clipped photo and track/pit imagery, while 02's brief owns the full-bleed cinematic hero |
| 02–05 | Yes | None | OK |
| 03–04 | Yes | Commerce card anatomy (brand·SKU line, title, price, stock, add + secondary icon) differs only in tokens and chamfer; "Συνδυάστε με / Συνδυάζονται με" both show sibling oils | Minor |
| 03–05 | Yes | Same two-card guest/pro chooser on the logged-out account page (`ix/0{3,4,5}-account-guest.png`) | Minor |
| 04–05 | Yes | Same guest/pro chooser | OK |

Patterns shared by all five concepts. Most come from shared components or data, but they are visible in every screenshot:

1. **Cart delivery block.** It has the same content and order everywhere ("Παράδοση εντός Πιερίας" checkbox, then Παραλαβή / Courier Ελλάδας / Μεταφορική παλέτας radios, then totals). Only the tokens differ (`0N/cart-1440x1000`).
2. **Search suggestions.** All show the same text-only list: 4 products plus a "5W-30 · Κωδικός" row, with no thumbnails, prices or categories (`artifacts/review/j/ix-suggest.png`).
3. **Account page section order and rows.** All use Orders → Lists → Invoices → RFQ.
4. **Filler catalogue rows.** All show rows such as "Λιπαντικά επιβατικών VELNOR 0W-20 · API SP (VN-S530C3-5-D1)", generated in `src/shared/data/fixtures.ts`. They carry a 5W-30 packshot under a 0W-20 name, which is worst in 04 where the numeral is giant (`04/category-1440x1000-full`). The facet "Μάρκα: VELNOR 120" has a single value and is still shown first.

## 4. AI-pattern scan

| Concept | Findings |
|---|---|
| 01 | Three consecutive rows of equal tiles (tool shortcuts ×4, catalogue ×5, service facts ×4). Mono has spread from codes to counts and cart prices ("38,90 €" with a mono comma looks like code). The footer "spec sheet" reads as unfilled labels. No gradients, no emoji. |
| 02 | A generic AI concept-car hero. Circular arrow pills are on every CTA (pill overuse). Large empty headlines over thin content in the "Υλικά για το επόμενο σέρβις" band. Link-only kit lists. |
| 03 | Card soup by design. On the home page, three identical "best-seller" rows follow the 12-tile grid. Brand names sit in boxed text tiles (logo-wall feel). The help block and payment/returns tiles contain filler meta-copy. |
| 04 | Outline numerals in the kit cards are decorative ("4×" means nothing). "»" chevrons are used as bullets. Uppercase covers headings, nav, buttons and spec labels. AI-looking mood imagery (mechanic portraits, glowing disc). Three equal kit cards. |
| 05 | The same cube icon is repeated on all 7 category rows (`05/home-1440x1000`), which works as a placeholder icon. "Δείγμα" badges repeat in every panel. A 4-tile stat row is acceptable. Otherwise clean, with no gradients. |

## 5. Defects (verified)

| # | Concept | Defect | Evidence |
|---|---|---|---|
| D1 | all (shared `src/shared/lab-bar`) | At 390 the fixed Lab button (12,790 → 62,832) covers content. It hides the start of the price in 02 PDP ("38,90 €" reads "90 €"), the title in 03 and 04 PDP, the "Χρήση κωδικού δείγματος" link in 05 home, the "Μοντέλο" select in 02 home, filter checkboxes in 01/03/04/05 and the footer text "Κατερίνη" in 05. In 05 pro mode it covers the icon and first letters of the sticky "Γρήγορη παραγγελία" bar on every page. 03 lifts the button above its tab bar correctly. | `artifacts/review/j/lab-sum.png`, `j/ix-05pro.png`, `j/ix-mob.png` |
| D2 | 04 | Horizontal overflow at 390 on every page: `.c4-garage` and `.c4-menu-toggle` reach 391 px | `04/*-390x844-full.png` are 391 px wide |
| D3 | 04 | Overflow at 768 on the cart: `.c4-summary` reaches 773 px | `04/cart-768x1024-full.png` (773 px wide) |
| D4 | 04 | The category blade scroller starts flush at x=0, cutting the first label "ΛΙΠΑΝΤΙΚΑ ΚΙΝΗΤΗΡΑ", while the heading is inset | `artifacts/review/j/04-blades.png` |
| D5 | 04 | Spec numerals overprint the product photo ("116T" sits on the belt) and uppercase turns "70 Ah" into "70AH" | `j/04-cards.png` |
| D6 | 05 | The native file input renders the English "Choose File / No file chosen" | `j/q5file.png` |
| D7 | 05 | The sticky pro "Γρήγορη παραγγελία" bar also shows on `/05/quick-order` and overlaps the paste textarea while scrolling | `05/quick-order-390x844-full.png` |
| D8 | 05 | The filter count wraps ("Περιορισμένο απόθεμα 1 / 1") | `05/category-1440x1000-full.png` |
| D9 | 01, 03, 04 | Cart qty steppers shift horizontally per row because they align to the variable price width | `01/03/04 cart-1440x1000` |
| D10 | 03 | PDP tabs wrap at 390 ("Περιγραφή" drops to a second line) | `03/product-390x844-full.png` |
| D11 | 03, 04 | "Συνδυάστε με / Συνδυάζονται με" lists sibling oils (`relatedSkus` = same category), which is the wrong label for alternatives | `03/04 product-1440x1000-full` |
| D12 | lab | Gallery type crops cut lines (02, 04), clip descenders (01) and leak subtitle text (03) | `j/types.png`, `scripts/capture.mjs` |
| D13 | all | No mobile PDP keeps price + add-to-cart reachable (no sticky buy bar); on 01 the CTA starts at about y=1100 | `0N/product-390x844-full.png` |
| D14 | 02 | Mobile home product trio is 3-up at 390, so titles wrap to 5 lines | `02/home-390x844-full.png` |

## 6. Prioritised fix lists per concept

Each fix is scoped to the concept's own files under `src/concepts/0N/`. The shared-scope fixes follow the five concepts in §6.6.

### 01 Precision Engineering (`src/concepts/01/*`, `precision.css`)

**Pass 1: composition, typography, identity, layout**
1. Rebuild `/01/quick-order` (`Workshop.tsx`, the `quick-input` textarea) as the briefed **order-form grid**: numbered ledger rows (Κωδικός | Περιγραφή, resolved | Συσκ. | Ποσ. | Τιμή | Σύνολο), add-row on Enter, and paste as a secondary disclosure. This separates 01 from 03/05 (`01/quick-order-1440x1000`).
2. Make the account a ledger (`Workshop.tsx`): one continuous ruled table per section with column headers, right-aligned mono amounts and the order status shown as a shape + text marker. Today it shares 04's card rows (`01/account-1440x1000-full`).
3. Differentiate the listing from 05 (`Listing.tsx`): add a category line drawing in the first column, make the spec column carry 2–3 labelled spec cells (Ιξώδες | ACEA | Συσκ.) instead of one sentence, and use sticky column headers (`01/category-1440x1000-full`).
4. Break the three equal-tile rows on home (`Home.tsx`). Make the tool shortcuts a single tool strip and keep the catalogue grid. Set the service facts as a spec-sheet table, not 4 tiles.
5. Limit mono to codes (SKU, ref, EAN, section numbers). Set prices and counts in the condensed face with tabular numerals.

**Pass 2: interaction, responsive, accessibility, polish**
1. On mobile PDP (`ProductDetail.tsx`), move the "Δελτίο παραγγελίας" price + qty + add above the gallery tabs, or add a sticky bottom order bar (`01/product-390x844-full`).
2. Raise the 11 px grey spec labels ("Ιξώδες και κατηγορία") to ≥12 px. Give dependent selects a visible "επιλέξτε πρώτα μάρκα" hint instead of a disabled-grey fill.
3. Align the cart stepper column to a fixed track (`Checkout.tsx`) (D9).
4. Turn mobile filters into a sheet with a "Εμφάνιση 120 αποτελεσμάτων" apply button (`ix/01-m-filters.png`).
5. Replace the footer's bare "Πόλη / Κατερίνη / Email" labels with label:value pairs.

### 02 Premium Automotive (`src/concepts/02/*`, `premium.css`)

**Pass 1: composition, typography, identity, layout**
1. Keep the full-bleed cinematic hero, which is 02's brief and not 04's, but move the headline **low-left** as briefed (it is vertically centred now). Consider `engine-bay`/`hands-cabin` instead of a generic concept car so the image says "parts", not "car configurator" (`02/home-1440x1000`).
2. Make prices calm but obvious (`Listing.tsx`, `premium.css`): grid price at ≥15 px in the text face, pack size on the same line, a visible "Με ΦΠΑ" (`02/category-1440x1000-full`).
3. Give the listing a minimal visible facet row (Ιξώδες chips, Συσκευασία) above the grid. Keep the side sheet for the rest.
4. Present the service kits as the briefed horizontal editorial strip with kit photos and a "Προσθήκη κιτ" action, not two link lists (`02/home-1440x1000-full`, right column).
5. Reduce the circular-arrow pill motif to the primary CTA. Use plain text links elsewhere.

**Pass 2: interaction, responsive, accessibility, polish**
1. On mobile, keep the vehicle sentence as a sentence: wrap the inline selects ("Οδηγώ ένα [Μάρκα] [Μοντέλο] [Κινητήρας]") rather than stacking them as a form (`Vehicle.tsx`, `02/home-390x844`).
2. Make the home oil trio a 2-up row or a horizontal scroller at 390 (D14).
3. Add a sticky mobile buy bar on the PDP (`ProductDetail.tsx`). Lab currently hides the price there (D1).
4. Replace the 0.58-opacity disabled "Επιλογή οχήματος" with an enabled button that validates, or an outlined disabled state with a reason.
5. Give B2B a visible "Επανάληψη" button per order instead of underlined text (`Account.tsx`).

### 03 Automotive Marketplace (`src/concepts/03/*`, `store.css`)

**Pass 1: composition, typography, identity, layout**
1. Shorten home (`Store.tsx`): show one best-seller row with category tabs instead of three stacked rows. Mobile home is currently 6,759 px (`03/home-390x844-full`).
2. Strengthen identity beyond tokens. Use the tag/bolt symbol as a recurring device (price tag on the €/λίτρο figure, category tile corners). Pick a less default numeral face for prices (Roboto Condensed bold now) so it does not read as a template.
3. Make search suggestions marketplace-grade (`Store.tsx` header search): thumbnail, price and stock per hit, plus "Κατηγορίες" and "Μάρκες" groups (`ix/03-search-suggest.png`).
4. Rename "Συνδυάστε με" to "Παρόμοια προϊόντα", or source true complements (filter for an oil) in `Products.tsx` (D11).
5. Replace the boxed brand-name tiles with a single typographic brand line or brand filter links.

**Pass 2: interaction, responsive, accessibility, polish**
1. Make PDP tabs scroll horizontally at 390, or switch to an accordion (D10).
2. Add a sticky add-to-cart above the bottom tab bar on mobile PDP.
3. Replace the meta-copy in payment and returns tiles ("Λειτουργία επίδειξης…") with the actual illustrative policy from `shipping.ts`.
4. Turn mobile filters into a sheet with a live count and an "Εφαρμογή" button (`ix/03-m-filters.png`).
5. Fix cart stepper alignment (D9). Raise the 12 px card meta text (delivery line) to 13 px.

### 04 Racing DNA (`src/concepts/04/*`, `c04.css`)

**Pass 1: composition, typography, identity, layout**
1. **Redesign the hero to leave 02's formula** (`Home.tsx`, `c04.css`). Clip `hero-track` (or `pit-garage`) into a right-hand panel with a hard 10° diagonal edge. Put the headline on a solid black field with the red speed rule. Overlap the garage spec-plate across the cut. Move away from the ¾ coupé beauty shot (`j/hero-24.png`).
2. Limit uppercase to display headings. Set nav, buttons, spec labels and body actions in sentence case (Greek tonos preserved), as the research recommends. This also fixes "70AH" → "70 Ah" (D5) (`c04.css` has 31 `text-transform: uppercase` rules).
3. Make spec numerals substantiate data. Use real units ("116 δόντια", "70 Ah", "68×74 mm") and keep the numeral in a band below the photo instead of overprinting it (`ProductCard.tsx`, D5). Drop the decorative "4×" outline numeral in kits.
4. Give the category blades the same left inset as the heading, with a fade on the right only (D4).
5. Rename nav items to full category names ("Λιπαντικά κινητήρα", not "ΚΙΝΗΤΗΡΑΣ"). Rename "ΑΝΑΛΥΣΗ ΓΡΑΜΜΩΝ" to "Έλεγχος κωδικών" (`Shell.tsx`, `QuickOrder.tsx`, `copy.ts`).

**Pass 2: interaction, responsive, accessibility, polish**
1. Fix the 1 px overflow at 390 (`.c4-garage` / `.c4-icons` in the header grid, `Shell.tsx`) (D2) and the 5 px `.c4-summary` overflow at 768 (`Cart.tsx`) (D3).
2. At 768, keep the category feature card at 2 columns instead of a full-width giant card (`04/category-768x1024-full`). Stop "Με ΦΠΑ" wrapping in the top strip.
3. Replace the pink 0.5-opacity disabled "Εφαρμογή στο γκαράζ" with an outlined disabled style plus a hint (`Garage.tsx`). Raise the 11 px "Το γκαράζ μου" label to 12 px.
4. Rename "Συνδυάζονται με" (`copy.ts`, `related`) to "Εναλλακτικές" or "Παρόμοια" (D11).
5. Make the account page a garage plus a pit board (vehicle plates, kit history), not 01's list stack (`Account.tsx`).

### 05 Professional Supply Platform (`src/concepts/05/*`, `supply.css`)

**Pass 1: composition, typography, identity, layout**
1. Replace the identical cube icon on all 7 category rows (`Home.tsx`) with per-category Lucide icons, or none (`05/home-1440x1000`).
2. Make the listing more procurement-like to diverge from 01 (`Listing.tsx`): sortable column headers (Τιμή, Διαθεσιμότητα), a pro-price/tier column when logged in, a pack-increment hint and a row highlight on qty change.
3. Remove "Γρήγορη παραγγελία" duplication on `/05/quick-order`: H1, card heading and sticky bar all repeat it. Keep the H1 and hide the sticky bar on that route (`Shell.tsx`, `supply.css .sticky-order`) (D7).
4. Give the home photography a working warehouse instead of the plant-decorated aisle. Alternatively, crop to the shelving and parts.

**Pass 2: interaction, responsive, accessibility, polish**
1. Replace the native file input with a styled `<label>` ("Επιλογή αρχείου CSV" plus the selected file name) (`QuickOrder.tsx`) (D6).
2. Fix the wrapping filter count (D8). Lowercase "120 κωδικοί".
3. At 768, keep the header search usable: collapse "Γρήγορη παραγγελία" to an icon so the field is not truncated to "Κωδικός," (`j/t5-home.png`).
4. Give the 0.63-opacity disabled buttons ("Εφαρμογή οχήματος", "Αποθήκευση καλαθιού ως λίστα") a distinct outlined disabled style.
5. Make the mobile workspace tab strip show a scroll affordance (fade or edge) ("Παρα…" is cut, `05/account-390x844-full`).

### 6.6 Shared-scope fixes (outside concept folders; for the orchestrator)

1. **Lab bar** (`src/shared/lab-bar/LabBar.module.css`): on narrow viewports collapse it to a 32 px tab on the right edge, vertically centred, or reserve bottom padding. In 05 pro mode it must sit above `.sticky-order` (D1).
2. **Type sample crop** (`scripts/capture.mjs` `captureTypeSample`): crop to whole line boxes. For example, clip at the bottom of the 2nd line via `Range.getClientRects()`, or scale the headline region to fit instead of capping height at 220 px (D12).
3. **Fixture variants** (`src/shared/data/fixtures.ts`): drop the "(…-D1)" code from product names. Use the singular "Λιπαντικό". Pick a packshot matching the viscosity, or do not generate cross-viscosity variants.

## 7. Limits

Accessibility findings are visual plus a few computed contrast checks; no screen-reader pass was run. Checkout and search pages were not reviewed in depth. Interactions were checked on the static production build only.

## 8. Re-review after refinement (Pass 1 + Pass 2)

### Method

I read the original review in full, the five art-direction briefs, and each concept's Pass 1, Pass 2 and Pass 2 QA notes where present. I opened the fresh desktop and mobile captures of each home, listing, product detail page (PDP), populated cart, professional account and quick-order page, the desktop search results and the tablet home and listing captures. I also inspected the 768 px cart for 04, all 15 desktop/mobile/type preview assets, and the desktop and phone gallery, comparison and evaluation captures. I used full-page captures and crops at native scale to check details. Screenshot paths below are relative to `artifacts/screenshots/`, except where another root is given.

The status marks describe the captured state. **Partly** means some visible requirements were met, with a visible gap or a material part that the captures cannot establish. **Cannot verify** means the required state or interaction is missing from the evidence. The concept captures use preview mode, which hides the Lab control. A search results page does not show the open suggestion menu, and a filter button does not show the open sheet. The review did not exercise keyboard input, focus, clicks, sorting, scroll behavior, file selection or purchase feedback, measure computed CSS, or test accessibility with assistive technology. Scores use the original 1–5 diagnostic scale and reflect visible evidence. An arrow marks a change from §2.

### 01 Precision Engineering

| §6.1 item | Status | Evidence |
|---|---|---|
| P1.1 Numbered quick-order grid, line pricing, Enter and secondary paste | Partly | `01/quick-order-1440x1000-full.png` shows numbered rows, description, quantity, pack and a net-total column. The paste box remains open, a separate per-line unit price is not shown and the empty rows cannot establish Enter or autofill behavior. |
| P1.2 Ruled account ledger | Partly | `01/account-1440x1000-full.png` shows ruled, headed tables, right-aligned amounts and shape-plus-text order statuses. Amounts use the condensed face, consistent with P1.5's request to reserve mono for codes. |
| P1.3 Technical listing with category drawing, labelled specs and sticky headings | Partly | `01/category-1440x1000-full.png` shows a drawing and section code beside the thumbnail and cells for viscosity, specification and pack. `01/category-768x1024.png` and `01/category-390x844.png` show the stacked QA layout. Header pinning needs a scrolled state. |
| P1.4 Tool strip and service specification table | Resolved | `01/home-1440x1000-full.png` shows one workshop shortcut strip, the retained catalogue grid and ruled delivery rows. |
| P1.5 Mono reserved for codes | Resolved | `01/category-1440x1000-full.png` and `01/cart-1440x1000-full.png` show condensed prices and counts alongside distinct mono codes. |
| P2.1 Mobile PDP order controls | Resolved | `01/product-390x844.png` shows price, VAT mode, quantity and add-to-cart together at the viewport bottom. |
| P2.2 Spec labels and disabled-select hints | Partly | `01/product-1440x1000.png` shows legible labels and `01/home-390x844.png` shows dashed selects with “Επιλέξτε πρώτα μάρκα/μοντέλο.” The exact 12 px minimum across states is unverified. |
| P2.3 Fixed cart stepper track | Resolved | `01/cart-1440x1000.png` shows all three steppers on one axis across different totals. |
| P2.4 Mobile filter sheet with result-count action | Cannot verify | `01/category-390x844.png` shows the filter trigger with the listing closed underneath. |
| P2.5 Labelled footer contact details | Resolved | `01/home-1440x1000-full.png` shows “Πόλη: Κατερίνη” and “Ηλεκτρονικό ταχυδρομείο:” with the address. |

### 02 Premium Automotive

| §6.2 item | Status | Evidence |
|---|---|---|
| P1.1 Cinematic hero with lower-left headline and parts image | Resolved | `02/home-1440x1000.png` shows an engine-bay close-up behind a headline and CTA anchored towards the lower left. |
| P1.2 Larger listing prices, pack and VAT together | Resolved | `02/category-1440x1000-full.png` shows clearly weighted prices with pack size and “Με ΦΠΑ” on the same line. At 390 px the metadata moves to its own line. The precise font size comes from the concept notes. |
| P1.3 Visible viscosity and packaging facets, with a sheet for the rest | Partly | `02/category-1440x1000.png` shows viscosity chips, an availability chip and a filter trigger. Packaging is absent from the exposed row. |
| P1.4 Editorial service-kit strip | Resolved | `02/home-1440x1000-full.png` shows two horizontal kit rows with part photos, totals and “Προσθήκη κιτ” buttons. The phone crop of the first kit still needs attention. |
| P1.5 Limit circular arrows to the hero action | Resolved | `02/home-1440x1000-full.png` shows the circular arrow on the hero CTA, plain editorial text links and simple kit buttons. |
| P2.1 Inline vehicle sentence on phones | Resolved | `02/home-390x844-full.png` shows “Οδηγώ ένα” and brand on one line, with model and engine together below. |
| P2.2 Two-column mobile oil trio | Resolved | `02/home-390x844-full.png` shows two oil cards on the first row and the third below. |
| P2.3 Mobile PDP buy bar | Resolved | `02/product-390x844.png` shows an unobscured price, VAT mode and buy button at the viewport bottom in preview. |
| P2.4 Outlined vehicle action with a reason | Resolved | `02/home-390x844-full.png` shows a dashed “Επιλογή οχήματος” action and “Επιλέξτε πρώτα μάρκα.” |
| P2.5 Visible repeat-order button per order | Resolved | `02/account-1440x1000-full.png` shows a filled repeat button for the latest order and outlined buttons on each history row. |

### 03 Automotive Marketplace

| §6.3 item | Status | Evidence |
|---|---|---|
| P1.1 One best-seller section with category tabs | Resolved | `03/home-390x844-full.png` shows one four-card section with category chips. The full capture is 3,722 px tall, down from 6,759 px in §6.3. |
| P1.2 Tag device and distinct price numerals | Resolved | `03/home-1440x1000-full.png` shows tag corners on category tiles, tag-shaped €/litre labels and heavier, squared price numerals. |
| P1.3 Rich grouped search suggestions | Cannot verify | `03/search-1440x1000.png` shows submitted results with photos, price and stock, while the suggestion dropdown is closed. |
| P1.4 Label sibling recommendations as alternatives | Resolved | `03/product-1440x1000-full.png` shows sibling oils under “Εναλλακτικές επιλογές.” |
| P1.5 Typographic brand line | Resolved | `03/home-1440x1000-full.png` shows a line of brand names divided by orange diamonds. |
| P2.1 Single-line mobile PDP tabs | Partly | `03/product-390x844-full.png` shows one tab row. The third tab is outside the visible strip and the capture cannot establish that it scrolls into view. |
| P2.2 Mobile buy bar above tab navigation | Resolved | `03/product-390x844.png` shows the price and buy action directly above the five navigation tabs. |
| P2.3 Practical payment and return copy | Resolved | `03/home-390x844-full.png` lists payment methods and tells readers what details to include in a return request. |
| P2.4 Mobile filter sheet with live count and apply control | Cannot verify | `03/category-390x844.png` shows the listing count and filter trigger with the sheet closed. |
| P2.5 Aligned cart steppers and larger delivery metadata | Resolved | `03/cart-1440x1000.png` shows fixed stepper alignment. `03/category-390x844-full.png` shows readable delivery lines. The 13 px specification is an implementer measurement. |

### 04 Racing DNA

| §6.4 item | Status | Evidence |
|---|---|---|
| P1.1 Diagonal motorsport hero distinct from 02 | Resolved | `04/home-1440x1000.png` shows a black text field, two diagonally cut pit/track images, a red rule and an overlapping garage plate. |
| P1.2 Restrict uppercase to display and retain unit case | Resolved | `04/home-1440x1000-full.png` shows sentence case for nav, actions and field labels and “70 Ah” in the specification band. |
| P1.3 Real units in a separate band, remove the decorative kit numeral | Resolved | `04/home-1440x1000-full.png` shows “116 δόντια,” “70 Ah” and “68×74 mm” beneath photos, plus small kit contents counts. |
| P1.4 Inset the category blades and fade the right edge | Resolved | `04/home-390x844-full.png` shows the heading and first blade label with a common inset. The first label is whole and the right edge fades. |
| P1.5 Full category names and “Έλεγχος κωδικών” | Resolved | `04/home-1440x1000.png` shows “Λιπαντικά κινητήρα,” and `04/quick-order-1440x1000.png` shows “Έλεγχος κωδικών.” |
| P2.1 Fix phone header and tablet cart overflow | Resolved | `04/home-390x844-full.png` is 390 px wide with the menu and garage inside the viewport. The populated `04/cart-768x1024-full.png` is 768 px wide with the summary inside the gutters. |
| P2.2 Two-column tablet feature and unbroken VAT label | Resolved | `04/category-768x1024.png` shows the featured item beside a regular card and “Με ΦΠΑ” on one line. |
| P2.3 Outlined garage action, hint and larger label | Partly | `04/home-1440x1000.png` shows a dashed disabled garage action with a three-selection hint. The separate garage dialog state and the header label's exact size are unverified. |
| P2.4 Correct the PDP pairing label or contents | Resolved | `04/product-1440x1000-full.png` retains “Συνδυάζονται με” and shows an oil filter, gloves and workshop hand cleaner beside the oil PDP, with a compatibility prompt. |
| P2.5 Garage and pit-board account | Resolved | `04/account-1440x1000-full.png` shows a garage panel alongside saved kits and lists, then a separate order board and invoices. The captured garage is empty. |

### 05 Professional Supply Platform

| §6.5 item | Status | Evidence |
|---|---|---|
| P1.1 Distinct category icons | Resolved | `05/home-1440x1000-full.png` shows seven different icons, including a droplet, filter, battery and wrench. |
| P1.2 Procurement listing with sorting, tier prices and quantity cues | Partly | `05/category-1440x1000-full.png` shows sort glyphs, selection checkboxes and pack size. The retail capture shows no pack-increment instruction and cannot establish the pro tier column, sorting behavior or row highlighting on quantity changes. |
| P1.3 Remove duplicate quick-order CTA on its own route | Resolved | `05/quick-order-390x844-full.png` shows the page heading and “Καταχώριση γραμμών” with no bottom quick-order bar. The bar is visible on the pro account capture. |
| P1.4 Working warehouse image | Resolved | `05/home-1440x1000-full.png` shows a worker wrapping a loaded pallet beside warehouse equipment. |
| P2.1 Localised CSV file picker | Resolved | `05/quick-order-390x844-full.png` shows “Επιλογή αρχείου CSV” and “Δεν έχει επιλεγεί αρχείο.” A selected filename is outside this state. |
| P2.2 Unwrapped counts and lowercase “κωδικοί” | Resolved | `05/category-1440x1000-full.png` shows “Περιορισμένο απόθεμα 12” on one row, and `05/home-1440x1000-full.png` shows “155 κωδικοί.” |
| P2.3 Full tablet search placeholder | Resolved | `05/home-768x1024.png` shows the bolt shortcut and the full “Κωδικός, μάρκα ή προϊόν” placeholder. |
| P2.4 Distinct disabled vehicle and list actions | Resolved | `05/home-390x844-full.png` and `05/account-390x844-full.png` show muted dashed outlines on “Εφαρμογή οχήματος” and “Αποθήκευση καλαθιού ως λίστα.” |
| P2.5 Mobile workspace tab scroll cue | Resolved | `05/account-390x844.png` shows a right-edge fade and a portion of the next tab. |

### Updated scorecard

| Criterion | 01 Precision | 02 Premium | 03 Marketplace | 04 Racing | 05 Supply |
|---|---|---|---|---|---|
| Distinctiveness | 4 → 5. The ledger, numbered order grid and technical spec cells carry the instrument design beyond home. | 3 → 4. Engine-bay photography, low-left type and editorial kit rows form a distinct storefront. | 3 → 4. Tag corners and price tags carry its identity into the catalogue. | 4 → 5. The diagonal photo slabs and garage plate carry the same design into the cards and account. | 4 |
| Visual hierarchy | 4 | 4 | 3 → 4. One best-seller section gives search, categories and delivery clear places in the page. | 3 → 4. Display type leads, with quieter actions and specs below. | 4 |
| Typography | 4 | 4 | 3 → 4. The new price numerals are easier to distinguish from dense card text. | 3 → 4. Sentence-case labels and separate spec bands improve scanning. | 4 |
| Greek language quality | 4 | 4 | 4 | 3 → 4. Full category names, “Έλεγχος κωδικών” and readable units clear the original issues. | 4 → 5. The CSV control and catalogue counts both read naturally in Greek. |
| Photography | 4 | 3 → 4. The engine-bay crop shows components and fits with the oil and timing photography. | 3 | 3 → 4. Pit and track shots establish a more specific setting. The glowing brake image still relies heavily on mood. | 3 → 4. Pallet wrapping illustrates the dispatch operation. |
| Brand credibility | 4 | 4 | 3 → 4. The individual merchandising details and practical service copy give the marketplace more character. | 3 → 4. The workshop imagery, correctly formatted specs and account board support the performance theme. | 4 |
| Commercial credibility | 4 | 3 → 4. Visible VAT, pack size, kit contents and totals improve price transparency. | 5 | 4 | 4 |
| Automotive relevance | 4 | 3 → 4. The hero, oil and timing imagery all show service components. | 4 | 5 | 3 |
| Search usability | 5 | 3 | 5 | 4 | 4 |
| Product discovery | 4 | 2 → 3. Viscosity and stock chips expose useful choices without opening filters. | 5 | 4 | 3 → 4. Distinct category icons, sortable-looking headers and row selection aid catalogue scanning. |
| Conversion potential | 4 | 3 → 4. Clear prices, direct kit actions and a phone buy bar reduce the effort to start an order. | 5 | 4 | 4 |
| B2B usefulness | 3 → 4. Numbered order entry and a ruled account ledger give workshop buyers dedicated tools. | 2 → 3. Repeat orders are surfaced in the latest-order panel and history. | 3 → 4. The account makes repeat, quick order and quote entry visible immediately. | 3 → 4. The garage, saved kits and order board give the account a workshop focus. | 5 |
| Mobile usability | 3 → 4. Price, quantity and purchase action are visible immediately, and spec cells reflow into stacked rows. | 3 → 4. The wrapped vehicle sentence, two-column oils and buy bar are visible improvements. | 4 | 3 → 4. Phone gutters and tablet cart fit are restored, and the PDP has a buy bar. | 3 → 4. The quick-order route has a clear entry form without a competing bottom action, and workspace tabs show a continuation cue. |
| Accessibility (visible) | 3 | 3 → 4. Larger prices and the outlined vehicle action with a written reason give clearer visual cues. | 3 | 2 → 3. Sentence case and written garage guidance improve legibility and state cues. | 4 |
| Visual consistency | 4 | 4 | 4 | 4 | 4 |

### Pairwise re-check

The question is whether home, listing and PDP look as though they came from different agencies. The comparisons use each pair's opened `home-1440x1000.png`, `category-1440x1000.png` and `product-1440x1000.png`. The table names the captures that make each distinction clearest.

| Pair | Different agency? | Evidence |
|---|---|---|
| 01–02 | Yes | The numbered rail and three-column specification/order sheet feel like an instrument catalogue. 02 uses a full-bleed engine bay, open margins and a tall two-column product spread. `01/product-1440x1000.png`, `02/product-1440x1000.png`. |
| 01–03 | Yes | Both have left facets, while 01 uses labelled spec cells in horizontal rows and 03 uses image-first cards with orange unit-price tags and a compare control. `01/category-1440x1000.png`, `03/category-1440x1000.png`. |
| 01–04 | Yes | 01's technical tables and ruled account statement differ from 04's diagonal product stage, garage and black order board. `01/account-1440x1000-full.png`, `04/account-1440x1000-full.png`. |
| **01–05** | **Mostly** | The light listings still share a left facet rail, outlined subcategory links and dense horizontal purchasing rows. 01 leads each row with a mechanical drawing and labelled specs and uses a numbered order grid. 05 leads with a selection checkbox, uses a procurement header and puts quick entry and paste/CSV side by side in its workspace. `01/category-1440x1000.png`, `05/category-1440x1000.png`, `01/quick-order-1440x1000.png`, `05/quick-order-1440x1000.png`. |
| 02–03 | Yes | 02's quiet three-column photo grid and sparse header differ from 03's five-across dashboard of stock, €/litre, delivery and compare. `02/category-1440x1000.png`, `03/category-1440x1000.png`. |
| **02–04** | **Yes** | 02 uses one full-bleed engine-bay frame and low-left copy. 04 puts two slanted pit/track slabs beside a solid text field and overlays the garage plate. The warm editorial PDP and the red/black chamfered buying stage carry the split past the hero. `02/home-1440x1000.png`, `04/home-1440x1000.png`, `02/product-1440x1000.png`, `04/product-1440x1000.png`. |
| 02–05 | Yes | 02 leads with a cinematic image, a vehicle sentence and editorial kits. 05 puts command search, line entry and order/list excerpts on the first screen. `02/home-1440x1000.png`, `05/home-1440x1000.png`. |
| 03–04 | Yes | Compact marketplace cards and a conventional gallery/buy split differ from angled cards, spec bands and an oversized feature item. The oil PDPs now show alternatives in 03 and service complements in 04. `03/category-1440x1000.png`, `04/category-1440x1000.png`, `03/product-1440x1000-full.png`, `04/product-1440x1000-full.png`. |
| 03–05 | Yes | 03 centres on scoped search and compare-ready retail cards. 05 centres on line selection, steppers and warehouse availability, with a working-area sidebar in the pro capture. `03/category-1440x1000.png`, `05/category-1440x1000.png`, `05/account-1440x1000.png`. |
| 04–05 | Yes | 04 sells from a dark, angled spec stage. 05 shows a quiet warehouse order record and copy controls for product codes. `04/product-1440x1000-full.png`, `05/product-1440x1000-full.png`. |

### Shared patterns from §3

| Pattern | Re-check |
|---|---|
| Cart delivery block | The three methods persist, while the presentation now differs. 01 and 05 use method/estimate/cost tables, with the Pieria option above the table in 01 and below it in 05. 02 uses understated cards after the order lines, 03 leads with tile estimates and 04 uses price-first tiles inside the summary. See each `cart-1440x1000-full.png`. |
| Search suggestions | Cannot verify. The five `search-1440x1000.png` captures show submitted results. The notes describe a grouped code index in 01 and richer grouped hits in 02–05, but there is no fresh open suggestion capture in the supplied set. |
| Account section order and rows | The shared order has broken up. 01 starts with invoices in a ledger, 02 promotes the latest order before lists and history, 03 uses a tab rail and dashboard shortcuts, 04 starts with garage and kits, and 05 uses a workspace dashboard with lists, invoices, fleet and quotes. All retain reorder controls in some form. See each `account-1440x1000-full.png`. |
| Filler catalogue rows | Partly resolved. Captured variant names such as Atlas and Ionio use singular product names, with the `-D1` suffix confined to codes where shown. Ionio's 0W-20 pack agrees with the title. The VELNOR Fleet 10W-40 E9 20 L card still shows a 15W-40 pail, most plainly in `02/category-1440x1000-full.png`, `03/category-1440x1000-full.png` and `04/category-1440x1000-full.png`. In the category captures for 01, 03, 04 and 05 the single VELNOR line sits below availability. 02's full facet sheet is closed. |

### Shared fixes from §6.6 and defects

| §6.6 item | Status | Evidence |
|---|---|---|
| 1. Narrow-screen Lab placement | Cannot verify | `01/product-390x844.png` through `05/product-390x844.png` and `05/account-390x844.png` are preview captures with the Lab control hidden. |
| 2. Whole-line type samples | Partly | `public/lab/previews/03-type.webp` is clean. In `01-type.webp` and `04-type.webp` under the same directory, fragments of the next line are visible at the bottom. The second line of `02-type.webp` meets the bottom edge at its deepest glyphs. |
| 3. Variant names and matching packshots | Partly | `03/category-1440x1000-full.png` shows singular titles and a matching Ionio 0W-20 image, alongside the 10W-40 E9 card with a 15W-40 image. |

| Defect | Status | Evidence |
|---|---|---|
| D1 Lab control overlap | Cannot verify | The Lab control is hidden in the refreshed concept captures, including `02/product-390x844.png` and the pro state in `05/account-390x844.png`. |
| D2 04 phone overflow | Resolved | All eight `04/*-390x844-full.png` files measure 390 px wide. The header and garage fit visually in `04/home-390x844.png` and `04/product-390x844.png`. |
| D3 04 tablet cart overflow | Resolved | `04/cart-768x1024-full.png` measures 768 px wide and shows the populated cart stacked above an inset shipping summary. |
| D4 04 leading blade label cut | Resolved | `04/home-390x844-full.png` shows the whole “ΛΙΠΑΝΤΙΚΑ ΚΙΝΗΤΗΡΑ” label aligned with the section heading. |
| D5 04 spec overprint and unit casing | Resolved | `04/home-1440x1000-full.png` places “116 δόντια” and “70 Ah” in bands beneath the images. |
| D6 05 native English file input | Resolved | `05/quick-order-390x844-full.png` shows the localised CSV action and empty file state. |
| D7 05 sticky pro bar duplicates quick order | Resolved | `05/quick-order-390x844-full.png` shows the pro route with the entry and paste/CSV sections and no bottom bar. `05/account-390x844.png` shows the bar on the account route. |
| D8 05 wrapped filter count | Resolved | `05/category-1440x1000-full.png` shows “Περιορισμένο απόθεμα 12” on a single line. |
| D9 01, 03, 04 cart stepper alignment | Resolved | The three steppers align in each of `01/cart-1440x1000.png`, `03/cart-1440x1000.png` and `04/cart-1440x1000.png`. |
| D10 03 PDP tabs wrap | Resolved | `03/product-390x844-full.png` shows one tab line. Access to the offscreen tab is unverified. |
| D11 03, 04 PDP calls sibling oils complements | Resolved | `03/product-1440x1000-full.png` labels the oils as alternatives. `04/product-1440x1000-full.png` shows parts and supplies for the service task. |
| D12 Lab typography crops | Partly | `gallery/gallery-1440x1000-full.png` and the source `public/lab/previews/*-type.webp` show a clean 03 sample, next-line fragments in 01 and 04, and a tight bottom edge in 02. |
| D13 Mobile PDP price and add-to-cart reach | Resolved | Each of the five `product-390x844.png` frames shows price and add-to-cart at the viewport bottom. Persistence through scrolling is outside these frames. |
| D14 02 cramped three-up home oils | Resolved | `02/home-390x844-full.png` shows the oil trio in a two-column layout. |

### Remaining issues by severity

| Severity | Visible issue and action | Evidence |
|---|---|---|
| High | **Lab evaluation, mobile.** The active-profile capture expands to 562 px at a 390 px viewport. Concept tabs and the right-hand score choices extend beyond the phone width. Let the tabs wrap within the viewport and size the rating grid to fit all ten options with usable targets. | `evaluation/evaluation-profile-390x844-full.png` |
| High | **Shared catalogue.** The 20 L VELNOR Fleet 10W-40 E9 listing shows a pail marked 15W-40. Give this SKU a matching packshot so the two grades agree. | `02/category-1440x1000-full.png`, `03/category-1440x1000-full.png`, `04/category-1440x1000-full.png` |
| Medium | **01 mobile quick order.** The stacked rows have two blank inputs with no visible field labels. Retain “Κωδικός” and “Ποσότητα” above the fields when the desktop header is removed. | `01/quick-order-390x844.png` |
| Medium | **02 mobile service kit.** The third item in “Σέρβις μικρού ΙΧ” loses part of its image and name at the right edge, while the kit total and add action are both fully visible. Wrap its contents to another row or visibly indicate the horizontal scroll. | `02/home-390x844-full.png` |
| Medium | **05 listing selection bar.** “0 επιλεγμένα” occupies the bottom of the phone list and covers the start of the second card's details before any selection. Show the bulk-action bar after a row is selected and reserve space for it when visible. | `05/category-390x844.png`, `05/category-1440x1000-full.png` |
| Medium | **Lab gallery type samples.** 01 and 04 show stray glyph tops under two complete lines. 02 leaves the lower strokes against the crop edge. Keep bottom clearance around complete glyphs and exclude the following line. | `public/lab/previews/01-type.webp`, `public/lab/previews/02-type.webp`, `public/lab/previews/04-type.webp` |
| Low | **04 tablet search.** The top search placeholder cuts off “προϊόν” at 768 px. Shorten the tablet placeholder or free space beside the field. | `04/category-768x1024.png` |
| Low | **02 service-kit quantity wording.** The timing kit says “1 υλικά.” Render “1 υλικό” for a single item. | `02/home-390x844-full.png` |

### Neutral standing

01 now reads as a technical catalogue built around specification and ledger work. 02 uses editorial photography and curated maintenance kits. 03 puts search, unit price, stock and delivery at the centre of retail browsing. 04 uses motorsport geometry to organise a parts and service-kit shop. 05 gives repeat purchasing and bulk entry the space of a procurement workspace. The two original points of convergence have narrowed to a shared dense listing pattern in 01 and 05. The 02 and 04 heroes now express different compositions as well as different subjects.
