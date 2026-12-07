/**
 * Uji keyboard: skip link, menu HP (Enter/Escape), lompatan anchor memindahkan fokus,
 * monster & tab bisa dipakai dengan keyboard, cincin fokus terlihat.
 *   node tools/qa-keyboard.mjs http://localhost:3000/
 */
import { chromium } from '@playwright/test'
const url = process.argv[2] ?? 'http://localhost:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'GAGAL'} ${m}`); if (!c) process.exitCode = 1 }
const active = (p) => p.evaluate(() => {
  const a = document.activeElement
  return { tag: a?.tagName, id: a?.id, text: (a?.textContent || '').trim().slice(0, 30), ring: a ? getComputedStyle(a).boxShadow : '' }
})

for (const w of [375, 1440]) {
  console.log(`\n== ${w}px`)
  const p = await browser.newPage({ viewport: { width: w, height: 900 } })
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.keyboard.press('Tab')
  let a = await active(p)
  ok(a.text.includes('Langsung ke konten'), `Tab pertama = skip link (${a.text})`)
  ok(await p.locator('a[href="#konten"]').isVisible(), 'skip link terlihat saat difokus')
  await p.keyboard.press('Tab')
  a = await active(p)
  ok(a.ring.includes('255, 210, 63'), `cincin fokus gold terlihat (${a.text})`)

  if (w < 761) {
    const btn = p.locator('header button[aria-expanded]')
    await btn.focus(); await p.keyboard.press('Enter')
    ok((await btn.getAttribute('aria-expanded')) === 'true', 'Enter membuka menu')
    await p.keyboard.press('Tab')
    a = await active(p)
    ok(await p.evaluate(() => !!document.activeElement?.closest('header nav')), `Tab berikutnya masuk ke menu (${a.text})`)
    await p.keyboard.press('Escape')
    a = await active(p)
    ok((await btn.getAttribute('aria-expanded')) === 'false' && a.tag === 'BUTTON', 'Escape menutup menu dan fokus kembali ke tombol')
    await p.keyboard.press('Enter')
  }
  const faq = p.locator('header nav a[href="#level-7"]')
  await faq.focus(); await p.keyboard.press('Enter')
  await p.waitForTimeout(1500)
  a = await active(p)
  ok(a.id === 'level-7', `Enter di menu FAQ memindahkan fokus ke section (${a.id})`)
  ok(w >= 761 || (await p.locator('header button[aria-expanded]').getAttribute('aria-expanded')) === 'false', 'menu tertutup setelah memilih link')

  const mon = p.locator('#level-1 button[aria-pressed]').first()
  await mon.focus(); await p.keyboard.press('Space')
  ok((await mon.getAttribute('aria-pressed')) === 'true', 'Spasi menyerang monster')
  const named = await p.getByRole('button', { name: /^Serang monster \S/ }).count()
  ok(named === await p.locator('#level-1 button[aria-pressed]').count(), `semua tombol monster bernama "Serang monster …" (${named})`)

  const tabs = p.locator('#level-5 button:not([aria-haspopup])')
  await tabs.first().focus(); await p.keyboard.press('Enter')
  ok((await p.locator('#level-5').innerText()).includes('Alumni magang'), 'Enter di tab batch pindah ke batch alumni')
  await p.close()
}
await browser.close()
