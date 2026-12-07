# Mudapedia: Company Profile

Landing page company profile PT Mudapedia Digital Indonesia, bertema game 2D pixel-art
("scroll = naik level") dengan maskot Rubi.

- Stack: Next.js (App Router), TypeScript, Tailwind v4, GSAP + Lenis, Payload CMS 3,
  Neon Postgres, Cloudinary, Vercel.
- Acuan desain: `design-reference/Main.dc.html` dan `design-reference/Rubi.dc.html`.
- Aturan proyek: `CLAUDE.md`.

## Setup lokal
1. Salin `.env.example` ke `.env` lalu isi. `DATABASE_URI` = **branch Neon untuk development**
   (bukan produksi).
2. `npm install`
3. `npm run dev` sekali (membuat tabel), lalu `npm run seed` (isi awal dari desain).
4. Situs di http://localhost:3000, admin di http://localhost:3000/admin (buat akun admin pertama di sana).

## Deploy ke Vercel
1. **Neon**: buat project, ambil connection string *pooled* branch `main` (produksi).
2. **Cloudinary**: ambil Cloud name, API key, API secret dari dashboard.
3. **Vercel** → Import repo → Environment Variables (Production):
   `DATABASE_URI`, `PAYLOAD_SECRET` (acak baru), `NEXT_PUBLIC_SERVER_URL` (domain final),
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
   Node.js 24.x (diatur `engines` di package.json). Build command sudah diatur `vercel.json`:
   `npm run ci` = `payload migrate` (buat/ubah tabel) lalu `next build`.
4. Deploy pertama. Lalu isi konten awal **sekali** dari komputer lokal, ke database produksi:
   `DATABASE_URI="<url produksi>" npm run seed` (tidak menimpa data yang sudah ada).
5. Buka `https://<domain>/admin`, buat akun admin pertama, simpan sekali apa saja
   (atau Redeploy) supaya halaman dibangun ulang dengan konten.
6. Cek: `https://<domain>/robots.txt`, `/sitemap.xml`, dan pratinjau link di
   https://www.opengraph.xyz atau dengan membagikan link di WhatsApp.

### Mengubah struktur CMS (field/collection baru)
1. Ubah config di `src/payload/`, cek di `npm run dev` (branch development).
2. `npm run migrate:create nama-perubahan` → commit file baru di `src/migrations/`.
3. Deploy: Vercel menjalankan migrasi otomatis lewat `npm run ci`.

> Jangan jalankan `npm run dev` dengan `DATABASE_URI` produksi: mode dev menyinkronkan skema
> langsung (push) dan meninggalkan penanda yang membuat `payload migrate` berhenti di Vercel.

## Cek kualitas
Dengan `npm run dev` (atau `npm start` setelah build) berjalan:
- `npm run qa`: tata letak 320–1440px (overflow, target sentuh), aksesibilitas (axe, WCAG AA,
  termasuk kontras), keyboard, dan reduced motion.
- `node tools/qa-perf.mjs http://localhost:3000/`: ukuran JS/CSS/font, LCP, CLS, long task saat scroll
  (ukur pada build produksi).
