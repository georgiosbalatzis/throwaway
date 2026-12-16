# Concept 04 — Racing DNA (Αγωνιστικό DNA)

**Philosophy.** Motorsport engineering energy for a real parts business: precise, fast, bold. Red is a signal (shift light), never wallpaper. Diagonal geometry (about 8-12 degree cuts) is the single structural idea: hero photo, section dividers, buy panel, summary, cards.

**Audience.** Enthusiast retail buyers (garage-led finding) and workshops (quick order, net prices, quantity breaks).

**References (principles only).** Pit-board legibility, instrument-cluster numerals, race-engineering spec sheets.

**Palette.** #111111 ink (header, stage, cards) · #252525 coal (panels) · #E10600 red (primary action, active state, numerals) · #F2F2F2 paper · #8A8A8A grey (decor/borders). Derived for contrast: #FF5148 (red text on dark), #C20500 (red text on light), #ADADAD / #595959 (secondary text on dark / light).

**Typography.** Display: Fira Sans Extra Condensed italic 800/900, uppercase (Greek uppercase drops tonos via CSS). Text: Fira Sans. Both loaded with the `greek` subset via next/font in the concept layout. Greek verification: headings "ΤΟ ΣΩΣΤΟ ΑΝΤΑΛΛΑΚΤΙΚΟ. ΧΩΡΙΣ ΧΑΜΕΝΟ ΧΡΟΝΟ.", nav, filters, prices and body text render correctly in screenshots (tonos, dialytika, final sigma in body copy); no fallback glyphs seen.

**Layout.** Diagonal bands, asymmetric hero, first listing card spans 2x2, horizontal "blade" category scroller, chamfered dark cards with giant red spec numerals (5W-30, 68x74, 70Ah) blended behind the product photo.

**Navigation.** Black header with red slash device, short uppercase category tabs, garage chip (saved vehicle as a spec plate), red quick-order tab. Mobile: right side sheet.

**Search.** Combobox with listbox suggestions (code hint, categories, brands, products), arrow keys/Enter/Escape; search by SKU, manufacturer ref, EAN, brand. Mobile: toggle opens the field.

**Product presentation.** Cards: numeral, brand, 3-line title, price, stock (colour + shape + text), heart, quick add. PDP: dark stage, giant numeral, angled buy panel, spec list, illustrative compatibility, related items.

**B2B.** Header strip turns red with "PRO · company · prices excl. VAT"; net prices and quantity-break table on PDP; pro strip on home (repeat last order, saved list); account with orders/repeat, lists, sample invoices (ΔΕΙΓΜΑ), quotes; quick order with paste, errors, shortcuts. Retail sees VAT-inclusive prices and a "professional pricing" link instead.

**Mobile.** Single column, horizontal compact cards (first result large), filters behind a toggle, 44px targets, side-sheet menu.

**Strengths.** Distinct identity, strong merchandising of spec numerals, full contract coverage (19 e2e tests pass, axe clean).

**Tradeoffs / limitations.** Header is tall (strip, main, nav) and not sticky; the numeral device is derived from catalog strings so some products show generic values; shipping selection is held in memory and resets on reload; photos are illustrative; no CSV upload in quick order.

## Refinement Pass 1 (composition, typography, identity, layout)

- Hero: the full-bleed coupé shot is replaced by two parallelogram photo slabs (`pit-garage`, `hero-track`) cut on a 10° diagonal and separated by a red speed rule, on a solid black field with the oversized condensed italic headline and a red skewed rule. The garage plate overlaps the cut.
- Uppercase is limited to display headings (hero, h1/h2, blades, kit names, modal and sheet titles). Nav, buttons, labels, table heads and spec text use sentence case; units keep their case ("70 Ah").
- Spec numerals moved out of the photo into a band under it with real units ("116 δόντια", "68×74 mm", "70 Ah"); the PDP gallery uses the same band. Kit cards drop the decorative outline numeral for a "N parts in the kit" tag.
- Category blades share the heading inset and fade out on the right only.
- Nav uses full category names; "Ανάλυση γραμμών" is now "Έλεγχος κωδικών".
- Concept-specific surfaces: search suggestions have thumbnails, kind chips and prices; the cart delivery block is a "pit lane" of price-first tiles with destination after; the account page is a dark timing board for orders, then kit cards, offers, and a ruled invoice ledger.
- Overflow fixes: 390 header grid (`min-width: 0`, `overflow-x: clip` on root) and the 768 cart grid (`minmax(0, …)`).

## Refinement Pass 2 (interaction, responsive, accessibility, polish)

- Header and cart use shrinkable grid tracks. The 768 px category grid places the featured result alongside a standard card. The VAT label stays on one line. The cart gives titles room to wrap and aligns quantity controls in a dedicated column on wide screens.
- The garage uses a dashed disabled action and a hint for its three required selections. The account puts the editable vehicle plate alongside saved kits and lists, with a separate order board and the existing invoice ledger.
- The PDP uses a mobile buy bar with the current price, VAT mode and cart feedback. The bar yields to the in-page button when that button is visible. The pairing section uses curated products for the same service task, such as an oil filter and gloves for an oil change or contact cleaner and gloves for a battery change. The PDP prompts customers to check compatibility.
- Listing facets put single-value groups last. Search supports arrow navigation and Escape restores focus to the mobile search toggle after dismissing suggestions. Dialog focus management stays with Radix. Touch controls have larger targets, the lab control sits in the footer on narrow screens, and reduced motion disables transitions and entrances.
- Checked TypeScript and ESLint and exported the site with Webpack using cached font assets after the standard build failed to reach Google Fonts. Checked complement mappings against all 1,011 catalog products. The screenshots in `artifacts/refine/04-p2/` are checkpoint evidence. The final responsive sweep, screenshot confirmation and Playwright contract remain pending because the sandbox blocked localhost browser access and the approval request failed.

## Pass 2 QA

- Search uses a shorter bilingual placeholder that fits the tablet header.

- Restored the standard horizontal gutter on empty cart and checkout states at all widths.
- Stacked the populated cart and used the compact order-board layout at tablet widths to give delivery controls and order details room to read.
- The sweep's seed query parameters do not populate this concept's cart or professional session; those states were also checked by adding a product and signing in through the interface.
