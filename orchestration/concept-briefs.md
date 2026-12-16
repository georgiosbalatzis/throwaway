# Concept art-direction briefs (orchestrator, Phase B)

Five agencies, one brief. Each concept below fixes the **structural** decisions (IA, header, search,
hero, cards, PDP, cart, B2B, mobile nav, motion, density) so that no two concepts share a skeleton.
Palettes come from the owner's brief. Fonts are *candidates*: the worker must verify Greek glyph
coverage (lowercase with tonos, dialytika, uppercase, final sigma) by rendering
"Λιπαντικά κινητήρα — ΆΈΉΊΌΎΏ ϊΐϋΰ ς — Επαγγελματικός λογαριασμός" and checking the screenshot.
If a candidate lacks Greek, pick the closest verified alternative and record why.

## Differentiation matrix (what must stay different)

| | 01 Precision | 02 Premium | 03 Marketplace | 04 Racing | 05 Supply |
|---|---|---|---|---|---|
| Density | high, structured | low, editorial | highest | medium, rhythmic | medium-high, data |
| Grid | strict 12-col, hairline module lines, square | asymmetric editorial, wide margins | dense 5/6-col fluid | diagonal / skewed bands, asymmetric | app shell + content column, tables |
| Header | 2-tier: utility bar + bar with mode-tabbed code search; numbered catalog index bar | transparent over hero → solid on scroll; few text links; search = full-screen overlay | promo strip + giant central search with category scope + vehicle chip + cart total; mega menu | black bar with red slash device, "Το γκαράζ μου" chip, expandable search | app top bar: logo, command search (`/` shortcut), retail/pro switch, quick-order button; sidebar workspace after login |
| Hero | parts-finder panel + flat-lay photo with technical leader-line callouts | full-bleed cinematic photo, headline low-left, one CTA | search hub on blue band + vehicle selector + dispatch info tile | angled clipped photo, huge condensed italic headline, red speed rule | calm split: headline + search + live working quick-order widget |
| Vehicle selection | tab in parts finder (3 native selects in a row) | "mad-libs" sentence: "Οδηγώ ένα [μάρκα] [μοντέλο] [κινητήρας]" | chip "Το όχημά μου" in header + panel in hero | "Γκαράζ": saved vehicle shown as a spec plate | collapsible filter in listing + saved fleet vehicles in workspace |
| Listing default | technical catalog rows (table-like, spec columns, qty+add inline) | 3-col generous image grid, few filters in a side sheet | compact cards 4–5 col + grid/list toggle + compare | asymmetric grid, first item large, angled cards with big spec numerals | sortable data table with inline qty and pro price columns; card view optional |
| Product card | rectangle, spec strip, SKU + ref visible, line icon of category | large image on warm plate, 2-line title, quiet price | image, title, price large, stock + delivery line, quick add, compare | dark card with chamfered corner, viscosity/capacity numeral huge | table row / compact tile with SKU, packs, tiers |
| PDP | 3-col technical: gallery+drawing tab · spec & cross-ref tables · sticky order box with qty-break table and documents | sticky tall gallery left, narrow right buy column, editorial spec list below | gallery + buy box + tabs + "αγοράζονται μαζί" | dark stage with product + giant spec numerals, angled buy panel, spec bars | procurement record: code copy buttons, tier table, add to list, availability by warehouse |
| Cart | order sheet table, net/VAT/gross breakdown | slide-in drawer + refined page | page + summary sidebar + free-shipping threshold bar (real rule) | vertical "pit board" list + angled summary | editable order table, PO reference, delivery address, split by availability |
| B2B | ledger-style account, order-form quick order grid | discreet account, "σύμβουλος" (sample) contact, refined RFQ | tabbed "Ο λογαριασμός μου", paste box quick order | garage + pro account, fast entry quick order | **distinct workspace after login** (sidebar: Επισκόπηση, Γρήγορη παραγγελία, Λίστες, Παραγγελίες, Τιμολόγια, Προσφορές, Οχήματα στόλου) |
| Mobile nav | hamburger → full-height catalog-index drawer; code search pinned under header | full-screen overlay menu with large type | **bottom tab bar** (Αρχική, Κατηγορίες, Αναζήτηση, Καλάθι, Λογαριασμός) | right side sheet with angled sections | top bar + slide-in workspace sidebar; pro gets sticky bottom "Γρήγορη παραγγελία" |
| Motion | mechanical, 100–140 ms, no easing flourishes, focus-follow highlight | slow 400–600 ms fades, one hero reveal, drawer slide | snappy 150 ms, add-to-cart toast + header cart pulse | one diagonal wipe on hero, button fill "rev" on add | subtle 150–200 ms, row highlight on change |
| Icons | original mechanical line drawings for categories (SVG, 1.5 px) + Lucide utility | almost none; type and photos carry it | Lucide, friendly, filled category illustrations from product photos | sharp custom glyphs (chevrons, slashes) + Lucide | Lucide, small, functional |
| Conversion | trust through specs, find-by-code, availability | desirability, curated service kits, clear price | price, availability, delivery speed, comparison | enthusiasm, performance service kits, bold merchandising | efficiency, repeat ordering, account value |

