/**
 * Validasi form konsultasi, dipakai di client (sebelum kirim) dan di server action
 * (sumber kebenaran). Tanpa import server/client supaya bisa dipakai keduanya.
 *
 * Pesan error ada di sini (bukan CMS) karena terikat langsung dengan aturan validasinya.
 */

export const CONSULT_FIELDS = ['name', 'contact', 'projectType', 'budget', 'message'] as const
export type ConsultField = (typeof CONSULT_FIELDS)[number]
export type ConsultValues = Record<ConsultField, string>
export type ConsultErrors = Partial<Record<ConsultField, string>>

/** Nama field honeypot: tersembunyi dari manusia, sering diisi bot. */
export const HONEYPOT_FIELD = 'website'

export const CONSULT_LIMITS = {
  name: { min: 2, max: 80 },
  contact: { max: 120 },
  budget: { max: 60 },
  message: { min: 10, max: 2000 },
} as const

/** Rate limit: maksimal sekian kiriman per IP dalam jendela waktu ini. */
export const RATE_LIMIT = { max: 3, windowMinutes: 10 } as const

export const CONSULT_MESSAGES = {
  nameRequired: 'Nama wajib diisi.',
  nameShort: `Nama minimal ${CONSULT_LIMITS.name.min} karakter.`,
  nameLong: `Nama maksimal ${CONSULT_LIMITS.name.max} karakter.`,
  contactRequired: 'Email atau nomor WhatsApp wajib diisi.',
  contactInvalid: 'Tulis email yang valid (nama@email.com) atau nomor WhatsApp (mis. 081234567890).',
  typeRequired: 'Pilih jenis proyek.',
  typeInvalid: 'Jenis proyek tidak dikenal. Pilih dari daftar.',
  budgetLong: `Budget maksimal ${CONSULT_LIMITS.budget.max} karakter.`,
  messageRequired: 'Pesan wajib diisi.',
  messageShort: `Ceritakan sedikit lebih banyak (minimal ${CONSULT_LIMITS.message.min} karakter).`,
  messageLong: `Pesan maksimal ${CONSULT_LIMITS.message.max} karakter.`,
  summary: 'Ada isian yang perlu diperbaiki.',
  rateLimited: `Kamu sudah mengirim beberapa quest. Coba lagi dalam ${RATE_LIMIT.windowMinutes} menit, atau chat kami lewat WhatsApp.`,
  serverError: 'Quest gagal terkirim. Coba lagi sebentar lagi, atau chat kami lewat WhatsApp.',
} as const

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Nomor telepon: boleh +, spasi, titik, tanda hubung, kurung; 9–15 digit. */
const PHONE_CHARS = /^\+?[\d\s.\-()]+$/

export function isValidContact(v: string) {
  if (EMAIL.test(v)) return true
  if (!PHONE_CHARS.test(v)) return false
  const digits = v.replace(/\D/g, '')
  return digits.length >= 9 && digits.length <= 15
}

/** Rapikan isian: string, trim, spasi berlebih di satu baris dirapatkan (kecuali pesan). */
export function normalizeConsult(raw: Partial<Record<ConsultField, unknown>>): ConsultValues {
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const line = (v: unknown) => str(v).replace(/\s+/g, ' ').trim()
  return {
    name: line(raw.name),
    contact: line(raw.contact),
    projectType: line(raw.projectType),
    budget: line(raw.budget),
    message: str(raw.message).replace(/\r\n/g, '\n').trim(),
  }
}

/** Kembalikan error per field (kosong = valid). `projectTypes` = opsi dropdown yang sah. */
export function validateConsult(v: ConsultValues, projectTypes: readonly string[]): ConsultErrors {
  const m = CONSULT_MESSAGES
  const L = CONSULT_LIMITS
  const e: ConsultErrors = {}

  if (!v.name) e.name = m.nameRequired
  else if (v.name.length < L.name.min) e.name = m.nameShort
  else if (v.name.length > L.name.max) e.name = m.nameLong

  if (!v.contact) e.contact = m.contactRequired
  else if (v.contact.length > L.contact.max || !isValidContact(v.contact)) e.contact = m.contactInvalid

  if (!v.projectType) e.projectType = m.typeRequired
  else if (!projectTypes.includes(v.projectType)) e.projectType = m.typeInvalid

  if (v.budget.length > L.budget.max) e.budget = m.budgetLong

  if (!v.message) e.message = m.messageRequired
  else if (v.message.length < L.message.min) e.message = m.messageShort
  else if (v.message.length > L.message.max) e.message = m.messageLong

  return e
}

export type ConsultState =
  | { status: 'idle' }
  | { status: 'ok'; at: number }
  | { status: 'error'; at: number; message: string; errors: ConsultErrors }
