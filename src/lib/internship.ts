/**
 * Validasi form pendaftaran magang, dipakai di client (sebelum kirim) dan server action
 * (sumber kebenaran). Pesan error di sini (bukan CMS) karena terikat dengan aturannya.
 */

export const INTERN_FIELDS = ['fullName', 'email', 'whatsapp', 'school', 'interest', 'portfolio', 'reason'] as const
export type InternTextField = (typeof INTERN_FIELDS)[number]
export type InternField = InternTextField | 'cv' | 'consent'
export type InternValues = Record<InternTextField, string>
export type InternErrors = Partial<Record<InternField, string>>

export const INTERN_LIMITS = {
  fullName: { min: 3, max: 100 },
  email: { max: 120 },
  school: { min: 2, max: 120 },
  portfolio: { max: 300 },
  reason: { min: 20, max: 2000 },
  cvBytes: 2 * 1024 * 1024,
} as const

/** Rate limit pendaftaran per IP. */
export const INTERN_RATE_LIMIT = { max: 3, windowMinutes: 30 } as const

export const INTERN_MESSAGES = {
  fullNameRequired: 'Nama lengkap wajib diisi.',
  fullNameShort: `Nama lengkap minimal ${INTERN_LIMITS.fullName.min} karakter.`,
  fullNameLong: `Nama lengkap maksimal ${INTERN_LIMITS.fullName.max} karakter.`,
  emailRequired: 'Email wajib diisi.',
  emailInvalid: 'Tulis email yang valid, mis. nama@email.com.',
  waRequired: 'Nomor WhatsApp wajib diisi.',
  waInvalid: 'Nomor WhatsApp tidak valid. Tulis 9–15 digit, mis. 081234567890.',
  schoolRequired: 'Asal kampus/sekolah wajib diisi.',
  schoolShort: `Asal kampus/sekolah minimal ${INTERN_LIMITS.school.min} karakter.`,
  schoolLong: `Asal kampus/sekolah maksimal ${INTERN_LIMITS.school.max} karakter.`,
  interestRequired: 'Pilih bidang minat.',
  interestInvalid: 'Bidang minat tidak dikenal. Pilih dari daftar.',
  portfolioInvalid: 'Link portofolio harus diawali http:// atau https://.',
  reasonRequired: 'Alasan ingin magang wajib diisi.',
  reasonShort: `Ceritakan sedikit lebih banyak (minimal ${INTERN_LIMITS.reason.min} karakter).`,
  reasonLong: `Alasan maksimal ${INTERN_LIMITS.reason.max} karakter.`,
  cvRequired: 'Upload CV dalam format PDF.',
  cvType: 'CV harus berupa file PDF.',
  cvSize: 'Ukuran CV maksimal 2 MB.',
  consentRequired: 'Centang persetujuan pemakaian data untuk melanjutkan.',
  summary: 'Ada isian yang perlu diperbaiki.',
  closed: 'Pendaftaran batch ini sudah ditutup.',
  duplicate: 'Email ini sudah terdaftar di batch ini. Tim kami akan menghubungimu.',
  rateLimited: `Terlalu banyak pendaftaran dari perangkat ini. Coba lagi dalam ${INTERN_RATE_LIMIT.windowMinutes} menit.`,
  serverError: 'Pendaftaran gagal terkirim. Coba lagi sebentar lagi.',
} as const

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_CHARS = /^\+?[\d\s.\-()]+$/

export function normalizeIntern(raw: Partial<Record<InternTextField, unknown>>): InternValues {
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const line = (v: unknown) => str(v).replace(/\s+/g, ' ').trim()
  return {
    fullName: line(raw.fullName),
    email: line(raw.email).toLowerCase(),
    whatsapp: line(raw.whatsapp),
    school: line(raw.school),
    interest: line(raw.interest),
    portfolio: line(raw.portfolio),
    reason: str(raw.reason).replace(/\r\n/g, '\n').trim(),
  }
}

function isUrl(v: string) {
  try {
    const u = new URL(v)
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.')
  } catch {
    return false
  }
}

export function validateIntern(v: InternValues, interests: readonly string[]): InternErrors {
  const m = INTERN_MESSAGES
  const L = INTERN_LIMITS
  const e: InternErrors = {}

  if (!v.fullName) e.fullName = m.fullNameRequired
  else if (v.fullName.length < L.fullName.min) e.fullName = m.fullNameShort
  else if (v.fullName.length > L.fullName.max) e.fullName = m.fullNameLong

  if (!v.email) e.email = m.emailRequired
  else if (v.email.length > L.email.max || !EMAIL.test(v.email)) e.email = m.emailInvalid

  const digits = v.whatsapp.replace(/\D/g, '')
  if (!v.whatsapp) e.whatsapp = m.waRequired
  else if (!PHONE_CHARS.test(v.whatsapp) || digits.length < 9 || digits.length > 15) e.whatsapp = m.waInvalid

  if (!v.school) e.school = m.schoolRequired
  else if (v.school.length < L.school.min) e.school = m.schoolShort
  else if (v.school.length > L.school.max) e.school = m.schoolLong

  if (!v.interest) e.interest = m.interestRequired
  else if (!interests.includes(v.interest)) e.interest = m.interestInvalid

  if (v.portfolio && (v.portfolio.length > L.portfolio.max || !isUrl(v.portfolio))) e.portfolio = m.portfolioInvalid

  if (!v.reason) e.reason = m.reasonRequired
  else if (v.reason.length < L.reason.min) e.reason = m.reasonShort
  else if (v.reason.length > L.reason.max) e.reason = m.reasonLong

  return e
}

/** Cek file CV dari metadata (client & server). Isi file (tanda %PDF) dicek lagi di server. */
export function validateCv(file: { size: number; type: string; name: string } | null | undefined): string | undefined {
  if (!file || file.size === 0) return INTERN_MESSAGES.cvRequired
  const pdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!pdf) return INTERN_MESSAGES.cvType
  if (file.size > INTERN_LIMITS.cvBytes) return INTERN_MESSAGES.cvSize
  return undefined
}

/** Pendaftaran batch terbuka pada `today` (YYYY-MM-DD): dicentang, belum mulai, batas belum lewat. */
export function registrationOpenOn(b: { start: string; registrationOpen: boolean; deadline?: string | null }, today: string) {
  return Boolean(b.registrationOpen && b.deadline && today < b.start && today <= b.deadline)
}

export type InternState =
  | { status: 'idle' }
  | { status: 'ok'; at: number }
  | { status: 'error'; at: number; message: string; errors: InternErrors }
