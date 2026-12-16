# Asset manifest

## Production and prompt rules

The product and concept photographs were created with Codex built-in image generation and optimized as WebP with `cwebp`. Nothing was downloaded, licensed from a stock service or hotlinked. Raw PNG sources are kept under the ignored `assets-src/` directory; the published image tree contains WebP files.

Prompts required generic unbadged vehicles and prohibited real logos, car-maker badges, readable licence plates, flags, watermarks and race-series or team liveries. Product labels may show only the fictional wordmark and, where specified, a product grade. Generated images were visually inspected by the image workers.

## Fictional product brands

| Brand | Product range | Packaging direction |
|---|---|---|
| VELNOR | Engine oils | Graphite HDPE containers with a horizontal grade-color band. |
| DRAVA | Gear oils, ATF, greases, coolants and fluids | Off-white containers with deep-blue caps and labels. |
| KORVEX | Oil and fuel filters | Matte-black canisters with orange accents; orange and white boxes. |
| PURALIS | Air and cabin filters | Pale filter media and frames with green and white packaging. |
| VOLTARK | Batteries | Dark cases with yellow-lime top labels. |
| TORVIK | Drive belts, timing belts, timing kits and water pumps | Black rubber belts; dark-red and silver kit packaging. |
| WERKA | Workshop consumables | Steel-blue aerosol, glove, towel and cleaning-product packaging. |

## File counts and dimensions

Counts below are files present in the public folders, including responsive variants. Product images have a 1200 × 1200 base WebP plus `-w64`, `-w96`, `-w160`, `-w240`, `-w320`, `-w480`, `-w640` and `-w828` variants. Concept photographs have their native-size base WebP and responsive variants; selected wide images also have 1536 px variants. Dimensions for base concept photographs are from image-worker reports. `—` means the folder contains mixed dimensions or a known limitation was not reported.

| Folder | Files | Base images or previews | Notes |
|---|---:|---:|---|
| `public/images/products/` | 405 | 45 product views | 33 primary views and 12 alternate views, each with eight responsive width variants. Base images are 1200 × 1200. |
| `public/images/concepts/01/` | 61 | 6 | 6 photographic subjects plus responsive variants; one extra wide-size variant. |
| `public/images/concepts/02/` | 61 | 6 | 6 photographic subjects plus responsive variants; one extra wide-size variant. |
| `public/images/concepts/03/` | 62 | 6 | 6 photographic subjects plus responsive variants; two extra wide-size variants. |
| `public/images/concepts/04/` | 62 | 6 | 6 photographic subjects plus responsive variants; two extra wide-size variants. |
| `public/images/concepts/05/` | 62 | 6 | 6 photographic subjects plus responsive variants; two extra wide-size variants. |
| `public/lab/previews/` | 15 | 15 | Per concept: desktop, mobile and typography-crop previews. |
| `public/lab/compare/` | 120 | 120 | Five concepts × eight page types × desktop, tablet and mobile fallback images. |

## Product photography inventory

Every listed stem has a base file at `public/images/products/<stem>.webp`. An alternate view is named with the `--alt` suffix. Responsive files use the width suffixes described above. All product photography is shared by the five concepts.

