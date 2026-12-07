import 'server-only'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import type { Article, Media } from '@/payload-types'
import { PALETTE } from '@/payload/fields'
import { ARTICLES_TAG } from '@/payload/hooks/revalidate'
import { ARTICLE_CATEGORIES, type ArticleCategory } from './article-categories'
import { getPayloadClient, mediaUrl, toJakartaDate } from './content'

/**
 * Data blog untuk halaman. Semua query `overrideAccess: false` tanpa user: aturan akses
 * collection berlaku, jadi publik hanya mendapat artikel Terbit yang tanggalnya sudah tiba,
 * dan relasi ke koleksi privat tidak ikut terisi.
 */

export type CategoryInfo = { value: ArticleCategory; label: string; bg: string; fg: string }
export type CoverImage = { src: string; srcSet?: string; alt: string }
export type ArticleCard = {
  slug: string
  title: string
  excerpt: string
  category: CategoryInfo
  /** YYYY-MM-DD (WIB) dan label tampilan, mis. "7 Des 2026". */
  date: string
  dateLabel: string
  updatedAt: string
  readMinutes: number
  cover?: CoverImage
  author?: string
}

export function categoryInfo(value: string): CategoryInfo {
  const c = ARTICLE_CATEGORIES.find((x) => x.value === value) ?? ARTICLE_CATEGORIES[0]
  return { value: c.value, label: c.label, bg: PALETTE[c.color].surface, fg: PALETTE[c.color].on }
}

const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

/** Cover 16:9 dari Cloudinary, dipotong pas ukuran tampil (1× dan 2×). */
export function coverImage(m: number | Media | null | undefined, width: number): CoverImage | undefined {
  if (!m || typeof m !== 'object' || !m.url) return undefined
  const size = (w: number) => `w_${w},h_${Math.round((w * 9) / 16)},c_fill,g_auto`
  const one = mediaUrl(m, size(width))!
  const two = mediaUrl(m, size(width * 2))!
  return { src: one, srcSet: one !== two ? `${one} 1x, ${two} 2x` : undefined, alt: m.alt }
}

function toCard(a: Pick<Article, 'slug' | 'title' | 'excerpt' | 'category' | 'publishedAt' | 'readMinutes' | 'cover' | 'author' | 'updatedAt'>): ArticleCard {
  const published = a.publishedAt ?? a.updatedAt
  return {
    slug: a.slug ?? '',
    title: a.title,
    excerpt: a.excerpt,
    category: categoryInfo(a.category),
    date: toJakartaDate(published),
    dateLabel: dateLabel(published),
    updatedAt: a.updatedAt,
    readMinutes: a.readMinutes ?? 1,
    cover: coverImage(a.cover, 400),
    author: a.author && typeof a.author === 'object' ? a.author.name : undefined,
  }
}

/** Semua artikel terbit (ringkas, tanpa isi), terbaru dulu. Di-cache; dibuang oleh hook artikel. */
export const getArticleCards = unstable_cache(
  async (): Promise<ArticleCard[]> => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      overrideAccess: false,
      depth: 1,
      limit: 500,
      sort: '-publishedAt',
      select: { title: true, slug: true, excerpt: true, category: true, publishedAt: true, readMinutes: true, cover: true, author: true, updatedAt: true },
    })
    return res.docs.filter((d) => d.slug).map(toCard)
  },
  ['article-cards-v1'],
  { tags: [ARTICLES_TAG], revalidate: 3600 },
)

/** Satu artikel lengkap (isi + relasi), atau null kalau tidak ada / belum terbit. */
export const getArticleBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'articles',
    overrideAccess: false,
    depth: 2,
    limit: 1,
    where: { slug: { equals: slug } },
  })
  return res.docs[0] ?? null
})

/** Artikel terkait: kategori sama dulu, lalu terbaru lainnya; maksimal `n`. */
export function relatedCards(all: ArticleCard[], current: { slug: string; category: string }, n = 3) {
  const others = all.filter((a) => a.slug !== current.slug)
  const same = others.filter((a) => a.category.value === current.category)
  const rest = others.filter((a) => a.category.value !== current.category)
  return [...same, ...rest].slice(0, n)
}
