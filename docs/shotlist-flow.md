# Daftar klip untuk Google Flow

Semua klip akan diubah otomatis jadi sketsa pensil oleh `npm run frames` (gaya `pencil`),
jadi warna/gaya asli klip tidak terlalu penting. Yang penting: **komposisi jelas, kontras terang-gelap kuat,
gerak kamera pelan, latar tidak ramai.** Hindari teks di dalam gambar (akan jadi coretan aneh).

Format: 16:9, 4–8 detik, tanpa potongan (satu shot). Simpan ke `source-media/`, lalu:

```sh
npm run frames -- <id-klip> source-media/<file>.mp4
```

| ID klip | Bab | Isi shot | Dipakai untuk |
|---|---|---|---|
| `ch1-wireframe` | 1 Ide | (sudah ada) tangan menggambar kerangka situs di kertas | panel pembuka bab 1 |
| `ch1-ide` | 1 Ide | close-up wajah kreator tersenyum, mata berbinar, lampu meja hangat | panel "Mumpung dapat ide keren." |
| `ch2-laptop` | 2 Error | dari belakang bahu: kreator di depan laptop, layar memantulkan cahaya, tangan memegang kepala | panel "...tapi kok error terus?" |
| `ch2-layar` | 2 Error | close-up layar laptop: kotak-kotak tata letak bergeser dan menumpuk (tanpa teks terbaca) | panel "CSS-nya geser." |
| `ch3-malam` | 3 Burnout | kamar gelap, hanya cahaya layar; cangkir kopi, kertas kusut berserakan; kreator bersandar lelah | spread pembuka bab 3 |
| `ch3-coret` | 3 Burnout | tangan menggenggam spidol, mencoret kertas kerangka situs dengan kasar | spread "Rusak aja semua." |
| `ch4-tim` | 4 Mudapedia | (opsional) meja kerja tim yang rapi dan terang, beberapa tangan menata kartu/sketsa bersama | ilustrasi tim (slot bab 4) |

Contoh prompt (sesuaikan):

> Top-down over-the-shoulder shot of a young creator at a wooden desk at night, only lit by a laptop screen,
> crumpled papers and a cold coffee mug around, slow push-in camera, soft painterly illustration style,
> high contrast light and shadow, simple uncluttered background, no text, 16:9.
