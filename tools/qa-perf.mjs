/**
 * Ukur performa halaman utama (jalankan terhadap build produksi, bukan dev):
 * ukuran JS/CSS/font yang dimuat, LCP, CLS, dan long task selama scroll penuh.
 *   node tools/qa-perf.mjs http://localhost:3100/ [lebar]
 */
import { chromium } from '@playwright/test'
const url = process.argv[2] ?? 'http://localhost:3100/'
const w = Number(process.argv[3] ?? 1440)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: w, height: 900 } })
await page.addInitScript(() => {
  window.__perf = { lcp: 0, cls: 0, long: [] }
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__perf.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__perf.cls += e.value))).observe({ type: 'layout-shift', buffered: true })
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__perf.long.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true })
})
await page.goto(url, { waitUntil: 'networkidle' })
const load = await page.evaluate(() => {
  const r = performance.getEntriesByType('resource')
  const sum = (t) => Math.round(r.filter((e) => t(e)).reduce((a, e) => a + (e.encodedBodySize || 0), 0) / 1024)
  const nav = performance.getEntriesByType('navigation')[0]
  return {
    html: Math.round(nav.encodedBodySize / 1024),
    js: sum((e) => e.name.endsWith('.js')),
    css: sum((e) => e.name.endsWith('.css')),
    font: sum((e) => /\.woff2?$/.test(e.name)),
    img: sum((e) => e.initiatorType === 'img'),
    long: [...window.__perf.long],
  }
})
const longBefore = load.long.length
// Scroll penuh pelan-pelan (seperti pengguna), catat long task selama scroll.
const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
for (let y = 0; y <= max; y += 300) { await page.mouse.wheel(0, 300); await page.waitForTimeout(40) }
await page.waitForTimeout(800)
const p = await page.evaluate(() => window.__perf)
console.log(`${w}px · transfer (KB, gzip): HTML ${load.html}, JS ${load.js}, CSS ${load.css}, font ${load.font}, gambar ${load.img}`)
console.log(`LCP ${Math.round(p.lcp)} ms · CLS ${p.cls.toFixed(3)} · long task saat muat: ${longBefore} · saat scroll: ${p.long.length - longBefore} ${JSON.stringify(p.long.slice(longBefore))}`)
await browser.close()
