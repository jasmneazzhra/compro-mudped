# Lemari Rubi (ganti outfit) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Klik Rubi → jendela pop-up ganti outfit; outfit tersimpan di browser dan dipakai semua Rubi di situs tanpa kedipan.

**Architecture:** Model outfit murni (`rubi-outfit.ts`, tanpa import) jadi satu sumber kebenaran untuk kunci, warna, validasi, CSS lapisan, dan skrip boot. `<Rubi>` punya dua mode: *global* (fill `var(--rubi-*)` + semua lapisan `<g data-rubi-layer>` yang ditampilkan lewat atribut `data-rubi-*` di `<html>`) dan *eksplisit* (prop `outfit`: hex langsung, hanya lapisan terpilih, untuk pratinjau & next/og). Skrip inline di `<head>` memasang outfit tersimpan sebelum paint; provider client mengurus state, localStorage, dan `<dialog>`.

**Tech Stack:** Next.js 16 App Router, React 19, Payload 3 (global baru), Tailwind v4, Lenis, Playwright, `node --test` (Node 24 type stripping).

**Spec:** `docs/superpowers/specs/2026-12-07-rubi-outfit-design.md`

## Global Constraints
- **TUNGGU persetujuan pengguna sebelum memulai setiap Task** (aturan CLAUDE.md "per tahap").
- **Jangan commit** kecuali pengguna meminta (CLAUDE.md). Tidak ada langkah commit di plan ini.
- Grid Rubi tetap **16×17**; `<Rubi size>` tetap membulatkan ke kelipatan 16.
- Tampilan default = Rubi persis sekarang (hex: ruby `#e8335f`, light `#ff8fae`, dark `#b5173f`, outline `#4a0d22`, blush `#ffb3c7`, topeng `#2b59c3`, jubah `#2b59c3`/`#1d3d8f`, pedang default).
- Pixel art: `<rect>` per piksel, `crispEdges`, cahaya kiri atas, setiap warna set punya nada terang/dasar/gelap/outline.
- Semua teks yang terlihat dari Payload (global `rubi-wardrobe`); label aksesibilitas generik boleh di JSX.
- Kontras AA, target sentuh ≥ 44px, sudut tajam, border 4px, bayangan keras, `Press Start 2P` untuk label.
- `prefers-reduced-motion`: tanpa efek ketik, tanpa animasi pemicu; Lenis bisa null.
- Kunci localStorage: `rubi-outfit-v1`.
- Rubi di `ConsultForm` & `InternApplyForm` ikut outfit tapi **tidak** bisa diklik; Rubi di `FloatingWa` ikut outfit, klik tetap membuka WA.
- Setiap perubahan visual: screenshot 1440 & 390 (`npm run shot`), lihat, bandingkan, baru lapor.

## Review Focus
1. localStorage berisi JSON rusak / kunci tak dikenal / versi lama → setiap bagian jatuh ke default, tanpa error (Task 1 test `parseOutfit rejects junk`).
2. localStorage tidak tersedia (diblokir/private mode, `getItem` melempar) → Rubi default, jendela tetap jalan, ganti outfit berlaku di sesi itu (Task 1 test `boot survives throwing storage`; Task 4 qa).
3. Admin menonaktifkan pilihan yang tersimpan di browser pengunjung → bagian itu kembali ke default saat boot dan di jendela (Task 1 test `parseOutfit drops disabled`).
4. Layar 320px: jendela muat, isi bisa di-scroll di dalam, tombol ✕ terjangkau tanpa scroll halaman (Task 4 qa `320px`).
5. Rubi di dalam panel Level 2 yang di-pin (transform) dan di Hero (parallax): jendela tetap tampil penuh di atas (top layer `<dialog>` di provider, bukan di section) dan posisi scroll tidak berubah setelah ditutup (Task 5 qa `scroll unchanged`).

---

### Task 1: Model outfit (murni)

**Files:**
- Create: `src/components/pixel/rubi-outfit.ts`
- Test: `tools/rubi-outfit.test.mjs`
- Modify: `package.json` (script `"test": "node --test tools/"`)

