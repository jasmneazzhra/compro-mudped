# CLAUDE.md: Company Profile PT Mudapedia Digital Indonesia

## Ringkasan proyek
Landing page company profile bertema game 2D pixel-art. **Scroll = naik level.**
Maskot: **Rubi**, permata merah bergaya hero (topeng biru, jubah biru, pedang).
Bahasa konten: Indonesia. Bidang usaha: digital agency Web3, blockchain, kripto
(pembuatan token, situs web, whitepaper/roadmap, sosmed, listing bursa).

Urutan section (id anchor tetap seperti referensi):

| Level | id | Isi | Tema visual |
|---|---|---|---|
| 0 | `level-0` | Hero, "PRESS START" | Langit siang, gunung, bukit, tanah |
| 1 | `level-1` | Monster = masalah klien (klik untuk menyerang) | Dungeon ungu, obor |
| 2 | `level-2` | Layanan: pulau-pulau, scroll horizontal (pinned) | Laut biru, Rubi di rakit |
| 3 | `level-3` | Harga / Item Shop (3 paket) | Senja oranye, papan SHOP |
| 4 | `level-4` | Galeri / partner, "Achievement unlocked" | Ungu, bintang |
| 5 | `level-5` | Tim (lead) + guild magang per batch | Navy, "PARTY / SELECT" |
| 6 | `level-6` | Tentang Kami: Visi/Misi, dialog Rubi mengetik | Malam, bulan |
| 7 | `level-7` | FAQ "Tanya NPC" (accordion) | Navy, tanda "?" |
| Final | `mulai` | "GAME CLEAR!", kontak, footer | Malam gelap, kembang api |

## Sumber acuan
- `design-reference/Main.dc.html`: **acuan utama** struktur, copy awal, warna, font,
  dan semua efek animasi. `design-reference/Rubi.dc.html`: sprite Rubi (grid 16×17).
- Kedua file itu format design-canvas (`<x-dc>`, `{{...}}`, `sc-for`, `dc-import`).
  Itu hanya acuan, bukan kode yang dipakai. Terjemahkan ke komponen React.
- Copy di referensi hanya **isi awal (seed)** CMS. Jangan di-hardcode di komponen.
- Aset mentah di `assets/raw/`, hasil rapi di `assets/sprites/` (disalin ke
  `public/assets/sprites/`). Script aset: `tools/clean_assets.py`.
- Screenshot dev server: `npm run shot -- http://localhost:3000/ screenshots/<nama> 1440 900 --scroll 0,50%,100%`
  (`tools/shot.mjs`; tambah `--reduce` untuk reduced-motion). Hasil di `screenshots/` (di-gitignore).
  `tools/shoot.mjs` hanya untuk file HTML statis lama.

## Struktur kode
- `src/app/(frontend)/`: situs (layout, page, `globals.css` berisi token Tailwind).
- `src/app/(payload)/`: admin & API Payload (file hasil generate, jangan diubah manual).
- `src/components/pixel/`: `PixelSprite` + data sprite di `sprites/`. `<Rubi size />` membulatkan
  `size` ke kelipatan 16 (skala bulat): 140→144, 112→112, 80→80, 200→208.
- Lemari Rubi (ganti outfit): `src/components/pixel/rubi-outfit.ts` = satu sumber kunci pilihan, warna,
  validasi, CSS lapisan (`layerCss`) dan skrip boot `<head>` (`bootScript`, tanpa kedipan); file ini TANPA
  import supaya `npm test` (node --test `tools/*.test.mjs`) bisa menjalankannya. Bentuk perlengkapan di
  `sprites/rubi-gear.ts`. `<Rubi>` tanpa `outfit` = mode global (fill `var(--rubi-*)` + grup
  `data-rubi-layer`, diatur atribut `data-rubi-*` di `<html>`); dengan `outfit` = hex eksplisit (pratinjau, OG).
  Provider + `<dialog>` di `src/components/rubi/` (dipasang di layout); Rubi yang bisa diklik = `<RubiTrigger>`.
  Teks dari global Payload `rubi-wardrobe` (`getRubiWardrobe`). Simpanan: localStorage `rubi-outfit-v1`.
- `src/components/motion/SmoothScroll.tsx`: satu-satunya instance Lenis + sinkron GSAP; juga
  menangani klik anchor. Offset header lewat `scroll-padding-top: var(--header-h)`; jangan tambah
  offset lagi di `lenis.scrollTo`.
