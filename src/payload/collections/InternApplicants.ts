import type { Access, CollectionAfterDeleteHook, CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { INTERN_LIMITS } from '../../lib/internship'

const isAdmin: Access = ({ req }) => Boolean(req.user)
const relId = (v: unknown) => (v && typeof v === 'object' && 'id' in v ? (v as { id: number }).id : (v as number | undefined))

/**
 * "Jadikan anggota batch": saat dicentang pada pendaftar berstatus Diterima, nama pendaftar
 * ditambahkan ke daftar anggota batch-nya (sekali saja; `promotedAt` mencatat waktunya).
 * Update batch memicu revalidasi halaman lewat hook batch.
 */
const promoteToBatch: CollectionBeforeChangeHook = async ({ data, originalDoc, req, operation }) => {
  if (operation !== 'update' || !data.promote) return data
  data.promote = false
  const status = data.status ?? originalDoc?.status
  if (status !== 'diterima' || originalDoc?.promotedAt) return data

  const batchId = relId(data.batch ?? originalDoc?.batch)
  if (!batchId) return data
  const fullName = String(data.fullName ?? originalDoc?.fullName ?? '').trim()
  const name = String(data.memberName ?? originalDoc?.memberName ?? '').trim() || fullName.split(/\s+/)[0]

  const batch = await req.payload.findByID({ collection: 'intern-batches', id: batchId, depth: 0, req })
  const members = (batch.members ?? []).map((m) => ({ ...m, photo: relId(m.photo) ?? null }))
  await req.payload.update({ collection: 'intern-batches', id: batchId, depth: 0, req, data: { members: [...members, { name }] } })

  data.promotedAt = new Date().toISOString()
  return data
}

/** Data pribadi: CV ikut dihapus bersama pendaftarnya. */
const deleteCv: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const cvId = relId(doc.cv)
  if (!cvId) return
  try {
    await req.payload.delete({ collection: 'intern-cvs', id: cvId, req })
  } catch (err) {
    req.payload.logger.warn({ err }, `CV ${cvId} gagal dihapus`)
  }
}

/**
 * Pendaftar magang dari form di Level 5. Dibuat HANYA oleh server action
 * (`src/app/(frontend)/actions.ts`) setelah validasi, cek batas tanggal, honeypot, dan rate limit.
 */
export const InternApplicants: CollectionConfig = {
  slug: 'intern-applicants',
  labels: { singular: 'Pendaftar Magang', plural: 'Pendaftar Magang' },
  admin: {
    group: 'Kotak Masuk',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'batch', 'interest', 'school', 'status', 'createdAt'],
    listSearchableFields: ['fullName', 'email', 'school'],
    description: 'Ubah status setelah seleksi. Pendaftar "Diterima" bisa langsung dijadikan anggota batch (lihat sidebar).',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [promoteToBatch],
    afterDelete: [deleteCv],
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
        { label: 'Interview', value: 'interview' },
        { label: 'Diterima', value: 'diterima' },
        { label: 'Ditolak', value: 'ditolak' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'batch',
      label: 'Batch',
      type: 'relationship',
      relationTo: 'intern-batches',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'memberName',
      label: 'Nama di kartu tim',
      type: 'text',
      maxLength: 40,
      admin: {
        position: 'sidebar',
        condition: (data) => data?.status === 'diterima' && !data?.promotedAt,
        description: 'Kosong = nama depan.',
      },
    },
    {
      name: 'promote',
      label: 'Jadikan anggota batch saat disimpan',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        condition: (data) => data?.status === 'diterima' && !data?.promotedAt,
      },
    },
    {
      name: 'promotedAt',
      label: 'Sudah jadi anggota batch sejak',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => Boolean(data?.promotedAt),
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' },
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'fullName', label: 'Nama lengkap', type: 'text', required: true, maxLength: INTERN_LIMITS.fullName.max, admin: { width: '50%' } },
        { name: 'school', label: 'Asal kampus/sekolah', type: 'text', required: true, maxLength: INTERN_LIMITS.school.max, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'Email', type: 'email', required: true, admin: { width: '50%' } },
        { name: 'whatsapp', label: 'Nomor WhatsApp', type: 'text', required: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'interest', label: 'Bidang minat', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'portfolio', label: 'Link portofolio', type: 'text', maxLength: INTERN_LIMITS.portfolio.max, admin: { width: '50%' } },
      ],
    },
    { name: 'cv', label: 'CV (PDF)', type: 'upload', relationTo: 'intern-cvs', required: true },
    { name: 'reason', label: 'Alasan ingin magang', type: 'textarea', required: true, maxLength: INTERN_LIMITS.reason.max },
    {
      name: 'consentAt',
      label: 'Menyetujui pemakaian data untuk seleksi pada',
      type: 'date',
      required: true,
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' } },
    },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, update: () => false },
    },
  ],
}