**Interfaces:**
- Produces (semua dari `rubi-outfit.ts`, **tanpa import** supaya bisa dijalankan Node langsung):
  - `PARTS = ['gem','mask','cape','weapon','head','face'] as const`; `type PartKey`
  - `OPTIONS: { gem: readonly ['ruby','sapphire','emerald','amethyst','topaz','diamond']; mask: ['blue','black','gold','green','purple']; cape: ['blue','crimson','green','purple','black','white']; weapon: ['sword','staff','hammer','shield','none']; head: ['plain','crown','wizard','headband']; face: ['plain','glasses','scarf'] }` (indeks 0 = default)
  - `type RubiOutfit = { [P in PartKey]: (typeof OPTIONS)[P][number] }`; `DEFAULT_OUTFIT: RubiOutfit`
  - `type EnabledOptions = Partial<{ [P in PartKey]: readonly string[] }>` (tidak ada = semua aktif; default selalu dianggap aktif)
  - `GEM_COLORS: Record<GemKey, { base; light; dark; outline; blush }>`, `MASK_COLORS: Record<MaskKey, string>`, `CAPE_COLORS: Record<CapeKey, { base; dark }>`. Nilai `ruby`/`blue` = hex default di Global Constraints; nada lain pilihan pembuat.
  - `STORAGE_KEY = 'rubi-outfit-v1'`
  - `parseOutfit(raw: unknown, enabled?: EnabledOptions): RubiOutfit`
  - `outfitVars(o: RubiOutfit): Record<string, string>`: kunci `--rubi-gem`, `--rubi-gem-light`, `--rubi-gem-dark`, `--rubi-gem-outline`, `--rubi-blush`, `--rubi-mask`, `--rubi-cape`, `--rubi-cape-dark`
  - `outfitAttrs(o: RubiOutfit): { 'data-rubi-weapon': string; 'data-rubi-head': string; 'data-rubi-face': string }`
  - `randomOutfit(rand: () => number, enabled?: EnabledOptions): RubiOutfit`
  - `layerCss(): string`: aturan tampil lapisan (lihat Step 3)
  - `bootScript(enabled?: EnabledOptions): string`: sumber JS IIFE untuk `<head>`
  - `applyOutfitToRoot(root: { style: { setProperty(k: string, v: string): void }; setAttribute(k: string, v: string): void }, o: RubiOutfit): void`

- [ ] **Step 1: Tulis test yang gagal** di `tools/rubi-outfit.test.mjs` (`import { test } from 'node:test'`, `assert from 'node:assert/strict'`, import dari `'../src/components/pixel/rubi-outfit.ts'`):
  - `default is the current Rubi`: `outfitVars(DEFAULT_OUTFIT)` → `--rubi-gem` `#e8335f`, `--rubi-gem-light` `#ff8fae`, `--rubi-gem-dark` `#b5173f`, `--rubi-gem-outline` `#4a0d22`, `--rubi-blush` `#ffb3c7`, `--rubi-mask` `#2b59c3`, `--rubi-cape` `#2b59c3`, `--rubi-cape-dark` `#1d3d8f`; `outfitAttrs(DEFAULT_OUTFIT)` → `sword/plain/plain`.
  - `parseOutfit rejects junk`: `parseOutfit(null)`, `parseOutfit('x')`, `parseOutfit({gem:'lava', weapon: 3})` → masing-masing `deepEqual DEFAULT_OUTFIT`; `parseOutfit({gem:'emerald', cape:'nope'})` → gem `emerald`, cape `blue`.
  - `parseOutfit drops disabled`: `parseOutfit({head:'crown'}, {head:['plain','wizard']}).head === 'plain'`.
  - `randomOutfit respects enabled`: 200 kali dengan `Math.random` dan `{weapon:['sword','staff']}` → weapon selalu ∈ {sword, staff}; `randomOutfit(() => 0)` deepEqual `DEFAULT_OUTFIT`.
  - `every color set is complete`: setiap entri `GEM_COLORS` punya 5 hex `/^#[0-9a-f]{6}$/`, `CAPE_COLORS` 2, `MASK_COLORS` 1.
  - `boot applies stored outfit`: jalankan `new Function('localStorage','document', bootScript())` dengan storage palsu berisi `JSON.stringify({gem:'sapphire', weapon:'staff'})` dan root palsu yang merekam `setProperty`/`setAttribute` → `--rubi-gem` = `GEM_COLORS.sapphire.base`, `data-rubi-weapon` = `staff`.
  - `boot survives throwing storage`: storage yang `getItem` melempar → fungsi tidak melempar, tidak ada atribut terpasang.
  - `layerCss hides non-default by default`: string berisi `[data-rubi-layer^="weapon-"]{display:none}` dan aturan yang menampilkan `weapon-sword` saat `<html>` tanpa `data-rubi-weapon`.

