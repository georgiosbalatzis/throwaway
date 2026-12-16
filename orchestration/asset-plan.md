# Asset plan (source of truth for image keys)

All imagery is generated with the Codex built‑in image generation tool (verified available
2026‑12‑16) or produced locally. Nothing is downloaded or hotlinked.

## Global rules for every image prompt

- Photorealistic, commercially credible, natural materials, believable lighting.
- **No real brand logos, no car-maker badges, no readable text other than the fictional product
  wordmark specified below, no flags, no licence plates, no watermarks, no race-series or team liveries.**
- People: adults, Mediterranean/European working professionals, natural, not posed-stock-smile;
  hands and faces anatomically correct (reject and regenerate otherwise).
- Cars: generic, unbadged, non-identifiable designs.
- Verify every image visually after generation (open it). Regenerate once if there are artifacts,
  garbled text, extra fingers, logos or flags. If still flawed, keep the best and note the flaw.

## Output and optimisation

- Keep the raw PNG in `assets-src/<same relative path>.png` (git-ignored).
- Write the optimised file to `public/images/...` as WebP:
  - photos: longest edge 1920 px, `cwebp -q 80 -resize 1920 0` (or keep native if smaller)
  - products: 1200×1200, `cwebp -q 82`
- Append one line per image to `orchestration/asset-log.jsonl`:
  `{"path": "...", "prompt": "...", "generator": "codex image_generation", "w": .., "h": .., "issues": "..."}`

## Fictional product brands (do not change spelling)

| Brand | Range | Packaging look |
|---|---|---|
| VELNOR | engine oils | graphite/charcoal HDPE jug, single bold horizontal colour band per grade (5W‑30 teal, 5W‑40 amber, 0W‑20 green, 10W‑40 red‑brown, 15W‑40 HD navy) |
| DRAVA | gear oils, ATF, greases, coolants, fluids | off‑white bottles, deep blue cap and label |
| KORVEX | oil and fuel filters | matte black canister with orange stripe; boxes orange/white |
| PURALIS | air and cabin filters | white/light-grey pleated media, pale green frame, green/white box |
| VOLTARK | batteries | dark grey case, yellow‑lime top label |
| TORVIK | drive belts, timing belts, timing kits, water pumps | black rubber belts; kit boxes dark red/silver |
| WERKA | workshop consumables | aerosol cans, glove boxes, rolls: steel‑blue with white |

Label text: only the brand word (e.g. "VELNOR") and optionally the grade (e.g. "5W-30").
If the generator garbles it, prefer a clean label with no text over wrong text.

## Product images — `public/images/products/<key>.webp` (1:1, studio, seamless light-grey #ECEDEE background, soft shadow, same lens/light across all)

| key | subject |
|---|---|
| oil-velnor-5w30-5l | VELNOR 5W-30 5 L jug, teal band |
| oil-velnor-5w40-5l | VELNOR 5W-40 5 L jug, amber band |
| oil-velnor-0w20-4l | VELNOR 0W-20 4 L jug, green band |
| oil-velnor-10w40-1l | VELNOR 10W-40 1 L bottle, red-brown band |
| oil-velnor-15w40-20l | VELNOR 15W-40 HD 20 L pail, navy band |
| oil-velnor-5w30-1l | VELNOR 5W-30 1 L bottle, teal band |
| gear-drava-75w90-1l | DRAVA gear oil 1 L bottle |
| atf-drava-1l | DRAVA ATF 1 L bottle (red fluid visible through translucent strip) |
| grease-drava-400g | DRAVA grease cartridge 400 g |
| coolant-drava-5l | DRAVA coolant concentrate 5 L (pink/violet fluid visible) |
| brakefluid-drava-500ml | DRAVA DOT 4 brake fluid 500 ml |
| filter-oil-korvex-spinon | KORVEX spin‑on oil filter, black/orange |
| filter-oil-korvex-cartridge | KORVEX oil filter cartridge element (paper media, rubber seals) |
| filter-fuel-korvex-diesel | KORVEX diesel fuel filter canister |
| filter-fuel-korvex-inline | KORVEX inline petrol fuel filter |
| filter-air-puralis-panel | PURALIS rectangular panel air filter |
| filter-air-puralis-round | PURALIS round heavy-duty air filter (commercial vehicle) |
| filter-cabin-puralis | PURALIS cabin (pollen) filter |
| filter-cabin-puralis-carbon | PURALIS activated-carbon cabin filter (dark grey media) |
| battery-voltark-60 | VOLTARK 60 Ah 12 V car battery |
| battery-voltark-agm-70 | VOLTARK AGM 70 Ah start-stop battery |
| battery-voltark-hd-180 | VOLTARK heavy-duty 180 Ah truck battery |
| belt-torvik-ribbed | TORVIK poly-V ribbed belt, coiled |
| belt-torvik-timing | TORVIK timing belt, coiled, teeth visible |
| kit-torvik-timing | TORVIK timing kit: box plus belt, tensioner and idler pulleys laid out |
| kit-torvik-waterpump | TORVIK timing kit with water pump |
| werka-brake-cleaner | WERKA brake cleaner 500 ml aerosol |
| werka-nitrile-gloves | WERKA nitrile gloves box (black gloves, one glove draped) |
| werka-shop-towels | WERKA blue shop towel roll |
| werka-contact-spray | WERKA electrical contact cleaner aerosol |
| werka-hand-cleaner | WERKA hand cleaner 3 L pump bottle |
| werka-cable-ties | WERKA cable ties pack, black, assorted |

