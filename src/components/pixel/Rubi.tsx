import type { CSSProperties } from 'react'
import { PixelSprite } from './PixelSprite'
import { rubiSprite, rubiSpriteGlobal } from './sprites/rubi'
import type { RubiOutfit } from './rubi-outfit'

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
  /**
   * Outfit eksplisit (pratinjau customizer). Tanpa ini Rubi mengikuti outfit pengunjung
   * lewat variabel CSS + atribut `data-rubi-*` di <html>.
   */
  outfit?: RubiOutfit
}

const GLOBAL = rubiSpriteGlobal()

export function Rubi({ size = 144, label, className, style, outfit }: Props) {
  const sprite = outfit ? rubiSprite(outfit) : GLOBAL
  const scale = Math.max(1, Math.round(size / sprite.w))
  return <PixelSprite sprite={sprite} scale={scale} label={label} className={className} style={style} />
}
