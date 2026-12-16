#!/usr/bin/env node
/**
 * Screenshot capture pipeline for the MOTORA design lab.
 *
 * Run against a production build that is already being served (the lab never starts a server):
 *
 *   npm run build && node scripts/serve-static.mjs --port 3000        # or --base /throwaway
 *   BASE_URL=http://localhost:3000 node scripts/capture.mjs            # npm run screenshots
 *
 * Options (flags or environment):
 *   BASE_URL                 Site origin plus optional base path (default http://localhost:3000)
 *   PW_TEST_CONNECT_WS_ENDPOINT  Connect to an external Playwright server instead of launching Chromium
 *   --phase concepts|lab|all     concepts: screenshots of /01-/05, gallery previews, compare images.
 *                                lab: gallery / comparison / evaluation pages. Run it AFTER rebuilding,
 *                                because the lab pages show the generated previews from public/lab/.
 *                                Default: all (lab pages then show whatever the running build contains).
 *   --concepts 01,02         Subset of concepts          (CONCEPTS env)
 *   --pages home,cart        Subset of pages             (PAGES env)
 *   --viewports mobile,tablet,desktop   Subset of viewports
 *   --strict                 Exit 1 when any page could not be captured (default: report and exit 0)
 *
 * Output (all paths relative to the repository root):
 *   artifacts/screenshots/<id>/<page>-<w>x<h>.png         viewport screenshot
 *   artifacts/screenshots/<id>/<page>-<w>x<h>-full.png    full-page screenshot
 *   artifacts/screenshots/{gallery,comparison,evaluation}/*.png
 *   artifacts/screenshots/manifest.json                   what was captured / skipped, deterministic
 *   public/lab/previews/<id>-desktop.webp (1440 wide), <id>-mobile.webp (390), <id>-type.webp (headline crop)
 *   public/lab/compare/<id>-<page>-<desktop|tablet|mobile>.webp   fallback images for /compare
 *
 * Concept pages are loaded with ?preview=1&seed=... (see src/shared/state/preview-seed.ts), so they run in
 * isolated session storage with a seeded cart / professional login where the page needs one.
 * Animations are disabled, fonts and images are awaited. The script is idempotent: files are overwritten,
 * pages that do not exist yet (placeholders, 404) are skipped and recorded, never faked.
 * Page, category, product and search samples below must match src/lab/compare/pages.ts.
 */
import { spawnSync } from 'node:child_process'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { values: args } = parseArgs({
  options: {
    phase: { type: 'string', default: 'all' },
    concepts: { type: 'string', default: process.env.CONCEPTS ?? '' },
    pages: { type: 'string', default: process.env.PAGES ?? '' },
    viewports: { type: 'string', default: '' },
    strict: { type: 'boolean', default: false },
  },
})

const baseUrl = new URL(process.env.BASE_URL ?? 'http://localhost:3000')
const basePrefix = baseUrl.pathname.replace(/\/+$/, '')
const origin = baseUrl.origin
const url = (path) => `${origin}${basePrefix}${path}`

const ALL_CONCEPTS = ['01', '02', '03', '04', '05']
const SAMPLE = { category: 'engine-oils', search: '5W-30', product: 'vn-s530c3-5' }
const PAGE_DEFS = [
  { id: 'home', path: (id) => `/${id}/`, seed: 'none' },
  { id: 'category', path: (id) => `/${id}/category/${SAMPLE.category}/`, seed: 'none' },
  { id: 'search', path: (id) => `/${id}/search/?q=${SAMPLE.search}`, seed: 'none' },
  { id: 'product', path: (id) => `/${id}/product/${SAMPLE.product}/`, seed: 'none' },
  { id: 'cart', path: (id) => `/${id}/cart/`, seed: 'cart' },
  { id: 'checkout', path: (id) => `/${id}/checkout/`, seed: 'cart' },
  { id: 'account', path: (id) => `/${id}/account/`, seed: 'pro' },
  { id: 'quick-order', path: (id) => `/${id}/quick-order/`, seed: 'pro' },
]
const VIEWPORTS = [
  { device: 'mobile', width: 390, height: 844, mobile: true },
  { device: 'tablet', width: 768, height: 1024, mobile: true },
  { device: 'desktop', width: 1440, height: 1000, mobile: false },
]

