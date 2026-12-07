import 'server-only'
import { createHash } from 'node:crypto'
import { headers } from 'next/headers'

/** IP pengunjung (Vercel/proxy mengisi x-forwarded-for), hanya disimpan sebagai hash untuk rate limit. */
export async function ipHash() {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  return createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${ip}`)
    .digest('hex')
}
