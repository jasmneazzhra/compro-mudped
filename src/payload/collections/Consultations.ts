import type { Access, CollectionConfig } from 'payload'
import { CONSULT_LIMITS } from '../../lib/consultation'

const isAdmin: Access = ({ req }) => Boolean(req.user)

/**
 * Kiriman form konsultasi (section Final). Dibuat HANYA oleh server action
 * (`src/app/(frontend)/actions.ts`, overrideAccess) setelah validasi, honeypot, dan rate limit;
 * REST/GraphQL `create` ditutup untuk publik.
 *
 * Sengaja tanpa hook revalidasi: kiriman tidak tampil di halaman, jadi tidak perlu
 * membangun ulang halaman setiap ada pesan masuk.
 */
export const Consultations: CollectionConfig = {
  slug: 'consultations',
  labels: { singular: 'Konsultasi', plural: 'Konsultasi' },
  admin: {
    group: 'Kotak Masuk',
    useAsTitle: 'name',
    defaultColumns: ['name', 'projectType', 'contact', 'status', 'createdAt'],
    listSearchableFields: ['name', 'contact', 'message'],
    description: 'Pesan dari form konsultasi di halaman. Ubah status setelah klien dihubungi.',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      defaultValue: 'baru',
      options: [
        { label: 'Baru', value: 'baru' },
        { label: 'Dihubungi', value: 'dihubungi' },
        { label: 'Selesai', value: 'selesai' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Nama', type: 'text', required: true, maxLength: CONSULT_LIMITS.name.max, admin: { width: '50%' } },
        {
          name: 'contact',
          label: 'Email / WhatsApp',
          type: 'text',
          required: true,
          maxLength: CONSULT_LIMITS.contact.max,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'projectType',
          label: 'Jenis proyek',
          type: 'text',
          required: true,
          admin: { width: '50%', description: 'Disimpan apa adanya (nama paket saat dikirim).' },
        },
        { name: 'budget', label: 'Perkiraan budget', type: 'text', maxLength: CONSULT_LIMITS.budget.max, admin: { width: '50%' } },
      ],
    },
    { name: 'message', label: 'Pesan', type: 'textarea', required: true, maxLength: CONSULT_LIMITS.message.max },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, update: () => false },
    },
  ],
}
