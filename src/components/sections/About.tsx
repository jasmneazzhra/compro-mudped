'use client'

import { useEffect, useRef, useState } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { MOON } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { SectionTitle, Tag } from '@/components/ui/pixel-ui'

export type AboutContent = {
  tag: string
  title: string
  speaker: string
  groupLabel: string
  entries: { label: string; text: string }[]
}

const CHARS_PER_TICK = 3
const TICK_MS = 30

const TWINKLES = [
  { pos: 'top-[60px] left-[12%]', size: 'size-1.5', color: 'bg-white', delay: '0s' },
  { pos: 'top-[140px] left-[78%]', size: 'size-1.5', color: 'bg-gold', delay: '.8s' },
  { pos: 'top-[320px] left-[90%]', size: 'size-1', color: 'bg-white', delay: '1.4s' },
  { pos: 'top-[420px] left-[6%]', size: 'size-1', color: 'bg-white', delay: '.4s' },
]

/**
 * Level 6: Tentang Kami. Tab VISI/MISI; Rubi "mengetik" teksnya saat dialog
 * 40% terlihat (sekali), dan setiap ganti tab. Teks lengkap selalu ada untuk
 * pembaca layar. Reduced-motion: teks langsung tampil penuh.
 */
export function About({ content }: { content: AboutContent }) {
  const ref = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState(0)
  // Jumlah karakter yang sudah "diketik"; null = tampil penuh (juga untuk SSR & reduced-motion).
  const [chars, setChars] = useState<number | null>(null)
  const started = useRef(false)
  useScrollFx(ref)

  const text = content.entries[tab]?.text ?? ''

  const startTyping = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setChars(0)
  }

  // Mulai mengetik saat dialog 40% terlihat, sekali saja.
  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true
          io.disconnect()
          startTyping()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Satu langkah ketik setiap TICK_MS sampai selesai.
  useEffect(() => {
    if (chars === null) return
    const t = setTimeout(() => {
      setChars((c) => (c === null || c + CHARS_PER_TICK >= text.length ? null : c + CHARS_PER_TICK))
    }, TICK_MS)
    return () => clearTimeout(t)
  }, [chars, text])

  const pickTab = (i: number) => {
    setTab(i)
    if (started.current) startTyping()
  }

  const typed = chars === null ? text : text.slice(0, chars)

  return (
    <section ref={ref} id="level-6" aria-labelledby="level-6-title" className="relative overflow-hidden bg-lv6-bg px-6 pt-24 pb-[120px] text-white">
      <div aria-hidden="true" className="absolute inset-0">
        {TWINKLES.map((t) => (
          <span key={t.pos} className={`absolute ${t.pos} ${t.size} ${t.color} animate-twinkle`} style={{ animationDelay: t.delay }} />
        ))}
      </div>
      <div data-float="220" aria-hidden="true" className="absolute top-20 right-[8%] max-md:hidden">
        <PixelSprite sprite={MOON} scale={16} />
      </div>
      <div data-float="90" aria-hidden="true" className="absolute inset-0">
        <span className="absolute top-[30%] left-[30%] size-1 bg-lv6-star" />
        <span className="absolute top-[65%] left-[70%] size-1 bg-lv6-star" />
        <span className="absolute top-[80%] left-[18%] size-1 bg-lv6-star" />
      </div>

      <div className="relative mx-auto flex max-w-[900px] flex-col gap-7">
        <div className="flex flex-col gap-4">
          <Tag className="bg-lv6-tag text-lv6-bg">{content.tag}</Tag>
          <SectionTitle id="level-6-title">{content.title}</SectionTitle>
        </div>

        <div role="group" aria-label={content.groupLabel} className="flex flex-wrap gap-3">
          {content.entries.map((e, i) => (
            <button
              key={e.label}
              type="button"
              aria-pressed={i === tab}
              onClick={() => pickTab(i)}
              className={`min-h-11 cursor-pointer border-4 border-lv5-outline px-4 py-3.5 font-pixel text-[11px] text-ink ${i === tab ? 'bg-gold' : 'bg-ink-soft'}`}
            >
              {e.label}
            </button>
          ))}
        </div>

        <div
          ref={dialogRef}
          className="flex flex-wrap items-start gap-5 border-4 border-white bg-dialog p-6 shadow-[0_0_0_4px_var(--color-lv5-outline),8px_8px_0_4px_var(--color-lv5-outline)]"
        >
          <div className="flex-none bg-lv6-portrait p-2">
            <RubiTrigger size={80} />
          </div>
          <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
            <p className="m-0 font-pixel text-xs text-gold">
              {content.speaker} · {content.entries[tab]?.label}
            </p>
            <p className="m-0 min-h-[150px] text-lg leading-[1.65] text-white">
              <span aria-hidden="true">{typed}</span>
              <span className="sr-only-text">{text}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
