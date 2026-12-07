/**
 * Uji reduced motion: tanpa Lenis, tanpa pin, tanpa transform GSAP, tanpa animasi CSS,
 * dan semua konten terlihat (opacity 1). Juga membandingkan dengan mode gerak normal.
 *   node tools/qa-motion.mjs http://localhost:3000/
 */
import { chromium } from '@playwright/test'
const url = process.argv[2] ?? 'http://localhost:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'GAGAL'} ${m}`); if (!c) process.exitCode = 1 }

for (const [w, motion] of [[1440, 'reduce'], [375, 'reduce'], [1440, 'no-preference']]) {
  console.log(`\n== ${w}px, prefers-reduced-motion: ${motion}`)
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: motion })
  const p = await ctx.newPage()
  await p.goto(url, { waitUntil: 'networkidle' })
  const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  const stats = { transformed: 0, animated: 0, hidden: 0 }
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    await p.evaluate((y) => window.scrollTo(0, y), Math.round(max * f))
    await p.waitForTimeout(400)
    const s = await p.evaluate(() => {
      let transformed = 0, animated = 0, hidden = 0
      for (const el of document.querySelectorAll('main *')) {
        const cs = getComputedStyle(el)
        if (el.style.transform && el.style.transform !== 'none' && !/translate\(0px, 0px\)|^translate3d\(0px, 0px, 0px\)$/.test(el.style.transform)) transformed++
        if (cs.animationName !== 'none') animated++
        const r = el.getBoundingClientRect()
        if (r.bottom > 0 && r.top < innerHeight && r.width && Number(cs.opacity) < 1 && el.textContent.trim() && !el.closest('[aria-hidden="true"]')) hidden++
      }
      return { transformed, animated, hidden }
    })
    for (const k in stats) stats[k] = Math.max(stats[k], s[k])
  }
  const lenis = await p.evaluate(() => document.documentElement.classList.contains('lenis'))
  const pin = await p.locator('.pin-spacer').count()
  const typed = await p.locator('#level-6').innerText()
  if (motion === 'reduce') {
    ok(!lenis, 'Lenis mati')
    ok(pin === 0, 'tidak ada pin Level 2')
    ok(stats.transformed === 0, `tidak ada transform GSAP (${stats.transformed})`)
    ok(stats.animated === 0, `tidak ada animasi CSS (${stats.animated})`)
    ok(stats.hidden === 0, `semua teks terlihat penuh (${stats.hidden} redup)`)
    ok(typed.includes('terdepan dalam membantu para pebisnis'), 'teks Visi tampil lengkap tanpa efek ketik')
  } else {
    ok(lenis, 'Lenis aktif')
    ok(pin === 1 || w < 761, 'pin Level 2 aktif')
    ok(stats.transformed > 0 && stats.animated > 0, `animasi berjalan (transform ${stats.transformed}, CSS ${stats.animated})`)
  }
  await ctx.close()
}
await browser.close()
