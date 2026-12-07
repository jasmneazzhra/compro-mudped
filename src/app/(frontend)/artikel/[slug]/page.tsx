import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { Header } from '@/components/layout/Header'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { ArticleBody } from '@/components/blog/ArticleBody'
import { QuestCard } from '@/components/blog/QuestCard'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { PixelButton, Tag } from '@/components/ui/pixel-ui'
import { categoryInfo, getArticleBySlug, getArticleCards, relatedCards } from '@/lib/articles'
import { getChrome, mediaUrl, toJakartaDate, waLink } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'
import type { Media } from '@/payload-types'

/** Halaman dibangun statis lalu diperbarui saat artikel disimpan (hook) atau tiap jam. */
export const revalidate = 3600

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  return (await getArticleCards()).map((a) => ({ slug: a.slug }))
}

const ogUrl = (m: number | Media | null | undefined) => {
  const url = m && typeof m === 'object' ? mediaUrl(m, 'w_1200,h_630,c_fill,g_auto') : undefined
  return url ? new URL(url, siteUrl()).toString() : undefined
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const a = await getArticleBySlug(slug)
  if (!a) return {}
  const title = a.seo?.metaTitle || a.title
  const description = a.seo?.metaDescription || a.excerpt
  const image = ogUrl(a.seo?.ogImage) ?? ogUrl(a.cover)
  const url = `/artikel/${a.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description,
      url,
      locale: 'id_ID',
      publishedTime: a.publishedAt ?? undefined,
      modifiedTime: a.updatedAt,
      ...(image ? { images: [{ url: image, width: 1200, height: 630 }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [image] } : {}) },
  }
}

const fmt = (iso: string) => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params
  const [a, chrome, cards] = await Promise.all([getArticleBySlug(slug), getChrome('artikel'), getArticleCards()])
  if (!a || !a.slug) notFound()

  const { header, footer, settings, blog } = chrome
  const cat = categoryInfo(a.category)
  const published = a.publishedAt ?? a.updatedAt
  const author = a.author && typeof a.author === 'object' ? a.author : null
  const cover = a.cover && typeof a.cover === 'object' && a.cover.url ? a.cover : null
  const coverSrc = cover ? (mediaUrl(cover, 'w_1440,h_810,c_fill,g_auto') ?? cover.url!) : null
  const related = relatedCards(cards, { slug: a.slug, category: a.category })
  const wa = waLink(settings, blog.ctaMessage.replaceAll('{judul}', a.title))
  const labels = { questLabel: blog.questLabel, minutesLabel: blog.minutesLabel, readMoreLabel: blog.readMoreLabel }

  const url = `${siteUrl()}/artikel/${a.slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.seo?.metaDescription || a.excerpt,
    datePublished: published,
    dateModified: a.updatedAt,
    mainEntityOfPage: url,
    url,
    inLanguage: 'id-ID',
    articleSection: cat.label,
    ...(author ? { author: { '@type': 'Person', name: author.name } } : {}),
    ...(ogUrl(a.seo?.ogImage) ?? ogUrl(a.cover) ? { image: ogUrl(a.seo?.ogImage) ?? ogUrl(a.cover) } : {}),
    publisher: { '@type': 'Organization', name: settings.companyName || settings.siteName, logo: `${siteUrl()}/assets/favicon-rubi.svg` },
  }

  return (
    <>
      <a href="#konten" className="sr-only z-[60] font-pixel text-[11px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:bg-gold focus:p-4 focus:text-ink">
        Langsung ke konten
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Header {...header} />
      <main id="konten" tabIndex={-1} className="bg-paper text-ink">
        <article className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-6 pt-10 pb-16">
          <Link href="/artikel" className="mx-auto inline-flex min-h-11 w-full max-w-[65ch] items-center font-pixel text-[10px] text-ruby-hover hover:text-ruby-dark">
            {blog.backLabel}
          </Link>
          <header className="mx-auto flex w-full max-w-[65ch] flex-col gap-5">
            <Tag className="border-[3px] border-ink" style={{ background: cat.bg, color: cat.fg }}>
              {cat.label}
            </Tag>
            <h1 className="m-0 font-pixel text-[clamp(20px,3.2vw,32px)] leading-[1.5] text-ink">{a.title}</h1>
            <p className="m-0 text-lg leading-relaxed text-paper-text">{a.excerpt}</p>
            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 border-y-[3px] border-dashed border-lv3-dash py-3 text-[15px] text-paper-text">
              {author && (
                <>
                  <span>
                    {blog.byLabel} <strong className="text-ink">{author.name}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <time dateTime={toJakartaDate(published)}>{fmt(published)}</time>
              <span aria-hidden="true">·</span>
              <span>
                {a.readMinutes ?? 1} {blog.minutesLabel}
              </span>
            </p>
          </header>

          {coverSrc && cover && (
            <figure className="m-0 border-4 border-ink shadow-px-md shadow-ink">
              <img src={coverSrc} alt={cover.alt ?? ''} width={1440} height={810} className="block aspect-video h-auto w-full object-cover [image-rendering:pixelated]" />
            </figure>
          )}

          <div className="mx-auto w-full max-w-[65ch]">
            <ArticleBody data={a.content as SerializedEditorState} />
          </div>

          {/* id "mulai": tombol WhatsApp melayang menyembunyikan diri saat CTA ini terlihat. */}
          <section id="mulai" aria-labelledby="artikel-cta-title" className="mx-auto mt-6 flex w-full max-w-[65ch] flex-col items-center gap-4 border-4 border-ink bg-final-card p-6 text-center text-white shadow-px-md shadow-ink md:flex-row md:text-left">
            <div className="flex-none animate-bob">
              <RubiTrigger size={80} />
            </div>
            <div className="flex flex-col items-center gap-3 md:items-start">
              <span className="font-pixel text-[10px] text-exp">{blog.ctaTag}</span>
              <h2 id="artikel-cta-title" className="m-0 font-pixel text-[15px] leading-[1.6] text-gold">
                {blog.ctaTitle}
              </h2>
              <p className="m-0 text-[15px] leading-relaxed text-ink-soft">{blog.ctaBody}</p>
              <PixelButton href={wa} target="_blank" rel="noopener" className="bg-ruby-hover shadow-black!">
                {blog.ctaLabel}
              </PixelButton>
            </div>
          </section>
        </article>

        {related.length > 0 && (
          <section aria-labelledby="artikel-terkait-title" className="bg-lv5-bg px-6 py-16 text-white">
            <div className="mx-auto flex max-w-[1120px] flex-col gap-8">
              <h2 id="artikel-terkait-title" className="m-0 font-pixel text-[clamp(16px,2.4vw,22px)] leading-[1.5]">
                {blog.relatedTitle}
              </h2>
              <div className="border-[6px] border-wood-dark bg-wood p-5 pt-8 shadow-px-lg shadow-ink-shadow md:p-8 md:pt-10">
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-6 gap-y-9">
                  {related.map((r) => (
                    <QuestCard key={r.slug} a={r} labels={labels} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter {...footer} />
    </>
  )
}
