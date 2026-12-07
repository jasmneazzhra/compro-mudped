import type { PaletteKey } from '@/payload/fields'

/**
 * Kategori artikel (tetap, sesuai permintaan). Warna = kunci PALETTE, jadi label kategori
 * memakai pasangan surface/on yang lolos kontras AA.
 */
export const ARTICLE_CATEGORIES = [
  { value: 'web3', label: 'Web3', color: 'violet' },
  { value: 'blockchain', label: 'Blockchain', color: 'blue' },
  { value: 'kripto', label: 'Kripto', color: 'gold' },
  { value: 'tutorial', label: 'Tutorial', color: 'teal' },
  { value: 'kabar', label: 'Kabar Mudapedia', color: 'ruby' },
] as const satisfies readonly { value: string; label: string; color: PaletteKey }[]

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number]['value']

export const isArticleCategory = (v: unknown): v is ArticleCategory => ARTICLE_CATEGORIES.some((c) => c.value === v)
