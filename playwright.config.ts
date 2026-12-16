import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PW_PORT ?? 3100)
const basePath = process.env.PW_BASE_PATH ?? ''
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PW_PORT')
if (basePath && !/^(?:\/[\w-]+)+$/.test(basePath)) throw new Error('Invalid PW_BASE_PATH')
const baseURL = `http://localhost:${port}${basePath}/`

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: `npm run build && node scripts/serve-static.mjs --port ${port}${basePath ? ' --base ' + basePath : ''}`,
    env: { BASE_PATH: basePath },
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop', grepInvert: /@mobile/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', grep: /@mobile|@smoke/, use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } } },
  ],
})
