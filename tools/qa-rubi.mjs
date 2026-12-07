/**
 * Uji Lemari Rubi (jendela ganti outfit): buka, ganti, tersimpan tanpa kedipan, Esc,
 * reset, penyimpanan diblokir, layar 320px, axe.
 *   node tools/qa-rubi.mjs http://localhost:3000/
 */
import { chromium } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const url = process.argv[2] ?? 'http://localhost:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'GAGAL'} ${m}`); if (!c) process.exitCode = 1 }
const KEY = 'rubi-outfit-v1'

const rootVar = (p, name) => p.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name)
const TRIGGER = 'button[aria-haspopup="dialog"][aria-label*="Ganti outfit Rubi"]'
/** Buka dengan mengklik Rubi di Hero (varian yang terlihat). */
const open = async (p) => {
  await p.locator(`#level-0 ${TRIGGER}`).filter({ visible: true }).first().click({ timeout: 5000 }).catch(() => {})
  await p.locator('dialog[open]').waitFor({ timeout: 5000 }).catch(() => {})
}
const choose = (p, label) => p.locator('dialog[open] label').filter({ hasText: new RegExp(`^${label}$`) }).first().click()

async function page(ctx, w = 1440, h = 900) {
  const p = await ctx.newPage()
  await p.setViewportSize({ width: w, height: h })
  return p
}

// --- buka, ganti, berlaku di semua Rubi
{
  console.log('\n== dasar (1440px)')
  const ctx = await browser.newContext()
  const p = await page(ctx)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url, { waitUntil: 'networkidle' })
  await open(p)
  const dlg = p.locator('dialog[open]')
  ok(await dlg.isVisible(), 'dialog opens')
  ok((await dlg.locator('h2').first().textContent())?.includes('LEMARI RUBI'), 'judul dari CMS')

  await choose(p, 'ZAMRUD')
  ok((await rootVar(p, '--rubi-gem')) === '#22b86a', `choice applies everywhere: --rubi-gem = ${await rootVar(p, '--rubi-gem')}`)
  const finalGem = await p.evaluate(() => {
    const svg = document.querySelector('#mulai button[aria-haspopup="dialog"] svg:has([data-rubi-layer])')
    return svg ? getComputedStyle(svg.querySelectorAll('rect')[7]).fill : ''
  })
  ok(finalGem === 'rgb(34, 184, 106)', `Rubi di Final ikut berubah (${finalGem})`)
  ok((await p.evaluate((k) => localStorage.getItem(k), KEY))?.includes('emerald'), 'tersimpan di localStorage')

  await choose(p, 'MAHKOTA')
  ok((await p.evaluate(() => document.documentElement.getAttribute('data-rubi-head'))) === 'crown', 'aksesori kepala diterapkan')

  await p.keyboard.press('Escape')
  ok(!(await dlg.isVisible()), 'escape closes')

  // muat ulang: atribut sudah ada sebelum DOMContentLoaded, lapisan mahkota tidak pernah tersembunyi
  await p.addInitScript(() => {
    window.__crownHidden = false
    window.__attrAtDcl = null
    document.addEventListener('DOMContentLoaded', () => { window.__attrAtDcl = document.documentElement.getAttribute('data-rubi-head') })
    new MutationObserver(() => {
      const g = document.querySelector('[data-rubi-layer="head-crown"]')
      if (g && getComputedStyle(g).display === 'none') window.__crownHidden = true
    }).observe(document, { childList: true, subtree: true })
  })
  await p.reload({ waitUntil: 'networkidle' })
  const st = await p.evaluate(() => ({ dcl: window.__attrAtDcl, hidden: window.__crownHidden }))
  ok(st.dcl === 'crown' && !st.hidden, `persists without flash (attr saat DCL=${st.dcl}, pernah tersembunyi=${st.hidden})`)

  await open(p)
  ok(await p.locator('dialog[open] input[type=radio]:checked + span, dialog[open] input:checked').count() >= 1, 'pilihan tersimpan tercentang di dialog')
  await p.locator('dialog[open] button').filter({ hasText: /^RESET$/ }).click()
  ok((await rootVar(p, '--rubi-gem')) === '#e8335f' && (await p.evaluate(() => document.documentElement.getAttribute('data-rubi-head'))) === 'plain', 'reset')

  const axe = await new AxeBuilder({ page: p }).include('dialog[open]').analyze()
  ok(axe.violations.length === 0, `axe: ${axe.violations.map((v) => v.id).join(', ') || 'bersih'}`)
  ok(errors.length === 0, `tanpa error halaman ${errors.join(' | ')}`)
  await ctx.close()
}

