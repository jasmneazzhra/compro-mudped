'use client'

import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { submitConsultation } from '@/app/(frontend)/actions'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { Rubi } from '@/components/pixel/Rubi'
import { COIN_REWARD, burst } from '@/components/pixel/sprites/game'
import { CONSULT_FORM_ID, onConsultPrefill } from '@/lib/consult-events'
import {
  CONSULT_FIELDS,
  CONSULT_LIMITS,
  CONSULT_MESSAGES,
  HONEYPOT_FIELD,
  normalizeConsult,
  validateConsult,
  type ConsultErrors,
  type ConsultField,
  type ConsultState,
  type ConsultValues,
} from '@/lib/consultation'

export type ConsultFormContent = {
  title: string
  intro: string
  nameLabel: string
  namePlaceholder: string
  contactLabel: string
  contactPlaceholder: string
  typeLabel: string
  typePlaceholder: string
  budgetLabel: string
  optionalLabel: string
  budgetPlaceholder: string
  messageLabel: string
  messagePlaceholder: string
  submitLabel: string
  sendingLabel: string
  successTitle: string
  successBody: string
  againLabel: string
  /** Nama paket + opsi lain (mis. "Lainnya"); sama dengan daftar yang diterima server. */
  projectTypes: string[]
}

const EMPTY: ConsultValues = { name: '', contact: '', projectType: '', budget: '', message: '' }
const IDLE: ConsultState = { status: 'idle' }
const BURST = burst('#ffd23f', '#ff8fae')
const COINS = [
  { pos: '-left-10 top-6', delay: '.1s' },
  { pos: '-right-10 top-2', delay: '.3s' },
  { pos: '-right-4 top-16', delay: '.5s' },
]

const fieldId = (f: ConsultField) => `konsultasi-${f}`
const inputCls =
  'w-full border-4 bg-ink px-3.5 py-3 text-base text-white placeholder:text-ink-soft/70 aria-invalid:border-ruby-light'

