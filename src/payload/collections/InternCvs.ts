import type { Access, CollectionConfig } from 'payload'

const isAdmin: Access = ({ req }) => Boolean(req.user)

/**
 * File CV pendaftar magang (PDF). PRIVAT: hanya admin yang bisa membuka.
 * Production: Cloudinary privat (lihat `cloudinaryPrivateAdapter`); lokal: disk + kontrol akses Payload.
 * Dibuat hanya oleh server action pendaftaran; terhapus otomatis bersama data pendaftarnya.
 */
export const InternCvs: CollectionConfig = {
  slug: 'intern-cvs',
  labels: { singular: 'CV Pendaftar', plural: 'CV Pendaftar' },
  admin: {
    group: 'Kotak Masuk',
    description: 'File CV dari form pendaftaran magang. Buka lewat data di "Pendaftar Magang".',
  },
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  upload: {
    mimeTypes: ['application/pdf'],
  },
  fields: [],
}
