import type { CollectionConfig } from 'payload'
import { hairField, paletteField, text } from '../fields'
import { contentHooks } from '../hooks/revalidate'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Tim Inti', plural: 'Tim Inti' },
  orderable: true,
  admin: {
    group: 'Tim',
    useAsTitle: 'name',
    defaultColumns: ['name', 'role'],
    description: 'Kartu "Party member" di Level 5.',
  },
  access: { read: () => true },
  hooks: contentHooks,
  fields: [
    { type: 'row', fields: [text('name', 'Nama', { admin: { width: '50%' } }), text('role', 'Peran', { admin: { width: '50%' } })] },
    {
      name: 'photo',
      label: 'Foto (opsional)',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Ditampilkan bergaya pixel. Kalau kosong, tampil avatar pixel.' },
    },
    { type: 'row', fields: [hairField(), paletteField('shirt', 'Warna baju & label peran', 'green')] },
  ],
}
