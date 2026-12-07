'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { BIRD, island } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Lead, SectionTitle, Tag } from '@/components/ui/pixel-ui'

export type IslandItem = { title: string; desc: string; flag: string; dark: string; items: string[] }

export type IslandsContent = {
  tag: string
  title: string
  body: string
  networksLabel: string
  networks: string[]
  worldPrefix: string
  islands: IslandItem[]
}

/** Jarak scroll selama section di-pin (px). Referensi: tinggi section 2900 − panel 680. */
const PIN_DISTANCE = 2220

function headerHeight() {
  return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 0
}

/**
 * Level 2: Layanan. Section di-pin, lalu pulau-pulau bergeser horizontal mengikuti scroll.
 * Burung dan air bergeser dengan kecepatan berbeda (parallax), Rubi di rakit tetap di kiri.
 * Mobile / reduced-motion: tanpa pin, pulau tersusun vertikal.
 */
export function Islands({ content }: { content: IslandsContent }) {
  const ref = useRef<HTMLElement>(null)

  useScrollFx(ref, (root, { desktop }) => {
    if (!desktop) return
    const q = gsap.utils.selector(root)
    const panel = q('[data-pin]')[0] as HTMLElement
    const track = q('[data-track]')[0] as HTMLElement

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: panel,
        pin: true,
        start: () => `top ${headerHeight()}`,
        end: `+=${PIN_DISTANCE}`,
        scrub: true,
        invalidateOnRefresh: true,
        // Pin lewat transform (bukan position: fixed): tanpa layout shift (CLS) saat pin mulai/selesai.
        // Aman karena Lenis menggerakkan scroll dan memanggil ScrollTrigger.update di frame yang sama.
        pinType: 'transform',
      },
    })
    tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth), ease: 'none', snap: 'x' }, 0)
      .to(q('[data-birds]'), { x: () => -0.3 * window.innerWidth, ease: 'none', snap: 'x' }, 0)
      .to(q('[data-water]'), { x: () => -1.5 * window.innerWidth, ease: 'none', snap: 'x' }, 0)
  })

  return (
    <section ref={ref} id="level-2" aria-labelledby="level-2-title" className="relative bg-lv2-bg">
      <div
        data-pin
        className="relative overflow-hidden bg-lv2-bg pb-16 pin:h-[max(600px,calc(100svh-var(--header-h,72px)))] pin:pb-0"
      >
        {/* Riak air (hanya layout pin; di layout vertikal menimpa teks) */}
        <div aria-hidden="true" className="absolute inset-0 hidden pin:block">
          <div className="absolute top-[250px] left-[14%] h-1.5 w-12 bg-lv2-ripple" />
          <div className="absolute top-[280px] left-[58%] h-1.5 w-[72px] bg-lv2-ripple" />
          <div className="absolute top-[330px] left-[32%] h-1.5 w-10 bg-lv2-ripple" />
          <div className="absolute top-[230px] left-[82%] h-1.5 w-14 bg-lv2-ripple" />
        </div>

        {/* Judul */}
        <div className="relative z-[2] flex max-w-[720px] flex-col gap-3 px-6 pt-24 pin:absolute pin:top-7 pin:right-6 pin:left-6 pin:px-0 pin:pt-0">
          <Tag className="bg-gold text-ink">{content.tag}</Tag>
          <SectionTitle id="level-2-title" className="text-white">
            {content.title}
          </SectionTitle>
          <Lead className="text-[17px] text-lv2-text">{content.body}</Lead>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-[9px] text-lv2-text">{content.networksLabel}</span>
            {content.networks.map((n) => (
              <span key={n} className="border-[3px] border-ink-shadow bg-white px-2 py-1.5 font-pixel text-[9px] text-ink">
                {n}
              </span>
            ))}
          </div>
        </div>

        {/* Lintasan pulau */}
        <div
          data-track
          className="relative flex flex-col items-center gap-12 px-6 pt-12 pin:absolute pin:bottom-9 pin:left-0 pin:w-max pin:flex-row pin:items-end pin:gap-16 pin:pt-0 pin:pr-[10vw] pin:pl-[30vw]"
        >
          {content.islands.map((isl, i) => (
            <article key={isl.title} className="flex w-[330px] max-w-[86vw] flex-col items-center">
              <PixelSprite sprite={island(isl.flag)} scale={10} />
              <div className="box-border flex w-full flex-col gap-2.5 border-4 border-ink-shadow bg-paper p-[18px] text-ink shadow-px-md">
                <p className="m-0 font-pixel text-[10px]" style={{ color: isl.dark }}>
                  {content.worldPrefix}
                  {i + 1}
                </p>
                <h3 className="m-0 font-pixel text-sm leading-normal">{isl.title}</h3>
                <p className="m-0 text-[15px] leading-[1.55] text-paper-text">{isl.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {isl.items.map((it) => (
                    <span key={it} className="border-2 border-ink-shadow bg-white px-2.5 py-1.5 text-[13px] font-semibold">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Burung */}
        <div data-birds aria-hidden="true" className="absolute top-[210px] left-[46%] z-[1] hidden gap-[220px] pin:flex">
          <PixelSprite sprite={BIRD} scale={8} />
          <PixelSprite sprite={BIRD} scale={6} className="mt-[30px]" />
          <PixelSprite sprite={BIRD} scale={8} />
        </div>

        {/* Air */}
        <div
          data-water
          aria-hidden="true"
          className="absolute bottom-0 left-0 z-[4] h-[26px] w-full border-t-4 border-lv2-foam bg-[repeating-linear-gradient(90deg,var(--color-lv2-water)_0_48px,var(--color-lv2-water-2)_48px_96px)] pin:w-[320vw]"
        />

        {/* Rubi di rakit */}
        <div className="absolute bottom-[60px] left-[4%] z-[3] hidden flex-col items-center pin:flex">
          <div className="animate-bob">
            <RubiTrigger size={112} />
          </div>
          <div className="h-[18px] w-[150px] border-4 border-wood-dark bg-raft" />
        </div>
      </div>
    </section>
  )
}