- [ ] **Step 2: Jalankan, pastikan gagal**
  Run: `npm test` → Expected: FAIL (modul belum ada).

- [ ] **Step 3: Implementasi `rubi-outfit.ts`**
  - `layerCss()` dibentuk dari `OPTIONS` untuk `weapon`, `head`, `face` (kunci default `plain`/`none` tidak punya lapisan): untuk part P:
    `[data-rubi-layer^="P-"]{display:none}` + `:root:not([data-rubi-P]) [data-rubi-layer="P-<default>"]{display:inline}` (hanya weapon, karena default head/face tanpa lapisan) + per kunci k: `:root[data-rubi-P="k"] [data-rubi-layer="P-k"]{display:inline}`.
  - `bootScript(enabled)` = `` `(${bootFn.toString()})(${JSON.stringify({ key: STORAGE_KEY, options: OPTIONS, enabled, colors: {GEM_COLORS, MASK_COLORS, CAPE_COLORS} })})` ``; `bootFn` mandiri (tidak memanggil fungsi lain di modul, karena di-`toString()`), membungkus semuanya dalam `try/catch`, menulis ke `document.documentElement`.
  - `parseOutfit` dan `bootFn` harus memberi hasil sama; test `boot applies stored outfit` mengunci ini.

- [ ] **Step 4: Jalankan, pastikan lulus**
  Run: `npm test` → Expected: semua test PASS. Lalu `npm run typecheck` → tanpa error.

---

### Task 2: Sprite berlapis + `<Rubi>` dua mode

**Files:**
- Modify: `src/components/pixel/sprites/rubi.ts`
- Create: `src/components/pixel/sprites/rubi-gear.ts`
- Modify: `src/components/pixel/PixelSprite.tsx`
- Modify: `src/components/pixel/Rubi.tsx`
- Test: `tools/rubi-outfit.test.mjs` (tambah test sprite)

**Interfaces:**
- Consumes: `OPTIONS`, `DEFAULT_OUTFIT`, `GEM_COLORS`, `MASK_COLORS`, `CAPE_COLORS`, `RubiOutfit` (Task 1).
- Produces:
  - `rubi.ts`: `type RubiRole = 'gem'|'gemLight'|'gemDark'|'gemOutline'|'blush'|'mask'|'cape'|'capeDark'`; `RUBI_BASE: readonly [x,y,w,h, RubiRole | string][]` (string hex = warna tetap: gold, steel, ink, white, hilt); `rubiSprite(o: RubiOutfit): PixelSpriteData` (hex eksplisit + lapisan terpilih saja); `rubiSpriteGlobal(): PixelSpriteData` (fill `var(--rubi-cape, #2b59c3)` dst. + semua lapisan sebagai `groups`); `RUBI = rubiSprite(DEFAULT_OUTFIT)` (tetap diekspor; apple-icon & OG tidak diubah).
  - `rubi-gear.ts`: `GEAR: { weapon: Record<'sword'|'staff'|'hammer'|'shield', PixelRect[]>; head: Record<'crown'|'wizard'|'headband', PixelRect[]>; face: Record<'glasses'|'scarf', PixelRect[]> }`. Pedang = rect pedang yang sekarang ada di `RUBI` (dipindah dari base). Aksesori kepala hanya di baris y 0–2 (boleh menimpa outline atas permata di y=3); tidak keluar grid 16×17.
  - `PixelSpriteData` mendapat field opsional `groups?: readonly { layer: string; rects: readonly PixelRect[] }[]`, digambar **setelah** `rects` sebagai `<g data-rubi-layer={layer}>`, urutan weapon → head → face.
  - `Rubi` props: tambah `outfit?: RubiOutfit`. Tanpa `outfit` → `rubiSpriteGlobal()`; dengan `outfit` → `rubiSprite(outfit)`.

