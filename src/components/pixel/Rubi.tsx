import type { CSSProperties } from 'react'
import { PixelSprite } from './PixelSprite'
import { RUBI } from './sprites/rubi'

type Props = {
  /**
   * Lebar yang diinginkan dalam px. Dibulatkan ke kelipatan 16 terdekat
   * (skala bulat), mis. 140 → 144, 200 → 208. Tinggi = skala × 17.
   */
  size?: number
  /** Label untuk pembaca layar. Kosongkan kalau Rubi hanya dekorasi. */
  label?: string
  className?: string
  style?: CSSProperties
}

export function Rubi({ size = 144, label, className, style }: Props) {
  const scale = Math.max(1, Math.round(size / RUBI.w))
  return <PixelSprite sprite={RUBI} scale={scale} label={label} className={className} style={style} />
}
