'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { avatar } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Lead, SectionTitle, Tag } from '@/components/ui/pixel-ui'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { registrationOpenOn } from '@/lib/internship'
import { InternApplyForm, type RecruitContent } from './InternApplyForm'

export type Member = {
  name: string
  role?: string
  hair?: string
  shirt?: string
  /** Latar export type Member = { name: string; role?: string; hair?: string; shirt?: string; photo?: string } teks label peran (kontras AA); default: warna baju + teks ink. */
  roleBg?: string
  roleText?: string
  photo?: string
}
export type Batch = {
  id: string
  name: string
  start: string
  end: string
  members: Member[]
  /** Ada kalau admin mencentang "Pendaftaran dibuka". */
  registration?: { deadline: string }
}
type BatchStatus = 'now' | 'past' | 'next'

export type TeamContent = {
  tag: string
  title: string
  body: string
  bgWords: [string, string]
  leadLabel: string
  leads: Member[]
  guildTitle: string
  guildGroupLabel: string
  batches: Batch[]
  status: Record<BatchStatus, { badge: string; member: string }>
  recruit: RecruitContent
}

const HAIRS = ['#1b1f3b', '#5c3a1a', '#3b2a1a', '#7a4c22']
const SHIRTS = ['#e8335f', '#22b8a7', '#7c5cff', '#ff8a3d', '#2b59c3', '#ffd23f', '#8ef0a5', '#ff8fae']
const STATUS_COLOR: Record<BatchStatus, string> = { now: '#8ef0a5', past: '#ffb27a', next: '#9fb3ff' }

function isoToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Tanggal tidak perlu dipantau terus; cukup dibaca saat render di browser. */
const subscribeNever = () => () => {}

function statusOf(b: Batch, today: string): BatchStatus {
  if (today < b.start) return 'next'
  if (today > b.end) return 'past'
  return 'now'
}

function fmtDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Foto (kalau ada) ditampilkan pixelated di bingkai; kalau tidak, avatar pixel. */
function Portrait({ m, i, px }: { m: Member; i: number; px: number }) {
  const size = px * 8
  if (m.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- foto dari CMS (Cloudinary)
      <img src={m.photo} alt="" loading="lazy" decoding="async" width={size} height={size} className="block bg-lv5-avatar object-cover [image-rendering:pixelated]" style={{ width: size, height: size }} />
    )
  }
  return (
    <PixelSprite
      sprite={avatar(m.hair ?? HAIRS[i % HAIRS.length], m.shirt ?? SHIRTS[i % SHIRTS.length])}
      scale={px}
      className="bg-lv5-avatar"
    />
  )
}

/**
 * Level 5: Tim. Kartu lead masuk dari kiri/kanan, kartu magang muncul (pop).
 * Batch default = yang sedang berjalan hari ini (dihitung di browser).
 */