- `src/components/layout/`: `Header` (sticky, mengukur `--header-h`) dan `ExpBar`.
- `src/components/sections/`: satu file per level (Hero, Monsters, Islands, Shop, Gallery, Team, About,
  Faq, Final). Semua menerima `content` lewat props; tipe datanya diekspor dari file yang sama.
- Efek scroll umum lewat `useScrollFx(ref, extra?)` (`src/components/motion/useScrollFx.ts`) dengan atribut:
  `data-pop`, `data-sin="x|x%"`, `data-zin`, `data-float="d"` (float hanya desktop). Efek khusus
  section (mis. pin Level 2) lewat argumen `extra`. Hero memakai `data-scroll`/`data-mouse`/`data-fade`.
  Semua animasi lewat `gsap.matchMedia()` dan selalu di-`revert()`. Hanya `transform`/`opacity` (bar EXP: translateX).
  Di Tailwind v4 kelas `translate-*` = properti `translate` terpisah; jangan dicampur dengan `transform` inline.
- Level 2: **section di-pin, lalu pulau-pulau bergeser horizontal mengikuti scroll** (2220px jarak pin,
  panel menempel tepat di bawah header). Layout horizontal hanya dengan varian Tailwind `pin:`
  (`@custom-variant pin` = ≥761px dan tanpa reduced-motion); di luar itu pulau tersusun vertikal.
- Komponen UI dasar: `src/components/ui/pixel-ui.tsx` (Tag, SectionTitle, Lead, PixelButton, Bubble).
- Screenshot per section: `node tools/shot-sections.mjs http://localhost:3000/ screenshots/levels 1440 900 [--reduce] [--only level-2]`.
- Medan (gunung/bukit): `terrainBackground()` di `sprites/scenery.ts`, SVG background `repeat-x` dengan
  skala bulat per sumbu (5×3) dan `preserveAspectRatio='none'`. Jangan pakai SVG `width:100%` yang meregang.
- Posisi animasi dibulatkan ke piksel CSS penuh (`snap: 'y'` di tween, `Math.round` untuk kursor).
- Payload: `src/payload/` (collections, globals `home` & `site-settings`, `fields.ts` berisi palet warna
  pilihan admin, hook revalidasi, adapter Cloudinary). Konten → props lewat `src/lib/content.ts`
  (server-only, satu-satunya pemanggil `getPayload` untuk halaman). Isi awal: `npm run seed`
  (`src/seed/data.ts`; tidak menimpa data yang sudah ada kecuali `force` untuk global).
- Pesan WA paket: template `{paket}` di Pengaturan Situs. Tanggal batch dibandingkan dalam WIB.
- QA otomatis (`npm run qa`, butuh server berjalan): `tools/qa-layout.mjs`, `qa-a11y.mjs` (axe),
  `qa-keyboard.mjs`, `qa-motion.mjs`; performa: `tools/qa-perf.mjs` pada build produksi.
- SEO: metadata di `layout.tsx` dari Pengaturan Situs; `opengraph-image.tsx` & `apple-icon.tsx`
  (next/og, font TTF di `_og/`), `icon.svg`, `src/app/robots.ts`, `src/app/sitemap.ts`, JSON-LD di `page.tsx`.
  URL situs lewat `siteUrl()` (`src/lib/site-url.ts`).
- Deploy: migrasi di `src/migrations/` (`npm run migrate:create`), Vercel menjalankan `npm run ci`.
  `npm run seed` berjalan dengan NODE_ENV=production (tanpa push skema). Lihat README.

## Penyesuaian dari referensi (disengaja)
- Rubi dan sprite memakai skala bulat (140→144, dst.).
- Hero < 761px: tinggi mengikuti isi (min 800px), Rubi 112px, tanpa parallax scroll/kursor
  (fade teks tetap), balon Rubi di atas Rubi (bukan di samping).
- Hero < 1280px: matahari versi kecil di pojok kanan atas supaya tidak menimpa judul.
- Tanah hero dilebihkan 24px ke bawah supaya parallax kursor tidak membuka celah.
- Animasi "boom" monster: rotasi -90°→0° dengan `steps(2)` (langkah 45°).
- Level 1: obor dipindah ke sisi pilar tengah dan disembunyikan < 1024px (posisi asli menimpa judul).
- Level 2: tinggi panel pin = tinggi layar − header (min 600px), bukan 680px, supaya tidak ada pita
  kosong di bawah air. Riak air hanya di layout pin.
