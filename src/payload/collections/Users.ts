import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna Admin', plural: 'Pengguna Admin' },
  admin: { useAsTitle: 'email', group: 'Admin' },
  auth: true,
  fields: [
    // Email & password ditambahkan otomatis oleh Payload.
  ],
}
