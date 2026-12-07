/**
 * Ambil screenshot halaman lokal tanpa membuka server/port.
 * Request ke http://mudapedia.local/ dilayani langsung dari disk, hanya untuk file
 * yang diizinkan (halaman .html di root dan folder assets/).
 *
 *   node tools/shoot.mjs <halaman.html> <folder-output> [lebar] [tinggi] [--full] [--reduce] [--progress 0,0.3,...]
 */
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ORIGIN = 'http://mudapedia.local';
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css' };

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : null; };
const [page, outDir, w = '1440', h = '900'] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--progress'));
mkdirSync(outDir, { recursive: true });

function allowed(rel) {
  const n = normalize(rel).replace(/\\/g, '/');
  if (n.includes('..')) return false;
  return (/^[\w.-]+\.html$/.test(n)) || n.startsWith('assets/');
}

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: flag('reduce') ? 'reduce' : 'no-preference' });
await ctx.route(`${ORIGIN}/**`, async (route) => {
  const rel = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
  const file = join(ROOT, rel);
  if (!allowed(rel) || !existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
  route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: await readFile(file) });
});
const p = await ctx.newPage();
const logs = [];
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); });
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
p.on('requestfailed', (r) => { if (r.url().startsWith(ORIGIN)) logs.push('requestfailed: ' + r.url()); });
p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(ORIGIN)) logs.push(`http ${r.status()}: ${r.url()}`); });

await p.goto(`${ORIGIN}/${page}`, { waitUntil: 'networkidle' });
await p.waitForTimeout(800);

const progress = opt('progress');
if (progress) {
  for (const v of progress.split(',').map(Number)) {
    await p.evaluate((v) => window.__heroSeek?.(v), v);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: join(outDir, `p${String(v).replace('.', '_')}-${w}.png`) });
  }
} else {
  await p.screenshot({ path: join(outDir, `${page.replace('.html', '')}-${w}.png`), fullPage: flag('full') });
}
console.log(logs.length ? logs.join('\n') : 'console: bersih');
await browser.close();
