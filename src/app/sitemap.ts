import type { MetadataRoute } from 'next'
import { getArticleCards } from '@/lib/articles'
import { siteUrl } from '@/lib/site-url'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl()
  const articles = await getArticleCards()
  return [
    { url: `${url}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${url}/artikel`, changeFrequency: 'weekly', priority: 0.8, lastModified: articles[0]?.updatedAt },
    ...articles.map((a) => ({ url: `${url}/artikel/${a.slug}`, lastModified: a.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}
