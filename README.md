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
npm run start
```

The development server uses port 3000 with webpack polling so it can run in the macOS sandbox. The Playwright suite builds and starts the production app on port 3100. Install the Chromium test browser with `npx playwright install chromium`.

```sh
npx playwright test --list
npm run test:e2e
CONCEPT=03,05 PW_PORT=3200 npm run test:e2e
npm run screenshots
```

The concept pages are Phase C placeholders. The browser journeys become runnable as the concept workers implement their routes and controls. The screenshot command is reserved for the lab worker.

See [Project architecture](docs/project-architecture.md) for shared APIs and the concept contract.