// --- penyimpanan diblokir
{
  console.log('\n== penyimpanan diblokir')
  const ctx = await browser.newContext()
  await ctx.addInitScript(() => {
    const boom = () => { throw new Error('blocked') }
    Object.defineProperty(window, 'localStorage', { get: () => ({ getItem: boom, setItem: boom, removeItem: boom }) })
  })
  const p = await page(ctx)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url, { waitUntil: 'networkidle' })
  await open(p)
  await choose(p, 'SAFIR')
  ok((await rootVar(p, '--rubi-gem')) === '#3f9bf5', 'blocked storage: outfit tetap berlaku di sesi ini')
  ok(errors.length === 0, `blocked storage: tanpa error ${errors.join(' | ')}`)
  await ctx.close()
}

// --- 320px
{
  console.log('\n== 320px')
  const ctx = await browser.newContext()
  const p = await page(ctx, 320, 640)
  await p.goto(url, { waitUntil: 'networkidle' })
  await open(p)
  const close = p.locator('dialog[open] button').filter({ hasText: /TUTUP|✕/ }).first()
  const box = await close.boundingBox()
  ok(!!box && box.y >= 0 && box.x >= 0 && box.x + box.width <= 320 && box.y + box.height <= 640, `320px: tombol tutup di dalam layar ${JSON.stringify(box)}`)
  const fits = await p.evaluate(() => {
    const d = document.querySelector('dialog[open]')
    const r = d.getBoundingClientRect()
    return r.left >= 0 && r.right <= 320 && r.top >= 0 && r.bottom <= 640
  })
  ok(fits, '320px: dialog muat di layar')
  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 320, '320px: tanpa scroll horizontal')
  await ctx.close()
}

// --- pemicu di seluruh halaman, keyboard, posisi scroll
{
  console.log('\n== pemicu (1440px)')
  const ctx = await browser.newContext()
  const p = await page(ctx)
  await p.goto(url, { waitUntil: 'networkidle' })
  ok(await p.evaluate(() => typeof window.__openRubiWardrobe === 'undefined'), 'pengait uji dev sudah dihapus')
  const t = await p.evaluate((sel) => {
    const rubis = [...document.querySelectorAll('svg')].filter((s) => s.querySelector('[data-rubi-layer]'))
    const bad = []
    let triggers = 0
    for (const s of rubis) {
      const btn = s.closest(sel)
      const excluded = s.closest('form, a[href*="wa.me"], [data-rubi-static]')
      if (btn) triggers++
      if (excluded && btn) bad.push('pemicu di form/WA')
      if (!excluded && !btn) bad.push(`Rubi tanpa pemicu di ${s.closest('section,footer,div[id]')?.id || s.parentElement?.className}`)
      if (btn && btn.closest('[aria-hidden="true"]')) bad.push('pemicu di dalam aria-hidden')
    }
    return { total: rubis.length, triggers, bad }
  }, TRIGGER)
  ok(t.bad.length === 0 && t.triggers >= 7, `triggers everywhere: ${t.triggers}/${t.total} ${t.bad.join('; ')}`)

  // keyboard: Tab-fokus pemicu Hero, Enter membuka, Esc mengembalikan fokus
  const hero = p.locator(`#level-0 ${TRIGGER}`).filter({ visible: true }).first()
  await hero.focus()
  await p.keyboard.press('Enter')
  ok(await p.locator('dialog[open]').isVisible(), 'keyboard: Enter membuka dialog')
  await p.keyboard.press('Escape')
  ok(await p.evaluate((sel) => !!document.activeElement?.matches(sel) && !!document.activeElement.closest('#level-0'), TRIGGER), 'keyboard: Esc mengembalikan fokus ke pemicu')

  // posisi scroll di tengah pin Level 2 tidak berubah setelah dialog dibuka/ditutup
  const y0 = await p.evaluate(() => document.getElementById('level-2').getBoundingClientRect().top + window.scrollY + 1000)
  await p.evaluate((y) => window.scrollTo(0, y), y0)
  await p.waitForTimeout(1200)
  const before = await p.evaluate(() => Math.round(window.scrollY))
  await p.locator(`#level-2 ${TRIGGER}`).filter({ visible: true }).first().click()
  await p.locator('dialog[open]').waitFor()
  await p.waitForTimeout(300)
  await p.locator('dialog[open] button').filter({ hasText: /TUTUP/ }).click()
  await p.waitForTimeout(800)
  const after = await p.evaluate(() => Math.round(window.scrollY))
  ok(Math.abs(after - before) <= 1, `scroll unchanged: ${before} → ${after}`)
  await ctx.close()
}