- Level 3: koin dekorasi disembunyikan < 1024px (tidak ada ruang di samping kartu).
- Level 7: Rubi + balon di atas Rubi, hanya ≥1280px (di samping Rubi, balon tertutup kartu FAQ).
- Final: kembang api disembunyikan < 761px.
- Level 5: foto anggota opsional (`photo`); tanpa foto tampil avatar pixel.
- Header < 761px: satu baris logo · tombol menu · "Mulai Proyek" + bar EXP; menu jadi panel melayang
  (position absolute) supaya `--header-h` tidak berubah saat dibuka.
- Kontras AA: tombol/tag ruby memakai `ruby-hover` (#c81f4b) sebagai dasar, hover `ruby-dark`
  (putih di #e8335f hanya 4.14:1). Permata Rubi tetap #e8335f. Warna pilihan CMS punya pasangan
  `surface` + `on` di `PALETTE` (`src/payload/fields.ts`) untuk latar di belakang teks.
- Level 2: `pinType: 'transform'` (bukan fixed) supaya tidak ada layout shift (CLS) saat pin mulai/selesai.
- Rubi bisa diklik untuk membuka Lemari Rubi (ganti outfit, tersimpan per browser, dipakai semua Rubi),
  kecuali di form konsultasi/magang dan tombol WA melayang (ikut outfit, tidak bisa diklik).
  Tanda bisa diklik: balon Rubi Hero (`RubiChatter`) mengetik bergantian kalimat Hero + `heroLines`
  Lemari Rubi (tanpa ikon); < 761px balon pindah ke atas Rubi (dulu disembunyikan). Rubi lain:
  label `hintLabel` saat hover/fokus. Reduced-motion: balon diam di kalimat pertama.

## Stack
- **Next.js (App Router) + TypeScript strict** (`src/app`).
- **Tailwind CSS v4**: token lewat `@theme` di `src/app/(frontend)/globals.css`.
- **GSAP + ScrollTrigger** untuk semua animasi berbasis scroll (pin, parallax, reveal).
- **Lenis** untuk smooth scroll, disinkronkan dengan ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`
  dan ticker GSAP). Satu instance saja, di provider client.
- **Payload CMS 3** berjalan di dalam app Next.js yang sama (`/admin`).
- **Database: Neon Postgres** lewat `@payloadcms/db-postgres` (env `DATABASE_URI`).
- **Media: Cloudinary** (foto tim, logo partner). Tidak menyimpan file di disk lokal,
  karena filesystem Vercel tidak permanen.
- **Deploy: Vercel.** Env var lihat `.env.example`.
- Font lewat `next/font/google` (tanpa `<link>` Google Fonts).
- Playwright untuk screenshot dan cek visual.

## Aturan konten (CMS)
- **Semua teks, angka, harga, link, nomor WA, warna aksen item, dan daftar** berasal
  dari Payload. Tidak ada copy di JSX kecuali label aksesibilitas generik.
- Halaman diambil di server lewat Payload Local API (`getPayload`), lalu dioper ke
  komponen client sebagai props. Komponen client tidak memanggil DB.
- Setiap collection/global punya hook `afterChange` yang memanggil `revalidatePath('/')`.
- Status batch magang (SEDANG BERJALAN / ALUMNI / SEGERA) **dihitung dari tanggal**,
  bukan field manual. Batch default = yang mencakup hari ini.
- Link WhatsApp dirakit dari nomor + template pesan di CMS (`wa.me/<nomor>?text=`).
- Anggota tim (lead dan magang) punya field **upload foto**. Kalau foto kosong,
  tampil avatar pixel bawaan (warna rambut/baju dari CMS).

## Design tokens (dari referensi)

### Font
- **Display / label / tombol:** `Press Start 2P` (kelas `.pf`). Ukuran 8–18px untuk
  label; H2 `clamp(22px, 3.2vw, 36px)` lh 1.4; H1 `clamp(22px, 3.6vw, 46px)` lh 1.35;
  judul final `clamp(28px, 6vw, 72px)`.
- **Body:** `Inter` 400/600/700, 15–18px, line-height 1.55–1.65.

### Warna inti (brand)
| Token | Hex | Pakai |
|---|---|---|
| `ink` | `#1b1f3b` | Latar dasar, header, teks gelap |
| `ink-shadow` | `#0d1024` | Bayangan keras, dasar bar EXP |
| `ink-line` | `#3a4070` | Border nav / bar |
| `ink-soft` | `#c9cdf0` | Teks nav, tab nonaktif |
| `ruby` | `#e8335f` | Tombol utama, Rubi |
| `ruby-hover` | `#c81f4b` | Hover tombol |
| `ruby-dark` | `#b5173f` | Bayangan permata |
| `ruby-outline` | `#4a0d22` | Outline Rubi |
| `ruby-light` | `#ff8fae` / `#ffb3c7` | Kilau permata, pipi |
| `gold` | `#ffd23f` | Aksen, link, tag, koin, sabuk Rubi |
| `gold-mid` / `gold-dark` | `#e0a800` / `#a86f00` | Shading koin |
| `gold-pale` | `#fff3b0` | Kilau koin/matahari |
| `exp` | `#8ef0a5` | Bar EXP, status sukses |
| `teal` | `#22b8a7` | Paket Dasar, aksen |
| `hero-blue` | `#2b59c3` / `#1d3d8f` | Jubah & topeng Rubi, Paket Standar |
| `violet` | `#7c5cff` | Aksen monster/pulau |
| `orange` | `#ff8a3d` | Tag level 1 & 7, aksen |
| `paper` | `#fffaf0` | Kartu terang |
| `paper-text` | `#3a3f5c` | Teks sekunder di kartu terang |
| `steel` | `#dfe6f0` / `#9aa6b8` | Bilah pedang |

### Palet per section
- **L0 Hero:** langit `#8fd3ff → #a3dcff → #b8e5ff → #cdeeff → #e2f6ff`; gunung `#9aa4e6`;
  bukit `#4fb96a`; rumput `#6fd65a` + `#4caf50`; tanah checker `#8a5a2b`/`#7a4c22`; awan `#ffffff`/`#e3f2ff`.
- **L1 Dungeon:** `#241a45`; pilar `#2c2156`/`#1d1540`; kartu monster `#2f2459` (hover `#3a2d6e`),
  outline `#120c26`; teks `#f4f1ff`/`#d4cdf3`; obor `#ffb000` + `#ff6a00`; lantai `#3a2d6e`.
- **L2 Laut:** `#1f6fbf`; riak `#4a90d9`; air garis `#175a9e`/`#2a7fd0`, buih `#8cc4f5`; burung `#0d3a6e`;
  pulau pasir `#f2d388`/`#d9b45f`, rumput `#4caf50`, daun `#2e7d32`, batang `#8d5a2b`; rakit `#a86b35`/`#5c3a1a`.
- **L3 Senja:** `#ffcf8a`, `#ffc07a`, `#ffb266`, `#ffa25a`; matahari `#ff7a3d`/`#ffb27a`;
  papan kayu `#c98a4b` + `#5c3a1a`, teks `#2a1a0a`; label baris `#a34a0b`; garis putus `#d9c9a8`.
- **L4 Galeri:** `#5b3a8c`; outline `#1f1238`; teks `#e9ddff`; piala `#ffd23f`/`#c79100`.
- **L5 Tim:** `#14213d`; kartu `#1e2a4a`, outline `#0a0f1f`; bg avatar `#2a3963`; teks latar `#1b2c52`;
  teks `#c9d3ee`; kulit `#e8b98a`.
- **L6 Malam:** `#0f1a30`; dialog `#1a2a6c` border `#ffffff`; potret `#2c3f8f`; bulan `#fff3c4`/`#e6d59a`;
  bintang `#9fb3ff`; tag `#7c9cff`.
- **L7 FAQ:** `#1b1f3b`; kartu `#1a2a6c`; simbol latar `#2a3060`; jawaban `#dfe4ff`.
- **Final:** `#0b1026`; kartu kontak `#121a3d` border `#2c3f8f`; rumput `#2f7a3a`/`#245e2d`;
  tanah gelap `#4a3020`/`#3d2718`; link footer `#ffe3b0`; copyright `#e0d4c8`.

### Bentuk & gerak
- Sudut **selalu tajam** (radius 0). Border tebal `3–6px solid`, biasanya 4px.
- Bayangan **keras tanpa blur**: `4px 4px 0`, `6px 6px 0`, `8px 8px 0` (warna outline section).
- Animasi idle pakai `steps()`: bob `1.6s steps(2)` naik 6px, blink `1.2s steps(1)`,
  spin koin `1.2s steps(2)` (scaleX), flick obor `.6s steps(2)`, twinkle `2.4s steps(1)`,
  swing papan `2.4s steps(4)` ±5°, burst `2s steps(6)`, shake `.35s steps(4)`.
- Breakpoint mobile: `max-width: 760px`. Lebar minimum 320px.

## Katalog efek (wajib dibuat ulang dengan GSAP/Lenis)
- **Header sticky**: logo, nav level, bar EXP yang terisi sesuai progres scroll halaman, tombol "Mulai Proyek" (WA).
- **L0**: parallax mouse 6 lapis (faktor 4/6/10/16/26/36 px, sumbu Y ×0.5); parallax scroll
  0–800px (matahari 560, awan 440, gunung 320, bukit 170, teks 240 + fade); awan drift 30s;
  Rubi bob + balon "Halo! Aku Rubi."; papan "SCROLL ↓"; tombol PRESS START berkedip.
- **L1**: pilar dan obor parallax berlawanan arah; kartu monster pop saat masuk viewport;
  klik → monster jadi koin (boom), "+100 EXP" naik, section bergetar, counter `n / 4`;
  semua kalah → tombol "Lanjut ke Level 2". Klik lagi = monster muncul kembali.
- **L2**: section di-pin (±2900px scroll), track pulau bergeser horizontal; burung & air
  bergerak dengan kecepatan berbeda; Rubi di rakit tetap di kiri; chip jaringan (SOLANA, SUI, …).
  Mobile / reduced-motion: daftar vertikal biasa tanpa pin.
- **L3**: koin berputar + parallax, papan SHOP berayun, kartu paket pop, tombol "Pilih paket" → WA dengan nama paket.
- **L4**: banner "ACHIEVEMENT UNLOCKED" slide-in, judul zoom-in, kartu partner melayang dengan kedalaman berbeda.
- **L5**: kartu lead slide dari kiri/kanan, kartu magang pop, hover = avatar bob; tab batch.
- **L6**: tab VISI/MISI; teks diketik 3 karakter / 30ms saat dialog 40% terlihat; teks lengkap
  tetap ada untuk screen reader (`.sr-only`).
- **L7**: accordion `<details>`; Rubi + balon "Ada yang bisa kubantu?" melayang.
- **Final**: "GAME CLEAR!" zoom-in, burst kembang api, tombol WA & telepon, kartu jam/telepon/alamat, footer tanah.
- **`prefers-reduced-motion: reduce`**: matikan semua animasi, Lenis, dan pin; konten tetap lengkap.

## Pixel art (aturan keras)
- Semua grafik adalah pixel art. Jangan pernah ada blur atau anti-aliasing:
  SVG `shape-rendering="crispEdges"`, gambar `image-rendering: pixelated`,
  canvas `imageSmoothingEnabled = false`, skala selalu bilangan bulat.
- Sprite SVG dibuat dari data grid (`<rect>` per piksel), satu komponen `PixelSprite`
  yang dipakai ulang (Rubi 16×17, monster 10×8, koin 8×8, pulau 24×12, avatar 8×8, dst).
- Posisi sprite selalu dibulatkan ke grid piksel logis (termasuk hasil parallax GSAP:
  pakai `gsap.utils.snap` / `Math.round`).
- Rotasi pakai langkah tetap 45°, bukan rotasi halus.
- Efek yang dibuat lewat kode (asap, percikan, ledakan, retakan) memakai palet dari aset
  di `assets/sprites/` dan token di atas, dengan cahaya dari kiri atas.

## Aksesibilitas & kualitas
- Elemen dekoratif `aria-hidden="true"`; monster adalah `<button>` dengan `aria-pressed`.
- Target sentuh min 44px; kontras teks memenuhi WCAG AA.
- Semua animasi dibersihkan saat unmount (`gsap.context().revert()`, `lenis.destroy()`).
- Tanpa CLS dari font: `next/font` + `display: swap`.

## Cara kerja
- Setiap perubahan visual: ambil screenshot pakai Playwright (desktop 1440 dan mobile 390),
  lihat sendiri, bandingkan dengan referensi, perbaiki, baru laporkan.
- Kerjakan per tahap sesuai rencana. **TUNGGU persetujuanku** sebelum mulai setiap tahap
  dan di setiap langkah yang menulis "TUNGGU persetujuanku".
- Jangan ubah susunan section, copy seed, atau desain/fitur Rubi kecuali diminta.
- Pendekatan additive: jangan menghapus kode/fitur yang sudah jalan tanpa instruksi eksplisit.
- Commit hanya kalau diminta.
