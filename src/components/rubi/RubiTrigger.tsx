'use client'

import { PixelSprite } from '@/components/pixel/PixelSprite'
import { Rubi } from '@/components/pixel/Rubi'
import { SHIRT_ICON } from '@/components/pixel/sprites/rubi-gear'
import { useRubiWardrobe } from './RubiWardrobeProvider'

type Props = {
  /** Sama dengan `<Rubi size>` (dibulatkan ke kelipatan 16). */
  size: number
  className?: string
  /**
   * Label "ganti gaya" di atas Rubi: `always` = selalu tampil sampai lemari pernah dibuka
   * (disembunyikan lewat `data-rubi-seen` di <html>, lihat layerCss), `hover` = saat disorot/difokus,
   * `none` = tanpa label (mis. Hero, yang sudah punya balon bergantian `RubiChatter`).
   */
  hint?: 'always' | 'hover' | 'none'
}

/**
 * Rubi yang bisa diklik untuk membuka Lemari Rubi. Nama aksesibel dari CMS (label tombol).
 * Di luar provider tampil sebagai Rubi biasa.
 */
export function RubiTrigger({ size, className = '', hint = 'hover' }: Props) {
  const wardrobe = useRubiWardrobe()
  if (!wardrobe) return <Rubi size={size} className={className} />
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      // Label yang selalu terlihat harus ikut dalam nama tombol (WCAG 2.5.3 label in name).
      aria-label={hint === 'always' && wardrobe.hintLabel ? `${wardrobe.hintLabel} – ${wardrobe.triggerLabel}` : wardrobe.triggerLabel}
      onClick={(e) => wardrobe.open(e.currentTarget)}
      className={`group pointer-events-auto relative block min-h-11 min-w-11 cursor-pointer border-0 bg-transparent p-0 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 ${className}`}
    >
      {wardrobe.hintLabel && hint !== 'none' && (
        <span
          aria-hidden="true"
          data-rubi-hint={hint}
          className={`pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 items-center gap-1.5 border-4 border-ink bg-white px-2 py-1.5 font-pixel text-[9px] leading-none whitespace-nowrap text-ink shadow-px-sm ${
            hint === 'always' ? 'flex' : 'hidden group-hover:flex group-focus-visible:flex'
          }`}
        >
          <PixelSprite sprite={SHIRT_ICON} scale={2} className={hint === 'always' ? 'animate-blink' : ''} />
          {wardrobe.hintLabel}
        </span>
      )}
      <Rubi size={size} />
    </button>
  )
}
