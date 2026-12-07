'use client'

import { useEffect, useState } from 'react'
import { useRubiWardrobe } from './RubiWardrobeProvider'

/** Sama dengan dialog Rubi di Level 6: 3 karakter per 30ms. */
const CHARS_PER_TICK = 3
const TICK_MS = 30
/** Lama kalimat yang sudah lengkap tampil sebelum berganti. */
const HOLD_MS = 3500

type Props = {
  /** Kalimat pertama (balon Hero dari CMS); kalimat ajakan dari Lemari Rubi menyusul bergantian. */
  first: string
  className?: string
}

/**
 * Balon Rubi Hero yang kalimatnya diketik bergantian (ajakan mengklik Rubi).
 * Teks bergerak hanya visual (aria-hidden); pembaca layar mendapat kalimat pertama saja.
 * Reduced-motion: diam di kalimat pertama. Klik balon = membuka Lemari Rubi (pintasan mouse;
 * pengguna keyboard memakai tombol Rubi).
 */
export function RubiChatter({ first, className = '' }: Props) {
  const wardrobe = useRubiWardrobe()
  const lines = [first, ...(wardrobe?.heroLines ?? [])].filter(Boolean)
  const [index, setIndex] = useState(0)
  // null = kalimat lengkap (juga saat render server, supaya markup sama).
  const [chars, setChars] = useState<number | null>(null)
  const line = lines[index % lines.length] ?? ''

  useEffect(() => {
    if (lines.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t =
      chars === null
        ? setTimeout(() => {
            setIndex((i) => (i + 1) % lines.length)
            setChars(0)
          }, HOLD_MS)
        : setTimeout(() => setChars((c) => (c === null || c + CHARS_PER_TICK >= line.length ? null : c + CHARS_PER_TICK)), TICK_MS)
    return () => clearTimeout(t)
  }, [chars, line, lines.length])

  const typed = chars === null ? line : line.slice(0, chars)

  return (
    <div className={`relative ${className}`}>
      <span className="sr-only-text">{first}</span>
      <p
        aria-hidden="true"
        data-rubi-chatter=""
        onClick={(e) => wardrobe?.open(e.currentTarget.closest('[data-mouse]')?.querySelector('button') ?? null)}
        className={`m-0 grid border-4 border-ink bg-white px-3 py-2.5 font-pixel text-[10px] leading-relaxed text-ink ${wardrobe ? 'cursor-pointer' : ''}`}
      >
        {/* Kalimat lengkap tak terlihat menahan ukuran balon supaya tidak bergoyang saat mengetik. */}
        <span className="invisible col-start-1 row-start-1">{line}</span>
        <span className="col-start-1 row-start-1">{typed}</span>
      </p>
    </div>
  )
}
