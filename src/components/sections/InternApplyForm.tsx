'use client'

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { submitInternApplication } from '@/app/(frontend)/actions'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { Rubi } from '@/components/pixel/Rubi'
import { COIN_REWARD, burst } from '@/components/pixel/sprites/game'
import { HONEYPOT_FIELD } from '@/lib/consultation'
import {
  INTERN_LIMITS,
  INTERN_MESSAGES,
  normalizeIntern,
  validateCv,
  validateIntern,
  type InternErrors,
  type InternField,
  type InternState,
  type InternTextField,
  type InternValues,
} from '@/lib/internship'

export type RecruitContent = {
  tag: string
  title: string
  body: string
  startLabel: string
  deadlineLabel: string
  applyLabel: string
  closeLabel: string
  fullNameLabel: string
  emailLabel: string
  waLabel: string
  waPlaceholder: string
  schoolLabel: string
  interestLabel: string
  interestPlaceholder: string
  interests: string[]
  portfolioLabel: string
  portfolioPlaceholder: string
  optionalLabel: string
  cvLabel: string
  cvHint: string
  reasonLabel: string
  reasonPlaceholder: string
  consentText: string
  submitLabel: string
  sendingLabel: string
  successTitle: string
  successBody: string
}

const EMPTY: InternValues = { fullName: '', email: '', whatsapp: '', school: '', interest: '', portfolio: '', reason: '' }
const IDLE: InternState = { status: 'idle' }
const ORDER: InternField[] = ['fullName', 'email', 'whatsapp', 'school', 'interest', 'portfolio', 'cv', 'reason', 'consent']
const BURST = burst('#8ef0a5', '#ffd23f')

const inputCls =
  'w-full border-4 border-lv5-outline bg-ink px-3.5 py-3 text-base text-white placeholder:text-ink-soft/70 aria-invalid:border-ruby-light'

