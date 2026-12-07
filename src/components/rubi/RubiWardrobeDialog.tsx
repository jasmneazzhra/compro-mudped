'use client'

import { useEffect, useState } from 'react'
import { Rubi } from '@/components/pixel/Rubi'
import {
  CAPE_COLORS,
  DEFAULT_OUTFIT,
  GEM_COLORS,
  MASK_COLORS,
  PARTS,
  randomOutfit,
  type PartKey,
  type RubiOutfit,
} from '@/components/pixel/rubi-outfit'
import type { RubiWardrobeContent } from './types'

const CHARS_PER_TICK = 3
const TICK_MS = 30

/** Bagian berupa warna tampil sebagai kotak warna; sisanya tombol teks. */
const SWATCH: Partial<Record<PartKey, (key: string) => string>> = {
  gem: (k) => GEM_COLORS[k as keyof typeof GEM_COLORS].base,
  mask: (k) => MASK_COLORS[k as keyof typeof MASK_COLORS],
  cape: (k) => CAPE_COLORS[k as keyof typeof CAPE_COLORS].base,
}

/** Efek ketik mulai dari 0; null = langsung lengkap (reduced-motion). */
const startChars = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : 0)

const pick = (lines: string[]) => (lines.length ? lines[Math.floor(Math.random() * lines.length)] : '')

// Cincin fokus sama dengan :focus-visible global, dipindah ke kotak yang terlihat (input-nya tersembunyi).
const FOCUS = 'peer-focus-visible:shadow-[0_0_0_3px_var(--color-ink),0_0_0_7px_var(--color-gold)]'

type Props = {
  content: RubiWardrobeContent
  outfit: RubiOutfit
  onChange(o: RubiOutfit): void
  onClose(): void
}

/** Isi <dialog> Lemari Rubi: pratinjau + balon di kiri, pilihan per bagian di kanan. */
export function RubiWardrobeDialog({ content, outfit, onChange, onClose }: Props) {
  const [line, setLine] = useState(() => pick(content.greeting))
  // Isi dialog hanya dirender di klien (setelah diklik), jadi window aman dipakai di sini.
  const [chars, setChars] = useState<number | null>(startChars)

  const say = (lines: string[]) => {
    setLine(pick(lines))
    setChars(startChars())
  }

  useEffect(() => {
    if (chars === null) return
    const t = setTimeout(() => setChars((c) => (c === null || c + CHARS_PER_TICK >= line.length ? null : c + CHARS_PER_TICK)), TICK_MS)
    return () => clearTimeout(t)
  }, [chars, line])

  const choose = (part: PartKey, key: string) => {
    onChange({ ...outfit, [part]: key } as RubiOutfit)
    say(content.parts[part].lines)
  }

  const typed = chars === null ? line : line.slice(0, chars)

  return (
    <div className="flex max-h-[calc(100dvh-40px)] flex-col">
      <div className="flex flex-none items-center justify-between gap-3 border-b-4 border-ink bg-ink px-4 py-3 md:px-5">
        <h2 id="rubi-wardrobe-title" className="m-0 font-pixel text-[13px] leading-normal text-gold md:text-base">
          {content.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 min-w-11 cursor-pointer border-4 border-white bg-ruby-hover px-3 font-pixel text-[10px] text-white hover:bg-ruby-dark"
        >
          <span aria-hidden="true">✕ </span>
          {content.closeLabel}
        </button>
      </div>

      <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-4 md:sticky md:top-0 md:self-start">
            <p aria-live="polite" className="m-0 min-h-[60px] w-full max-w-[240px] border-4 border-ink bg-dialog px-3 py-2.5 font-pixel text-[10px] leading-relaxed text-white">
              <span className="sr-only-text">{line}</span>
              <span aria-hidden="true">{typed}</span>
            </p>
            <div className="grid place-items-center border-4 border-ink bg-white p-4 shadow-px-sm">
              <Rubi size={208} outfit={outfit} className="max-md:hidden" />
              <Rubi size={144} outfit={outfit} className="md:hidden" />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onChange(randomOutfit(Math.random, content.enabled))
                  say(content.randomLines)
                }}
                className="min-h-11 cursor-pointer border-4 border-ink bg-white px-4 font-pixel text-[11px] text-ink shadow-px-sm hover:bg-gold-pale"
              >
                {content.randomLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(DEFAULT_OUTFIT)
                  say(content.resetLines)
                }}
                className="min-h-11 cursor-pointer border-4 border-ink bg-white px-4 font-pixel text-[11px] text-ink shadow-px-sm hover:bg-gold-pale"
              >
                {content.resetLabel}
              </button>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            {PARTS.map((part) => {
              const p = content.parts[part]
              const swatch = SWATCH[part]
              return (
                <fieldset key={part} className="m-0 min-w-0 border-0 p-0">
                  <legend className="mb-2.5 p-0 font-pixel text-[11px] leading-normal text-ink">{p.label}</legend>
                  <div className="flex flex-wrap gap-2.5">
                    {p.options.map((o) => (
                      <label key={o.key} className="relative cursor-pointer">
                        <input
                          type="radio"
                          name={`rubi-${part}`}
                          value={o.key}
                          checked={outfit[part] === o.key}
                          onChange={() => choose(part, o.key)}
                          className="peer sr-only-text"
                        />
                        {swatch ? (
                          <span
                            title={o.label}
                            className={`block size-11 border-4 border-ink peer-checked:outline-4 peer-checked:outline-offset-2 peer-checked:outline-ink ${FOCUS}`}
                            style={{ background: swatch(o.key) }}
                          >
                            <span className="sr-only-text">{o.label}</span>
                          </span>
                        ) : (
                          <span
                            className={`flex min-h-11 items-center border-4 border-ink bg-white px-3 font-pixel text-[10px] text-ink peer-checked:bg-gold ${FOCUS}`}
                          >
                            {o.label}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