const list = (value, all) => (value ? value.split(',').map((item) => item.trim()).filter(Boolean) : all)
const concepts = list(args.concepts, ALL_CONCEPTS)
const pages = PAGE_DEFS.filter(({ id }) => list(args.pages, PAGE_DEFS.map((p) => p.id)).includes(id))
const viewports = VIEWPORTS.filter(({ device }) => list(args.viewports, VIEWPORTS.map((v) => v.device)).includes(device))
const doConcepts = args.phase === 'concepts' || args.phase === 'all'
const doLab = args.phase === 'lab' || args.phase === 'all'
if (!['concepts', 'lab', 'all'].includes(args.phase)) throw new Error('--phase must be concepts, lab or all')
const bad = concepts.filter((id) => !ALL_CONCEPTS.includes(id))
if (bad.length) throw new Error(`Unknown concepts: ${bad.join(', ')}`)

const shots = join(root, 'artifacts', 'screenshots')
const previews = join(root, 'public', 'lab', 'previews')
const compare = join(root, 'public', 'lab', 'compare')
const results = []
const record = (entry) => { results.push(entry); console.log(`${entry.status.padEnd(7)} ${entry.target}${entry.note ? `  (${entry.note})` : ''}`) }

const freeze = `*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;caret-color:transparent!important}`

async function toWebp(page, png, out, quality = 82) {
  await mkdir(dirname(out), { recursive: true })
  try {
    const { default: sharp } = await import('sharp')
    await sharp(png).webp({ quality }).toFile(out)
    return
  } catch { /* fall through to the next converter */ }
  const tmp = join(tmpdir(), `capture-${process.pid}-${Date.now()}.png`)
  await writeFile(tmp, png)
  const cli = spawnSync('cwebp', ['-quiet', '-q', String(quality), tmp, '-o', out])
  await rm(tmp, { force: true })
  if (cli.status === 0) return
  // Last resort: let the browser encode it.
  const data = await page.evaluate(async (base64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob())
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    canvas.getContext('2d').drawImage(bitmap, 0, 0)
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 })
    return Array.from(new Uint8Array(await blob.arrayBuffer()))
  }, png.toString('base64'))
  await writeFile(out, Buffer.from(data))
}

