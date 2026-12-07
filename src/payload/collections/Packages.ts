import type { CollectionConfig } from 'payload'
import { paletteField, text, textarea } from '../fields'
import { contentHooks } from '../hooks/revalidate'

export const Packages: CollectionConfig = {
  slug: 'packages',
  labels: { singular: 'Paket Harga', plural: 'Paket Harga' },
  orderable: true,
  admin: {
    group: 'Konten',
    useAsTitle: 'name',
    defaultColumns: ['name', 'level', 'price'],
    description: 'Kartu di Level 3. Urutan bisa diatur dengan seret (drag). Tombol "Pilih paket" otomatis membuka WhatsApp dengan nama paket.',
  },
  access: { read: () => true },
  hooks: contentHooks,
  fields: [
    {
      type: 'row',
      fields: [
        text('name', 'Nama paket', { admin: { width: '50%' } }),
        text('level', 'Label level', { admin: { width: '20%', description: 'Mis. LV 1' } }),
        paletteField('band', 'Warna kartu', 'teal'),
      ],
    },
    textarea('summary', 'Ringkasan'),
    text('price', 'Harga', { admin: { description: 'Ditulis apa adanya, mis. Rp 35.500.000' } }),
    {
      name: 'rows',
      label: 'Rincian',
      type: 'array',
      labels: { singular: 'Rincian', plural: 'Rincian' },
      admin: { initCollapsed: true },
      fields: [{ type: 'row', fields: [text('label', 'Label', { admin: { width: '35%' } }), text('value', 'Isi', { admin: { width: '65%' } })] }],
    },
  ],
}
