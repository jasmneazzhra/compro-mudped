import type { CollectionConfig } from 'payload'
import { paletteField, text } from '../fields'
import { contentHooks } from '../hooks/revalidate'

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Partner', plural: 'Partner' },
  orderable: true,
  admin: {
    group: 'Konten',
    useAsTitle: 'name',
    defaultColumns: ['name', 'initials'],
    description: 'Kartu "Achievement unlocked" di Level 4.',
  },
  access: { read: () => true },
  hooks: contentHooks,
  fields: [
    {
      type: 'row',
      fields: [
        text('name', 'Nama', { admin: { width: '50%' } }),
        text('initials', 'Inisial', { admin: { width: '20%', description: 'Tampil kalau tidak ada logo' }, maxLength: 4 }),
        paletteField('color', 'Warna latar', 'blue'),
      ],
    },
    {
      name: 'logo',
      label: 'Logo (opsional)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'depth',
      label: 'Kedalaman melayang',
      type: 'number',
      min: 0,
      max: 120,
      defaultValue: 50,
      admin: { description: 'Efek parallax kartu, 0–120. Nilai berbeda antar kartu membuat kesan kedalaman.' },
    },
  ],
}
