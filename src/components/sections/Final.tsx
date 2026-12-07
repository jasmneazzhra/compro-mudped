'use client'

import { useRef } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { Rubi } from '@/components/pixel/Rubi'
import { burst } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { PixelButton, Tag } from '@/components/ui/pixel-ui'
import { ConsultForm, type ConsultFormContent } from './ConsultForm'

export type FinalContent = {
  gameClear: string
  tag: string
  title: string
  body: string
  waCta: { label: string; href: string }
  phoneCta: { label: string; href: string }
  info: { label: string; value: string }[]
  footerNav: { label: string; href: string }[]
  copyright: string
  form: ConsultFormContent
}

const TWINKLES = [
  { pos: 'top-[50px] left-[20%]', size: 'size-1.5', color: 'bg-white', delay: '0s' },
  { pos: 'top-[110px] left-[70%]', size: 'size-1.5', color: 'bg-white', delay: '1s' },
  { pos: 'top-[200px] left-[88%]', size: 'size-1', color: 'bg-gold', delay: '.5s' },
  { pos: 'top-[260px] left-[8%]', size: 'size-1', color: 'bg-white', delay: '1.6s' },
  { pos: 'top-[30px] left-[48%]', size: 'size-1', color: 'bg-white', delay: '.2s' },
]

const BURSTS = [
  { sprite: burst('#ffd23f', '#ff8fae'), scale: 13, pos: 'top-[60px] left-[10%]', delay: '0s' },
  { sprite: burst('#8ef0a5', '#7c9cff'), scale: 18, pos: 'top-5 right-[12%]', delay: '.7s' },
  { sprite: burst('#ff8a3d', '#ffd23f'), scale: 11, pos: 'top-[280px] left-[24%]', delay: '1.3s' },
]

/** Final: "GAME CLEAR!", ajakan kontak, info perusahaan, footer tanah. */
export function Final({ content }: { content: FinalContent }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  return (
    <section ref={ref} id="mulai" aria-labelledby="mulai-title" className="relative overflow-hidden bg-final-bg px-6 pt-[110px] text-center text-white">
      <div aria-hidden="true" className="absolute inset-0">
        {TWINKLES.map((t) => (
          <span key={t.pos} className={`absolute ${t.pos} ${t.size} ${t.color} animate-twinkle`} style={{ animationDelay: t.delay }} />
        ))}
        {BURSTS.map((b) => (
          // Mobile: kembang api menimpa judul, disembunyikan.
          <PixelSprite key={b.pos} sprite={b.sprite} scale={b.scale} className={`absolute ${b.pos} animate-burst max-md:hidden`} style={{ animationDelay: b.delay }} />
        ))}
      </div>

      <div className="relative mx-auto flex max-w-[900px] flex-col items-center gap-[22px]">
        <p data-zin aria-hidden="true" className="m-0 mb-2 font-pixel text-[clamp(28px,6vw,72px)] text-gold [text-shadow:6px_6px_0_var(--color-ruby)]">
          {content.gameClear}
        </p>
        <Tag className="self-center! bg-ruby-hover text-white">{content.tag}</Tag>
        <h2 id="mulai-title" className="m-0 font-pixel text-[clamp(24px,4vw,48px)] leading-[1.35]">
          {content.title}
        </h2>
        <p className="m-0 max-w-[560px] text-lg leading-relaxed text-ink-soft">{content.body}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <PixelButton variant="start" href={content.waCta.href} target="_blank" rel="noopener" className="bg-ruby-hover shadow-black!">
            {content.waCta.label}
          </PixelButton>
          <PixelButton href={content.phoneCta.href} className="bg-hero-blue">
            {content.phoneCta.label}
          </PixelButton>
        </div>
        <div className="mt-4 grid w-full grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 text-left">
          {content.info.map((it) => (
            <div key={it.label} className="flex flex-col gap-2 border-4 border-final-line bg-final-card p-[18px]">
              <span className="font-pixel text-[10px] text-gold">{it.label}</span>
              <span className="text-[15px] leading-normal">{it.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 w-full">
          <ConsultForm content={content.form} />
        </div>
      </div>

      <div className="relative -mx-6 mt-14 flex flex-col items-center">
        <div className="animate-bob">
          <Rubi size={208} label="Rubi, maskot Mudapedia" />
        </div>
        <div aria-hidden="true" className="h-3.5 w-full border-t-[6px] border-final-grass-edge bg-final-grass" />
        <footer className="box-border flex w-full flex-col items-center gap-3.5 bg-[repeating-conic-gradient(var(--color-final-dirt)_0_25%,var(--color-final-dirt-dark)_0_50%)] bg-[length:32px_32px] px-6 py-7">
          <nav aria-label="Tautan perusahaan" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {content.footerNav.map((l) => (
              <a key={l.href} href={l.href} className="px-1 py-3 text-sm text-final-link">
                {l.label}
              </a>
            ))}
          </nav>
          <p className="m-0 text-sm text-final-copy">{content.copyright}</p>
        </footer>
      </div>
    </section>
  )
}
