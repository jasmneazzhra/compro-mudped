#!/usr/bin/env node
/**
 * Ekstrak frame dari klip video menjadi WebP untuk scrubbing di canvas.
 *
 * Pemakaian:
 *   node scripts/extract-frames.mjs <id-klip> <path-video> [--style pencil] [--fps 8] [--width 1280] [--quality 50] [--budget 4]
 *
 * Gaya (--style), supaya semua klip (termasuk klip baru dari Google Flow) tampil seragam:
 *   pencil       sketsa pensil grafit di atas kertas krem (default)
 *   pencil-wash  sketsa pensil + sapuan warna cat air pastel
 *   ink          garis tinta tepi, tanpa arsiran
 *   none         warna asli klip
 *
 * Contoh:
 *   node scripts/extract-frames.mjs ch1-wireframe source-media/ch1-wireframe.mp4
 *
 * Hasil:
 *   public/assets/frames/<id-klip>/0001.webp, 0002.webp, ...
 *   public/assets/frames/<id-klip>/manifest.json  -> { id, count, fps, width, height, bytes }
 *
 * Jika total ukuran melebihi --budget (MB), kualitas diturunkan otomatis (maks. 4 percobaan).
 * ffmpeg diambil dari devDependency `ffmpeg-static` (atau variabel lingkungan FFMPEG).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const [id, input] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !all[i - 1]?.startsWith('--'));
if (!id || !input) {
  console.error('Pemakaian: node scripts/extract-frames.mjs <id-klip> <path-video> [--style pencil] [--fps 8] [--width 1280] [--quality 50] [--budget 4]');
  process.exit(1);
}

const STYLES = {
  none: '',
  // Pensil: gray "color dodge" dengan negatif yang diblur, lalu kurva untuk menebalkan grafit.
  pencil: "format=gray,split[a][b];[b]negate,gblur=sigma=6[bb];[a][bb]blend=all_mode=dodge,curves=all='0/0 0.55/0.3 1/1',format=rgb24,colorchannelmixer=rr=0.96:gg=0.92:bb=0.85",
  'pencil-wash':
    "split[c][g];[g]format=gray,split[a][b];[b]negate,gblur=sigma=6[bb];[a][bb]blend=all_mode=dodge,curves=all='0/0 0.55/0.3 1/1',format=rgb24[sk];[c]gblur=sigma=14,eq=saturation=1.6,colorlevels=romin=0.42:gomin=0.4:bomin=0.34,format=rgb24[wash];[sk][wash]blend=all_mode=multiply,format=rgb24",
  ink: 'gblur=sigma=1.2,edgedetect=low=0.06:high=0.18,negate,format=rgb24,colorchannelmixer=rr=0.95:gg=0.92:bb=0.86',
};
const style = arg('style', 'pencil');
if (!(style in STYLES)) {
  console.error(`Gaya "${style}" tidak dikenal. Pilihan: ${Object.keys(STYLES).join(', ')}`);
  process.exit(1);
}

const fps = Number(arg('fps', 8));
const width = Number(arg('width', 1280));
let quality = Number(arg('quality', 50));
const budgetBytes = Number(arg('budget', 4)) * 1024 * 1024;

const ffmpeg = process.env.FFMPEG || require('ffmpeg-static');
const outDir = resolve('public/assets/frames', id);

function extract(q) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const res = spawnSync(
    ffmpeg,
    [
      '-v', 'error', '-y',
      '-i', input,
      '-filter_complex', `[0:v]fps=${fps},scale=${width}:-2:flags=lanczos${STYLES[style] ? ',' + STYLES[style] : ''}[out]`,
      '-map', '[out]',
      '-an',
      '-c:v', 'libwebp',
      '-quality', String(q),
      '-compression_level', '6',
      '-preset', 'picture',
      join(outDir, '%04d.webp'),
    ],
    { stdio: 'inherit' },
  );
  if (res.status !== 0) throw new Error(`ffmpeg gagal (kode ${res.status})`);
  const files = readdirSync(outDir).filter((f) => f.endsWith('.webp')).sort();
  const bytes = files.reduce((sum, f) => sum + statSync(join(outDir, f)).size, 0);
  return { files, bytes };
}

let result = extract(quality);
for (let attempt = 0; result.bytes > budgetBytes && attempt < 4; attempt++) {
  quality = Math.max(30, quality - 8);
  console.log(`Total ${(result.bytes / 1048576).toFixed(2)} MB > budget, ulang dengan quality ${quality}`);
  result = extract(quality);
}

// Baca dimensi frame pertama via ffmpeg (tanpa dependency tambahan).
const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', join(outDir, result.files[0])], { encoding: 'utf8' });
const dim = /(\d{2,5})x(\d{2,5})/.exec(probe.stderr ?? '');
const manifest = {
  id,
  count: result.files.length,
  fps,
  width: dim ? Number(dim[1]) : width,
  height: dim ? Number(dim[2]) : Math.round((width * 9) / 16),
  quality,
  style,
  bytes: result.bytes,
  pattern: '{n}.webp',
  pad: 4,
};
writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// Daftarkan klip ke registry yang dibaca oleh konfigurasi panel (src/story/clips.json).
const registryPath = resolve('src/story/clips.json');
let registry = {};
try {
  registry = JSON.parse(readFileSync(registryPath, 'utf8'));
} catch {
  /* registry belum ada */
}
registry[id] = {
  base: `/assets/frames/${id}/`,
  count: manifest.count,
  fps: manifest.fps,
  width: manifest.width,
  height: manifest.height,
  pad: manifest.pad,
  ext: 'webp',
  style,
};
mkdirSync(resolve('src/story'), { recursive: true });
writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
console.log(`OK ${id} [${style}]: ${manifest.count} frame, ${manifest.width}x${manifest.height}, ${(result.bytes / 1048576).toFixed(2)} MB (quality ${quality})`);