Shared constraints: no fake urgency, no testimonials, no invented history or counts, no certification
claims. Delivery promises shown as illustrative policy from `shipping.ts`.

---

## 01 — Precision Engineering (Τεχνική Ακρίβεια)

**Idea.** A workshop equipment catalogue that behaves like a measuring instrument. Graphite and steel,
everything aligned to a visible module, industrial yellow used only where the user must act or where
something is measured.
**Palette.** #101820 graphite · #263746 steel · #FFB800 signal yellow (fills/markers only, never text on
white) · #F4F5F6 paper · plus derived greys and a hairline #D5D9DD. Availability uses shape + text, not
colour alone.
**Type.** Display: Sofia Sans Condensed or Roboto Condensed (DIN-like, verify Greek). Text: Inter.
Codes (SKU, refs, EAN): a tabular monospace with Greek support (e.g. JetBrains Mono / Roboto Mono, verify) —
the one concept where mono is functional, not decorative.
**Logo.** MOTORA set in the condensed display face, tight; symbol = a square "gauge block" with a
calibrated notch and a tick scale, drawn in SVG. Yellow notch.
**Signature.** Technical leader lines: on the hero flat-lay photo, thin lines point from each part to a
label with its category and a "from" price. Reused sparingly on PDP drawing tab.
**Home.** Utility bar → header → catalog index bar (section codes 10 Λιπαντικά, 20 Φίλτρα, 30 Μπαταρίες,
40 Ιμάντες & χρονισμός, 50 Αναλώσιμα — real catalogue numbering) → hero (left: parts finder with tabs
Όχημα / Κωδικός / Κατηγορία; right: flat-lay with callouts) → professional shortcuts row (tool-like
buttons: Γρήγορη παραγγελία, Επανάληψη παραγγελίας, Λίστες αγορών, Ζητήστε προσφορά) → category index
with mechanical line drawings + SKU counts → featured products as a spec table → service facts
(παραλαβή Κατερίνη, δικός μας στόλος Πιερίας, courier Ελλάδα/Κύπρος) → technical footer (dense sitemap,
company data block styled like a spec sheet).
**Avoid.** Dashboard look, dark-mode-everything, decorative yellow, gradients.
Photos: `public/images/concepts/01/*`.

## 02 — Premium Automotive (Premium Αυτοκίνηση)

**Idea.** An automotive magazine that happens to sell parts at honest prices. Quiet confidence:
fewer, larger things; photography and type do the work; prices are always visible and plain.
**Palette.** #111315 carbon · #25282C graphite · #C5A572 champagne (≤5% of any screen: rules, small
marks, focus ring, selected states) · #F7F6F3 porcelain · warm stone #E7E3DC for product plates.
**Type.** Display: Commissioner (variable, verify Greek) or Manrope if it has Greek; editorial accent
for pull quotes allowed only if Greek-capable (e.g. Noto Serif Display). Text: Manrope / Commissioner.
Large confident headlines, generous leading, no all-caps labels.
**Logo.** Wide-tracked MOTORA wordmark with a small symbol of two concentric arcs (piston crown /
bearing) in champagne.
**Signature.** The "mad-libs" vehicle sentence and full-screen typographic index menu (category names
large, image preview beside the hovered item).
**Home.** Transparent header over full-bleed `hero-car` (headline low-left, one CTA "Βρείτε ανταλλακτικά
για το αυτοκίνητό σας", discreet search link) → vehicle sentence band → editorial split with `oil-pour`
and three engine oils → service kits shown as a horizontal editorial strip ("Σέρβις μικρού ΙΧ",
"Αλλαγή χρονισμού") with real kit contents and total price → `still-timing` full-width story with
a short practical text → professional band on dark with `dusk-workshop` (pro pricing explained plainly,
CTA to account) → minimal footer with large wordmark.
**Avoid.** Gold overload, luxury clichés, "exclusive", fake scarcity, generic luxury template;
hiding prices. Remember the business competes on price: price is calm but obvious.
Photos: `public/images/concepts/02/*`.

## 03 — Automotive Marketplace (Αγορά Ανταλλακτικών)

**Idea.** The strongest conventional e-commerce proposal: fastest path from "I need X" to "in cart",
maximum transparency on price, stock and delivery.
**Palette.** #102A43 navy · #0066CC action blue (links, primary buttons) · #FF6B00 orange (price
emphasis or add-to-cart — choose one role, keep it consistent, check contrast) · #F5F7FA canvas ·
success green for stock (with text).
**Type.** Roboto + Roboto Condensed for numerals/prices (verify Greek); or Inter if better — but then do
not resemble 05.
**Logo.** Lowercase bold "motora" with a tag-shaped symbol whose hole is a bolt head.
**Signature.** Search hub + mega menu ("Όλες οι κατηγορίες": left column categories, middle subcategories,
right featured products and brands) + compare tray (select up to 3 products → comparison table).
**Home.** Promo strip (delivery facts) → header with giant search (scope select + vehicle chip) →
nav bar with mega menu → hero search hub on blue band (search + vehicle selector side by side +
popular searches) with `van-dispatch` tile → 12-tile category grid with product images → "Προσφορές"
row (real price differences retail vs previous illustrative price is NOT allowed unless data has it —
use "Καλύτερη τιμή ανά λίτρο" style value metrics instead) → best-sellers rows per category →
brand strip (fictional brand wordmarks as styled text) → delivery/pay/returns facts → help block →
classic multi-column footer.
**Avoid.** Copying Skroutz/AUTODOC/Amazon layouts, clutter, fake ratings/reviews, countdowns.
Photos: `public/images/concepts/03/*`.

