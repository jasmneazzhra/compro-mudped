import type { Access, CollectionBeforeValidateHook, CollectionConfig, Where } from 'payload'
import { LinkFeature, UploadFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ARTICLE_CATEGORIES } from '../../lib/article-categories'
import { readingMinutes, slugify } from '../../lib/reading-time'
import { articleHooks } from '../hooks/revalidate'

/** Publik hanya melihat artikel "Terbit" yang tanggal terbitnya sudah tiba; admin melihat semua. */
const readPublished: Access = ({ req }) => {
  if (req.user) return true
  const published: Where = { status: { equals: 'terbit' } }
  const arrived: Where = { publishedAt: { less_than_equal: new Date().toISOString() } }
  return { and: [published, arrived] }
}
const isAdmin: Access = ({ req }) => Boolean(req.user)

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Slug otomatis dari judul, tanggal terbit otomatis saat pertama kali terbit, waktu baca dihitung. */
const prepare: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data
  const title = (data.title ?? originalDoc?.title ?? '') as string
  if (!data.slug && !originalDoc?.slug && title) data.slug = slugify(title)
  else if (typeof data.slug === 'string') data.slug = slugify(data.slug)
  const status = data.status ?? originalDoc?.status
  if (status === 'terbit' && !data.publishedAt && !originalDoc?.publishedAt) data.publishedAt = new Date().toISOString()
  if (data.content) data.readMinutes = readingMinutes(data.content)
  return data
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Artikel', plural: 'Artikel' },
  admin: {
    group: 'Blog',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'publishedAt', 'author'],
    listSearchableFields: ['title', 'excerpt', 'slug'],
    description: 'Tampil di /artikel dan section "Artikel terbaru". Hanya artikel berstatus Terbit (dan tanggalnya sudah tiba) yang terlihat publik.',
  },
  defaultSort: '-publishedAt',
  access: {
    read: readPublished,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { ...articleHooks, beforeValidate: [prepare] },
  fields: [
    { name: 'title', label: 'Judul', type: 'text', required: true, maxLength: 120 },
    {
      name: 'excerpt',
      label: 'Ringkasan',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'Tampil di kartu Quest Board dan sebagai deskripsi Google kalau Meta description kosong.' },
    },
    {
      name: 'cover',
      label: 'Gambar cover',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Rasio 16:9 disarankan (mis. 1600×900). Kosong = kartu bergambar pixel bawaan.' },
    },
    {
      name: 'content',
      label: 'Isi artikel',
      type: 'richText',
      required: true,
      // Hanya gambar dari "Gambar" dan tautan ke artikel lain: koleksi privat (CV, pendaftar,
      // konsultasi) tidak bisa disisipkan ke isi artikel publik.
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => !['upload', 'relationship', 'link'].includes(f.key)),
          UploadFeature({ enabledCollections: ['media'] }),
          LinkFeature({ enabledCollections: ['articles'] }),
        ],
      }),
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Terbit', value: 'terbit' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Tanggal terbit',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' },
        description: 'Kosong = otomatis saat pertama kali Terbit. Tanggal di masa depan = terjadwal.',
      },
    },
    {
      name: 'slug',
      label: 'Slug (URL)',
      type: 'text',
      unique: true,
      index: true,
      maxLength: 80,
      admin: { position: 'sidebar', description: 'Otomatis dari judul. Alamat: /artikel/<slug>' },
      validate: (v: unknown) => !v || (typeof v === 'string' && SLUG.test(v)) || 'Hanya huruf kecil, angka, dan tanda hubung',
    },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: ARTICLE_CATEGORIES.map(({ value, label }) => ({ value, label })),
      admin: { position: 'sidebar' },
    },
    { name: 'author', label: 'Penulis', type: 'relationship', relationTo: 'team-members', admin: { position: 'sidebar' } },
    {
      name: 'readMinutes',
      label: 'Waktu baca (menit)',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Dihitung otomatis dari isi.' },
    },
    {
      name: 'seo',
      label: 'SEO',
      type: 'group',
      admin: { description: 'Opsional. Kosong = judul, ringkasan, dan cover artikel.' },
      fields: [
        { name: 'metaTitle', label: 'Meta title', type: 'text', maxLength: 70, admin: { description: 'Idealnya ≤ 60 karakter.' } },
        { name: 'metaDescription', label: 'Meta description', type: 'textarea', maxLength: 170, admin: { description: 'Idealnya 120–160 karakter.' } },
        { name: 'ogImage', label: 'Gambar OG (media sosial)', type: 'upload', relationTo: 'media', admin: { description: '1200×630 disarankan.' } },
      ],
    },
  ],
}
