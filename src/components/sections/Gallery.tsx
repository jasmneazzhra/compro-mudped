'use client'

import { useRef } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { TROPHY } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Lead, SectionTitle, Tag } from '@/components/ui/pixel-ui'

export type PartnerItem = { name: string; initials: string; bg: string; fg: string; depth: number; logo?: string }

export type GalleryContent = {
  banner: string
  tag: string
  title: string
  body: string
  unlockedLabel: string
  partners: PartnerItem[]
}

const TWINKLES = [
  { pos: 'top-[18%] left-[8%]', size: 'size-1.5', color: 'bg-white', delay: '0s' },
  { pos: 'top-[40%] left-[92%]', size: 'size-1.5', color: 'bg-gold', delay: '.7s' },
  { pos: 'top-[70%] left-[4%]', size: 'size-1', color: 'bg-white', delay: '1.2s' },
  { pos: 'top-[85%] left-[60%]', size: 'size-1', color: 'bg-white', delay: '.3s' },
]

/** Level 4: Galeri / partner. Banner masuk dari kiri, judul zoom-in, kartu melayang dengan kedalaman berbeda. */
export function Gallery({ content }: { content: GalleryContent }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  return (
    <section ref={ref} id="level-4" aria-labelledby="level-4-title" className="relative overflow-hidden bg-lv4-bg pb-[120px] text-white">
      <div data-float="160" aria-hidden="true" className="absolute inset-0">
        {TWINKLES.map((t) => (
          <span key={t.pos} className={`absolute ${t.pos} ${t.size} ${t.color} animate-twinkle`} style={{ animationDelay: t.delay }} />
        ))}
      </div>

      <div
        data-sin="-100%"
        aria-hidden="true"
        className="relative overflow-hidden border-b-4 border-lv4-outline bg-gold px-6 py-[18px] text-center font-pixel text-[clamp(12px,1.6vw,18px)] whitespace-nowrap text-ink"
      >
        {content.banner}
      </div>

      <div className="relative mx-auto flex max-w-[1120px] flex-col gap-12 px-6 pt-20">
        <div className="flex max-w-[640px] flex-col gap-4">
          <Tag className="bg-gold text-ink">{content.tag}</Tag>
          <div data-zin className="origin-left">
            <SectionTitle id="level-4-title">{content.title}</SectionTitle>
          </div>
          <Lead className="text-lv4-text">{content.body}</Lead>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] items-start gap-7">
          {content.partners.map((pt) => (
            <div key={pt.name} data-float={pt.depth}>
              <article data-pop className="flex flex-col border-4 border-lv4-outline bg-paper text-ink shadow-px-lg shadow-lv4-outline">
                <div className="flex items-center gap-2.5 bg-lv4-outline px-4 py-3">
                  <PixelSprite sprite={TROPHY} scale={3} />
                  <span className="font-pixel text-[9px] text-gold">{content.unlockedLabel}</span>
                </div>
                <div
                  className="mx-4 mt-4 flex h-[120px] items-center justify-center border-4 border-lv4-outline"
                  style={{ background: pt.bg }}
                >
                  {pt.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- logo dari CMS (Cloudinary), ukuran bebas; nama sudah di judul kartu
                    <img src={pt.logo} alt="" loading="lazy" decoding="async" className="max-h-[88px] max-w-[80%] object-contain" />
                  ) : (
                    <span aria-hidden="true" className="font-pixel text-[26px] [text-shadow:3px_3px_0_var(--color-lv4-outline)]" style={{ color: pt.fg }}>
                      {pt.initials}
                    </span>
                  )}
                </div>
                <div className="px-4 pt-4 pb-5">
                  <h3 className="m-0 font-pixel text-[13px] leading-[1.6]">{pt.name}</h3>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
