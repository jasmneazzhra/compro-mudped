import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getOgContent } from '@/lib/content'
import { spriteImg } from '@/components/pixel/sprite-svg'
import { RUBI } from '@/components/pixel/sprites/rubi'
import { CLOUD, SUN } from '@/components/pixel/sprites/scenery'

/**
 * Gambar pratinjau (Open Graph) 1200×630: langit, rumput, dan tanah ala Level 0, Rubi, dan
 * teks dari CMS (nama situs + judul hero). Dibangun ulang bersama halaman saat konten berubah.
 */
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 3600

export async function generateImageMetadata() {
  const { alt } = await getOgContent()
  return [{ id: 'og', alt, size, contentType }]
}

const C = {
  sky: ['#8fd3ff', '#a3dcff', '#b8e5ff', '#cdeeff'],
  grass: '#6fd65a',
  grassDark: '#4caf50',
  dirt: '#8a5a2b',
  dirtDark: '#7a4c22',
  ink: '#1b1f3b',
  gold: '#ffd23f',
}

export default async function OgImage() {
  const [{ name, title, tag }, font] = await Promise.all([
    getOgContent(),
    readFile(join(process.cwd(), 'src/app/(frontend)/_og/PressStart2P-Regular.ttf')),
  ])
  const cell = 30 // kotak checker tanah
  const ground = 150

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'PressStart' }}>
        {/* Langit: pita warna datar (tanpa gradien halus). Satori tidak mendukung `inset`. */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
          {C.sky.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- next/og */}
        <img {...spriteImg(SUN, 10)} style={{ position: 'absolute', top: 40, right: 60 }} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- next/og */}
        <img {...spriteImg(CLOUD, 6)} style={{ position: 'absolute', top: 70, left: 640 }} />

        {/* Tanah: rumput + checker */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: ground, display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 15, background: C.grass }} />
          <div style={{ height: 9, background: C.grassDark }} />
          <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', background: C.dirt }}>
            {Array.from({ length: Math.ceil(1200 / cell) * 5 }, (_, i) => {
              const row = Math.floor(i / 40)
              return <div key={i} style={{ width: cell, height: cell, background: (i + row) % 2 ? C.dirtDark : C.dirt }} />
            })}
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- next/og */}
        <img {...spriteImg(RUBI, 16)} style={{ position: 'absolute', right: 90, bottom: ground - 8 }} />

        {/* Teks */}
        <div style={{ position: 'absolute', left: 70, top: 70, width: 740, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <div style={{ display: 'flex' }}>
            <div style={{ background: C.gold, color: C.ink, fontSize: 22, padding: '14px 18px', boxShadow: `6px 6px 0 ${C.ink}` }}>
              {name}
            </div>
          </div>
          <div style={{ fontSize: 40, lineHeight: 1.45, color: C.ink, textShadow: '4px 4px 0 #ffffff' }}>{title}</div>
          <div style={{ fontSize: 18, color: C.ink, opacity: 0.8 }}>{tag}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'PressStart', data: font, style: 'normal', weight: 400 }] },
  )
}
