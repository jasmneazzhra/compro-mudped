/**
 * Screenshot per section (Level 0 → Final) dari dev server.
 *
 *   node tools/shot-sections.mjs <url> <folder-output> [lebar] [tinggi] [--reduce] [--only level-2,mulai]
 *
 * Tiap section di-scroll pelan ke posisinya (supaya efek scrub selesai), lalu viewport difoto.
 * Level 2 (pin) difoto di 0%, 50%, 100% jalur pin. Console error/warning → console.txt.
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
const pos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--only')
const [url, outDir, w = '1440', h = '900'] = pos
mkdirSync(outDir, { recursive: true })
const only = opt('only')?.split(',')
const ids = ['level-0', 'level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6', 'level-7', 'mulai'].filter((id) => !only || only.includes(id))

const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: flag('reduce') ? 'reduce' : 'no-preference' })
const page = await ctx.newPage()
const logs = []
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
await page.goto(url, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)

/** Scroll bertahap ke y (Lenis ikut), lalu tunggu tenang. */
async function scrollToY(y) {
  await page.evaluate(async (target) => {
    const step = (target - scrollY) / 12
    for (let i = 0; i < 12; i++) {
      window.scrollBy(0, step)
      await new Promise((r) => setTimeout(r, 40))
    }
    window.scrollTo(0, target)
  }, y)
  await page.waitForTimeout(1200)
}

const tag = `${w}${flag('reduce') ? '-reduce' : ''}`
for (const id of ids) {
  const info = await page.evaluate((id) => {
    const el = document.getElementById(id)
    const header = document.querySelector('header').offsetHeight
    const top = el.getBoundingClientRect().top + scrollY - header
    const spacer = el.querySelector('.pin-spacer')
    const pinDist = spacer ? spacer.offsetHeight - spacer.firstElementChild.offsetHeight : 0
    return { top: Math.max(0, Math.round(top)), pinDist }
  }, id)
  const stops = info.pinDist > 0 ? [0, 0.5, 1].map((p) => ['pin' + p * 100, info.top + Math.round(info.pinDist * p)]) : [['', info.top]]
  for (const [suffix, y] of stops) {
    await scrollToY(y)
    const file = join(outDir, `${tag}-${id}${suffix ? '-' + suffix : ''}.png`)
    await page.screenshot({ path: file })
    console.log('saved', file)
  }
}
writeFileSync(join(outDir, 'console.txt'), logs.join('\n') || '(bersih)')
console.log(logs.length ? `console: ${logs.length} pesan → console.txt` : 'console: bersih')
await browser.close()
