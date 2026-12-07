import type { CollectionConfig } from 'payload'
import { contentHooks } from '../hooks/revalidate'

/** Gambar (foto tim, logo partner). Di production disimpan di Cloudinary. */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Gambar', plural: 'Gambar' },
  admin: { group: 'Konten' },
  access: { read: () => true },
  hooks: contentHooks,
  upload: {
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'],
  },
  fields: [
    {
      name: 'alt',
      label: 'Teks alternatif',
      type: 'text',
      required: true,
      admin: { description: 'Deskripsi singkat gambar untuk pembaca layar, mis. "Logo Nagapara".' },
    },
  ],
}
