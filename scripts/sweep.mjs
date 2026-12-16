// Responsive sweep: horizontal overflow at 8 widths + screenshots at 390/768/1440.
// usage: node scripts/sweep.mjs <concept> <port> [outDir] [--base /throwaway]
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const [concept, port, outArg] = process.argv.slice(2)
const baseIdx = process.argv.indexOf('--base')
const base = baseIdx > 0 ? process.argv[baseIdx + 1] : ''
const out = outArg && !outArg.startsWith('--') ? outArg : `artifacts/refine/${concept}-sweep`
mkdirSync(out, { recursive: true })

const root = `http://127.0.0.1:${port}${base}/${concept}`
const pages = {
  home: '/',
  category: '/category/engine-oils/',
  pdp: '/product/vn-s530c3-1/',
  cart: '/cart/?preview=1&seed=cart',
  account: '/account/?preview=1&seed=pro',
  'quick-order': '/quick-order/?preview=1&seed=pro',
}
const widths = [360, 390, 430, 768, 1024, 1280, 1440, 1920]
const shotWidths = new Set([390, 768, 1440])

const ws = process.env.PW_TEST_CONNECT_WS_ENDPOINT
const browser = ws ? await chromium.connect(ws) : await chromium.launch()
const problems = []
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 844 : 1000 }, isMobile: w < 768, hasTouch: w < 768 })
  const page = await ctx.newPage()
  for (const [name, path] of Object.entries(pages)) {
    await page.goto(root + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    const r = await page.evaluate(() => {
      for (const el of [document.documentElement, document.body]) { el.style.overflowX = 'visible'; el.style.overflow = 'visible' }
      const vw = document.documentElement.clientWidth
      const sw = document.documentElement.scrollWidth
      const offenders = []
      if (sw > vw) {
        for (const el of document.querySelectorAll('body *')) {
          const b = el.getBoundingClientRect()
          if (b.right > vw + 1 && b.width > 0 && getComputedStyle(el).position !== 'fixed') {
            offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}→${Math.round(b.right)}`)
            if (offenders.length > 4) break
          }
        }
      }
      const small = []
      if (matchMedia('(pointer: coarse)').matches) {
        for (const el of document.querySelectorAll('a, button, input, select, [role=button]')) {
          const cs = getComputedStyle(el)
          let b = el.getBoundingClientRect()
          if (b.width <= 2 || b.height <= 2) continue // visually hidden (e.g. styled file input)
          const label = el.tagName === 'INPUT' ? (el.closest('label') ?? (el.id ? document.querySelector(`label[for="${el.id}"]`) : null)) : null
          if (label) b = label.getBoundingClientRect() // the label is the effective target
          if (b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && (b.height < 24 || b.width < 24)) small.push(`${el.tagName.toLowerCase()}:${Math.round(b.width)}x${Math.round(b.height)}`)
        }
      }
      return { vw, sw, offenders, small: small.slice(0, 5), smallCount: small.length }
    })
    if (r.sw > r.vw) problems.push(`${w} ${name}: overflow ${r.sw - r.vw}px ${r.offenders.join(' ')}`)
    if (r.smallCount) problems.push(`${w} ${name}: ${r.smallCount} targets <24px ${r.small.join(' ')}`)
    if (shotWidths.has(w)) {
      await page.reload({ waitUntil: 'networkidle' })
      await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true })
    }
  }
  await ctx.close()
}
await browser.close()
console.log(problems.length ? problems.join('\n') : 'SWEEP-CLEAN')
