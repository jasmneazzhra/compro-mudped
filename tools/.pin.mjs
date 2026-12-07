import { chromium } from '@playwright/test'
const url = process.argv[2]
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls += e.value))).observe({ type: 'layout-shift', buffered: true }) })
await p.goto(url, { waitUntil: 'networkidle' })
const tops = []
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)
for (let y = 0; y <= max; y += 120) {
  await p.mouse.wheel(0, 120); await p.waitForTimeout(30)
  const r = await p.evaluate(() => {
    const s = document.getElementById('level-2').getBoundingClientRect()
    const panel = document.querySelector('[data-pin]').getBoundingClientRect()
    const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))
    return { pinning: s.top < hh && s.bottom > innerHeight, top: Math.round(panel.top * 10) / 10, hh, x: getComputedStyle(document.querySelector('[data-track]')).transform }
  })
  if (r.pinning) tops.push(r.top)
}
const hh = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')))
const off = tops.filter((t) => Math.abs(t - hh) > 1)
console.log(`CLS ${(await p.evaluate(() => window.__cls)).toFixed(3)} · sampel pin ${tops.length} · panel tidak di ${hh}px: ${off.length} ${JSON.stringify(off.slice(0, 8))}`)
await b.close()
