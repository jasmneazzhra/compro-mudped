import { ImageResponse } from 'next/og'
import { spriteImg } from '@/components/pixel/sprite-svg'
import { RUBI } from '@/components/pixel/sprites/rubi'

/** Ikon layar utama iOS (180×180): Rubi di atas latar ink, skala bulat 9×. */
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1b1f3b' }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- next/og */}
        <img {...spriteImg(RUBI, 9)} />
      </div>
    ),
    size,
  )
}
