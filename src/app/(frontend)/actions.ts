'use server'

import { randomUUID } from 'node:crypto'
import { getConsultProjectTypes, getPayloadClient, toJakartaDate } from '@/lib/content'
import { ipHash } from '@/lib/ip-hash'
import {
  CONSULT_FIELDS,
  CONSULT_MESSAGES,
  HONEYPOT_FIELD,
  RATE_LIMIT,
  normalizeConsult,
  validateConsult,
  type ConsultState,
} from '@/lib/consultation'
import {
  INTERN_FIELDS,
  INTERN_MESSAGES,
  INTERN_RATE_LIMIT,
  normalizeIntern,
  registrationOpenOn,
  validateCv,
  validateIntern,
  type InternErrors,
  type InternState,
} from '@/lib/internship'

/**
 * Form konsultasi (section Final). Urutan pemeriksaan:
 * honeypot → validasi (sama dengan client) → rate limit per IP → simpan ke "Konsultasi".
 */
export async function submitConsultation(_prev: ConsultState, formData: FormData): Promise<ConsultState> {
  const at = Date.now()

  // Bot yang mengisi honeypot mendapat "sukses" palsu: tidak disimpan, tidak diberi petunjuk.
  const trap = formData.get(HONEYPOT_FIELD)
  if (typeof trap === 'string' && trap.trim() !== '') return { status: 'ok', at }

  const values = normalizeConsult(Object.fromEntries(CONSULT_FIELDS.map((f) => [f, formData.get(f)])))

  try {
    const errors = validateConsult(values, await getConsultProjectTypes())
    if (Object.keys(errors).length) return { status: 'error', at, message: CONSULT_MESSAGES.summary, errors }

    const payload = await getPayloadClient()
    const hash = await ipHash()
    const since = new Date(at - RATE_LIMIT.windowMinutes * 60_000).toISOString()
    const { totalDocs } = await payload.count({
      collection: 'consultations',
      overrideAccess: true,
      where: { and: [{ ipHash: { equals: hash } }, { createdAt: { greater_than: since } }] },
    })
    if (totalDocs >= RATE_LIMIT.max) return { status: 'error', at, message: CONSULT_MESSAGES.rateLimited, errors: {} }

    await payload.create({
      collection: 'consultations',
      overrideAccess: true,
      data: { ...values, budget: values.budget || undefined, status: 'baru', ipHash: hash },
    })
    return { status: 'ok', at }
  } catch (err) {
    console.error('[konsultasi] gagal menyimpan', err)
    return { status: 'error', at, message: CONSULT_MESSAGES.serverError, errors: {} }
  }
}

/**
 * Form pendaftaran magang (Level 5). Urutan pemeriksaan:
 * honeypot → validasi teks + CV (sama dengan client) → isi file benar-benar PDF →
 * batch masih membuka pendaftaran (tanggal WIB) → rate limit per IP → email belum terdaftar
 * di batch itu → simpan CV (privat) lalu data pendaftar.
 */
export async function submitInternApplication(_prev: InternState, formData: FormData): Promise<InternState> {
  const at = Date.now()
  const fail = (message: string, errors: InternErrors = {}): InternState => ({ status: 'error', at, message, errors })

  const trap = formData.get(HONEYPOT_FIELD)
  if (typeof trap === 'string' && trap.trim() !== '') return { status: 'ok', at }

  const values = normalizeIntern(Object.fromEntries(INTERN_FIELDS.map((f) => [f, formData.get(f)])))
  const cvEntry = formData.get('cv')
  const cv = cvEntry instanceof File ? cvEntry : null
  const batchId = Number(formData.get('batch'))

  try {
    const payload = await getPayloadClient()
    const home = await payload.findGlobal({ slug: 'home', depth: 0 })
    const interests = (home.team.recruit.interests ?? []).map((i) => i.label)

    const errors = validateIntern(values, interests)
    const cvError = validateCv(cv)
    if (cvError) errors.cv = cvError
    if (formData.get('consent') !== 'on') errors.consent = INTERN_MESSAGES.consentRequired
    if (Object.keys(errors).length) return fail(INTERN_MESSAGES.summary, errors)

    const buffer = Buffer.from(await cv!.arrayBuffer())
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') return fail(INTERN_MESSAGES.summary, { cv: INTERN_MESSAGES.cvType })

    const today = toJakartaDate(new Date(at).toISOString())
    const batch = Number.isInteger(batchId) && batchId > 0
      ? await payload.findByID({ collection: 'intern-batches', id: batchId, depth: 0, disableErrors: true })
      : null
    const open =
      batch &&
      registrationOpenOn(
        {
          start: toJakartaDate(batch.startDate),
          registrationOpen: Boolean(batch.registrationOpen),
          deadline: batch.registrationDeadline ? toJakartaDate(batch.registrationDeadline) : null,
        },
        today,
      )
    if (!batch || !open) return fail(INTERN_MESSAGES.closed)

    const hash = await ipHash()
    const since = new Date(at - INTERN_RATE_LIMIT.windowMinutes * 60_000).toISOString()
    const recent = await payload.count({
      collection: 'intern-applicants',
      overrideAccess: true,
      where: { and: [{ ipHash: { equals: hash } }, { createdAt: { greater_than: since } }] },
    })
    if (recent.totalDocs >= INTERN_RATE_LIMIT.max) return fail(INTERN_MESSAGES.rateLimited)

    const dup = await payload.count({
      collection: 'intern-applicants',
      overrideAccess: true,
      where: { and: [{ email: { equals: values.email } }, { batch: { equals: batch.id } }] },
    })
    if (dup.totalDocs > 0) return fail(INTERN_MESSAGES.duplicate, { email: INTERN_MESSAGES.duplicate })

    // Nama file acak: tidak memuat nama pendaftar dan tidak bisa ditebak.
    let cvDoc
    try {
      cvDoc = await payload.create({
        collection: 'intern-cvs',
        overrideAccess: true,
        data: {},
        file: { data: buffer, mimetype: 'application/pdf', name: `cv-${randomUUID()}.pdf`, size: buffer.length },
      })
    } catch (err) {
      // Payload memeriksa struktur file; PDF rusak/palsu ditolak sebagai ValidationError.
      if (err instanceof Error && err.name === 'ValidationError') return fail(INTERN_MESSAGES.summary, { cv: INTERN_MESSAGES.cvType })
      throw err
    }
    try {
      await payload.create({
        collection: 'intern-applicants',
        overrideAccess: true,
        data: {
          ...values,
          portfolio: values.portfolio || undefined,
          batch: batch.id,
          cv: cvDoc.id,
          status: 'baru',
          consentAt: new Date(at).toISOString(),
          ipHash: hash,
        },
      })
    } catch (err) {
      await payload.delete({ collection: 'intern-cvs', id: cvDoc.id, overrideAccess: true }).catch(() => {})
      throw err
    }
    return { status: 'ok', at }
  } catch (err) {
    console.error('[magang] gagal menyimpan pendaftaran', err)
    return fail(INTERN_MESSAGES.serverError)
  }
}
