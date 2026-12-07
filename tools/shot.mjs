/**
 * Screenshot halaman dari dev server (Next.js).
 *
 *   node tools/shot.mjs <url> <folder-output> [lebar] [tinggi] [--full] [--reduce] [--scroll 0,1200,...]
 *
 * --scroll: daftar posisi scroll (px) atau persen ("50%"); satu file per posisi.
 * Error/warning console dan error halaman ditulis ke <folder-output>/console.txt.
 */
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const flag = (n) => args.includes(`--${n}`)
const opt = (n) => {
  const i = args.indexOf(`--${n}`)
  return i > -1 ? args[i + 1] : null
}
const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--scroll')
const [url, outDir, w = '1440', h = '900'] = positional
if (!url || !outDir) {
  console.error('Pakai: node tools/shot.mjs <url> <folder-output> [lebar] [tinggi] [--full] [--reduce] [--scroll ...]')
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({
  viewport: { width: +w, height: +h },
  reducedMotion: flag('reduce') ? 'reduce' : 'no-preference',
})
const page = await ctx.newPage()
const logs = []
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`)
})
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))

await page.goto(url, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)

const tag = `${w}x${h}${flag('reduce') ? '-reduce' : ''}`
const stops = opt('scroll')?.split(',') ?? [null]
for (const stop of stops) {
  if (stop !== null) {
    await page.evaluate((s) => {
      const max = document.documentElement.scrollHeight - innerHeight
      const y = s.endsWith('%') ? (max * parseFloat(s)) / 100 : +s
      window.scrollTo(0, y)
    }, stop)
    await page.waitForTimeout(900)
  }
  const name = `${tag}${stop !== null ? `-scroll-${stop.replace('%', 'pct')}` : ''}${flag('full') ? '-full' : ''}.png`
  await page.screenshot({ path: join(outDir, name), fullPage: flag('full') })
  console.log('saved', join(outDir, name))
}

writeFileSync(join(outDir, 'console.txt'), logs.join('\n') || '(bersih)')
console.log(logs.length ? `console: ${logs.length} pesan, lihat console.txt` : 'console: bersih')
await browser.close()
