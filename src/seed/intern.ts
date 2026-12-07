/**
 * Isi awal teks pendaftaran magang (Level 5). Dipakai seed dan sebagai `defaultValue`
 * field Payload, supaya migrasi bisa menambah kolom wajib ke global yang sudah berisi.
 */
export const recruitSeed = {
  tag: 'PENDAFTARAN DIBUKA',
  title: 'Daftar Batch Berikutnya',
  body: 'Mau ikut party berikutnya? Daftar sebelum batas waktu, tim kami akan menghubungi kandidat terpilih.',
  startLabel: 'Mulai',
  deadlineLabel: 'Batas daftar',
  applyLabel: '▶ Daftar',
  closeLabel: 'Tutup form',
  fullNameLabel: 'Nama lengkap',
  emailLabel: 'Email',
  waLabel: 'Nomor WhatsApp',
  waPlaceholder: '081234567890',
  schoolLabel: 'Asal kampus/sekolah',
  interestLabel: 'Bidang minat',
  interestPlaceholder: 'Pilih bidang',
  portfolioLabel: 'Link portofolio',
  portfolioPlaceholder: 'https://…',
  optionalLabel: '(opsional)',
  cvLabel: 'Upload CV',
  cvHint: 'PDF, maks. 2 MB',
  reasonLabel: 'Alasan ingin magang',
  reasonPlaceholder: 'Ceritakan motivasimu dan apa yang ingin kamu pelajari.',
  consentText: 'Saya setuju data ini hanya dipakai untuk proses seleksi magang Mudapedia.',
  submitLabel: '▶ Kirim pendaftaran',
  sendingLabel: 'Mengirim…',
  successTitle: 'Pendaftaran diterima!',
  successBody: 'Tim kami akan menghubungimu lewat email atau WhatsApp.',
} as const

export const recruitInterestsSeed = ['Frontend', 'Backend', 'UI/UX', 'Marketing', 'Lainnya']
