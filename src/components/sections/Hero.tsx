'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { RubiChatter } from '@/components/rubi/RubiChatter'
import { CLOUD, HILLS, MOUNTAINS, SUN, terrainBackground } from '@/components/pixel/sprites/scenery'

gsap.registerPlugin(ScrollTrigger)

export type HeroContent = {
  tag: string
  title: string
  body: string
  start: { label: string; href: string }
  bubble: string
  sign: string
}

/** Rentang scroll halaman (px) untuk parallax hero, sama seperti referensi. */
const SCROLL_RANGE = 800

/**
 * Level 0: Hero.
 * - [data-scroll="d"]: turun d px selama scroll 0–800px (makin besar = makin lambat terlihat).
 * - [data-mouse="k"]: parallax kursor, geser maks k px (sumbu Y × 0.5).
 * - [data-fade]: memudar selama rentang scroll yang sama.
 * Desktop (≥761px) saja untuk parallax; reduced-motion mematikan semuanya.
 */
export function Hero({ content }: { content: HeroContent }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = ref.current
    if (!section) return
    const mm = gsap.matchMedia()

    mm.add(
      {
        desktop: '(min-width: 761px)',
        finePointer: '(hover: hover) and (pointer: fine)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const { desktop, finePointer, reduce } = ctx.conditions ?? {}
        if (reduce) return

        const q = gsap.utils.selector(section)
        const scrollTrigger = { start: 0, end: SCROLL_RANGE, scrub: true }

        // Teks memudar di semua ukuran layar (ringan).
        gsap.to(q('[data-fade]'), { opacity: 0, ease: 'none', scrollTrigger })

        if (!desktop) return

        // Parallax scroll per lapis, posisi dibulatkan ke piksel penuh.
        for (const el of q('[data-scroll]') as HTMLElement[]) {
          gsap.to(el, { y: Number(el.dataset.scroll), ease: 'none', snap: 'y', scrollTrigger })
        }

        if (!finePointer) return

        // Parallax kursor: target dari posisi mouse, dilunakkan di ticker, dibulatkan.
        const layers = (q('[data-mouse]') as HTMLElement[]).map((el) => ({
          el,
          k: Number(el.dataset.mouse),
          x: 0,
          y: 0,
        }))
        const target = { x: 0, y: 0 }
        const cur = { x: 0, y: 0 }

        const onMove = (e: PointerEvent) => {
          const r = section.getBoundingClientRect()
          target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
          target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
        }
        const onLeave = () => {
          target.x = 0
          target.y = 0
        }
        const tick = () => {
          // Diam (mouse tidak bergerak / di luar hero): tidak ada kerja per frame.
          if (Math.abs(target.x - cur.x) < 0.001 && Math.abs(target.y - cur.y) < 0.001) return
          cur.x += (target.x - cur.x) * 0.15
          cur.y += (target.y - cur.y) * 0.15
          for (const l of layers) {
            const x = Math.round(-cur.x * l.k)
            const y = Math.round(-cur.y * l.k * 0.5)
            if (x !== l.x || y !== l.y) {
              l.x = x
              l.y = y
              gsap.set(l.el, { x, y })
            }
          }
        }

        section.addEventListener('pointermove', onMove)
        section.addEventListener('pointerleave', onLeave)
        gsap.ticker.add(tick)
        return () => {
          section.removeEventListener('pointermove', onMove)
          section.removeEventListener('pointerleave', onLeave)
          gsap.ticker.remove(tick)
        }
      },
      section,
    )

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={ref}
      id="level-0"
      aria-labelledby="hero-title"
      className="relative min-h-[800px] overflow-hidden bg-lv0-sky md:h-[800px]"
    >
      {/* Langit (statis) */}
      <div aria-hidden="true" className="absolute inset-0 flex flex-col">
        <div className="flex-[3] bg-lv0-sky" />
        <div className="flex-1 bg-lv0-sky-1" />
        <div className="flex-1 bg-lv0-sky-2" />
        <div className="flex-1 bg-lv0-sky-3" />
        <div className="flex-[1.3] bg-lv0-sky-4" />
      </div>

      {/* Matahari */}
      <div data-scroll="560" aria-hidden="true" className="absolute top-4 right-4 xl:top-[84px] xl:right-[10%]">
        <div data-mouse="4">
          {/* < 1280px judul cukup lebar untuk bertabrakan: matahari kecil di pojok, di atas tag */}
          <PixelSprite sprite={SUN} scale={12} className="max-xl:hidden" />
          <PixelSprite sprite={SUN} scale={5} className="xl:hidden" />
        </div>
      </div>

      {/* Awan */}
      <div data-scroll="440" aria-hidden="true" className="absolute inset-0">
        <div data-mouse="10" className="absolute inset-0">
          <PixelSprite sprite={CLOUD} scale={12} className="absolute top-[70px] left-[6%] animate-drift" />
          <PixelSprite sprite={CLOUD} scale={18} className="absolute top-[220px] left-[70%] animate-drift" />
          <PixelSprite sprite={CLOUD} scale={8} className="absolute top-[330px] left-[14%] animate-drift" />
        </div>
      </div>

      {/* Gunung */}
      <div data-scroll="320" aria-hidden="true" className="absolute -inset-x-[60px] bottom-[120px]">
        <div data-mouse="16" style={terrainBackground(MOUNTAINS, 5, 3)} />
      </div>

      {/* Bukit */}
      <div data-scroll="170" aria-hidden="true" className="absolute -inset-x-[60px] bottom-[96px]">
        <div data-mouse="26" style={terrainBackground(HILLS, 5, 3)} />
      </div>

      {/* Teks. Mobile: ikut alur supaya hero memanjang sesuai isi (ruang bawah untuk tanah + Rubi) */}
      <div data-scroll="240" data-fade className="relative z-[2] pt-16 pb-[290px] md:absolute md:inset-x-0 md:top-16 md:p-0">
        <div data-mouse="6" className="flex flex-col items-center gap-5 px-6 text-center">
          <p className="m-0 bg-gold px-3 py-2 font-pixel text-[11px] text-ink shadow-px-sm shadow-ink">{content.tag}</p>
          <h1
            id="hero-title"
            className="m-0 max-w-[980px] font-pixel text-[clamp(22px,3.6vw,46px)] leading-[1.35] text-ink [text-shadow:4px_4px_0_var(--color-white)]"
          >
            {content.title}
          </h1>
          <p className="m-0 max-w-[640px] text-lg leading-relaxed text-ink">{content.body}</p>
          <a
            href={content.start.href}
            className="inline-block animate-blink bg-ruby-hover px-[22px] py-[18px] font-pixel text-sm leading-[1.3] text-white no-underline shadow-px-md shadow-ink hover:bg-ruby-dark hover:text-white"
          >
            {content.start.label}
          </a>
        </div>
      </div>

      {/* Tanah: dilebihkan ke bawah supaya tidak ada celah saat parallax kursor */}
      <div data-mouse="36" aria-hidden="true" className="absolute -inset-x-[60px] -bottom-6 z-[1] h-[136px]">
        <div className="h-3.5 border-t-[6px] border-lv0-grass-edge bg-lv0-grass" />
        <div className="h-[116px] bg-[repeating-conic-gradient(var(--color-lv0-dirt)_0_25%,var(--color-lv0-dirt-dark)_0_50%)] bg-[length:32px_32px]" />
      </div>

      {/* Rubi + balon */}
      {/* Mobile: balon di atas Rubi (di samping tidak cukup ruang) */}
      <div data-mouse="36" className="absolute bottom-[106px] left-[8%] z-[3] flex items-end gap-3 max-md:flex-col-reverse max-md:items-start max-md:gap-4">
        <div className="animate-bob">
          <RubiTrigger size={144} hint="none" className="max-md:hidden" />
          {/* Mobile: lebih kecil supaya tidak bertumpuk dengan tombol */}
          <RubiTrigger size={112} hint="none" className="md:hidden" />
        </div>
        {/* Balon bergantian: kalimat Hero lalu ajakan klik dari Lemari Rubi (tanda Rubi bisa diklik). */}
        <RubiChatter first={content.bubble} className="md:mb-[120px]" />
      </div>

      {/* Papan SCROLL */}
      <div data-mouse="36" aria-hidden="true" className="absolute right-[8%] bottom-[112px] z-[3] flex flex-col items-center">
        <div className="border-4 border-wood-dark bg-wood px-3 py-2.5 font-pixel text-[10px] text-wood-ink">{content.sign}</div>
        <div className="h-9 w-2 bg-wood-dark" />
      </div>
    </section>
  )
}
