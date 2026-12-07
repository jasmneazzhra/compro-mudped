# Desain: Lemari Rubi (ganti outfit Rubi)

Tanggal: 2026-12-07 · Status: draf, menunggu persetujuan

## Maksud
Pengunjung bisa mengklik Rubi untuk membuka layar "ganti outfit" (acuan gaya: contoh customizer
rubah: pratinjau besar + balon dialog di kiri, baris pilihan di kanan, tombol ACAK & RESET).
Tujuannya rasa memiliki: **"ini Rubi-ku"**. Outfit yang dipilih **disimpan** dan dipakai Rubi
**di seluruh situs**, termasuk saat pengunjung kembali.

Customizer **bukan** bagian rangkaian level/scroll: tidak ada section baru, tidak ada pin, tidak
mengubah urutan level.

## Tujuan
- Klik Rubi → jendela pop-up customizer di atas halaman; posisi scroll tidak berubah.
- Pilihan: warna permata, warna topeng, warna jubah, senjata, aksesori kepala, aksesori wajah/leher.
- Pratinjau berubah langsung; balon dialog berganti kalimat sesuai bagian yang diubah.
- ACAK (acak semua bagian), RESET (kembali ke Rubi default).
- Outfit tersimpan (localStorage) dan diterapkan ke semua `<Rubi>` di situs, **tanpa kedipan**
  Rubi default saat halaman dimuat.
- Semua teks (judul, label bagian, nama pilihan, kalimat dialog, tombol) dari Payload.

## Bukan tujuan
- Akun/sinkron antar perangkat (hanya per browser).
- Admin menggambar aksesori baru dari CMS (bentuk piksel tetap di kode).
- Berbagi/unduh gambar Rubi (bisa menyusul).
- Mengubah animasi atau posisi Rubi yang ada.

## Anti-tujuan (gagal walau "jalan")
- Rubi default berkedip sesaat sebelum outfit tersimpan muncul.
- Ukuran/tata letak Rubi berubah di section mana pun (grid tetap 16×17).
- Klik Rubi mengganggu interaksi lain (form, tombol WA, game monster).
- Grafik buram/anti-aliasing atau warna tanpa bayangan (melanggar aturan pixel art).
- Customizer tidak bisa dipakai dengan keyboard atau pembaca layar.

## Batasan
- Aturan pixel art CLAUDE.md: `<rect>` per piksel, `crispEdges`, skala bulat, cahaya kiri atas,
  setiap warna punya bayangan.
- Tampilan default = Rubi persis seperti sekarang (`sprites/rubi.ts`).
- Grid tetap **16×17** supaya pembulatan `size` dan layout di 12 tempat tidak berubah. Aksesori
  kepala memakai baris 0–2 (kosong, kecuali pedang di x=14–15).
- Kontras AA, target sentuh ≥ 44px, `prefers-reduced-motion` dihormati.
- Konten dari Payload, hook `afterChange` → `revalidatePath('/')`, seed lewat `npm run seed`.

## Pendekatan
| | Cara | Untung | Rugi |
|---|---|---|---|
| **A (dipilih)** | Jendela pop-up (`<dialog>`) di atas halaman | Tidak keluar halaman, scroll & pin Level 2 aman | Perlu urus fokus & a11y modal |
| B | Halaman terpisah `/rubi` | Lebih sederhana | Keluar landing; posisi scroll/pin bisa meleset saat kembali |
| C (dibuang) | Aksesori digambar admin di CMS | Fleksibel | Butuh editor piksel di admin; terlalu berat |

Dipilih pengguna: **A**.

## Rancangan

### 1. Sprite berlapis tanpa kedipan
- Warna permata/topeng/jubah memakai **variabel CSS** di `fill`, dengan default warna sekarang,
  mis. `fill="var(--rubi-cape, #2b59c3)"`. Setiap bagian punya 2–4 nada (terang, dasar, gelap,
  outline) → variabel per nada (`--rubi-gem`, `--rubi-gem-light`, `--rubi-gem-dark`,
  `--rubi-gem-outline`, `--rubi-mask`, `--rubi-mask-dark`, `--rubi-cape`, `--rubi-cape-dark`).
- Senjata & aksesori: **semua lapisan dirender** di SVG sebagai `<g data-rubi-layer="...">`,
  disembunyikan lewat CSS dan ditampilkan sesuai atribut di `<html>`:
  `html[data-rubi-weapon="staff"] [data-rubi-layer="weapon-staff"] { display: inline }`.
  Default (tanpa atribut) = pedang, tanpa aksesori.
- **Skrip inline kecil di `<head>`** (layout frontend) membaca localStorage dan memasang
  variabel CSS + atribut `data-rubi-*` di `<html>` sebelum paint. Markup SVG identik server/klien
  → tidak ada hydration mismatch (`suppressHydrationWarning` di `<html>`).