async function settle(page) {
  await page.evaluate(() => document.fonts?.ready)
  // Trigger lazy images, then return to the top.
  await page.evaluate(async () => {
    const step = Math.max(400, window.innerHeight - 100)
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.evaluate(() => Promise.race([
    Promise.all([...document.images].filter((image) => !image.complete).map((image) => new Promise((resolve) => { image.onload = image.onerror = resolve }))),
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  await page.waitForTimeout(250)
}

async function newContext(browser, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1, isMobile: viewport.mobile, hasTouch: viewport.mobile, reducedMotion: 'reduce', locale: 'el-GR',
  })
  await context.addInitScript((css) => {
    try { localStorage.setItem('motora-lab:v1:lang', 'el') } catch { /* storage may be blocked */ }
    const add = () => { const style = document.createElement('style'); style.textContent = css; document.documentElement.append(style) }
    if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add)
  }, freeze)
  return context
}

async function open(page, target) {
  const response = await page.goto(target, { waitUntil: 'load', timeout: 45_000 })
  if (!response || response.status() >= 400) return `HTTP ${response?.status() ?? 'none'}`
  return null
}

async function captureConcepts(browser) {
  for (const viewport of viewports) {
    const context = await newContext(browser, viewport)
    const page = await context.newPage()
    for (const id of concepts) {
      for (const def of pages) {
        const target = `${id}/${def.id}@${viewport.width}x${viewport.height}`
        try {
          const route = def.path(id)
          const failure = await open(page, url(`${route}${route.includes('?') ? '&' : '?'}preview=1&seed=${def.seed}`))
          if (failure) { record({ status: 'skipped', target, note: failure }); continue }
          await settle(page)
          const stem = join(shots, id, `${def.id}-${viewport.width}x${viewport.height}`)
          await mkdir(dirname(stem), { recursive: true })
          const viewportPng = await page.screenshot({ path: `${stem}.png` })
          await page.screenshot({ path: `${stem}-full.png`, fullPage: true })
          await toWebp(page, viewportPng, join(compare, `${id}-${def.id}-${viewport.device}.webp`))
          if (def.id === 'home' && viewport.device === 'desktop') {
            await toWebp(page, viewportPng, join(previews, `${id}-desktop.webp`))
            await captureTypeSample(page, id)
          }
          if (def.id === 'home' && viewport.device === 'mobile') await toWebp(page, viewportPng, join(previews, `${id}-mobile.webp`))
          record({ status: 'ok', target })
        } catch (error) {
          record({ status: 'failed', target, note: String(error.message ?? error).split('\n')[0] })
        }
      }
    }
    await context.close()
  }
}

/** Crop the first visible headline of the home page as the typography sample. */
async function captureTypeSample(page, id) {
  try {
    const sample = await page.evaluateHandle(() => {
      const maxHeight = 220
      for (const heading of document.querySelectorAll('h1, h2')) {
        const rect = heading.getBoundingClientRect()
        const style = getComputedStyle(heading)
        if (!(rect.width > 120 && rect.height > 20 && rect.top >= 0 && rect.top < innerHeight - 40 && style.visibility !== 'hidden' && style.opacity !== '0')) continue
        // Group the text's client rects into whole line boxes (glyph boxes include ascenders and descenders).
        const range = document.createRange()
        range.selectNodeContents(heading)
        const lines = []
        for (const r of range.getClientRects()) {
          if (r.width < 1 || r.height < 1) continue
          const line = lines.find((l) => Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top) > Math.min(l.bottom - l.top, r.height) * 0.5)
          if (line) {
            line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom)
            line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right)
          } else lines.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right })
        }
        lines.sort((x, y) => x.top - y.top)
        if (!lines.length) continue
        // Keep as many whole lines as fit (never cut a line mid-glyph); always at least one.
        let keep = 1
        while (keep < lines.length && keep < 3 && lines[keep].bottom - lines[0].top <= maxHeight - 16) keep++
        const used = lines.slice(0, keep)
        const top = used[0].top
        const bottom = used[keep - 1].bottom + 6
        const left = Math.min(...used.map((l) => l.left))
        const right = Math.max(...used.map((l) => l.right))
        const box = { x: left, y: top, width: right - left, height: bottom - top, viewport: innerWidth }
        const wrappers = []
        let splitHead
        let splitTail
        const nextLine = lines[keep]
        if (nextLine) {
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
          const nodes = []
          while (walker.nextNode()) nodes.push(walker.currentNode)
          let hide = false
          for (const node of nodes) {
            let tail = node
            if (!hide) {
              for (let offset = 0; offset < node.length; offset++) {
                range.setStart(node, offset)
                range.setEnd(node, offset + 1)
                hide = Array.from(range.getClientRects()).some((r) => r.width > 0 && r.top >= nextLine.top)
                if (!hide) continue
                if (offset > 0) {
                  splitHead = node
                  splitTail = tail = node.splitText(offset)
                }
                break
              }
            }
            if (!hide || !tail.length) continue
            const span = document.createElement('span')
            span.style.setProperty('color', 'transparent', 'important')
            span.style.setProperty('-webkit-text-fill-color', 'transparent', 'important')
            tail.before(span)
            span.append(tail)
            wrappers.push(span)
          }
        }
        return {
          box,
          restore() {
            for (const span of wrappers) span.replaceWith(span.firstChild)
            if (splitHead) {
              splitHead.appendData(splitTail.data)
              splitTail.remove()
            }
          },
        }
      }
      return null
    })
    let png
    try {
      const box = await sample.evaluate((value) => value?.box)
      if (!box) return record({ status: 'skipped', target: `${id}/type-sample`, note: 'no visible headline' })
      const pad = 16
      const x = Math.max(0, box.x - pad)
      const y = Math.max(0, box.y - pad)
      const clip = { x, y, width: Math.min(box.viewport - x, box.width + pad * 2), height: box.height + (box.y - y) }
      png = await page.screenshot({ clip })
    } finally {
      await sample.evaluate((value) => value?.restore())
      await sample.dispose()
    }
    await toWebp(page, png, join(previews, `${id}-type.webp`), 90)
    record({ status: 'ok', target: `${id}/type-sample` })
  } catch (error) {
    record({ status: 'failed', target: `${id}/type-sample`, note: String(error.message ?? error).split('\n')[0] })
  }
}