/** Form pendaftaran satu batch (di dalam kartu "Daftar Batch Berikutnya", Level 5). */
export function InternApplyForm({ content, batchId, idPrefix }: { content: RecruitContent; batchId: string; idPrefix: string }) {
  const [state, dispatch, pending] = useActionState(submitInternApplication, IDLE)
  const [values, setValues] = useState<InternValues>(EMPTY)
  const [consent, setConsent] = useState(false)
  const [clientErrors, setClientErrors] = useState<InternErrors>({})
  const [consumed, setConsumed] = useState<InternState>(IDLE)
  const [edited, setEdited] = useState<ReadonlySet<InternField>>(new Set())
  const successRef = useRef<HTMLHeadingElement>(null)

  const id = (f: InternField) => `${idPrefix}-${f}`
  const fresh = state !== consumed
  const success = fresh && state.status === 'ok'
  const serverError = fresh && state.status === 'error' ? state : null
  const errors = serverError ? serverError.errors : clientErrors
  const summary = serverError ? serverError.message : Object.keys(clientErrors).length ? INTERN_MESSAGES.summary : ''
  const errorOf = (f: InternField) => (edited.has(f) ? undefined : errors[f])

  useEffect(() => {
    if (state.status === 'ok') successRef.current?.focus()
    else if (state.status === 'error') {
      const first = ORDER.find((f) => state.errors[f])
      if (first) document.getElementById(`${idPrefix}-${first}`)?.focus()
    }
  }, [state, idPrefix])

  const touch = (f: InternField) => setEdited((s) => (s.has(f) ? s : new Set(s).add(f)))
  const set = (f: InternTextField) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }))
    touch(f)
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Kirim manual (bukan `action`) supaya form tidak di-reset: CV tetap terpilih kalau ada error.
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const file = fd.get('cv')
    const found = validateIntern(normalizeIntern(values), content.interests)
    const cvError = validateCv(file instanceof File ? file : null)
    if (cvError) found.cv = cvError
    if (!consent) found.consent = INTERN_MESSAGES.consentRequired
    setClientErrors(found)
    setEdited(new Set())
    setConsumed(state)
    const first = ORDER.find((f) => found[f])
    if (first) {
      document.getElementById(id(first))?.focus()
      return
    }
    startTransition(() => dispatch(fd))
  }

  const describedBy = (f: InternField, extra?: string) => [extra, errorOf(f) && `${id(f)}-error`].filter(Boolean).join(' ') || undefined

  if (success) {
    return (
      <div className="relative flex flex-col items-center gap-4 py-6 text-center">
        <div aria-hidden="true" className="relative grid place-items-center">
          <PixelSprite sprite={BURST} scale={18} className="absolute animate-burst" />
          <PixelSprite sprite={COIN_REWARD} scale={4} className="absolute -top-2 -left-10 animate-exp-up" style={{ animationDelay: '.15s' }} />
          <PixelSprite sprite={COIN_REWARD} scale={4} className="absolute -right-10 top-4 animate-exp-up" style={{ animationDelay: '.4s' }} />
          <div className="animate-pop-in">
            <div className="animate-wob">
              <Rubi size={96} />
            </div>
          </div>
        </div>
        <h4 ref={successRef} tabIndex={-1} className="m-0 animate-pop-in font-pixel text-[clamp(15px,2.2vw,20px)] leading-[1.5] text-exp [text-shadow:4px_4px_0_var(--color-ink-shadow)]">
          {content.successTitle}
        </h4>
        <p role="status" className="m-0 text-lg text-white">
          {content.successBody}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate encType="multipart/form-data" className="flex flex-col gap-5" aria-busy={pending}>
      <input type="hidden" name="batch" value={batchId} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field id={id('fullName')} label={content.fullNameLabel} error={errorOf('fullName')}>
          <input id={id('fullName')} name="fullName" type="text" autoComplete="name" maxLength={INTERN_LIMITS.fullName.max} value={values.fullName} onChange={set('fullName')} aria-required="true" aria-invalid={Boolean(errorOf('fullName'))} aria-describedby={describedBy('fullName')} className={inputCls} />
        </Field>
        <Field id={id('email')} label={content.emailLabel} error={errorOf('email')}>
          <input id={id('email')} name="email" type="email" autoComplete="email" maxLength={INTERN_LIMITS.email.max} value={values.email} onChange={set('email')} aria-required="true" aria-invalid={Boolean(errorOf('email'))} aria-describedby={describedBy('email')} className={inputCls} />
        </Field>
        <Field id={id('whatsapp')} label={content.waLabel} error={errorOf('whatsapp')}>
          <input id={id('whatsapp')} name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder={content.waPlaceholder} value={values.whatsapp} onChange={set('whatsapp')} aria-required="true" aria-invalid={Boolean(errorOf('whatsapp'))} aria-describedby={describedBy('whatsapp')} className={inputCls} />
        </Field>
        <Field id={id('school')} label={content.schoolLabel} error={errorOf('school')}>
          <input id={id('school')} name="school" type="text" autoComplete="organization" maxLength={INTERN_LIMITS.school.max} value={values.school} onChange={set('school')} aria-required="true" aria-invalid={Boolean(errorOf('school'))} aria-describedby={describedBy('school')} className={inputCls} />
        </Field>
        <Field id={id('interest')} label={content.interestLabel} error={errorOf('interest')}>
          <div className="relative">
            <select id={id('interest')} name="interest" value={values.interest} onChange={set('interest')} aria-required="true" aria-invalid={Boolean(errorOf('interest'))} aria-describedby={describedBy('interest')} className={`${inputCls} cursor-pointer appearance-none pr-10`}>
              <option value="">{content.interestPlaceholder}</option>
              {content.interests.map((t) => (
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
        <Field id={id('portfolio')} label={content.portfolioLabel} optional={content.optionalLabel} error={errorOf('portfolio')}>
          <input id={id('portfolio')} name="portfolio" type="url" inputMode="url" maxLength={INTERN_LIMITS.portfolio.max} placeholder={content.portfolioPlaceholder} value={values.portfolio} onChange={set('portfolio')} aria-invalid={Boolean(errorOf('portfolio'))} aria-describedby={describedBy('portfolio', `${id('portfolio')}-hint`)} className={inputCls} />
        </Field>
      </div>

      <Field id={id('cv')} label={content.cvLabel} hint={content.cvHint} error={errorOf('cv')}>
        <input
          id={id('cv')}
          name="cv"
          type="file"
          accept="application/pdf,.pdf"
          onChange={() => touch('cv')}
          aria-required="true"
          aria-invalid={Boolean(errorOf('cv'))}
          aria-describedby={describedBy('cv', `${id('cv')}-hint`)}
          className="w-full cursor-pointer border-4 border-dashed border-lv5-outline bg-ink p-2 text-sm text-ink-soft aria-invalid:border-ruby-light file:mr-4 file:min-h-11 file:cursor-pointer file:border-0 file:bg-gold file:px-4 file:font-pixel file:text-[10px] file:text-ink hover:file:brightness-95"
        />
      </Field>

      <Field id={id('reason')} label={content.reasonLabel} error={errorOf('reason')}>
        <textarea id={id('reason')} name="reason" rows={4} maxLength={INTERN_LIMITS.reason.max} placeholder={content.reasonPlaceholder} value={values.reason} onChange={set('reason')} aria-required="true" aria-invalid={Boolean(errorOf('reason'))} aria-describedby={describedBy('reason')} className={`${inputCls} resize-y leading-relaxed`} />
      </Field>

      <div className="flex flex-col gap-2">
        <label htmlFor={id('consent')} className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px] leading-normal text-lv5-muted">
          <input
            id={id('consent')}
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked)
              touch('consent')
            }}
            aria-required="true"
            aria-invalid={Boolean(errorOf('consent'))}
            aria-describedby={describedBy('consent')}
            className="mt-0.5 size-6 flex-none cursor-pointer appearance-none border-4 border-lv5-outline bg-ink checked:bg-exp aria-invalid:border-ruby-light checked:[background-image:linear-gradient(var(--color-ink),var(--color-ink))] checked:bg-[length:8px_8px] checked:bg-center checked:bg-no-repeat"
          />
          <span>{content.consentText}</span>
        </label>
        {errorOf('consent') && (
          <p id={`${id('consent')}-error`} className="m-0 text-sm font-semibold text-ruby-light">
            {errorOf('consent')}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 cursor-pointer border-0 bg-ruby-hover p-4 font-pixel text-[11px] leading-[1.3] text-white shadow-px-sm shadow-lv5-outline hover:bg-ruby-dark disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? content.sendingLabel : content.submitLabel}
        </button>
        <p aria-live="polite" className="m-0 text-[15px] font-semibold text-ruby-light">
          {summary}
        </p>
      </div>
    </form>
  )
}

function Field({ id, label, optional, hint, error, children }: { id: string; label: string; optional?: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-pixel text-[10px] leading-[1.6] text-white">
        {label}
        {optional && (
          <span id={`${id}-hint`} className="ml-2 font-sans text-[13px] text-lv5-muted">
            {optional}
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="m-0 text-[13px] text-lv5-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="m-0 text-sm font-semibold text-ruby-light">
          {error}
        </p>
      )}
    </div>
  )
}