/** Form konsultasi di section Final. Validasi client = validasi server (`src/lib/consultation.ts`). */
export function ConsultForm({ content }: { content: ConsultFormContent }) {
  const [state, formAction, pending] = useActionState(submitConsultation, IDLE)
  const [values, setValues] = useState<ConsultValues>(EMPTY)
  // Hasil validasi client terakhir, dan hasil server yang sudah "dibaca" (diganti input baru).
  const [clientErrors, setClientErrors] = useState<ConsultErrors>({})
  const [consumed, setConsumed] = useState<ConsultState>(IDLE)
  const [edited, setEdited] = useState<ReadonlySet<ConsultField>>(new Set())

  const successRef = useRef<HTMLHeadingElement>(null)
  const stateRef = useRef(state)
  const successShownRef = useRef(false)

  const fresh = state !== consumed
  const success = fresh && state.status === 'ok'
  const serverError = fresh && state.status === 'error' ? state : null
  const errors = serverError ? serverError.errors : clientErrors
  const summary = serverError ? serverError.message : Object.keys(clientErrors).length ? CONSULT_MESSAGES.summary : ''
  const errorOf = (f: ConsultField) => (edited.has(f) ? undefined : errors[f])

  useEffect(() => {
    stateRef.current = state
    successShownRef.current = success
  }, [state, success])

  // Kartu paket (Level 3) mengisi jenis proyek; kalau panel sukses tampil, kembali ke form.
  useEffect(
    () =>
      onConsultPrefill((projectType) => {
        setValues((v) => ({ ...(successShownRef.current ? EMPTY : v), projectType }))
        setEdited((s) => new Set(s).add('projectType'))
        setConsumed(stateRef.current)
      }),
    [],
  )

  // Fokus: ke judul sukses, atau ke field pertama yang ditolak server.
  useEffect(() => {
    if (state === IDLE) return
    if (state.status === 'ok') successRef.current?.focus()
    else if (state.status === 'error') {
      const first = CONSULT_FIELDS.find((f) => state.errors[f])
      if (first) document.getElementById(fieldId(first))?.focus()
    }
  }, [state])

  const set = (f: ConsultField) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }))
    setEdited((s) => (s.has(f) ? s : new Set(s).add(f)))
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const found = validateConsult(normalizeConsult(values), content.projectTypes)
    setClientErrors(found)
    setEdited(new Set())
    setConsumed(state)
    const first = CONSULT_FIELDS.find((f) => found[f])
    if (first) {
      e.preventDefault()
      document.getElementById(fieldId(first))?.focus()
    }
  }

  const again = () => {
    setValues(EMPTY)
    setClientErrors({})
    setConsumed(state)
    requestAnimationFrame(() => document.getElementById(fieldId('name'))?.focus())
  }

  const describedBy = (f: ConsultField, hint?: boolean) =>
    [hint && `${fieldId(f)}-hint`, errorOf(f) && `${fieldId(f)}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div id={CONSULT_FORM_ID} className="w-full border-4 border-final-line bg-final-card p-5 text-left shadow-px-md shadow-black md:p-7">
      <div className="mb-5 flex flex-col gap-2.5">
        <h3 className="m-0 font-pixel text-sm leading-[1.6] text-gold">{content.title}</h3>
        <p className="m-0 text-[15px] leading-relaxed text-ink-soft">{content.intro}</p>
      </div>

      {success ? (
        <div className="relative flex flex-col items-center gap-4 py-6 text-center">
          <div className="relative grid place-items-center">
            <PixelSprite sprite={BURST} scale={18} className="absolute animate-burst" />
            <PixelSprite sprite={BURST} scale={12} className="absolute animate-burst" style={{ animationDelay: '.6s' }} />
            {COINS.map((c) => (
              <PixelSprite key={c.pos} sprite={COIN_REWARD} scale={4} className={`absolute ${c.pos} animate-exp-up`} style={{ animationDelay: c.delay }} />
            ))}
            <div className="animate-pop-in">
              <div className="animate-wob">
                <Rubi size={96} />
              </div>
            </div>
          </div>
          <h4 ref={successRef} tabIndex={-1} className="m-0 animate-pop-in font-pixel text-[clamp(16px,2.4vw,22px)] leading-[1.5] text-gold [text-shadow:4px_4px_0_var(--color-ruby-hover)]">
            {content.successTitle}
          </h4>
          <p role="status" className="m-0 text-lg text-white">
            {content.successBody}
          </p>
          <button
            type="button"
            onClick={again}
            className="mt-2 min-h-11 cursor-pointer border-4 border-final-line bg-transparent px-4 py-3 font-pixel text-[11px] text-white hover:bg-final-line"
          >
            {content.againLabel}
          </button>
        </div>
      ) : (
        <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5" aria-busy={pending}>
          {/* Honeypot: tersembunyi dari pengunjung & pembaca layar; bot sering mengisinya. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="konsultasi-website">Website</label>
            <input id="konsultasi-website" name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field f="name" label={content.nameLabel} error={errorOf('name')}>
              <input
                id={fieldId('name')}
                name="name"
                type="text"
                autoComplete="name"
                maxLength={CONSULT_LIMITS.name.max}
                placeholder={content.namePlaceholder}
                value={values.name}
                onChange={set('name')}
                aria-required="true"
                aria-invalid={Boolean(errorOf('name'))}
                aria-describedby={describedBy('name')}
                className={`${inputCls} border-final-line`}
              />
            </Field>
            <Field f="contact" label={content.contactLabel} error={errorOf('contact')}>
              <input
                id={fieldId('contact')}
                name="contact"
                type="text"
                autoComplete="email"
                maxLength={CONSULT_LIMITS.contact.max}
                placeholder={content.contactPlaceholder}
                value={values.contact}
                onChange={set('contact')}
                aria-required="true"
                aria-invalid={Boolean(errorOf('contact'))}
                aria-describedby={describedBy('contact')}
                className={`${inputCls} border-final-line`}
              />
            </Field>
            <Field f="projectType" label={content.typeLabel} error={errorOf('projectType')}>
              <div className="relative">
                <select
                  id={fieldId('projectType')}
                  name="projectType"
                  value={values.projectType}
                  onChange={set('projectType')}
                  aria-required="true"
                  aria-invalid={Boolean(errorOf('projectType'))}
                  aria-describedby={describedBy('projectType')}
                  className={`${inputCls} cursor-pointer appearance-none border-final-line pr-10`}
                >
                  <option value="">{content.typePlaceholder}</option>
                  {content.projectTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 font-pixel text-[10px] text-gold">
                  ▼
                </span>
              </div>
            </Field>
            <Field f="budget" label={content.budgetLabel} optional={content.optionalLabel} error={errorOf('budget')}>
              <input
                id={fieldId('budget')}
                name="budget"
                type="text"
                maxLength={CONSULT_LIMITS.budget.max}
                placeholder={content.budgetPlaceholder}
                value={values.budget}
                onChange={set('budget')}
                aria-invalid={Boolean(errorOf('budget'))}
                aria-describedby={describedBy('budget', true)}
                className={`${inputCls} border-final-line`}
              />
            </Field>
          </div>

          <Field f="message" label={content.messageLabel} error={errorOf('message')}>
            <textarea
              id={fieldId('message')}
              name="message"
              rows={5}
              maxLength={CONSULT_LIMITS.message.max}
              placeholder={content.messagePlaceholder}
              value={values.message}
              onChange={set('message')}
              aria-required="true"
              aria-invalid={Boolean(errorOf('message'))}
              aria-describedby={describedBy('message')}
              className={`${inputCls} resize-y border-final-line leading-relaxed`}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 cursor-pointer border-0 bg-ruby-hover p-4 font-pixel text-[11px] leading-[1.3] text-white shadow-px-sm shadow-black hover:bg-ruby-dark disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? content.sendingLabel : content.submitLabel}
            </button>
            <p aria-live="polite" className="m-0 text-[15px] font-semibold text-ruby-light">
              {summary}
            </p>
          </div>
        </form>
      )}
    </div>
  )
}

function Field({ f, label, optional, error, children }: { f: ConsultField; label: string; optional?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId(f)} className="font-pixel text-[10px] leading-[1.6] text-white">
        {label}
        {optional && (
          <span id={`${fieldId(f)}-hint`} className="ml-2 font-sans text-[13px] text-ink-soft">
            {optional}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${fieldId(f)}-error`} className="m-0 text-sm font-semibold text-ruby-light">
          {error}
        </p>
      )}
    </div>
  )
}
