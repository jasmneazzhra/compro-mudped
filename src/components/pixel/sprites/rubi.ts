import type { PixelRect, PixelSpriteData } from '../PixelSprite'
import {
  CAPE_COLORS,
  DEFAULT_OUTFIT,
  GEM_COLORS,
  MASK_COLORS,
  OPTIONS,
  type RubiOutfit,
} from '../rubi-outfit.ts'
import { GEAR } from './rubi-gear.ts'

// Palet Rubi (design-reference/Rubi.dc.html). Cahaya dari kiri atas.
// Warna yang bisa diganti outfit ditulis sebagai peran (RubiRole), sisanya tetap.
const GOLD = '#ffd23f'
const INK = '#1b1f3b'
const WHITE = '#ffffff'

export type RubiRole = 'gem' | 'gemLight' | 'gemDark' | 'gemOutline' | 'blush' | 'mask' | 'cape' | 'capeDark'
type RoleRect = readonly [x: number, y: number, w: number, h: number, fill: RubiRole | `#${string}`]

/** Badan Rubi, grid 16×17, tanpa senjata. Urutan sama dengan referensi (rect belakangan menimpa). */
export const RUBI_BASE: readonly RoleRect[] = [
  // jubah
  [1, 6, 2, 2, 'cape'], [0, 8, 3, 6, 'cape'], [0, 14, 2, 2, 'cape'], [1, 9, 1, 6, 'capeDark'],
  // permata
  [5, 3, 6, 1, 'gemOutline'],
  [4, 4, 1, 1, 'gemOutline'], [5, 4, 2, 1, 'gemLight'], [7, 4, 4, 1, 'gem'], [11, 4, 1, 1, 'gemOutline'],
  [3, 5, 1, 1, 'gemOutline'], [4, 5, 2, 1, 'gemLight'], [6, 5, 6, 1, 'gem'], [12, 5, 1, 1, 'gemOutline'],
  [2, 6, 1, 5, 'gemOutline'], [13, 6, 1, 4, 'gemOutline'],
  [3, 6, 2, 1, 'gemLight'], [5, 6, 8, 1, 'gem'],
  [3, 7, 10, 1, GOLD],
  [3, 8, 1, 1, 'gemLight'], [4, 8, 9, 1, 'gem'],
  // topeng + mata (ujung kiri baris 9 = jubah)
  [1, 9, 2, 1, 'cape'], [3, 9, 10, 2, 'mask'],
  [5, 9, 1, 2, WHITE], [10, 9, 1, 2, WHITE], [5, 10, 1, 1, INK], [10, 10, 1, 1, INK],
  // wajah
  [3, 11, 1, 1, 'gemOutline'], [4, 11, 1, 1, 'blush'], [5, 11, 2, 1, 'gem'], [7, 11, 2, 1, INK],
  [9, 11, 2, 1, 'gem'], [11, 11, 1, 1, 'blush'], [12, 11, 1, 1, 'gemOutline'], [13, 11, 1, 1, 'gem'],
  [4, 12, 1, 1, 'gemOutline'], [5, 12, 6, 1, 'gemDark'], [7, 12, 2, 1, GOLD], [11, 12, 1, 1, 'gemOutline'],
  [5, 13, 1, 1, 'gemOutline'], [6, 13, 4, 1, 'gemDark'], [10, 13, 1, 1, 'gemOutline'],
  [6, 14, 1, 1, 'gemOutline'], [7, 14, 2, 1, 'gemDark'], [9, 14, 1, 1, 'gemOutline'],
  // kaki
  [5, 15, 2, 1, INK], [9, 15, 2, 1, INK],
  [4, 16, 3, 1, INK], [9, 16, 3, 1, INK],
]

const VAR: Record<RubiRole, string> = {
  gem: '--rubi-gem',
  gemLight: '--rubi-gem-light',
  gemDark: '--rubi-gem-dark',
  gemOutline: '--rubi-gem-outline',
  blush: '--rubi-blush',
  mask: '--rubi-mask',
  cape: '--rubi-cape',
  capeDark: '--rubi-cape-dark',
}

function roleColors(o: RubiOutfit): Record<RubiRole, string> {
  const g = GEM_COLORS[o.gem]
  const c = CAPE_COLORS[o.cape]
  return {
    gem: g.base,
    gemLight: g.light,
    gemDark: g.dark,
    gemOutline: g.outline,
    blush: g.blush,
    mask: MASK_COLORS[o.mask],
    cape: c.base,
    capeDark: c.dark,
  }
}

const isRole = (f: string): f is RubiRole => !f.startsWith('#')
const GEAR_PARTS = ['weapon', 'head', 'face'] as const

/** Lapisan perlengkapan, urutan gambar: senjata → kepala → wajah. */
function gearLayers() {
  const out: { part: (typeof GEAR_PARTS)[number]; key: string; rects: readonly PixelRect[] }[] = []
  for (const part of GEAR_PARTS) {
    for (const key of OPTIONS[part]) {
      const rects = (GEAR[part] as Record<string, PixelRect[] | undefined>)[key]
      if (rects) out.push({ part, key, rects })
    }
  }
  return out
}

/**
 * Mode eksplisit: warna hex langsung dan hanya perlengkapan terpilih, diratakan ke `rects`.
 * Dipakai pratinjau customizer dan next/og (yang tidak mengenal variabel CSS).
 */
export function rubiSprite(o: RubiOutfit): PixelSpriteData {
  const colors = roleColors(o)
  const rects: PixelRect[] = RUBI_BASE.map(([x, y, w, h, f]) => [x, y, w, h, isRole(f) ? colors[f] : f])
  for (const l of gearLayers()) if (o[l.part] === l.key) rects.push(...l.rects)
  return { w: 16, h: 17, rects }
}

/**
 * Mode global: warna lewat `var(--rubi-*)` (default = Rubi asli) dan SEMUA perlengkapan
 * sebagai grup `data-rubi-layer`; yang tampil diatur `layerCss()` + atribut di <html>.
 */
export function rubiSpriteGlobal(): PixelSpriteData {
  const def = roleColors(DEFAULT_OUTFIT)
  return {
    w: 16,
    h: 17,
    rects: RUBI_BASE.map(([x, y, w, h, f]) => [x, y, w, h, isRole(f) ? `var(${VAR[f]}, ${def[f]})` : f]),
    groups: gearLayers().map((l) => ({ layer: `${l.part}-${l.key}`, rects: l.rects })),
  }
}

/** Rubi default (untuk next/og & apple-icon). */
export const RUBI: PixelSpriteData = rubiSprite(DEFAULT_OUTFIT)