export function Team({ content, serverToday }: { content: TeamContent; serverToday: string }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  // Hydration memakai tanggal server (sama dengan HTML), lalu otomatis tanggal browser.
  const today = useSyncExternalStore(subscribeNever, isoToday, () => serverToday)

  const batches = content.batches.map((b) => ({ ...b, st: statusOf(b, today) }))
  const current =
    batches.find((b) => b.st === 'now') ?? batches.filter((b) => b.st === 'past').at(-1) ?? batches[0]
  const [picked, setPicked] = useState<string | null>(null)
  const sel = batches.find((b) => b.id === picked) ?? current
  // Kartu pendaftaran: batch Segera yang dibuka dan batasnya belum lewat (server memeriksa ulang).
  const openBatches = batches.filter(
    (b) => b.registration && registrationOpenOn({ start: b.start, registrationOpen: true, deadline: b.registration.deadline }, today),
  )
  const [applying, setApplying] = useState<string | null>(null)
  const r = content.recruit

  return (
    <section ref={ref} id="level-5" aria-labelledby="level-5-title" className="relative overflow-hidden bg-lv5-bg px-6 pt-24 pb-[120px] text-lv1-text">
      <div data-float="180" aria-hidden="true" className="absolute top-[60px] right-[3%] font-pixel text-[clamp(48px,9vw,120px)] whitespace-nowrap text-lv5-bg-text">
        {content.bgWords[0]}
      </div>
      <div data-float="-120" aria-hidden="true" className="absolute bottom-[120px] left-[2%] font-pixel text-[clamp(32px,6vw,80px)] whitespace-nowrap text-lv5-bg-text">
        {content.bgWords[1]}
      </div>

      <div className="relative mx-auto flex max-w-[1120px] flex-col gap-10">
        <div className="flex max-w-[720px] flex-col gap-4">
          <Tag className="bg-exp text-ink">{content.tag}</Tag>
          <SectionTitle id="level-5-title">{content.title}</SectionTitle>
          <Lead className="text-lv5-muted">{content.body}</Lead>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-6">
          {content.leads.map((ld, i) => (
            <article
              key={ld.name}
              data-sin={i % 2 === 0 ? '-260' : '260'}
              className="group flex items-center gap-5 border-4 border-lv5-outline bg-lv5-card p-6 shadow-px-md shadow-lv5-outline"
            >
              <div className="flex-none group-hover:animate-[bob_.5s_steps(2)_infinite]">
                <Portrait m={ld} i={i} px={12} />
              </div>
              <div className="flex flex-col gap-2.5">
                <span className="font-pixel text-[9px] text-exp">{content.leadLabel}</span>
                <h3 className="m-0 font-pixel text-lg">{ld.name}</h3>
                <span className="self-start px-2.5 py-1.5 text-sm font-bold text-ink" style={{ background: ld.roleBg ?? SHIRTS[i % SHIRTS.length], color: ld.roleText }}>
                  {ld.role}
                </span>
              </div>
            </article>
          ))}
        </div>

        {sel && (
        <div className="flex flex-col gap-5">
          <h3 className="m-0 font-pixel text-sm leading-[1.6] text-gold">{content.guildTitle}</h3>
          <div role="group" aria-label={content.guildGroupLabel} className="flex flex-wrap gap-2.5">
            {batches.map((b) => {
              const on = b.id === sel.id
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked(b.id)}
                  className={`flex min-h-11 cursor-pointer flex-col items-start gap-1.5 border-4 border-lv5-outline px-4 py-3.5 text-left font-pixel text-[11px] text-ink ${on ? 'bg-gold' : 'bg-ink-soft'}`}
                >
                  <span>{b.name}</span>
                  <span className="text-[8px]">{content.status[b.st].badge}</span>
                </button>
              )
            })}
          </div>
          <p className="m-0 text-[15px] text-lv5-muted" aria-live="polite">
            <strong className="text-white">{sel.name}</strong> · {fmtDate(sel.start)} – {fmtDate(sel.end)} ·{' '}
            <span className="font-bold" style={{ color: STATUS_COLOR[sel.st] }}>
              {content.status[sel.st].badge}
            </span>
          </p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-4">
            {sel.members.map((m, i) => (
              <article
                key={`${sel.id}-${i}`}
                data-pop
                className="group flex flex-col items-center gap-2.5 border-4 border-lv5-outline bg-lv5-card px-2.5 py-4 shadow-px-sm shadow-lv5-outline"
              >
                <div className="group-hover:animate-[bob_.5s_steps(2)_infinite]">
                  <Portrait m={m} i={i} px={7} />
                </div>
                <span className="font-pixel text-[11px]">{m.name}</span>
                <span className="text-xs text-lv5-muted">{content.status[sel.st].member}</span>
              </article>
            ))}
          </div>
        </div>
        )}

        {openBatches.map((b) => {
          const open = applying === b.id
          const formId = `daftar-${b.id}-form`
          return (
            <article
              key={`daftar-${b.id}`}
              aria-labelledby={`daftar-${b.id}-title`}
              className="border-4 border-lv5-outline bg-lv5-card shadow-px-md shadow-lv5-outline"
            >
              <div className="flex flex-wrap items-center gap-5 p-5 md:flex-nowrap md:p-6">
                <div className="flex-none animate-bob max-md:hidden">
                  <RubiTrigger size={64} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 max-md:basis-full">
                  <Tag className="bg-exp text-ink">{r.tag}</Tag>
                  <h3 id={`daftar-${b.id}-title`} className="m-0 font-pixel text-[clamp(13px,1.6vw,16px)] leading-[1.6] text-gold">
                    {r.title} · {b.name}
                  </h3>
                  <p className="m-0 text-[15px] leading-relaxed text-lv5-muted">{r.body}</p>
                  <dl className="m-0 flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
                    <div className="flex gap-2">
                      <dt className="text-lv5-muted">{r.startLabel}</dt>
                      <dd className="m-0 font-bold text-white">{fmtDate(b.start)}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-lv5-muted">{r.deadlineLabel}</dt>
                      <dd className="m-0 font-bold text-exp">{fmtDate(b.registration!.deadline)}</dd>
                    </div>
                  </dl>
                </div>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={formId}
                  onClick={() => setApplying(open ? null : b.id)}
                  className={`min-h-11 flex-none cursor-pointer border-4 border-lv5-outline p-4 max-md:w-full font-pixel text-[11px] text-ink shadow-px-sm shadow-lv5-outline ${open ? 'bg-ink-soft' : 'bg-gold hover:brightness-95'}`}
                >
                  {open ? r.closeLabel : r.applyLabel}
                </button>
              </div>
              {open && (
                <div id={formId} className="border-t-4 border-lv5-outline p-5 md:p-6">
                  <InternApplyForm content={r} batchId={b.id} idPrefix={`daftar-${b.id}`} />
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
