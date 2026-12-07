import type { PixelRect } from '../PixelSprite'

/**
 * Perlengkapan Rubi (grid 16×17, sama dengan badan). Cahaya dari kiri atas.
 * Senjata di sisi kanan (x 12–15), aksesori kepala di baris 0–5 (di atas/tepi atas permata),
 * aksesori wajah di atas topeng/leher.
 */
const GOLD = '#ffd23f'
const GOLD_MID = '#e0a800'
const GOLD_DARK = '#a86f00'
const GOLD_PALE = '#fff3b0'
const STEEL = '#dfe6f0'
const STEEL_DARK = '#9aa6b8'
const STEEL_SHADE = '#6b7385'
const HILT = '#8d5a2b'
const WOOD = '#a86b35'
const WOOD_DARK = '#5c3a1a'
const VIOLET = '#7c5cff'
const VIOLET_LIGHT = '#c9a8ff'
const VIOLET_DARK = '#5236c9'
const RUBY = '#e8335f'
const ORANGE = '#ff8a3d'
const ORANGE_DARK = '#c46a00'
const TEAL = '#22b8a7'
const TEAL_LIGHT = '#7fe0d4'
const TEAL_DARK = '#0f6d63'

export const GEAR = {
  weapon: {
    // Pedang asli dari desain (design-reference/Rubi.dc.html).
    sword: [
      [14, 0, 1, 1, STEEL], [14, 1, 1, 9, STEEL], [15, 1, 1, 9, STEEL_DARK],
      [13, 10, 3, 1, GOLD], [14, 11, 1, 2, HILT],
    ],
    staff: [
      [14, 0, 1, 1, VIOLET], [13, 1, 3, 2, VIOLET], [13, 1, 1, 1, VIOLET_LIGHT],
      [15, 2, 1, 1, VIOLET_DARK], [14, 3, 1, 1, VIOLET_DARK],
      [13, 4, 3, 1, GOLD],
      [14, 5, 1, 7, WOOD], [14, 12, 1, 1, WOOD_DARK],
    ],
    hammer: [
      [12, 1, 4, 3, STEEL_DARK], [12, 1, 4, 1, STEEL], [12, 2, 1, 2, STEEL], [15, 3, 1, 1, STEEL_SHADE],
      [14, 4, 1, 6, HILT], [14, 10, 1, 3, WOOD_DARK],
    ],
    shield: [
      [12, 8, 4, 4, GOLD_DARK], [13, 12, 2, 1, GOLD_DARK],
      [13, 9, 2, 2, GOLD], [13, 9, 1, 1, GOLD_PALE], [14, 10, 1, 1, RUBY],
      [12, 8, 1, 1, GOLD_MID],
    ],
  },
  head: {
    crown: [
      [5, 0, 1, 1, GOLD], [7, 0, 2, 1, GOLD], [10, 0, 1, 1, GOLD],
      [5, 1, 6, 1, GOLD], [5, 1, 1, 1, GOLD_PALE],
      [5, 2, 6, 1, GOLD_MID], [7, 2, 2, 1, RUBY], [10, 2, 1, 1, GOLD_DARK],
    ],
    wizard: [
      [9, 0, 2, 1, VIOLET], [7, 1, 3, 1, VIOLET], [6, 2, 5, 1, VIOLET],
      [7, 1, 1, 1, VIOLET_LIGHT], [6, 2, 1, 1, VIOLET_LIGHT], [8, 2, 1, 1, GOLD],
      [4, 3, 8, 1, VIOLET_DARK],
    ],
    headband: [
      [5, 3, 6, 1, ORANGE], [5, 3, 1, 1, '#ffb27a'],
      [4, 4, 1, 1, ORANGE_DARK], [11, 4, 1, 1, ORANGE_DARK],
      [2, 4, 2, 1, ORANGE], [1, 5, 2, 1, ORANGE_DARK],
    ],
  },
  face: {
    glasses: [
      [4, 9, 1, 2, GOLD], [6, 9, 1, 2, GOLD], [9, 9, 1, 2, GOLD], [11, 9, 1, 2, GOLD],
      [7, 9, 2, 1, GOLD], [4, 11, 3, 1, GOLD_DARK], [9, 11, 3, 1, GOLD_DARK],
    ],
    scarf: [
      [4, 12, 8, 1, TEAL], [4, 12, 2, 1, TEAL_LIGHT], [11, 12, 1, 1, TEAL_DARK],
      [10, 13, 2, 1, TEAL], [11, 14, 1, 1, TEAL_DARK],
    ],
  },
} satisfies {
  weapon: Record<'sword' | 'staff' | 'hammer' | 'shield', PixelRect[]>
  head: Record<'crown' | 'wizard' | 'headband', PixelRect[]>
  face: Record<'glasses' | 'scarf', PixelRect[]>
}

/** Ikon baju 8×8 untuk label "ganti gaya" di atas Rubi. Cahaya dari kiri atas. */
export const SHIRT_ICON = {
  w: 8,
  h: 8,
  rects: [
    [1, 0, 2, 1, RUBY], [5, 0, 2, 1, RUBY],
    [0, 1, 8, 2, RUBY], [2, 3, 4, 5, RUBY],
    [1, 0, 1, 1, '#ff8fae'], [0, 1, 1, 2, '#ff8fae'], [2, 3, 1, 3, '#ff8fae'],
    [3, 1, 2, 1, '#b5173f'], [7, 1, 1, 2, '#b5173f'], [5, 3, 1, 5, '#b5173f'],
  ],
} satisfies { w: number; h: number; rects: PixelRect[] }