- [ ] **Step 1: Tulis test yang gagal** (tambah ke `tools/rubi-outfit.test.mjs`, import `rubi.ts` & `rubi-gear.ts`; `rubi.ts` hanya boleh `import type` dari `../PixelSprite` dan import relatif `../rubi-outfit.ts`. Kalau tsc menolak ekstensi `.ts`, aktifkan `allowImportingTsExtensions` (sudah `noEmit`), atau buat test memuat lewat jalur lain, pilih salah satu dan catat):
  - `default sprite is pixel-identical to the old Rubi`: salin array rect `RUBI` lama (dari git `HEAD:src/components/pixel/sprites/rubi.ts`) ke test sebagai fixture; `rubiSprite(DEFAULT_OUTFIT)` diratakan (rects + groups) **digambar ke grid 16×17** (yang belakangan menimpa) harus sama dengan grid fixture sel per sel.
  - `explicit mode has no css vars`: tidak ada fill yang mengandung `var(` di `rubiSprite` untuk 3 outfit acak.
  - `global mode exposes every layer`: `rubiSpriteGlobal().groups.map(g => g.layer)` berisi `weapon-sword, weapon-staff, weapon-hammer, weapon-shield, head-crown, head-wizard, head-headband, face-glasses, face-scarf`.
  - `gear stays inside the grid`: setiap rect GEAR memenuhi `x>=0, y>=0, x+w<=16, y+h<=17`; rect `head` punya `y+h<=4`.

- [ ] **Step 2: Jalankan, pastikan gagal**: `npm test` → FAIL.

- [ ] **Step 3: Implementasi** `rubi.ts` (peran per rect sesuai komentar file sekarang: jubah = cape/capeDark, topeng `[3,9,10,2]` = mask, `[1,9,2,1]` = cape), `rubi-gear.ts`, `PixelSprite` groups, `Rubi` mode.

- [ ] **Step 4: Jalankan**: `npm test` PASS, `npm run typecheck` bersih.

- [ ] **Step 5: Lembar kontak visual**: halaman sementara di scratchpad (bukan di repo), atau skrip Playwright yang merender `rubiSprite` untuk setiap pilihan (scale 8) ke PNG; lihat setiap aksesori & set warna, perbaiki bentuk/nada sampai rapi. Bandingkan juga `npm run shot -- http://localhost:3000/ screenshots/rubi-default 1440 900 --scroll 0` dengan sebelum perubahan: Rubi harus identik.

---

### Task 3: Global CMS "Lemari Rubi"

**Files:**
- Create: `src/seed/rubi.ts`
- Create: `src/components/rubi/types.ts`
- Create: `src/payload/globals/RubiWardrobe.ts`
- Modify: `src/payload.config.ts` (tambah ke `globals`)
- Modify: `src/lib/content.ts` (`getRubiWardrobe`)
- Create (generate): migrasi lewat `npm run migrate:create rubi_wardrobe`; `src/payload-types.ts` lewat `npm run generate:types`

**Interfaces:**
- Consumes: `OPTIONS`, `PARTS`, `EnabledOptions` (Task 1).
- Produces:
  - Tipe di `src/components/rubi/types.ts`:
    ```ts
    export type RubiWardrobeContent = {
      title: string; triggerLabel: string; closeLabel: string; randomLabel: string; resetLabel: string
      greeting: string[]; randomLines: string[]; resetLines: string[]
      parts: { [P in PartKey]: { label: string; lines: string[]; options: { key: (typeof OPTIONS)[P][number]; label: string }[] } }
      enabled: EnabledOptions
    }
    ```
    `options` hanya berisi pilihan aktif, urut sesuai `OPTIONS`; default selalu ada.
  - `getRubiWardrobe = cache(async (): Promise<RubiWardrobeContent>)` di `content.ts`.
