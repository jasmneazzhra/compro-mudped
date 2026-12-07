import type { GlobalConfig } from 'payload'
import { paletteField, sectionHeading, text, textarea } from '../fields'
import { revalidateGlobal } from '../hooks/revalidate'
import { consultFormSeed, shopFormCtaSeed } from '../../seed/consult'
import { recruitInterestsSeed, recruitSeed } from '../../seed/intern'

type ConsultKey = keyof typeof consultFormSeed
/** Field teks form konsultasi; default = isi awal (supaya migrasi bisa mengisi baris yang sudah ada). */
const formText = (name: ConsultKey, label: string, width: string) =>
  text(name, label, { defaultValue: consultFormSeed[name], admin: { width } })
const recruitText = (name: keyof typeof recruitSeed, label: string, width: string) =>
  text(name, label, { defaultValue: recruitSeed[name], admin: { width } })

/**
 * Semua teks Halaman Utama, satu tab per level. Daftar yang besar/berdiri sendiri
 * (paket, partner, tim, batch magang) ada di collection masing-masing.
 */
export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Halaman Utama',
  admin: { group: 'Konten' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'hero',
          label: 'L0 · Hero',
          fields: [
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('startLabel', 'Tombol mulai', { admin: { width: '33%' } }),
                text('bubble', 'Balon Rubi', { admin: { width: '33%' } }),
                text('sign', 'Papan petunjuk', { admin: { width: '34%' } }),
              ],
            },
          ],
        },
        {
          name: 'monsters',
          label: 'L1 · Monster',
          fields: [
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('bubble', 'Balon Rubi', { admin: { width: '33%' } }),
                text('rewardLabel', 'Teks hadiah', { admin: { width: '33%', description: 'Mis. +100 EXP' } }),
                text('counterLabel', 'Teks penghitung', { admin: { width: '34%', description: 'Setelah "2 / 4"' } }),
              ],
            },
            text('doneLabel', 'Tombol setelah semua kalah'),
            {
              name: 'items',
              label: 'Monster (masalah klien)',
              type: 'array',
              labels: { singular: 'Monster', plural: 'Monster' },
              minRows: 1,
              maxRows: 8,
              admin: { initCollapsed: true },
              fields: [
                { type: 'row', fields: [text('name', 'Nama monster', { admin: { width: '60%' } }), paletteField('color', 'Warna', 'violet')] },
                textarea('hint', 'Masalah (sebelum diserang)'),
                textarea('fix', 'Solusi (setelah dikalahkan)'),
              ],
            },
          ],
        },
        {
          name: 'services',
          label: 'L2 · Layanan',
          fields: [
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('networksLabel', 'Label jaringan', { admin: { width: '50%' } }),
                text('worldPrefix', 'Awalan nomor pulau', { admin: { width: '50%', description: 'Mis. "WORLD 2-" → WORLD 2-1' } }),
              ],
            },
            {
              name: 'networks',
              label: 'Jaringan blockchain',
              type: 'array',
              labels: { singular: 'Jaringan', plural: 'Jaringan' },
              fields: [text('name', 'Nama')],
            },
            {
              name: 'islands',
              label: 'Pulau layanan',
              type: 'array',
              labels: { singular: 'Pulau', plural: 'Pulau' },
              minRows: 1,
              admin: { initCollapsed: true },
              fields: [
                { type: 'row', fields: [text('title', 'Nama layanan', { admin: { width: '60%' } }), paletteField('flag', 'Warna bendera', 'ruby')] },
                textarea('desc', 'Deskripsi'),
                {
                  name: 'items',
                  label: 'Label kecil',
                  type: 'array',
                  labels: { singular: 'Label', plural: 'Label' },
                  fields: [text('label', 'Teks')],
                },
              ],
            },
          ],
        },
        {
          name: 'shop',
          label: 'L3 · Harga',
          description: 'Isi paket diatur di koleksi "Paket Harga".',
          fields: [
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('sign', 'Papan toko', { admin: { width: '33%' } }),
                text('unitLabel', 'Keterangan harga', { admin: { width: '33%', description: 'Mis. per proyek' } }),
                text('ctaLabel', 'Tombol paket', { admin: { width: '34%' } }),
              ],
            },
            text('formCtaLabel', 'Tombol ke form konsultasi', {
              defaultValue: shopFormCtaSeed,
              admin: { description: 'Tombol kedua di kartu paket: menggulir ke form di Final dan mengisi jenis proyek.' },
            }),
          ],
        },
        {
          name: 'gallery',
          label: 'L4 · Galeri',
          description: 'Daftar partner diatur di koleksi "Partner".',
          fields: [
            text('banner', 'Teks banner berjalan'),
            ...sectionHeading(),
            text('unlockedLabel', 'Label kartu'),
          ],
        },
        {
          name: 'team',
          label: 'L5 · Tim',
          description: 'Anggota diatur di koleksi "Tim Inti" dan "Batch Magang".',
          fields: [
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('bgWord1', 'Teks latar 1', { admin: { width: '33%' } }),
                text('bgWord2', 'Teks latar 2', { admin: { width: '33%' } }),
                text('leadLabel', 'Label tim inti', { admin: { width: '34%' } }),
              ],
            },
            {
              type: 'row',
              fields: [
                text('guildTitle', 'Judul magang', { admin: { width: '50%' } }),
                text('guildGroupLabel', 'Label tombol batch (pembaca layar)', { admin: { width: '50%' } }),
              ],
            },
            {
              type: 'collapsible',
              label: 'Label status batch (otomatis dari tanggal)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('statusNow', 'Batch berjalan', { admin: { width: '33%' } }),
                    text('statusPast', 'Batch selesai', { admin: { width: '33%' } }),
                    text('statusNext', 'Batch mendatang', { admin: { width: '34%' } }),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    text('memberNow', 'Keterangan anggota (berjalan)', { admin: { width: '33%' } }),
                    text('memberPast', 'Keterangan anggota (selesai)', { admin: { width: '33%' } }),
                    text('memberNext', 'Keterangan anggota (mendatang)', { admin: { width: '34%' } }),
                  ],
                },
              ],
            },
            {
              name: 'recruit',
              label: 'Pendaftaran magang',
              type: 'group',
              admin: {
                description:
                  'Kartu "Daftar Batch Berikutnya" tampil kalau ada batch Segera dengan "Pendaftaran dibuka" (koleksi Batch Magang). Pendaftar masuk ke "Pendaftar Magang".',
              },
              fields: [
                {
                  type: 'row',
                  fields: [recruitText('tag', 'Label kartu', '33%'), recruitText('title', 'Judul kartu', '67%')],
                },
                textarea('body', 'Paragraf kartu', { defaultValue: recruitSeed.body }),
                {
                  type: 'row',
                  fields: [
                    recruitText('startLabel', 'Label tanggal mulai', '25%'),
                    recruitText('deadlineLabel', 'Label batas daftar', '25%'),
                    recruitText('applyLabel', 'Tombol daftar', '25%'),
                    recruitText('closeLabel', 'Tombol tutup form', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [recruitText('fullNameLabel', 'Label nama', '33%'), recruitText('emailLabel', 'Label email', '33%'), recruitText('schoolLabel', 'Label kampus', '34%')],
                },
                { type: 'row', fields: [recruitText('waLabel', 'Label WhatsApp', '50%'), recruitText('waPlaceholder', 'Contoh isian WhatsApp', '50%')] },
                {
                  type: 'row',
                  fields: [recruitText('interestLabel', 'Label bidang minat', '50%'), recruitText('interestPlaceholder', 'Teks pilihan kosong', '50%')],
                },
                {
                  name: 'interests',
                  label: 'Pilihan bidang minat',
                  type: 'array',
                  minRows: 1,
                  labels: { singular: 'Bidang', plural: 'Bidang' },
                  defaultValue: recruitInterestsSeed.map((label) => ({ label })),
                  fields: [text('label', 'Nama bidang')],
                },
                {
                  type: 'row',
                  fields: [
                    recruitText('portfolioLabel', 'Label portofolio', '33%'),
                    recruitText('portfolioPlaceholder', 'Contoh isian portofolio', '33%'),
                    recruitText('optionalLabel', 'Penanda opsional', '34%'),
                  ],
                },
                { type: 'row', fields: [recruitText('cvLabel', 'Label CV', '50%'), recruitText('cvHint', 'Keterangan CV', '50%')] },
                { type: 'row', fields: [recruitText('reasonLabel', 'Label alasan', '50%'), recruitText('reasonPlaceholder', 'Contoh isian alasan', '50%')] },
                textarea('consentText', 'Teks persetujuan (wajib dicentang)', { defaultValue: recruitSeed.consentText }),
                {
                  type: 'row',
                  fields: [recruitText('submitLabel', 'Tombol kirim', '50%'), recruitText('sendingLabel', 'Tombol saat mengirim', '50%')],
                },
                {
                  type: 'row',
                  fields: [recruitText('successTitle', 'Judul sukses', '50%'), recruitText('successBody', 'Teks sukses', '50%')],
                },
              ],
            },
          ],
        },
        {
          name: 'about',
          label: 'L6 · Tentang',
          fields: [
            ...sectionHeading({ body: false }),
            {
              type: 'row',
              fields: [
                text('speaker', 'Nama pembicara', { admin: { width: '50%' } }),
                text('groupLabel', 'Label tombol tab (pembaca layar)', { admin: { width: '50%' } }),
              ],
            },
            {
              name: 'entries',
              label: 'Tab (mis. Visi, Misi)',
              type: 'array',
              labels: { singular: 'Tab', plural: 'Tab' },
              minRows: 1,
              fields: [text('label', 'Nama tab'), textarea('text', 'Isi')],
            },
          ],
        },
        {
          name: 'faq',
          label: 'L7 · FAQ',
          fields: [
            ...sectionHeading(),
            textarea('bubble', 'Balon Rubi'),
            {
              name: 'items',
              label: 'Pertanyaan',
              type: 'array',
              labels: { singular: 'Pertanyaan', plural: 'Pertanyaan' },
              admin: { initCollapsed: true },
              fields: [text('question', 'Pertanyaan'), textarea('answer', 'Jawaban')],
            },
          ],
        },
        {
          name: 'final',
          label: 'Final · Kontak',
          description: 'Nomor, jam, dan alamat diambil dari "Pengaturan Situs".',
          fields: [
            text('gameClear', 'Teks besar'),
            ...sectionHeading(),
            {
              type: 'row',
              fields: [
                text('waLabel', 'Tombol WhatsApp', { admin: { width: '50%' } }),
                text('phoneLabel', 'Tombol telepon', { admin: { width: '50%', description: 'Nomor ditambahkan otomatis di belakang' } }),
              ],
            },
            {
              type: 'row',
              fields: [
                text('hoursLabel', 'Label jam', { admin: { width: '33%' } }),
                text('phoneInfoLabel', 'Label telepon', { admin: { width: '33%' } }),
                text('addressLabel', 'Label alamat', { admin: { width: '34%' } }),
              ],
            },
            {
              name: 'form',
              label: 'Form konsultasi',
              type: 'group',
              admin: {
                description:
                  'Pilihan "Jenis proyek" = nama paket di koleksi "Paket Harga" + opsi lain di bawah. Kiriman masuk ke koleksi "Konsultasi".',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    formText('title', 'Judul form', '33%'),
                    formText('submitLabel', 'Tombol kirim', '33%'),
                    formText('sendingLabel', 'Tombol saat mengirim', '34%'),
                  ],
                },
                textarea('intro', 'Paragraf pembuka', { defaultValue: consultFormSeed.intro }),
                { type: 'row', fields: [formText('nameLabel', 'Label nama', '50%'), formText('namePlaceholder', 'Contoh isian nama', '50%')] },
                { type: 'row', fields: [formText('contactLabel', 'Label kontak', '50%'), formText('contactPlaceholder', 'Contoh isian kontak', '50%')] },
                {
                  type: 'row',
                  fields: [
                    formText('typeLabel', 'Label jenis proyek', '33%'),
                    formText('typePlaceholder', 'Teks pilihan kosong', '33%'),
                    formText('otherLabel', 'Opsi selain paket', '34%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    formText('budgetLabel', 'Label budget', '33%'),
                    formText('budgetPlaceholder', 'Contoh isian budget', '33%'),
                    formText('optionalLabel', 'Penanda opsional', '34%'),
                  ],
                },
                { type: 'row', fields: [formText('messageLabel', 'Label pesan', '50%'), formText('messagePlaceholder', 'Contoh isian pesan', '50%')] },
                {
                  type: 'row',
                  fields: [
                    formText('successTitle', 'Judul sukses', '33%'),
                    formText('successBody', 'Teks sukses', '33%'),
                    formText('againLabel', 'Tombol kirim lagi', '34%'),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
