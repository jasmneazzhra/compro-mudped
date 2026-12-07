import type { GlobalConfig } from 'payload'
import { anchorField, text, textarea } from '../fields'
import { revalidateGlobal } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Pengaturan Situs',
  admin: { group: 'Konten' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Umum & SEO',
          fields: [
            text('siteName', 'Nama di header', { admin: { description: 'Logo teks kiri atas, mis. MUDAPEDIA' } }),
            text('companyName', 'Nama perusahaan (resmi)', {
              required: false,
              admin: { description: 'Untuk Google (data terstruktur), mis. PT Mudapedia Digital Indonesia. Kosong = nama di header.' },
            }),
            text('metaTitle', 'Judul halaman (tab browser & Google)'),
            textarea('metaDescription', 'Deskripsi untuk Google & media sosial', {
              admin: { description: 'Idealnya 120–160 karakter. Gambar pratinjau (OG image) dibuat otomatis dari judul hero.' },
            }),
          ],
        },
        {
          label: 'Kontak & WhatsApp',
          fields: [
            text('waNumber', 'Nomor WhatsApp', {
              admin: { description: 'Format internasional tanpa + dan spasi, mis. 6285119836002' },
              validate: (v: unknown) => (typeof v === 'string' && /^\d{8,15}$/.test(v)) || 'Hanya angka, 8–15 digit, diawali kode negara (62…)',
            }),
            textarea('waMessage', 'Pesan WhatsApp umum', {
              admin: { description: 'Pesan awal untuk tombol "Mulai Proyek" dan "Chat WhatsApp".' },
            }),
            textarea('packageMessage', 'Pesan WhatsApp tombol "Pilih paket"', {
              admin: { description: 'Tulis {paket} di tempat nama paket, mis. "Halo Mudapedia, saya tertarik dengan {paket}."' },
              validate: (v: unknown) => (typeof v === 'string' && v.includes('{paket}')) || 'Harus memuat {paket}',
            }),
            {
              type: 'collapsible',
              label: 'Tombol WhatsApp melayang (pojok kanan bawah)',
              admin: { initCollapsed: false },
              fields: [
                text('floatLabel', 'Teks balon', {
                  required: false,
                  admin: { description: 'Balon di samping Rubi, muncul setelah hero, mis. "Chat aku!". Kosong = tanpa balon.' },
                }),
                textarea('floatMessage', 'Pesan WhatsApp tombol melayang', {
                  required: false,
                  admin: { description: 'Kosong = memakai "Pesan WhatsApp umum" di atas.' },
                }),
              ],
            },
            {
              type: 'row',
              fields: [
                text('phoneDisplay', 'Nomor telepon (tampilan)', { admin: { width: '50%', description: 'Mis. 0851-1983-6002' } }),
                text('phoneTel', 'Nomor telepon (untuk panggilan)', {
                  admin: { width: '50%', description: 'Format +62…, mis. +6285119836002' },
                  validate: (v: unknown) => (typeof v === 'string' && /^\+\d{8,15}$/.test(v)) || 'Format +62…, tanpa spasi',
                }),
              ],
            },
            text('hours', 'Jam operasional'),
            textarea('address', 'Alamat'),
          ],
        },
        {
          label: 'Header',
          fields: [
            {
              type: 'row',
              fields: [
                text('expLabel', 'Label bar EXP', { admin: { width: '50%' } }),
                text('ctaLabel', 'Tombol kanan atas', { admin: { width: '50%' } }),
              ],
            },
            {
              name: 'nav',
              label: 'Menu',
              type: 'array',
              labels: { singular: 'Menu', plural: 'Menu' },
              admin: { initCollapsed: true },
              fields: [{ type: 'row', fields: [text('label', 'Teks', { admin: { width: '50%' } }), anchorField()] }],
            },
          ],
        },
        {
          label: 'Footer',
          fields: [
            {
              name: 'footerNav',
              label: 'Tautan footer',
              type: 'array',
              labels: { singular: 'Tautan', plural: 'Tautan' },
              admin: { initCollapsed: true },
              fields: [{ type: 'row', fields: [text('label', 'Teks', { admin: { width: '50%' } }), anchorField()] }],
            },
            text('copyright', 'Teks hak cipta'),
          ],
        },
      ],
    },
  ],
}