async function captureLab(browser) {
  const sizes = [{ width: 1440, height: 1000, mobile: false }, { width: 390, height: 844, mobile: true }]
  const targets = [
    { dir: 'gallery', name: 'gallery', path: '/' },
    { dir: 'comparison', name: 'comparison-01-02-home', path: '/compare/?a=01&b=02&page=home&device=desktop', frames: true },
    { dir: 'comparison', name: 'comparison-01-02-home-mobile-device', path: '/compare/?a=01&b=02&page=home&device=mobile', frames: true },
    { dir: 'evaluation', name: 'evaluation-start', path: '/evaluate/' },
    { dir: 'evaluation', name: 'evaluation-profile', path: '/evaluate/', profile: true },
  ]
  for (const size of sizes) {
    const context = await newContext(browser, size)
    for (const item of targets) {
      const target = `${item.dir}/${item.name}@${size.width}x${size.height}`
      const page = await context.newPage()
      try {
        const failure = await open(page, url(item.path))
        if (failure) { record({ status: 'skipped', target, note: failure }); continue }
        if (item.profile) {
          await page.getByLabel('Όνομα αξιολογητή').fill('Δοκιμαστικός αξιολογητής')
          await page.getByRole('button', { name: 'Δημιουργία προφίλ' }).click()
          await page.getByRole('tab', { name: /Πρόταση|Τεχνική|Premium|Αγορά|Αγωνιστικό|Επαγγελματική/ }).first().waitFor()
        }
        if (item.frames) {
          await page.waitForFunction(() => {
            const frames = [...document.querySelectorAll('iframe')]
            return frames.length === 2 && frames.every((frame) => frame.contentDocument?.readyState === 'complete')
          }, null, { timeout: 20_000 }).catch(() => {})
          await page.waitForTimeout(1200)
        }
        await settle(page)
        const stem = join(shots, item.dir, `${item.name}-${size.width}x${size.height}`)
        await mkdir(dirname(stem), { recursive: true })
        await page.screenshot({ path: `${stem}.png` })
        await page.screenshot({ path: `${stem}-full.png`, fullPage: true })
        record({ status: 'ok', target })
      } catch (error) {
        record({ status: 'failed', target, note: String(error.message ?? error).split('\n')[0] })
      } finally {
        await page.close()
      }
    }
    await context.close()
  }
}

async function main() {
  const probe = await fetch(url('/')).catch(() => null)
  if (!probe?.ok) {
    console.error(`Cannot reach ${url('/')}. Build and serve the site first (see the header of this script).`)
    process.exit(2)
  }
  const endpoint = process.env.PW_TEST_CONNECT_WS_ENDPOINT
  const browser = endpoint ? await chromium.connect(endpoint) : await chromium.launch()
  try {
    if (doConcepts) await captureConcepts(browser)
    if (doLab) await captureLab(browser)
  } finally {
    await browser.close()
  }
  // Merge into the manifest so partial runs (--concepts 02) do not erase other entries.
  const manifestPath = join(shots, 'manifest.json')
  let previous = {}
  try { previous = JSON.parse(await readFile(manifestPath, 'utf8')) } catch { /* first run */ }
  const merged = { ...previous }
  for (const { target, status, note } of results) merged[target] = note ? { status, note } : { status }
  await mkdir(shots, { recursive: true })
  await writeFile(manifestPath, `${JSON.stringify(Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`)
  const count = (status) => results.filter((entry) => entry.status === status).length
  console.log(`\nDone: ${count('ok')} captured, ${count('skipped')} skipped (page not available), ${count('failed')} failed.`)
  if (args.strict && (count('failed') || count('skipped'))) process.exit(1)
}

main().catch((error) => { console.error(error); process.exit(1) })
