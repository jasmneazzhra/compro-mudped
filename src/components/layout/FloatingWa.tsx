'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { Rubi } from '@/components/pixel/Rubi'

export type FloatingWaProps = {
  /** wa.me/<nomor>?text=<pesan>, dirakit di server dari Pengaturan Situs. */
  href: string
  /** Teks balon, mis. "Chat aku!". Kosong = tanpa balon. */
  label?: string
}

const HERO_ID = 'level-0'
const FINAL_ID = 'mulai'
const DISMISS_KEY = 'mp-wa-bubble-closed'

const subscribeNever = () => () => {}
function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    // sessionStorage bisa diblokir (mode privat tertentu): balon tetap bisa ditutup per halaman.
    return false
  }
}

/**
 * Tombol WhatsApp melayang di pojok kanan bawah (dipasang di layout, semua halaman).
 * - Balon muncul setelah hero lewat, bisa ditutup (diingat selama sesi tab).
 * - Seluruh tombol disembunyikan saat section Final (kontak) terlihat, supaya tidak dobel.
 * Halaman tanpa hero: balon langsung tampil. Tanpa section Final: tombol tidak pernah disembunyikan.
 */
export function FloatingWa(props: FloatingWaProps) {
  // Layout tetap terpasang saat navigasi klien: pasang ulang per halaman supaya
  // pengamat hero/Final menunjuk elemen halaman yang sedang dibuka.
  return <FloatingWaInner key={usePathname()} {...props} />
}

function FloatingWaInner({ href, label }: FloatingWaProps) {
  const [pastHero, setPastHero] = useState(false)
  const [finalVisible, setFinalVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  // Dibaca setelah hydration (server: false), tanpa setState di dalam effect.
  const dismissedEarlier = useSyncExternalStore(subscribeNever, readDismissed, () => false)
  const noHero = useSyncExternalStore(subscribeNever, () => !document.getElementById(HERO_ID), () => false)

  useEffect(() => {
    const hero = document.getElementById(HERO_ID)
    const final = document.getElementById(FINAL_ID)
    const observers: IntersectionObserver[] = []

    if (hero) {
      const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0))
      io.observe(hero)
      observers.push(io)
    }

    if (final) {
      const io = new IntersectionObserver(([e]) => setFinalVisible(e.isIntersecting))
      io.observe(final)
      observers.push(io)
    }

    return () => observers.forEach((io) => io.disconnect())
  }, [])

  const close = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {}
  }

  const showBubble = Boolean(label) && (pastHero || noHero) && !dismissed && !dismissedEarlier

  return (
    <div
      inert={finalVisible}
      aria-hidden={finalVisible || undefined}
      className={`pointer-events-none fixed right-[max(12px,env(safe-area-inset-right))] bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 transition-[opacity,translate] duration-300 ease-[steps(3)] md:right-6 md:bottom-6 ${
        finalVisible ? 'translate-y-6 opacity-0' : ''
      }`}
    >
      {showBubble && (
        <div className="pointer-events-auto relative mr-1 pr-7">
          {/* Teks balon ikut membuka WhatsApp; untuk pembaca layar cukup tombol utama. */}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            className="block border-4 border-ink bg-white px-3 py-2.5 font-pixel text-[10px] leading-relaxed whitespace-nowrap text-ink no-underline shadow-px-sm hover:text-ink"
          >
            {label}
          </a>
          {/* Ekor balon: dua langkah piksel ke arah Rubi. */}
          <span aria-hidden="true" className="absolute right-12 -bottom-[10px] h-2.5 w-4 border-x-4 border-b-4 border-ink bg-white" />
          <span aria-hidden="true" className="absolute right-13 -bottom-[14px] size-1 bg-ink" />
          {/* Tombol tutup: kotak 24px terlihat, area sentuh 44px. Label aksesibilitas generik. */}
          <button
            type="button"
            onClick={close}
            aria-label="Tutup balon chat"
            className="absolute -top-3 right-0 grid size-11 cursor-pointer place-items-center bg-transparent p-0"
          >
            <span aria-hidden="true" className="grid size-6 place-items-center border-[3px] border-ink bg-gold pt-px font-pixel text-[10px] leading-none text-ink">
              X
            </span>
          </button>
        </div>
      )}

      {/* Label aksesibilitas generik (bukan copy CMS). */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat lewat WhatsApp (tab baru)"
        className="group pointer-events-auto grid size-16 place-items-center border-4 border-ink bg-exp shadow-px-sm no-underline hover:brightness-95 md:size-[72px]"
      >
        <span className="animate-bob group-hover:animate-wob">
          <Rubi size={48} />
        </span>
      </a>
    </div>
  )
}
