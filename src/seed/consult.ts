/**
 * Isi awal teks form konsultasi (Final) dan tombol form di kartu paket (Level 3).
 * Dipakai seed dan sebagai `defaultValue` field Payload, supaya migrasi bisa menambah
 * kolom wajib ke global yang sudah berisi. Setelah itu semua diubah lewat admin.
 */
export const consultFormSeed = {
  title: 'KIRIM QUEST',
  intro: 'Lebih suka lewat form? Isi quest di bawah, tim kami akan menghubungimu.',
  nameLabel: 'Nama',
  namePlaceholder: 'Nama kamu',
  contactLabel: 'Email atau WhatsApp',
  contactPlaceholder: 'nama@email.com atau 0812…',
  typeLabel: 'Jenis proyek',
  typePlaceholder: 'Pilih jenis proyek',
  otherLabel: 'Lainnya',
  budgetLabel: 'Perkiraan budget',
  optionalLabel: '(opsional)',
  budgetPlaceholder: 'Mis. Rp 50 juta',
  messageLabel: 'Pesan',
  messagePlaceholder: 'Ceritakan proyekmu: tujuan, jaringan, target waktu…',
  submitLabel: '▶ Kirim quest',
  sendingLabel: 'Mengirim…',
  successTitle: 'Quest diterima!',
  successBody: 'Tim kami akan menghubungimu.',
  againLabel: 'Kirim quest lain',
} as const

export const shopFormCtaSeed = 'Isi form konsultasi'
