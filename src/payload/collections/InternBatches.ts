import type { CollectionConfig } from 'payload'
import { hairField, paletteField, text } from '../fields'
import { contentHooks } from '../hooks/revalidate'

export const InternBatches: CollectionConfig = {
  slug: 'intern-batches',
  labels: { singular: 'Batch Magang', plural: 'Batch Magang' },
  admin: {
    group: 'Tim',
    useAsTitle: 'name',
    defaultColumns: ['name', 'startDate', 'endDate', 'registrationOpen'],
    description:
      'Status dihitung otomatis dari tanggal: batch yang mencakup hari ini tampil pertama sebagai "Sedang berjalan", yang sudah lewat jadi "Alumni".',
  },
  defaultSort: 'startDate',
  access: { read: () => true },
  hooks: contentHooks,
  fields: [
    text('name', 'Nama batch'),
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          label: 'Tanggal mulai',
          type: 'date',
          required: true,
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
        },
        {
          name: 'endDate',
          label: 'Tanggal selesai',
          type: 'date',
          required: true,
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
            if (!value) return 'Wajib diisi'
            const start = siblingData?.startDate
            if (start && new Date(value as string) < new Date(start as string)) return 'Tanggal selesai tidak boleh sebelum tanggal mulai'
            return true
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'registrationOpen',
          label: 'Pendaftaran dibuka',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            width: '50%',
            description: 'Kartu "Daftar" tampil di Level 5 selama batch belum mulai (Segera) dan batas pendaftaran belum lewat.',
          },
        },
        {
          name: 'registrationDeadline',
          label: 'Batas pendaftaran',
          type: 'date',
          admin: {
            width: '50%',
            condition: (_data, sibling) => Boolean(sibling?.registrationOpen),
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
            description: 'Hari terakhir mendaftar (WIB). Setelah tanggal ini pendaftaran otomatis tertutup.',
          },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
            if (!siblingData?.registrationOpen) return true
            if (!value) return 'Wajib diisi kalau pendaftaran dibuka'
            const start = siblingData.startDate
            if (start && new Date(value as string) > new Date(start as string)) return 'Batas pendaftaran tidak boleh setelah tanggal mulai'
            return true
          },
        },
      ],
    },
    {
      name: 'members',
      label: 'Anggota',
      type: 'array',
      labels: { singular: 'Anggota', plural: 'Anggota' },
      admin: { initCollapsed: true },
      fields: [
        text('name', 'Nama'),
        { name: 'photo', label: 'Foto (opsional)', type: 'upload', relationTo: 'media' },
        { type: 'row', fields: [hairField(), paletteField('shirt', 'Warna baju', undefined, false)] },
      ],
    },
  ],
}