| Path stems | Subject | Used by | Dimensions | Known issues |
|---|---|---|---|---|
| `oil-velnor-5w30-5l`, `oil-velnor-5w30-5l--alt`, `oil-velnor-5w40-5l`, `oil-velnor-0w20-4l`, `oil-velnor-10w40-1l`, `oil-velnor-10w40-20l`, `oil-velnor-15w40-20l`, `oil-velnor-15w40-20l--alt`, `oil-velnor-5w30-1l` | VELNOR engine-oil jugs, bottle and pails | Shared | 1200 × 1200 base | The 5W-30 5 L views, 0W-20 4 L jug and 15W-40 pail are smaller in frame than requested. The 10W-40 20 L image was added to match the catalogue grade. |
| `gear-drava-75w90-1l`, `gear-drava-75w90-1l--alt`, `atf-drava-1l`, `grease-drava-400g`, `coolant-drava-5l`, `brakefluid-drava-500ml` | DRAVA gear oil, ATF, grease, coolant and brake fluid | Shared | 1200 × 1200 base | The coolant jug occupies about 60% of the frame height. |
| `filter-oil-korvex-spinon`, `filter-oil-korvex-spinon--alt`, `filter-oil-korvex-cartridge`, `filter-fuel-korvex-diesel`, `filter-fuel-korvex-diesel--alt`, `filter-fuel-korvex-inline` | KORVEX spin-on, cartridge, diesel and inline fuel filters | Shared | 1200 × 1200 base | The spin-on filter and alternate, cartridge with seal, and inline filter are smaller than the requested framing. Diesel filter views appear balanced on the drain fitting. |
| `filter-air-puralis-panel`, `filter-air-puralis-panel--alt`, `filter-air-puralis-round`, `filter-cabin-puralis`, `filter-cabin-puralis--alt`, `filter-cabin-puralis-carbon` | PURALIS panel, round, cabin and carbon cabin filters | Shared | 1200 × 1200 base | The round filter and carton fill about 90% of the frame; the cabin and carbon filter views are tighter than the target. |
| `battery-voltark-60`, `battery-voltark-60--alt`, `battery-voltark-agm-70`, `battery-voltark-agm-70--alt`, `battery-voltark-hd-180` | VOLTARK passenger, AGM and heavy-duty batteries | Shared | 1200 × 1200 base | AGM and heavy-duty views are tighter than the requested framing. |
| `belt-torvik-ribbed`, `belt-torvik-ribbed--alt`, `belt-torvik-timing`, `kit-torvik-timing`, `kit-torvik-timing--alt`, `kit-torvik-waterpump` | TORVIK drive and timing belts, timing kits and water-pump kit | Shared | 1200 × 1200 base | Most views are tighter than the target; the ribbed-belt alternate has a subtly different overhead angle. |
| `werka-brake-cleaner`, `werka-brake-cleaner--alt`, `werka-nitrile-gloves`, `werka-shop-towels`, `werka-contact-spray`, `werka-hand-cleaner`, `werka-cable-ties` | WERKA cleaners, gloves, towels and cable ties | Shared | 1200 × 1200 base | These packshots are tighter than the requested frame fill. |

The images use generated packaging and are illustrative product photography. They do not represent real inventory or commercial product packaging.

## Concept photography inventory

Paths are `public/images/concepts/0N/<key>.webp`; each listed base image has responsive WebP variants. Each concept uses only its own concept photography. The shared adult male model recurs in several concept photographs, so the people imagery is not fully distinct across all five concepts.

