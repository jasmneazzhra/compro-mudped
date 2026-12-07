import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { QuestCard } from '@/components/blog/QuestCard'
import { Lead, Tag } from '@/components/ui/pixel-ui'
import { ARTICLE_CATEGORIES, isArticleCategory, type ArticleCategory } from '@/lib/article-categories'
import { categoryInfo, getArticleCards } from '@/lib/articles'
import { getBlog, getChrome } from '@/lib/content'

type SearchParams = Promise<{ kategori?: string | string[]; halaman?: string | string[] }>

function parse(sp: Awaited<SearchParams>) {
  const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)
  const kategori = one(sp.kategori)
  const page = Number.parseInt(one(sp.halaman) ?? '1', 10)
  return { category: isArticleCategory(kategori) ? kategori : undefined, page: Number.isFinite(page) && page > 0 ? page : 1 }
}

function href(category: ArticleCategory | undefined, page = 1) {
  const q = new URLSearchParams()
  if (category) q.set('kategori', category)
  if (page > 1) q.set('halaman', String(page))
  const s = q.toString()
  return s ? `/artikel?${s}` : '/artikel'
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const [blog, { category, page }] = await Promise.all([getBlog(), searchParams.then(parse)])
  const canonical = href(category, page)
  return {
    title: blog.metaTitle,
    description: blog.metaDescription,
    alternates: { canonical },
    openGraph: { title: blog.metaTitle, description: blog.metaDescription, url: canonical, type: 'website', locale: 'id_ID' },
  }
}

/** /artikel: Quest Board. Filter kategori & halaman lewat query (?kategori=web3&halaman=2). */
export default async function ArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ header, footer, blog }, cards, { category, page: requested }] = await Promise.all([getChrome('artikel'), getArticleCards(), searchParams.then(parse)])

  const filtered = category ? cards.filter((c) => c.category.value === category) : cards
  const pages = Math.max(1, Math.ceil(filtered.length / blog.perPage))
  const page = Math.min(requested, pages)
  const items = filtered.slice((page - 1) * blog.perPage, page * blog.perPage)
  const labels = { questLabel: blog.questLabel, minutesLabel: blog.minutesLabel, readMoreLabel: blog.readMoreLabel }

  const chip = 'inline-flex min-h-11 items-center border-4 px-3.5 py-2 font-pixel text-[10px] leading-none no-underline'

  return (
    <>
      <a href="#konten" className="sr-only z-[60] font-pixel text-[11px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:bg-gold focus:p-4 focus:text-ink">
        Langsung ke konten
      </a>
      <Header {...header} />
      <main id="konten" tabIndex={-1} className="bg-lv5-bg text-white">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-8 px-6 pt-16 pb-20">
          <div className="flex max-w-[720px] flex-col gap-4">
            <Tag className="bg-wood text-wood-ink">{blog.boardTag}</Tag>
            <h1 className="m-0 font-pixel text-[clamp(22px,3.6vw,40px)] leading-[1.35]">{blog.boardTitle}</h1>
            <Lead className="text-lv5-muted">{blog.boardBody}</Lead>
          </div>

          <nav aria-label={blog.filterLabel} className="flex flex-wrap gap-2.5">
            <Link href={href(undefined)} aria-current={!category ? 'page' : undefined} className={`${chip} ${!category ? 'border-gold bg-gold text-ink' : 'border-ink-line text-ink-soft hover:border-gold hover:text-white'}`}>
              {blog.allLabel}
            </Link>
            {ARTICLE_CATEGORIES.map((c) => {
              const on = category === c.value
              const info = categoryInfo(c.value)
              return (
                <Link
                  key={c.value}
                  href={href(c.value)}
                  aria-current={on ? 'page' : undefined}
                  className={`${chip} ${on ? 'border-ink' : 'border-ink-line text-ink-soft hover:border-gold hover:text-white'}`}
                  style={on ? { background: info.bg, color: info.fg } : undefined}
                >
                  {c.label}
                </Link>
              )
            })}
          </nav>

          <div className="border-[6px] border-wood-dark bg-wood p-5 pt-8 shadow-px-lg shadow-ink-shadow md:p-8 md:pt-10">
            {items.length ? (
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-x-6 gap-y-9 p-0">
                {items.map((a) => (
                  <li key={a.slug} className="flex">
                    <QuestCard a={a} labels={labels} headingLevel="h2" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 border-4 border-ink bg-paper p-6 text-center text-lg text-ink">{blog.emptyText}</p>
            )}
          </div>

          {pages > 1 && (
            <nav aria-label={`${blog.pageLabel}`} className="flex flex-wrap items-center justify-center gap-3">
              {page > 1 ? (
                <Link href={href(category, page - 1)} rel="prev" className={`${chip} border-gold text-gold hover:bg-gold hover:text-ink`}>
                  {blog.prevLabel}
                </Link>
              ) : null}
              <p className="m-0 px-2 text-[15px] text-lv5-muted" aria-live="polite">
                {blog.pageLabel} {page} {blog.pageOfLabel} {pages}
              </p>
              {page < pages ? (
                <Link href={href(category, page + 1)} rel="next" className={`${chip} border-gold text-gold hover:bg-gold hover:text-ink`}>
                  {blog.nextLabel}
                </Link>
              ) : null}
            </nav>
          )}
        </div>
      </main>
      <SiteFooter {...footer} />
    </>
  )
}