- Pola global mengikuti `src/payload/globals/Blog.ts`: `defaultValue` dari `rubiSeed` (tanpa langkah seed terpisah), `access.read: () => true`, `hooks.afterChange: [revalidateGlobal]`, `admin.group` sama dengan Home/Pengaturan Situs, label `Lemari Rubi`. Tab per bagian; tiap bagian: `label` (text), `lines` (array `{ text }`), dan group `options` berisi satu group per kunci `{ label: text, enabled: checkbox default true }`; checkbox kunci default disembunyikan/readonly (selalu aktif).
- Copy seed (`rubiSeed`), exact:
  - title `LEMARI RUBI`, triggerLabel `Ganti outfit Rubi`, closeLabel `TUTUP`, randomLabel `ACAK`, resetLabel `RESET`
  - greeting `['Mau ganti gaya? Pilih outfit-ku!']`, randomLines `['Wah, kejutan!', 'Gaya baru, semangat baru!']`, resetLines `['Kembali ke gaya klasik!']`
  - gem: label `PERMATA`, options ruby `RUBY`, sapphire `SAFIR`, emerald `ZAMRUD`, amethyst `AMETIS`, topaz `TOPAZ`, diamond `BERLIAN`; lines `['Kilau baru!', 'Permataku berkilau!']`
  - mask: `TOPENG`; blue `BIRU`, black `HITAM`, gold `EMAS`, green `HIJAU`, purple `UNGU`; lines `['Topeng ini pas sekali.']`
  - cape: `JUBAH`; blue `BIRU`, crimson `MERAH TUA`, green `HIJAU`, purple `UNGU`, black `HITAM`, white `PUTIH`; lines `['Jubahku berkibar!']`
  - weapon: `SENJATA`; sword `PEDANG`, staff `TONGKAT`, hammer `PALU`, shield `PERISAI`, none `TANPA`; lines `['Siap bertualang!']`
  - head: `KEPALA`; plain `POLOS`, crown `MAHKOTA`, wizard `TOPI PENYIHIR`, headband `IKAT KEPALA`; lines `['Bagaimana penampilanku?']`
  - face: `WAJAH`; plain `POLOS`, glasses `KACAMATA`, scarf `SYAL`; lines `['Hmm, gaya ini keren.']`

- [ ] **Step 1: Tulis test yang gagal**: tambah ke `tools/rubi-outfit.test.mjs`: `seed covers every option`: import `rubiSeed` dari `src/seed/rubi.ts`; untuk setiap part di `PARTS` dan setiap kunci di `OPTIONS[part]`, `rubiSeed.parts[part].options[key].label` string tidak kosong, dan `lines.length >= 1`. (`src/seed/rubi.ts` hanya boleh import relatif ke `rubi-outfit.ts`.)
- [ ] **Step 2: Jalankan**: `npm test` → FAIL.
- [ ] **Step 3: Implementasi** seed, global, config, `getRubiWardrobe` (memetakan dokumen → `RubiWardrobeContent`; baris kosong dibuang; `enabled` dari checkbox).
- [ ] **Step 4: Generate & cek**: `npm run generate:types`, `npm run migrate:create rubi_wardrobe` (periksa file migrasi hanya menambah tabel global baru), `npm test` PASS, `npm run typecheck` bersih. Jalankan `npm run dev`, buka `/admin/globals/rubi-wardrobe`, pastikan form tampil dengan isi seed.

---

### Task 4: Provider, skrip boot, dan jendela customizer

**Files:**
- Create: `src/components/rubi/RubiWardrobeProvider.tsx` (client)
- Create: `src/components/rubi/RubiWardrobeDialog.tsx` (client)
- Modify: `src/components/motion/SmoothScroll.tsx` (ekspor ref Lenis)
- Modify: `src/app/(frontend)/layout.tsx`
- Test: `tools/qa-rubi.mjs`; `package.json` (`qa` menjalankan juga `node tools/qa-rubi.mjs`)

