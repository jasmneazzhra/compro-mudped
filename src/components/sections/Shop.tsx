'use client'

import { useRef } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { COIN_SPIN, DUSK_HILL } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Lead, PixelButton, SectionTitle, Tag } from '@/components/ui/pixel-ui'
import { CONSULT_FORM_ID, prefillConsultation } from '@/lib/consult-events'

export type PackageItem = {
  name: string
  level: string
  /** Latar band   band: string tombol, dan warna teks di atasnya (kontras AA). */
  band: string
  bandText: string
  summary: string
  price: string
  href: string
  rows: { label: string; value: string }[]
}

export type ShopContent = {
  tag: string
  title: string
  body: string
  sign: string
  unitLabel: string
  ctaLabel: string
  /** Tombol kedua: ke form konsultasi (Final) dengan jenis proyek terisi. */
  formCtaLabel: string
  packages: PackageItem[]
}

const COINS = [
  { pos: 'top-[14%] left-[3%]', scale: 6, float: 180, delay: '0s' },
  { pos: 'top-[46%] left-[1%]', scale: 4, float: -120, delay: '.4s' },
  { pos: 'top-[30%] right-[2%]', scale: 8, float: 260, delay: '.8s' },
  { pos: 'top-[72%] right-[8%]', scale: 5, float: -200, delay: '.2s' },
]

/** Level 3: Item shop. Koin berputar, papan SHOP berayun, kartu paket muncul (pop). */
export function Shop({ content }: { content: ShopContent }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  return (
    <section ref={ref} id="level-3" aria-labelledby="level-3-title" className="relative overflow-hidden bg-lv3-bg px-6 pt-24 pb-[120px] text-ink">
      {/* Langit senja */}
      <div aria-hidden="true" className="absolute inset-0 flex flex-col">
        <div className="flex-[2] bg-lv3-band-1" />
        <div className="flex-1 bg-lv3-band-2" />
        <div className="flex-[2] bg-lv3-bg" />
        <div className="flex-1 bg-lv3-band-4" />
      </div>

      <div data-float="80" aria-hidden="true" className="absolute right-[6%] bottom-0">
        <PixelSprite sprite={DUSK_HILL} scale={14} />
      </div>

      {/* Koin di belakang kartu; < 1024px tidak ada ruang di samping kartu, jadi disembunyikan. */}
      <div aria-hidden="true" className="absolute inset-0 max-lg:hidden">
        {COINS.map((c) => (
          <div key={c.pos} data-float={c.float} className={`absolute ${c.pos}`}>
            <PixelSprite sprite={COIN_SPIN} scale={c.scale} className="animate-spin-coin" style={{ animationDelay: c.delay }} />
          </div>
        ))}
      </div>

      {/* Papan SHOP */}
      <div aria-hidden="true" className="absolute top-0 right-[16%] flex origin-top animate-swing flex-col items-center max-md:hidden">
        <div className="flex gap-[72px]">
          <div className="h-16 w-1.5 bg-wood-dark" />
          <div className="h-16 w-1.5 bg-wood-dark" />
        </div>
        <div className="border-[6px] border-wood-dark bg-wood px-5 py-3.5 font-pixel text-lg text-wood-ink">{content.sign}</div>
      </div>

      <div className="relative mx-auto flex max-w-[1180px] flex-col gap-10">
        <div className="flex max-w-[680px] flex-col gap-4">
          <Tag className="bg-ink text-gold">{content.tag}</Tag>
          <SectionTitle id="level-3-title">{content.title}</SectionTitle>
          <Lead>{content.body}</Lead>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(290px,100%),1fr))] items-start gap-7">
          {content.packages.map((pk) => (
            <article key={pk.name} data-pop className="flex flex-col border-4 border-ink bg-paper shadow-px-lg shadow-ink">
              <div
                className="flex items-center justify-between gap-3 border-b-4 border-ink px-5 py-4"
                style={{ background: pk.band, color: pk.bandText }}
              >
                <h3 className="m-0 font-pixel text-[13px] leading-[1.4]">{pk.name}</h3>
                <span className="bg-ink px-2 py-1.5 font-pixel text-[10px] text-white">{pk.level}</span>
              </div>
              <div className="flex flex-col gap-4 p-5">
                <p className="m-0 text-[15px] leading-normal text-paper-text">{pk.summary}</p>
                <div className="flex flex-col gap-1.5">
                  <span className="font-pixel text-[clamp(16px,1.8vw,20px)] leading-[1.3]">{pk.price}</span>
                  <span className="text-sm text-paper-text">{content.unitLabel}</span>
                </div>
                <dl className="m-0 flex flex-col gap-2.5 border-t-[3px] border-dashed border-lv3-dash pt-4">
                  {pk.rows.map((r) => (
                    <div key={r.label} className="flex flex-col gap-0.5">
                      <dt className="text-xs font-bold tracking-[.04em] text-lv3-label uppercase">{r.label}</dt>
                      <dd className="m-0 text-[15px] leading-[1.45]">{r.value}</dd>
                    </div>
                  ))}
                </dl>
                {/* WhatsApp tetap jalur utama; nama paket juga diisikan ke form konsultasi. */}
                <PixelButton
                  href={pk.href}
                  target="_blank"
                  rel="noopener"
                  onClick={() => prefillConsultation(pk.name)}
                  className="text-center"
                  style={{ background: pk.band, color: pk.bandText }}
                >
                  {content.ctaLabel}
                </PixelButton>
                <a
                  href={`#${CONSULT_FORM_ID}`}
                  onClick={() => prefillConsultation(pk.name)}
                  className="-mt-1 flex min-h-11 items-center justify-center border-4 border-ink bg-paper px-4 py-2.5 text-center font-pixel text-[10px] leading-[1.4] text-ink no-underline hover:bg-white hover:text-ink"
                >
                  {content.formCtaLabel}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
