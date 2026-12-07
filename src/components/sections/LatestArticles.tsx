'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Lead, SectionTitle, Tag } from '@/components/ui/pixel-ui'
import { QuestCard, type QuestCardLabels } from '@/components/blog/QuestCard'
import type { ArticleCard } from '@/lib/articles'

export type LatestArticlesContent = QuestCardLabels & {
  tag: string
  title: string
  body: string
  linkLabel: string
}

/** Section kecil "Artikel terbaru" (sebelum FAQ): papan kayu dengan 3 lembar quest. */
export function LatestArticles({ content, articles }: { content: LatestArticlesContent; articles: ArticleCard[] }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  return (
    <section ref={ref} id="artikel-terbaru" aria-labelledby="artikel-terbaru-title" className="relative overflow-hidden bg-lv5-bg px-6 py-24 text-white">
      <div className="relative mx-auto flex max-w-[1120px] flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex max-w-[640px] flex-col gap-4">
            <Tag className="bg-wood text-wood-ink">{content.tag}</Tag>
            <SectionTitle id="artikel-terbaru-title">{content.title}</SectionTitle>
            <Lead className="text-lv5-muted">{content.body}</Lead>
          </div>
          <Link href="/artikel" className="inline-flex min-h-11 items-center border-4 border-gold px-4 py-3 font-pixel text-[11px] text-gold no-underline hover:bg-gold hover:text-ink">
            {content.linkLabel}
          </Link>
        </div>
        <div className="border-[6px] border-wood-dark bg-wood p-5 pt-8 shadow-px-lg shadow-ink-shadow md:p-8 md:pt-10">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-6 gap-y-9">
            {articles.map((a) => (
              <QuestCard key={a.slug} a={a} labels={content} data-pop />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
