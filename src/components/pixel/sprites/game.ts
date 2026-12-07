import type { PixelRect, PixelSpriteData } from '../PixelSprite'

// Sprite Level 1–Final, disalin dari design-reference/Main.dc.html. Cahaya dari kiri atas.
// Sprite berparameter (warna dari CMS) berupa fungsi.

const INK = '#1b1f3b'
const WHITE = '#ffffff'

/** Monster 10×8. `color` = warna badan (dari CMS). */
export function monster(color: string): PixelSpriteData {
  const O = '#120c26'
  return {
    w: 10,
    h: 8,
    rects: [
      [3, 0, 4, 1, O], [2, 1, 1, 1, O], [3, 1, 4, 1, color], [7, 1, 1, 1, O],
      [1, 2, 1, 2, O], [2, 2, 6, 2, color], [8, 2, 1, 2, O],
      [0, 4, 1, 3, O], [1, 4, 8, 3, color], [9, 4, 1, 3, O], [0, 7, 10, 1, O],
      [3, 2, 1, 1, O], [6, 2, 1, 1, O], [3, 3, 1, 2, WHITE], [6, 3, 1, 2, WHITE],
      [3, 4, 1, 1, O], [6, 4, 1, 1, O], [4, 5, 2, 1, O],
    ],
  }
}

const GOLD = '#ffd23f'
const GOLD_MID = '#e0a800'
const GOLD_DARK = '#a86f00'

/** Koin hadiah 8×8 (monster kalah). */
export const COIN_REWARD: PixelSpriteData = {
  w: 8,
  h: 8,
  rects: [
    [2, 0, 4, 1, GOLD_DARK], [1, 1, 6, 6, GOLD_DARK], [0, 2, 8, 4, GOLD_DARK], [2, 7, 4, 1, GOLD_DARK],
    [2, 1, 4, 6, GOLD], [1, 2, 6, 4, GOLD], [3, 2, 2, 4, GOLD_MID], [2, 2, 1, 1, '#fff3b0'],
  ],
}

/** Koin berputar 8×8 (dekorasi shop). */
export const COIN_SPIN: PixelSpriteData = {
  w: 8,
  h: 8,
  rects: [
    [1, 1, 6, 6, GOLD_DARK], [0, 2, 8, 4, GOLD_DARK], [2, 0, 4, 8, GOLD_DARK],
    [2, 1, 4, 6, GOLD], [1, 2, 6, 4, GOLD], [3, 2, 2, 4, GOLD_MID],
  ],
}

/** Pulau 24×12 dengan bendera `flag`. */
export function island(flag: string): PixelSpriteData {
  return {
    w: 24,
    h: 12,
    rects: [
      [8, 0, 5, 1, '#2e7d32'], [7, 1, 2, 1, '#2e7d32'], [11, 1, 2, 1, '#2e7d32'], [10, 1, 1, 4, '#8d5a2b'],
      [16, 0, 1, 5, '#3b2a1a'], [17, 0, 3, 2, flag],
      [6, 5, 12, 1, '#4caf50'], [4, 6, 16, 1, '#4caf50'],
      [2, 7, 20, 1, '#f2d388'], [3, 8, 18, 1, '#f2d388'],
      [5, 9, 14, 1, '#d9b45f'], [8, 10, 8, 1, '#d9b45f'],
      [0, 11, 3, 1, '#8cc4f5'], [20, 11, 3, 1, '#8cc4f5'],
    ],
  }
}

/** Burung 5×3. */
export const BIRD: PixelSpriteData = {
  w: 5,
  h: 3,
  rects: ([[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]] as const).map(
    ([x, y]): PixelRect => [x, y, 1, 1, '#0d3a6e'],
  ),
}

/** Bukit/matahari senja 16×8 di Level 3. */
export const DUSK_HILL: PixelSpriteData = {
  w: 16,
  h: 8,
  rects: [
    [5, 0, 6, 1, '#ff7a3d'], [3, 1, 10, 1, '#ff7a3d'], [2, 2, 12, 1, '#ff7a3d'],
    [1, 3, 14, 2, '#ff7a3d'], [0, 5, 16, 3, '#ff7a3d'], [4, 2, 3, 1, '#ffb27a'],
  ],
}

/** Piala 8×8. */
export const TROPHY: PixelSpriteData = {
  w: 8,
  h: 8,
  rects: [
    [1, 0, 6, 1, GOLD], [0, 1, 8, 2, GOLD], [1, 3, 6, 1, GOLD], [2, 4, 4, 1, GOLD], [3, 5, 2, 1, GOLD],
    [2, 6, 4, 1, '#c79100'], [1, 7, 6, 1, '#c79100'],
  ],
}

/** Avatar anggota tim 8×8. */
export function avatar(hair: string, shirt: string): PixelSpriteData {
  const SKIN = '#e8b98a'
  return {
    w: 8,
    h: 8,
    rects: [
      [2, 0, 4, 1, hair], [1, 1, 6, 1, hair], [2, 2, 4, 3, SKIN], [1, 2, 1, 2, hair], [6, 2, 1, 2, hair],
      [3, 3, 1, 1, INK], [5, 3, 1, 1, INK], [1, 5, 6, 3, shirt], [3, 5, 2, 1, SKIN],
    ],
  }
}

/** Bulan 10×10. */
export const MOON: PixelSpriteData = {
  w: 10,
  h: 10,
  rects: [
    [3, 0, 4, 1, '#fff3c4'], [1, 1, 8, 2, '#fff3c4'], [0, 3, 10, 4, '#fff3c4'], [1, 7, 8, 2, '#fff3c4'],
    [3, 9, 4, 1, '#fff3c4'], [2, 3, 2, 2, '#e6d59a'], [6, 6, 2, 1, '#e6d59a'], [5, 2, 1, 1, '#e6d59a'],
  ],
}

/** Kembang api 9×9: sinar `a`, kilau diagonal `b`. */
export function burst(a: string, b: string): PixelSpriteData {
  return {
    w: 9,
    h: 9,
    rects: [
      [4, 0, 1, 2, a], [4, 7, 1, 2, a], [0, 4, 2, 1, a], [7, 4, 2, 1, a],
      [1, 1, 1, 1, b], [7, 1, 1, 1, b], [1, 7, 1, 1, b], [7, 7, 1, 1, b], [4, 4, 1, 1, WHITE],
    ],
  }
}