**Interfaces:**
- Consumes: Task 1 (semua), `Rubi` dengan `outfit` (Task 2), `RubiWardrobeContent` & `getRubiWardrobe` (Task 3).
- Produces:
  - `SmoothScroll.tsx`: `export const lenisRef: { current: Lenis | null }`, diisi saat dibuat, `null` saat destroy.
  - `RubiWardrobeProvider({ content, children })` dan hook `useRubiWardrobe(): { open(trigger: HTMLElement): void; triggerLabel: string } | null` (null di luar provider).
  - Layout: `<html suppressHydrationWarning>`; di `<head>`: `<style>{layerCss()}</style>` dan `<script dangerouslySetInnerHTML={{ __html: bootScript(content.enabled) }} />`; `<body>` dibungkus provider (di dalam `SmoothScroll`, sejajar `FloatingWa`).
- Perilaku provider: state awal dari `parseOutfit(localStorage, enabled)` di effect (bukan saat render, supaya tidak mismatch); setiap perubahan → `applyOutfitToRoot(document.documentElement, o)` + `localStorage.setItem` dalam `try/catch`. `open()` menyimpan elemen pemicu, `dialog.showModal()`, `lenisRef.current?.stop()`; event `close` → `lenisRef.current?.start()` + fokus kembali ke pemicu.
- Perilaku dialog: `<dialog aria-labelledby>` dengan judul CMS; ✕ (tombol 44px, label CMS `closeLabel`), Esc bawaan, klik backdrop menutup. Kiri: `Rubi outfit={draft}` 208px (≥761px) / 144px (<761px) + balon `aria-live="polite"`. Kanan: per part, `<fieldset><legend>` + radio asli tersembunyi secara visual dengan label bergaya tombol (teks: aktif = latar gold); warna (gem/mask/cape) = swatch 44px berwarna `GEM_COLORS[k].base` dst. dengan nama dari CMS sebagai label teks tersembunyi. Ganti pilihan → outfit langsung dipakai & disimpan, balon = kalimat acak dari `parts[p].lines`. ACAK → `randomOutfit(Math.random, enabled)` + `randomLines`; RESET → `DEFAULT_OUTFIT` + `resetLines`; saat dibuka → `greeting`. Efek ketik balon 3 karakter/30ms (sama dengan Level 6), dimatikan pada reduced-motion. <761px: satu kolom, `max-height: calc(100dvh - 32px)`, isi `overflow-y: auto`.

- [ ] **Step 1: Tulis `tools/qa-rubi.mjs`** (gaya `qa-keyboard.mjs`; argumen URL; sementara picu dialog lewat `page.evaluate` memanggil `window.__openRubiWardrobe?.()` yang **hanya** dipasang provider saat `process.env.NODE_ENV !== 'production'`; Task 5 menggantinya dengan klik Rubi). Cek:
  - `dialog opens`: `dialog[open]` terlihat, judul `LEMARI RUBI`.
  - `choice applies everywhere`: klik label `ZAMRUD` → `getComputedStyle(document.documentElement).getPropertyValue('--rubi-gem')` = hex zamrud; fill rect permata Rubi di Final ikut berubah.
  - `persists without flash`: pilih `MAHKOTA`, reload; `page.on('framenavigated')` + skrip `addInitScript` yang memasang `MutationObserver` mencatat apakah `[data-rubi-layer="head-crown"]` pernah `display:none` setelah elemen pertama kali ada → harus tidak pernah; `html[data-rubi-head="crown"]` ada sebelum `DOMContentLoaded`.
  - `escape returns focus`: Esc menutup dialog.
  - `reset`: RESET → `--rubi-gem` `#e8335f`, `data-rubi-head` `plain`.
  - `blocked storage`: konteks baru dengan `addInitScript` yang membuat `localStorage.getItem/setItem` melempar → halaman tanpa error konsol, dialog bisa ganti outfit.
  - `320px`: viewport 320×640, dialog terbuka, tombol ✕ di dalam viewport, isi dialog bisa di-scroll (`scrollHeight > clientHeight` atau semua muat).
  - `axe`: `@axe-core/playwright` `.include('dialog')` tanpa pelanggaran.
- [ ] **Step 2: Jalankan, pastikan gagal**: `npm run dev` (background), `node tools/qa-rubi.mjs http://localhost:3000/` → GAGAL.
- [ ] **Step 3: Implementasi** provider, dialog, ref Lenis, layout.
- [ ] **Step 4: Jalankan**: `node tools/qa-rubi.mjs http://localhost:3000/` semua OK; `npm run typecheck`, `npm run lint` bersih.
- [ ] **Step 5: Screenshot** dialog terbuka di 1440 dan 390 (dua kombinasi outfit), lihat, perbaiki tata letak/kontras.

