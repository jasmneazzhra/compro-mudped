/**
 * URL publik situs (tanpa garis miring di akhir), untuk metadata, OG image, robots, dan sitemap.
 * Urutan: NEXT_PUBLIC_SERVER_URL → domain produksi Vercel → localhost.
 */
export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SERVER_URL
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = fromEnv || (vercel ? `https://${vercel}` : 'http://localhost:3000')
  return url.replace(/\/+$/, '')
}