// --- label petunjuk "ganti gaya"
{
  console.log('\n== label petunjuk')
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext()
    const p = await page(ctx, w, h)
    await p.goto(url, { waitUntil: 'networkidle' })
    // Balon Rubi Hero: kalimat diketik bergantian (tanda Rubi bisa diklik), juga di HP.
    const chatter = p.locator('#level-0 [data-rubi-chatter]')
    ok(await chatter.isVisible(), `${w}px: balon Hero tampil`)
    ok((await chatter.getAttribute('aria-hidden')) === 'true', `${w}px: teks bergerak disembunyikan dari pembaca layar`)
    ok((await p.locator('#level-0 [data-rubi-hint]').filter({ visible: true }).count()) === 0, `${w}px: Hero tanpa label tambahan`)
    const box = await chatter.boundingBox()
    ok(!!box && box.x >= 0 && box.x + box.width <= w && box.y >= 0, `${w}px: balon Hero di dalam layar ${JSON.stringify(box)}`)
    const rubiBox = await p.locator(`#level-0 ${TRIGGER}`).filter({ visible: true }).first().boundingBox()
    ok(!!rubiBox && !!box && (w >= 761 || box.y + box.height <= rubiBox.y + 8), `${w}px: di HP balon di atas Rubi`)
    const seen = new Set()
    for (let i = 0; i < 18 && seen.size < 2; i++) {
      const t = (await chatter.locator('span').last().textContent())?.trim()
      if (t) seen.add(t)
      await p.waitForTimeout(500)
    }
    ok(seen.has('Halo! Aku Rubi.') && [...seen].some((t) => t.startsWith('Klik aku')), `${w}px: kalimat balon berganti (${[...seen].join(' | ')})`)
    if (w >= 1024) {
      const monster = p.locator(`#level-1 ${TRIGGER}`)
      await monster.scrollIntoViewIfNeeded()
      const hover = monster.locator('[data-rubi-hint="hover"]')
      ok(!(await hover.isVisible()), 'label section lain tersembunyi sebelum disorot')
      await monster.hover()
      ok(await hover.isVisible(), 'label section lain tampil saat disorot')
      await monster.focus()
    }
    // Klik balon juga membuka lemari.
    await p.evaluate(() => window.scrollTo(0, 0))
    await chatter.click()
    ok(await p.locator('dialog[open]').isVisible(), `${w}px: klik balon membuka lemari`)
    await p.keyboard.press('Escape')
    await ctx.close()
  }
  // Reduced-motion: diam di kalimat pertama.
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const p = await page(ctx)
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.waitForTimeout(5000)
  const t = (await p.locator('#level-0 [data-rubi-chatter] span').last().textContent())?.trim()
  ok(t === 'Halo! Aku Rubi.', `reduced-motion: balon diam di kalimat pertama (${t})`)
  await ctx.close()
}

// --- scrollbar klasik (Windows): halaman tidak bergeser saat dialog terbuka; warna lewat style, bukan atribut fill
{
  console.log('\n== scrollbar klasik (1440px)')
  // Headless Chrome menyembunyikan scrollbar secara default; tanpa flag ini pergeseran tidak terlihat.
  const classic = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
  const ctx = await classic.newContext({ viewport: { width: 1440, height: 900 } })
  const p = await ctx.newPage()
  await p.goto(url, { waitUntil: 'networkidle' })
  const w0 = await p.evaluate(() => document.body.getBoundingClientRect().width)
  await open(p)
  await p.waitForTimeout(300)
  const w1 = await p.evaluate(() => document.body.getBoundingClientRect().width)
  ok(w0 < 1440 && w0 === w1, `lebar halaman tetap saat dialog terbuka: ${w0} → ${w1}`)
  const varAttr = await p.evaluate(() => document.querySelectorAll('svg rect[fill^="var("]').length)
  ok(varAttr === 0, `tidak ada fill="var(...)" sebagai atribut (WebKit): ${varAttr}`)
  await classic.close()
}

await browser.close()
