# MOTORA Design Lab

Five independent automotive store prototypes in Greek and English. Start at the gallery on `/`. The prototypes use sample catalog and account data.

Use Node.js 24 LTS (24.0 or later) and npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run test:unit
npm run build
npm run preview
```

The development server uses port 3000 with webpack polling so it can run in the macOS sandbox. The build exports static files to `out/`. The preview server serves that directory at `http://localhost:3000/`. Playwright builds and serves the export on port 3100 by default. Install the Chromium test browser with `npx playwright install chromium`.

```sh
npx playwright test --list
npm run test:e2e
CONCEPT=03,05 PW_PORT=3200 npm run test:e2e
PW_BASE_PATH=/throwaway npm run test:e2e
npm run screenshots
```

The GitHub Pages build uses the `/throwaway/` path prefix. Build and preview it locally with these commands, then open `http://localhost:3000/throwaway/`.

```sh
npm run build:pages
npm run preview -- --base /throwaway
```

The Pages workflow publishes pushes to `main` and supports manual runs when GitHub Actions is selected as the Pages source. [MOTORA Design Lab on GitHub Pages](https://georgiosbalatzis.github.io/throwaway/)

The concept pages are Phase C placeholders. The browser journeys become runnable as the concept workers implement their routes and controls. The screenshot command is reserved for the lab worker.

See [Project architecture](docs/project-architecture.md) for shared APIs and the concept contract.
