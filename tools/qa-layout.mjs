/**
 * Cek tata letak otomatis: overflow horizontal, target sentuh < 44px, teks keluar layar.
 *   node tools/qa-layout.mjs http://localhost:3000/ 375 768 1024 1440
 */
import { chromium } from '@playwright/test'
const [url = 'http://localhost:3000/', ...ws] = process.argv.slice(2)
const widths = ws.length ? ws.map(Number) : [375, 768, 1024, 1440]
const browser = await chromium.launch({ channel: 'chrome' })
let problems = 0
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    const out = { overflow: document.documentElement.scrollWidth - vw, small: [], offscreen: [] }
    const label = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
    for (const el of document.querySelectorAll('a[href], button, summary, [role="tab"]')) {
      const b = el.getBoundingClientRect()
      if (!b.width || getComputedStyle(el).visibility === 'hidden' || el.closest('.sr-only, .sr-only-text')) continue
      if (b.height < 44 || b.width < 44) out.small.push(`${label(el)} ${Math.round(b.width)}×${Math.round(b.height)}`)
    }
    for (const el of document.querySelectorAll('h1,h2,h3,p,li,span,a,button,summary,dd,dt')) {
      if (el.closest('[aria-hidden="true"], .sr-only-text, .sr-only') || !el.textContent.trim()) continue
      const b = el.getBoundingClientRect()
      if (b.width && (b.right > vw + 1 || b.left < -1) && !el.closest('[data-pin]')) out.offscreen.push(`${label(el)} [${Math.round(b.left)}–${Math.round(b.right)}]`)
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'hidden') out.offscreen.push(`terpotong: ${label(el)}`)
    }
    return out
  })
  const n = (r.overflow > 0) + r.small.length + r.offscreen.length
  problems += n
  console.log(`\n== ${w}px: overflow ${r.overflow}px, target kecil ${r.small.length}, keluar layar ${r.offscreen.length}`)
  for (const s of [...new Set(r.small)].slice(0, 20)) console.log('  kecil:', s)
  for (const s of [...new Set(r.offscreen)].slice(0, 20)) console.log('  layar:', s)
  await page.close()
}
await browser.close()
process.exit(problems ? 1 : 0)
