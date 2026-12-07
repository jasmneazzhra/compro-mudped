import type { CSSProperties } from 'react'

/** Satu persegi piksel: [x, y, lebar, tinggi, warna] dalam satuan grid. */
export type PixelRect = readonly [x: number, y: number, w: number, h: number, fill: string]

export type PixelSpriteData = {
  /** Lebar grid logis */
  w: number
  /** Tinggi grid logis */
  h: number
  /** Digambar berurutan: yang belakangan menimpa yang lebih dulu */
  rects: readonly PixelRect[]
  /** Lapisan opsional, digambar setelah `rects` sebagai `<g data-rubi-layer>` (ditampilkan lewat CSS). */
  groups?: readonly { layer: string; rects: readonly PixelRect[] }[]
}

type Props = {
  sprite: PixelSpriteData
  /** Skala bilangan bulat: 1 piksel grid = `scale` piksel layar */
  scale: number
  /** Kalau diisi, sprite diumumkan ke pembaca layar; kalau tidak, dekoratif */
  label?: string
  className?: string
  style?: CSSProperties
}

/**
 * Warna `var(--x, #fallback)` lewat properti CSS `style`, bukan atribut `fill`: var() di atribut
 * presentasi SVG tidak dijamin di semua browser (WebKit).
 */
const paint = (fill: string) => (fill.startsWith('var(') ? { style: { fill } } : { fill })

/**
 * Renderer sprite pixel-art berbasis SVG. Skala selalu dibulatkan supaya
 * setiap piksel grid jatuh tepat di piksel layar (tidak ada anti-aliasing).
 */
export function PixelSprite({ sprite, scale, label, className, style }: Props) {
  const s = Math.max(1, Math.round(scale))
  return (
    <svg
      width={sprite.w * s}
      height={sprite.h * s}
      viewBox={`0 0 ${sprite.w} ${sprite.h}`}
      shapeRendering="crispEdges"
      className={className ? `block ${className}` : 'block'}
      style={style}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {sprite.rects.map(([x, y, w, h, fill], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} {...paint(fill)} />
      ))}
      {sprite.groups?.map((g) => (
        <g key={g.layer} data-rubi-layer={g.layer}>
          {g.rects.map(([x, y, w, h, fill], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} {...paint(fill)} />
          ))}
        </g>
      ))}
    </svg>
  )
}
