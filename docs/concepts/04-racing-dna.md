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