Alternate angles for galleries (`<key>--alt.webp`, same studio): oil-velnor-5w30-5l, filter-oil-korvex-spinon,
filter-air-puralis-panel, filter-cabin-puralis, battery-voltark-agm-70, kit-torvik-timing, belt-torvik-ribbed,
werka-brake-cleaner, oil-velnor-15w40-20l, filter-fuel-korvex-diesel, battery-voltark-60, gear-drava-75w90-1l.

## Concept photography — `public/images/concepts/0N/<key>.webp`

Each concept has its own photographic art direction. Do not reuse a scene across concepts.

### 01 Precision Engineering — cool neutral daylight, clinical order, graphite/steel, tiny industrial-yellow accents, orthographic or controlled angles
| key | ratio | subject |
|---|---|---|
| hero-flatlay | 16:9 | overhead flat-lay, precise grid: oil filter, air filter, ribbed belt, spark plugs, small oil bottle, torque wrench on dark anodised steel bench, even top light |
| torque | 3:2 | mechanic's hands with a click-type torque wrench on an engine's bolt, cool daylight, sharp |
| workshop-lift | 3:2 | orderly modern workshop: two-post lift, labelled grey tool cabinets, epoxy floor, cool light, no people |
| pleats-macro | 1:1 | macro of filter pleats, geometric, monochrome with slight warm highlight |
| battery-test | 3:2 | technician testing a car battery with a digital battery tester clipped on terminals |
| bins | 3:2 | parts wall with uniform grey storage bins and small blank label cards |

### 02 Premium Automotive — cinematic low-key, deep charcoal, warm metallic rim light, editorial stillness
| key | ratio | subject |
|---|---|---|
| hero-car | 16:9 | dark studio, unbadged modern grand-touring car front three-quarter, single soft overhead light, reflections on bodywork, lots of negative space left |
| oil-pour | 3:2 | macro of golden engine oil pouring in a smooth ribbon against black |
| engine-bay | 3:2 | chiaroscuro detail of a clean modern engine bay, warm highlights |
| hands-cabin | 3:2 | hands in grey nitrile gloves inserting a cabin filter, soft window light, shallow depth |
| still-timing | 4:5 | editorial still life: timing belt and pulleys on dark stone slab, warm side light |
| dusk-workshop | 16:9 | premium workshop at dusk, warm light through tall glass doors, one car silhouette inside |

### 03 Automotive Marketplace — bright, clean, practical daylight, friendly and fast
| key | ratio | subject |
|---|---|---|
| van-dispatch | 16:9 | unbranded white delivery van being loaded with cardboard parcels at a small warehouse, morning light |
| counter-pickup | 3:2 | mechanic at a parts counter receiving a cardboard box from a staff member, bright interior |
| assortment | 21:9 → generate 16:9 | wide clean assortment of oil jugs, filters, belt and battery on white sweep |
| lift-under | 3:2 | car on a lift seen from below in a bright workshop, mechanic changing an oil filter |
| battery-bay | 3:2 | new battery fitted in an engine bay, bright daylight |
| driveway-check | 3:2 | car owner checking oil dipstick in a sunny Greek suburban driveway, lemon tree in background |

### 04 Racing DNA — high contrast, near-black, controlled red light accents, mechanical energy (no liveries, no series branding)
| key | ratio | subject |
|---|---|---|
| hero-track | 16:9 | unbadged dark sports coupe on a circuit at dusk, panning motion blur, red tail-light streaks, no logos, no sponsor decals |
| brake-glow | 3:2 | macro of a cross-drilled brake disc glowing hot orange-red in darkness |
| hub-garage | 3:2 | mechanic in dark overalls working on a wheel hub in a dim garage, red accent light |
| oil-fill | 3:2 | engine oil poured into a high-performance engine filler neck, dramatic side light |
| belt-pulleys | 3:2 | razor-sharp close-up of a ribbed belt running over pulleys, dark, slight motion |
| pit-garage | 16:9 | generic performance workshop, stacked tyres, tool trolleys, red/black palette, no branding |

### 05 Professional Supply Platform — calm daylight, modern logistics, organised operations, soft green environment cues
| key | ratio | subject |
|---|---|---|
| manager-tablet | 3:2 | workshop manager reviewing stock on a tablet in a bright modern workshop |
| warehouse-aisle | 16:9 | organised warehouse aisle, shelving with plain cartons, soft daylight from skylights |
| fleet-depot | 16:9 | row of unbranded white commercial vans in a depot at morning |
| pallet-prep | 3:2 | pallet of plain cartons and oil pails being wrapped for dispatch, forklift edge |
| van-service | 3:2 | two technicians servicing a commercial van in a clean bay |
| barcode-scan | 3:2 | close-up of hands scanning a barcode on a plain parts box with a handheld scanner |
