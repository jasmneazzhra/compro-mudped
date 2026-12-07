import type { GlobalConfig } from 'payload'
import { text, textarea } from '../fields'
import { revalidateBlogGlobal } from '../hooks/revalidate'
import { blogSeed } from '../../seed/blog'

type Key = keyof typeof blogSeed
const t = (name: Key, label: string, width?: string) => text(name, label, { defaultValue: blogSeed[name], admin: width ? { width } : {} })
const ta = (name: Key, label: string) => textarea(name, label, { defaultValue: blogSeed[name] })

/** Teks halaman /artikel, halaman baca, menu header, dan section "Artikel terbaru" di landing. */
export const Blog: GlobalConfig = {
  slug: 'blog',
  label: 'Pengaturan Blog',
  admin: { group: 'Blog' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateBlogGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Quest Board (/artikel)',
          fields: [
            { type: 'row', fields: [t('navLabel', 'Menu header', '50%'), { name: 'perPage', label: 'Artikel per halaman', type: 'number', required: true, min: 3, max: 30, defaultValue: 9, admin: { width: '50%' } }] },
            t('metaTitle', 'Judul halaman (Google)'),
            ta('metaDescription', 'Deskripsi halaman (Google)'),
            { type: 'row', fields: [t('boardTag', 'Label', '33%'), t('boardTitle', 'Judul', '67%')] },
            ta('boardBody', 'Paragraf pembuka'),
            { type: 'row', fields: [t('allLabel', 'Filter "semua"', '33%'), t('filterLabel', 'Label filter (pembaca layar)', '33%'), t('questLabel', 'Label kartu', '34%')] },
            ta('emptyText', 'Teks kalau belum ada artikel'),
            {
              type: 'row',
              fields: [t('prevLabel', 'Tombol sebelumnya', '25%'), t('nextLabel', 'Tombol berikutnya', '25%'), t('pageLabel', 'Kata "Halaman"', '25%'), t('pageOfLabel', 'Kata "dari"', '25%')],
            },
            { type: 'row', fields: [t('readMoreLabel', 'Tombol baca', '33%'), t('minutesLabel', 'Satuan waktu baca', '33%'), t('byLabel', 'Kata sebelum penulis', '34%')] },
          ],
        },
        {
          label: 'Halaman artikel',
          fields: [
            { type: 'row', fields: [t('backLabel', 'Tautan kembali', '50%'), t('relatedTitle', 'Judul artikel terkait', '50%')] },
            { type: 'row', fields: [t('ctaTag', 'Label CTA', '33%'), t('ctaTitle', 'Judul CTA', '67%')] },
            ta('ctaBody', 'Teks CTA'),
            t('ctaLabel', 'Tombol WhatsApp'),
            textarea('ctaMessage', 'Pesan WhatsApp', {
              defaultValue: blogSeed.ctaMessage,
              admin: { description: 'Tulis {judul} di tempat judul artikel. Nomor WA dari Pengaturan Situs.' },
            }),
          ],
        },
        {
          label: 'Section di landing',
          description: 'Section "Artikel terbaru" (3 artikel) sebelum FAQ. Tidak tampil kalau belum ada artikel terbit.',
          fields: [
            { type: 'row', fields: [t('landingTag', 'Label', '33%'), t('landingTitle', 'Judul', '67%')] },
            ta('landingBody', 'Paragraf'),
            t('landingLinkLabel', 'Tautan ke /artikel'),
          ],
        },
      ],
    },
  ],
}
