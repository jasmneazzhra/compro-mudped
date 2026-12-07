/**
 * Isi awal teks blog (global "Blog"): halaman /artikel, halaman baca, dan section
 * "Artikel terbaru" di landing. Juga dipakai sebagai `defaultValue` field Payload.
 */
export const blogSeed = {
  navLabel: 'ARTIKEL',
  metaTitle: 'Artikel Web3, Blockchain & Kripto | Mudapedia',
  metaDescription: 'Artikel, tutorial, dan kabar terbaru seputar Web3, blockchain, dan kripto dari tim Mudapedia.',
  boardTag: 'QUEST BOARD',
  boardTitle: 'Papan Quest Mudapedia',
  boardBody: 'Artikel, tutorial, dan kabar terbaru seputar Web3, blockchain, dan kripto. Pilih quest-mu!',
  allLabel: 'Semua',
  filterLabel: 'Filter kategori',
  emptyText: 'Belum ada quest di papan ini. Cek lagi nanti ya!',
  prevLabel: '◀ Sebelumnya',
  nextLabel: 'Berikutnya ▶',
  pageLabel: 'Halaman',
  pageOfLabel: 'dari',
  questLabel: 'QUEST',
  readMoreLabel: 'Baca quest ▶',
  minutesLabel: 'menit baca',
  byLabel: 'Oleh',
  backLabel: '◀ Kembali ke Quest Board',
  relatedTitle: 'Quest terkait',
  ctaTag: 'NEXT QUEST',
  ctaTitle: 'Siap memulai proyek Web3-mu?',
  ctaBody: 'Diskusikan idemu dengan tim Mudapedia. Konsultasi awal gratis.',
  ctaLabel: '▶ Chat WhatsApp',
  ctaMessage: 'Halo Mudapedia, saya baru membaca artikel "{judul}" dan ingin konsultasi proyek.',
  landingTag: 'QUEST BOARD',
  landingTitle: 'Artikel terbaru',
  landingBody: 'Kabar dan tutorial terbaru dari tim Mudapedia.',
  landingLinkLabel: 'Lihat semua artikel ▶',
} as const
