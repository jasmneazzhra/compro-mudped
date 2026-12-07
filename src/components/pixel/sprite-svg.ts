import type { PixelSpriteData } from './PixelSprite'

/**
 * Sprite → string SVG (data URI) untuk tempat yang tidak bisa memakai komponen React,
 * mis. gambar OG yang dirender next/og. Skala bulat, crispEdges.
 */
export function spriteDataUri(sprite: PixelSpriteData, scale: number) {
  const rects = sprite.rects.map(([x, y, w, h, fill]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`).join('')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sprite.w * scale}" height="${sprite.h * scale}" ` +
    `viewBox="0 0 ${sprite.w} ${sprite.h}" shape-rendering="crispEdges">${rects}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

/** Props <img> lengkap (src + ukuran) untuk next/og, yang butuh width/height eksplisit. */
export function spriteImg(sprite: PixelSpriteData, scale: number) {
  return { src: spriteDataUri(sprite, scale), width: sprite.w * scale, height: sprite.h * scale }
}