## 04 — Racing DNA (Αγωνιστικό DNA)

**Idea.** Motorsport engineering energy for a real parts business: precise, fast, bold — a performance
workshop, not a video game. Red is a signal, used like a shift light.
**Palette.** #111111 · #252525 · #E10600 red (accents, primary action, active state) · #F2F2F2 ·
warm grey #8A8A8A for secondary text (check contrast on dark).
**Type.** Display: a heavy (extra) condensed italic with Greek (candidates: Fira Sans Extra Condensed,
Sofia Sans Extra Condensed, Roboto Condensed italic — verify). Text: Fira Sans / Sofia Sans.
Uppercase display allowed (remember Greek uppercase drops tonos).
**Logo.** Forward-slanted MOTORA wordmark with a symbol of three parallel slashes forming an arrow.
**Signature.** Diagonal geometry: 8–12° cuts on hero photo, section dividers and buy panel; giant spec
numerals (e.g. "5W-30", "70 Ah") as graphic elements on cards/PDP.
**Home.** Black header with red slash → asymmetric hero (`hero-track` clipped diagonally, huge
condensed headline, CTA + "Το γκαράζ μου" vehicle entry) → category "blades" (tall angled panels in a
horizontal scroller with photo + name) → performance service kits with big numerals → editorial
alternating sections (`brake-glow`, `oil-fill`) with practical copy → pro section on red rule →
black footer.
**Avoid.** Gaming/neon aesthetics, visual noise, continuous animation, sponsor/series/team branding,
chequered-flag clichés overload.
Photos: `public/images/concepts/04/*`.

## 05 — Professional Supply Platform (Επαγγελματική Πλατφόρμα Προμηθειών)

**Idea.** A procurement tool a workshop owner would choose to use every morning, with a public
storefront that is honest about what it is. Calm, fast, exact.
**Palette.** #103C37 deep green · #176F61 green · #D7F348 lime (small highlights, selection, focus
backgrounds — never text on white) · #F6F8F5 · neutrals with a green tint.
**Type.** IBM Plex Sans (verify Greek) or Noto Sans; numerals tabular. No mono labels.
**Logo.** "Motora" sentence-case wordmark with a symbol of a 2×2 grid of squares, one lime (stock bins).
**Signature.** The workspace: after simulated login the layout switches to an app shell with sidebar,
command search (`/` focuses it, ↑↓ Enter selects), keyboard-first quick order (type SKU → Tab → qty →
Enter adds a row; paste many lines; upload CSV read client-side), saved lists, repeat order, invoices
(sample), RFQ, fleet vehicles.
**Home (public).** App top bar → calm split hero (headline + search + "Δοκιμάστε ως επαγγελματίας
(demo)" + a working mini quick-order widget) → "Πώς δουλεύει για συνεργεία" shown as real UI excerpts
(a repeat-order table, a saved list) — not feature cards → categories as a compact list with counts
and "από" prices → retail section (search by vehicle) → `warehouse-aisle` / `fleet-depot` facts →
structured footer.
**Avoid.** Generic SaaS landing (no hero gradients, no logo walls, no 3 feature cards), excessive
dashboard cards, charts without purpose.
Photos: `public/images/concepts/05/*`.