---

### Task 5: Rubi bisa diklik di seluruh situs

**Files:**
- Create: `src/components/rubi/RubiTrigger.tsx` (client)
- Modify: `src/components/sections/Hero.tsx:185-190`, `Monsters.tsx:90-92`, `Islands.tsx:136-138`, `Team.tsx:201-203`, `About.tsx:123-125`, `Faq.tsx:39-42`, `Final.tsx:86-88`, `src/components/layout/SiteFooter.tsx:12-14`, `src/app/(frontend)/artikel/[slug]/page.tsx:138`
- Modify: `src/components/rubi/RubiWardrobeProvider.tsx` (hapus `window.__openRubiWardrobe`)
- Modify: `tools/qa-rubi.mjs`, `CLAUDE.md`
- Tidak diubah: `ConsultForm.tsx`, `InternApplyForm.tsx`, `FloatingWa.tsx`

**Interfaces:**
- Consumes: `useRubiWardrobe()` (Task 4), `Rubi` props (Task 2).
- Produces: `RubiTrigger(props: { size: number; label?: string; className?: string })`: `<button type="button" aria-label={triggerLabel} aria-haspopup="dialog">` membungkus `<Rubi size>` (tanpa `label`, karena nama dari tombol); tanpa provider → render `<Rubi>` biasa. Gaya: tanpa border/latar, `cursor-pointer`, ukuran ≥ 44px, hover/fokus naik 2px (`translate` Tailwind; jangan campur dengan `transform` inline), cincin fokus gold standar; tanpa gerak pada reduced-motion.
- Catatan: hapus `aria-hidden="true"` pada pembungkus Rubi di `Team.tsx:201` dan `SiteFooter.tsx:12` (tombol tidak boleh di dalam `aria-hidden`). Pastikan pembungkus Hero (`data-mouse`) dan panel pin Level 2 tidak memakai `pointer-events: none`; kalau ya, beri `pointer-events-auto` pada tombol.

- [ ] **Step 1: Ubah `tools/qa-rubi.mjs`** supaya dialog dibuka dengan klik `button[aria-label="Ganti outfit Rubi"]` di Hero; tambah:
  - `scroll unchanged`: scroll ke `#level-2` (di tengah pin, mis. +1000px), catat `scrollY`, klik Rubi di rakit (1440px), tutup → `scrollY` sama (±1px) dan pin masih benar.
  - `triggers everywhere`: jumlah tombol pemicu di landing = jumlah Rubi yang terlihat kecuali form & FloatingWa; tidak ada pemicu di dalam `form` atau di dalam `a[href*="wa.me"]`.
  - `keyboard`: Tab ke pemicu Hero, Enter → dialog terbuka; Esc → fokus kembali ke pemicu itu.
- [ ] **Step 2: Jalankan, pastikan gagal**: `node tools/qa-rubi.mjs http://localhost:3000/` → GAGAL.
- [ ] **Step 3: Implementasi** `RubiTrigger` dan ganti `<Rubi>` di file-file di atas (ukuran & `className` sama seperti sekarang; Hero tetap dua varian `max-md:hidden`/`md:hidden`).
- [ ] **Step 4: Verifikasi penuh**: `npm test`, `npm run typecheck`, `npm run lint`, `npm run qa` (termasuk qa-rubi) semua lulus; `node tools/shot-sections.mjs http://localhost:3000/ screenshots/levels 1440 900` dan `... 390 844` setelah memilih outfit non-default (atur lewat `addInitScript` localStorage, atau ganti manual), lihat setiap section; juga `--reduce`.
- [ ] **Step 5: Perbarui `CLAUDE.md`**: baris di "Struktur kode" untuk `rubi-outfit.ts` (sumber kunci/warna/CSS lapisan/skrip boot), `src/components/rubi/`, global `rubi-wardrobe`, `npm test`; baris di "Penyesuaian dari referensi": Rubi bisa diklik untuk ganti outfit (kecuali di form & tombol WA).
