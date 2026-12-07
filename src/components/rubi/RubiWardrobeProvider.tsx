'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { lenisRef } from '@/components/motion/SmoothScroll'
import { applyOutfitToRoot, DEFAULT_OUTFIT, parseOutfit, SEEN_KEY, STORAGE_KEY, type EnabledOptions, type RubiOutfit } from '@/components/pixel/rubi-outfit'
import { RubiWardrobeDialog } from './RubiWardrobeDialog'
import type { RubiWardrobeContent } from './types'

type Ctx = { open(trigger: HTMLElement | null): void; triggerLabel: string; hintLabel: string; heroLines: string[] }
const WardrobeContext = createContext<Ctx | null>(null)

/** Pemicu jendela ganti outfit; null di luar provider (Rubi tampil biasa, tidak bisa diklik). */
export function useRubiWardrobe(): Ctx | null {
  return useContext(WardrobeContext)
}

function readStored(enabled: EnabledOptions): RubiOutfit {
  if (typeof window === 'undefined') return DEFAULT_OUTFIT
  try {
    return parseOutfit(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'), enabled)
  } catch {
    return DEFAULT_OUTFIT
  }
}

/**
 * Menyimpan outfit Rubi pengunjung (localStorage), menerapkannya ke <html> (variabel CSS +
 * atribut data-rubi-*, dibaca semua <Rubi>), dan membuka <dialog> customizer.
 * Outfit awal dipasang lebih dulu oleh skrip boot di <head> (tanpa kedipan).
 */
export function RubiWardrobeProvider({ content, children }: { content: RubiWardrobeContent; children: ReactNode }) {
  // Hanya dipakai saat dialog terbuka (setelah hydration), jadi nilai klien ≠ server tidak masalah.
  const [outfit, setOutfit] = useState<RubiOutfit>(() => readStored(content.enabled))
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  const change = useCallback((o: RubiOutfit) => {
    setOutfit(o)
    applyOutfitToRoot(document.documentElement, o)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(o))
    } catch {
      // Penyimpanan diblokir: outfit tetap berlaku sampai halaman ditutup.
    }
  }, [])

  const open = useCallback((trigger: HTMLElement | null) => {
    triggerRef.current = trigger
    setIsOpen(true)
    // Sudah tahu Rubi bisa diklik: label "ganti gaya" di Hero tidak perlu tampil lagi.
    document.documentElement.setAttribute('data-rubi-seen', '')
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      // Penyimpanan diblokir: label tersembunyi sampai halaman ditutup.
    }
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!isOpen || !d) return
    if (!d.open) d.showModal()
    lenisRef.current?.stop()
  }, [isOpen])

  const onClose = () => {
    setIsOpen(false)
    lenisRef.current?.start()
    triggerRef.current?.focus({ preventScroll: true })
  }

  const value = useMemo(
    () => ({ open, triggerLabel: content.triggerLabel, hintLabel: content.hintLabel, heroLines: content.heroLines }),
    [open, content.triggerLabel, content.hintLabel, content.heroLines],
  )

  return (
    <WardrobeContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="rubi-wardrobe-title"
        onClose={onClose}
        onClick={(e) => {
          // Klik di backdrop (di luar kotak dialog) menutup.
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
        className="m-auto max-h-[calc(100dvh-32px)] w-[min(880px,calc(100vw-32px))] max-w-none overflow-hidden border-4 border-ink bg-paper p-0 text-ink shadow-px-lg backdrop:bg-ink-shadow/75"
      >
        {isOpen && (
          <RubiWardrobeDialog
            content={content}
            outfit={outfit}
            onChange={change}
            onClose={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </WardrobeContext.Provider>
  )
}
