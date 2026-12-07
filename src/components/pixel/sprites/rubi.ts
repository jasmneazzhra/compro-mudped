import type { PixelSpriteData } from '../PixelSprite'

// Palet Rubi (design-reference/Rubi.dc.html). Cahaya dari kiri atas.
const RUBY = '#e8335f'
const RUBY_DARK = '#b5173f'
const OUTLINE = '#4a0d22'
const LIGHT = '#ff8fae'
const BLUSH = '#ffb3c7'
const GOLD = '#ffd23f'
const BLUE = '#2b59c3'
const BLUE_DARK = '#1d3d8f'
const STEEL = '#dfe6f0'
const STEEL_DARK = '#9aa6b8'
const HILT = '#8d5a2b'
const INK = '#1b1f3b'
const WHITE = '#ffffff'

/** Rubi, grid 16×17. Urutan sama persis dengan referensi (rect belakangan menimpa). */
export const RUBI: PixelSpriteData = {
  w: 16,
  h: 17,
  rects: [
    // jubah
    [1, 6, 2, 2, BLUE], [0, 8, 3, 6, BLUE], [0, 14, 2, 2, BLUE], [1, 9, 1, 6, BLUE_DARK],
    // pedang
    [14, 0, 1, 1, STEEL], [14, 1, 1, 9, STEEL], [15, 1, 1, 9, STEEL_DARK],
    [13, 10, 3, 1, GOLD], [14, 11, 1, 2, HILT],
    // permata
    [5, 3, 6, 1, OUTLINE],
    [4, 4, 1, 1, OUTLINE], [5, 4, 2, 1, LIGHT], [7, 4, 4, 1, RUBY], [11, 4, 1, 1, OUTLINE],
    [3, 5, 1, 1, OUTLINE], [4, 5, 2, 1, LIGHT], [6, 5, 6, 1, RUBY], [12, 5, 1, 1, OUTLINE],
    [2, 6, 1, 5, OUTLINE], [13, 6, 1, 4, OUTLINE],
    [3, 6, 2, 1, LIGHT], [5, 6, 8, 1, RUBY],
    [3, 7, 10, 1, GOLD],
    [3, 8, 1, 1, LIGHT], [4, 8, 9, 1, RUBY],
    // topeng + mata
    [1, 9, 2, 1, BLUE], [3, 9, 10, 2, BLUE],
    [5, 9, 1, 2, WHITE], [10, 9, 1, 2, WHITE], [5, 10, 1, 1, INK], [10, 10, 1, 1, INK],
    // wajah
    [3, 11, 1, 1, OUTLINE], [4, 11, 1, 1, BLUSH], [5, 11, 2, 1, RUBY], [7, 11, 2, 1, INK],
    [9, 11, 2, 1, RUBY], [11, 11, 1, 1, BLUSH], [12, 11, 1, 1, OUTLINE], [13, 11, 1, 1, RUBY],
    [4, 12, 1, 1, OUTLINE], [5, 12, 6, 1, RUBY_DARK], [7, 12, 2, 1, GOLD], [11, 12, 1, 1, OUTLINE],
    [5, 13, 1, 1, OUTLINE], [6, 13, 4, 1, RUBY_DARK], [10, 13, 1, 1, OUTLINE],
    [6, 14, 1, 1, OUTLINE], [7, 14, 2, 1, RUBY_DARK], [9, 14, 1, 1, OUTLINE],
    // kaki
    [5, 15, 2, 1, INK], [9, 15, 2, 1, INK],
    [4, 16, 3, 1, INK], [9, 16, 3, 1, INK],
  ],
}
