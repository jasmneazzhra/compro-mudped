/**
 * Audit aksesibilitas (axe, WCAG 2.1 A/AA termasuk kontras) di beberapa lebar layar.
 * Jalan dalam mode reduced-motion supaya semua elemen tampil penuh (bukan di tengah animasi).
 * Diperiksa dua kali: kondisi awal, lalu setelah interaksi (monster kalah, tab, menu HP).
 *   node tools/qa-a11y.mjs http://localhost:3000/ 375 1440
 */
import { chromium } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

const [url = 'http://localhost:3000/', ...ws] = process.argv.slice(2)
const widths = ws.length ? ws.map(Number) : [375, 1440]
const browser = await chromium.launch({ channel: 'chrome' })
let total = 0

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  // Buka semua FAQ supaya jawabannya ikut diperiksa.
  await page.$$eval('details', (ds) => ds.forEach((d) => (d.open = true)))

  const audit = async (state) => {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    console.log(`\n== ${w}px, ${state}: ${violations.length} jenis pelanggaran`)
    for (const v of violations) {
      total += v.nodes.length
      console.log(`- [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`)
      for (const n of v.nodes.slice(0, 6)) {
        const msg = (n.any[0]?.message ?? n.failureSummary ?? '').split('\n')[0].slice(0, 150)
        console.log(`    ${n.target.join(' ')} :: ${msg}`)
      }
    }
  }

  await audit('awal')

  for (const b of await page.locator('#level-1 button[aria-pressed]').all()) await b.click()
  await page.locator('#level-6 button:not([aria-haspopup])').last().click()
  await page.locator('#level-5 button:not([aria-haspopup])').first().click()
  const menu = page.locator('header button[aria-expanded]')
  if (await menu.isVisible()) await menu.click()
  await page.waitForTimeout(600)
  await audit('setelah interaksi (monster kalah, tab terakhir, batch pertama, menu HP)')

  await ctx.close()
}

await browser.close()
process.exit(total ? 1 : 0)
