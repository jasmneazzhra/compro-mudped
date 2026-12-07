import type { PixelSpriteData } from '../PixelSprite'

// Sprite pemandangan Level 0 (design-reference/Main.dc.html). Cahaya dari kiri atas.

/** Matahari 8×8: kilau pucat di kiri atas. */
export const SUN: PixelSpriteData = {
  w: 8,
  h: 8,
  rects: [
    [2, 0, 4, 1, '#ffd23f'],
    [1, 1, 6, 1, '#ffd23f'],
    [0, 2, 8, 4, '#ffd23f'],
    [1, 6, 6, 1, '#ffd23f'],
    [2, 7, 4, 1, '#ffd23f'],
    [2, 2, 2, 1, '#fff3b0'],
  ],
}

/** Awan 11×4: bayangan biru muda di bawah. */
export const CLOUD: PixelSpriteData = {
  w: 11,
  h: 4,
  rects: [
    [3, 0, 4, 1, '#ffffff'],
    [1, 1, 8, 1, '#ffffff'],
    [0, 2, 11, 1, '#ffffff'],
    [1, 3, 9, 1, '#e3f2ff'],
  ],
}

/**
 * Siluet medan berbentuk tangga (grid logis). Dipakai sebagai background
 * yang diulang ke samping dengan skala bulat per sumbu.
 */
export type Terrain = { w: number; h: number; fill: string; points: string }

export const MOUNTAINS: Terrain = {
  w: 320,
  h: 80,
  fill: '#9aa4e6',
  points:
    '0,80 0,52 8,52 8,48 16,48 16,44 24,44 24,40 32,40 32,36 40,36 40,32 48,32 48,36 56,36 56,40 64,40 64,44 72,44 72,40 80,40 80,36 88,36 88,32 96,32 96,28 104,28 104,24 112,24 112,20 120,20 120,24 128,24 128,28 136,28 136,32 144,32 144,36 152,36 152,40 160,40 160,44 168,44 168,40 176,40 176,36 184,36 184,32 192,32 192,28 200,28 200,32 208,32 208,36 216,36 216,40 224,40 224,36 232,36 232,32 240,32 240,28 248,28 248,24 256,24 256,20 264,20 264,24 272,24 272,28 280,28 280,32 288,32 288,36 296,36 296,40 304,40 304,44 312,44 312,48 320,48 320,80',
}

export const HILLS: Terrain = {
  w: 320,
  h: 60,
  fill: '#4fb96a',
  points:
    '0,60 0,36 16,36 16,32 32,32 32,28 56,28 56,32 72,32 72,36 88,36 88,32 104,32 104,28 120,28 120,24 144,24 144,28 160,28 160,32 176,32 176,36 192,36 192,32 208,32 208,28 232,28 232,24 248,24 248,28 264,28 264,32 280,32 280,36 296,36 296,32 320,32 320,60',
}

/** CSS background untuk Terrain, skala bulat sx × sy (px layar per unit grid). */
export function terrainBackground(t: Terrain, sx: number, sy: number) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${t.w}' height='${t.h}' viewBox='0 0 ${t.w} ${t.h}' preserveAspectRatio='none' shape-rendering='crispEdges'>` +
    `<polygon fill='${t.fill}' points='${t.points}'/></svg>`
  return {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundSize: `${t.w * sx}px ${t.h * sy}px`,
    backgroundRepeat: 'repeat-x',
    backgroundPosition: 'center bottom',
    height: t.h * sy,
  } as const
}