| Path key | Subject | Used by | Base dimensions | Known issues |
|---|---|---|---:|---|
| `01/hero-flatlay` | Precisely arranged parts and tools on a dark steel bench | Concept 01 | 1672 × 941 | None reported. |
| `01/torque` | Mechanic's hands using a torque wrench | Concept 01 | 1536 × 1024 | None reported. |
| `01/workshop-lift` | Orderly workshop and vehicle lift | Concept 01 | 1536 × 1024 | None reported. |
| `01/pleats-macro` | Close-up of filter pleats | Concept 01 | 1254 × 1254 | None reported. |
| `01/battery-test` | Technician testing a battery | Concept 01 | 1536 × 1024 | None reported. |
| `01/bins` | Organized parts bins | Concept 01 | 1536 × 1024 | None reported. |
| `02/hero-car` | Unbadged car in a dark studio | Concept 02 | 1672 × 941 | None reported. |
| `02/oil-pour` | Engine oil pouring in low-key light | Concept 02 | 1536 × 1024 | None reported. |
| `02/engine-bay` | Engine-bay detail | Concept 02 | 1536 × 1024 | None reported. |
| `02/hands-cabin` | Gloved hands fitting a cabin filter | Concept 02 | 1536 × 1024 | None reported. |
| `02/still-timing` | Timing belt and pulleys on a stone surface | Concept 02 | 1122 × 1402 | None reported. |
| `02/dusk-workshop` | Workshop at dusk | Concept 02 | 1672 × 941 | None reported. |
| `03/van-dispatch` | Unbranded delivery van at a warehouse | Concept 03 | 1672 × 941 | None reported. |
| `03/counter-pickup` | Mechanic receiving a parts box | Concept 03 | 1536 × 1024 | None reported. |
| `03/assortment` | Product assortment on a light background | Concept 03 | 1672 × 941 | Generated at 16:9 for a wider in-page crop. |
| `03/lift-under` | Mechanic servicing a vehicle on a lift | Concept 03 | 1536 × 1024 | None reported. |
| `03/battery-bay` | Battery fitted in an engine bay | Concept 03 | 1536 × 1024 | None reported. |
| `03/driveway-check` | Owner checking oil in a Greek driveway | Concept 03 | 1536 × 1024 | None reported. |
| `04/hero-track` | Unbadged coupe on a circuit at dusk | Concept 04 | 1672 × 941 | None reported. |
| `04/brake-glow` | Close-up of a brake disc | Concept 04 | 1536 × 1024 | None reported. |
| `04/hub-garage` | Mechanic working at a wheel hub | Concept 04 | 1536 × 1024 | None reported. |
| `04/oil-fill` | Oil poured into an engine | Concept 04 | 1536 × 1024 | None reported. |
| `04/belt-pulleys` | Belt and pulley detail | Concept 04 | 1536 × 1024 | None reported. |
| `04/pit-garage` | Unbranded performance workshop | Concept 04 | 1672 × 941 | None reported. |
| `05/manager-tablet` | Workshop manager reviewing a tablet | Concept 05 | 1536 × 1024 | None reported. |
| `05/warehouse-aisle` | Organized warehouse aisle | Concept 05 | 1672 × 941 | Home uses the separate pallet-preparation image. |
| `05/fleet-depot` | Unbranded commercial vans | Concept 05 | 1672 × 941 | None reported. |
| `05/pallet-prep` | Pallet preparation for dispatch | Concept 05 | 1536 × 1024 | None reported. |
| `05/van-service` | Technicians servicing a commercial van | Concept 05 | 1536 × 1024 | None reported. |
| `05/barcode-scan` | Scanner reading an unnumbered parts-box barcode | Concept 05 | 1536 × 1024 | None reported. |

The asset plan and worker logs record some product-packshot framing deviations. No other visual defects were recorded for the selected concept-photo files. In-page crops depend on the layout and may differ from the source image framing.

## Fonts and icons

Concept layouts use `next/font/google`, which fetches font files during the build and bundles them with the site. They are self-hosted at runtime; the browser does not need to request Google Fonts. The families below are listed in `src/shared/config/concepts.ts` and the concept layouts. The fonts are licensed under the SIL Open Font License.

| Concept | Display family | Text family | Greek subset |
|---|---|---|---|
| 01 Precision Engineering | Roboto Condensed | Inter | Greek and Latin configured. JetBrains Mono is also loaded for codes with Greek and Latin subsets. |
| 02 Premium Automotive | Commissioner | Manrope | Greek and Latin configured. |
| 03 Automotive Marketplace | Saira Semi Condensed | Roboto | Roboto has Greek and Latin. Saira Semi Condensed has no Greek subset; it is used for prices, totals and brand names, and any Greek in those styles falls back to Roboto. |
| 04 Racing DNA | Fira Sans Extra Condensed | Fira Sans | Greek and Latin configured. |
| 05 Professional Supply Platform | IBM Plex Sans | IBM Plex Sans | Greek and Latin configured. |

The UI icons use `lucide-react`, licensed under ISC.

## Gallery and comparison previews

`scripts/capture.mjs` generates the images in `public/lab/previews/` and `public/lab/compare/` from a served production build using Playwright. The preview set contains desktop, mobile and headline-crop captures for each concept. The comparison set contains fallback images for home, category, product, search, cart, checkout, account and quick-order pages at desktop, tablet and mobile sizes. The script writes full screenshot evidence and a manifest under `artifacts/screenshots/`.