- Data localStorage divalidasi terhadap daftar kunci yang dikenal; nilai tak dikenal diabaikan.
- Pratinjau di dalam customizer dan gambar OG/apple-icon memakai **mode eksplisit**: warna hex
  langsung dan hanya lapisan terpilih (tanpa variabel CSS/atribut), sehingga tidak terpengaruh
  aturan global dan next/og tetap bisa merender.

### 2. Pilihan (kunci di kode, label di CMS) (usulan awal, bisa dikoreksi)
- **Permata**: ruby (default), safir, zamrud, ametis, topaz, berlian. Set nada didefinisikan di kode.
- **Topeng**: biru (default), hitam, emas, hijau, ungu.
- **Jubah**: biru (default), merah tua, hijau, ungu, hitam, putih.
- **Senjata**: pedang (default), tongkat sihir, palu, perisai, tanpa senjata.
- **Kepala**: polos (default), mahkota, topi penyihir kecil, ikat kepala.
- **Wajah/leher**: polos (default), kacamata, syal.
- Kombinasi dari kode → selalu valid secara visual. CMS mengatur **label** tiap pilihan dan
  boleh **menyembunyikan** pilihan tertentu (checkbox aktif).

### 3. Konten CMS: global baru `rubi-wardrobe` ("Lemari Rubi")
- Judul jendela, label tombol (ACAK, RESET, SIMPAN/TUTUP), label aksesibilitas tombol pemicu
  ("Ganti outfit Rubi").
- Per bagian: label bagian + daftar pilihan (kunci dari kode, label, aktif) + kalimat dialog
  (satu atau beberapa; dipilih acak saat bagian itu diubah).
- Kalimat sambutan saat jendela dibuka, kalimat untuk ACAK dan RESET.
- Hook revalidasi + seed (copy awal ditulis baru; tidak ada di referensi).
- Diambil lewat `src/lib/content.ts` (`getRubiWardrobe`), dioper sebagai props dari layout.

### 4. Pemicu & jendela
- Rubi dekoratif dibungkus `<button>` pemicu (label aksesibilitas dari CMS), cursor pointer,
  hover/fokus = Rubi naik 2px + garis fokus. **Dikecualikan:** Rubi di ConsultForm dan
  InternApplyForm (tidak bisa diklik). Rubi di FloatingWa: lihat Pertanyaan terbuka.
- Satu provider client (`RubiWardrobeProvider`) di layout frontend: menyimpan outfit aktif,
  membuka/menutup `<dialog>` (`showModal()`), menulis localStorage, memperbarui `<html>`.
- Saat jendela terbuka: Lenis di-`stop()`, `start()` lagi saat ditutup; fokus kembali ke pemicu.
- Tata letak: ≥761px dua kolom (pratinjau 208px + balon | pilihan); <761px satu kolom,
  pratinjau 144px di atas, pilihan bisa di-scroll di dalam jendela.
- Gaya mengikuti token: border 4px, bayangan keras, Press Start 2P untuk label, sudut tajam.
  Pilihan teks = tombol berlabel (aktif = latar gold), warna = kotak swatch 44px dengan
  `aria-label` nama warna; grup memakai `role="radiogroup"`/`aria-checked` atau radio asli.
- Perubahan langsung diterapkan & disimpan (tanpa tombol simpan terpisah). Tutup: ✕, Esc,
  klik backdrop.
- Balon dialog berganti kalimat dengan efek ketik singkat (dimatikan pada reduced-motion);
  `aria-live="polite"`.

## Diserahkan ke pembuat
- Bentuk piksel tiap senjata/aksesori (ikuti palet & cahaya kiri atas, review via screenshot).
- Nada warna tiap set (dengan bayangan & outline yang cukup kontras).
- Nama kunci localStorage dan skema versi (mis. `rubi-outfit-v1`).
- Rincian animasi kecil pemicu (bob/hover) dengan `steps()`.

## Pertanyaan terbuka
- Rubi kecil di tombol WA melayang: ikut berganti outfit (ya, usulan) tapi **tidak** jadi pemicu
  (klik tetap membuka WA).
- Rubi di Level 1 (game monster) dan Level 5: jadi pemicu juga? Usulan: ya, karena tidak
  bertabrakan dengan tombol monster.

## Verifikasi
- Screenshot 1440 & 390: jendela terbuka, beberapa kombinasi, Rubi di tiap section setelah ganti
  outfit, muat ulang tanpa kedipan.
- `npm run qa` (layout, axe, keyboard, motion) lulus; uji fokus/Esc/scroll lock manual via Playwright.
