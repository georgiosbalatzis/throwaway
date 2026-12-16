# MOTORA Design Lab

## What this is

This repository contains five independent automotive parts store prototypes, a gallery, a comparison view and a blind evaluation tool. The interfaces are illustrative: catalog, prices, stock, compatibility, accounts and orders use sample data. The working name MOTORA is temporary and has not been commercially validated.

The site is published at [georgiosbalatzis.github.io/throwaway](https://georgiosbalatzis.github.io/throwaway/). Open the [gallery](https://georgiosbalatzis.github.io/throwaway/), [comparison](https://georgiosbalatzis.github.io/throwaway/compare/) or [evaluation](https://georgiosbalatzis.github.io/throwaway/evaluate/). The concepts are [01](https://georgiosbalatzis.github.io/throwaway/01/), [02](https://georgiosbalatzis.github.io/throwaway/02/), [03](https://georgiosbalatzis.github.io/throwaway/03/), [04](https://georgiosbalatzis.github.io/throwaway/04/) and [05](https://georgiosbalatzis.github.io/throwaway/05/).

| Route | Concept | Direction |
|---|---|---|
| [01](https://georgiosbalatzis.github.io/throwaway/01/) | Precision Engineering | A technical catalogue with code-first search, specification tables and workshop ordering. |
| [02](https://georgiosbalatzis.github.io/throwaway/02/) | Premium Automotive | An editorial storefront with cinematic photography and curated service kits. |
| [03](https://georgiosbalatzis.github.io/throwaway/03/) | Automotive Marketplace | A direct retail marketplace focused on search, price, stock and delivery. |
| [04](https://georgiosbalatzis.github.io/throwaway/04/) | Racing DNA | A motorsport-inspired shop with diagonal layouts and prominent product specifications. |
| [05](https://georgiosbalatzis.github.io/throwaway/05/) | Professional Supply Platform | A procurement workspace for repeat orders, bulk entry and workshop purchasing. |

## Presenting the lab

Start with the gallery, then use blind evaluation before opening the comparison view. Review the concepts after preferences are recorded. The [evaluation guide](docs/evaluation-guide-el.md) describes the sequence and criteria.

## Documentation

- [Asset manifest](docs/asset-manifest.md)
- [Testing report](docs/testing-report.md)
- [Known limitations](docs/known-limitations.md)
- [Independent design review](docs/design-review.md)
- [Design research](docs/design-research.md)
- [Evaluation guide (Greek)](docs/evaluation-guide-el.md)
- [Project architecture](docs/project-architecture.md)
- [Skill inventory](docs/skill-inventory.md)
- [Concept 01: Precision Engineering](docs/concepts/01-precision-engineering.md)
- [Concept 02: Premium Automotive](docs/concepts/02-premium-automotive.md)
- [Concept 03: Automotive Marketplace](docs/concepts/03-automotive-marketplace.md)
- [Concept 04: Racing DNA](docs/concepts/04-racing-dna.md)
- [Concept 05: Professional Supply Platform](docs/concepts/05-professional-supply.md)

Screenshots and capture manifests are stored in `artifacts/screenshots/`. Gallery and comparison preview images used by the site are stored under `public/lab/`.

## Requirements and local commands

Use Node.js 26 and npm. The GitHub Pages workflow selects Node 26; `package.json` does not declare an `engines` range and the repository has no `.nvmrc`.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run test:unit
npm run build
npm run preview
```

The development server uses port 3000 with webpack polling. The build writes static files to `out/`; preview serves that directory at `http://localhost:3000/`.

```sh
npm run test:e2e
CONCEPT=03,05 PW_PORT=3200 npm run test:e2e
PW_BASE_PATH=/throwaway npm run test:e2e
npm run screenshots
```

Playwright uses desktop and mobile Chromium projects. The E2E command builds the site and serves the export on port 3100 by default. `PW_PORT` selects another port, `PW_BASE_PATH` exercises a deployment prefix, and `CONCEPT` scopes the contract suite. Install the Playwright Chromium browser if it is not already available with `npx playwright install chromium`.

`npm run screenshots` captures from a production build that is already being served; it does not start the site server.

For the Pages prefix, build and preview with:

```sh
npm run build:pages
npm run preview -- --base /throwaway
```

The GitHub Pages workflow publishes pushes to `main` and supports manual runs when GitHub Actions is selected as the Pages source.
