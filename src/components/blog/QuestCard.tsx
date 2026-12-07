import Link from 'next/link'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { COIN_SPIN } from '@/components/pixel/sprites/game'
import type { ArticleCard } from '@/lib/articles'

export type QuestCardLabels = { questLabel: string; minutesLabel: string; readMoreLabel: string }

/**
 * Kartu artikel bergaya lembar quest yang ditempel di papan: paku merah, cover 16:9
 * (atau gambar pixel bawaan), label kategori, judul pixel. Seluruh kartu bisa diklik
 * lewat tautan judul (pseudo-element), jadi hanya satu tautan per kartu untuk pembaca layar.
 */
export function QuestCard({ a, labels, headingLevel = 'h3', ...rest }: { a: ArticleCard; labels: QuestCardLabels; headingLevel?: 'h2' | 'h3' } & Record<`data-${string}`, string | boolean | undefined>) {
  const H = headingLevel
  return (
    <article {...rest} className="group relative flex w-full flex-col border-4 border-ink bg-paper shadow-px-md shadow-wood-dark">
      <span aria-hidden="true" className="absolute -top-3 left-1/2 z-[1] size-4 -translate-x-1/2 border-[3px] border-ruby-outline bg-ruby" />
      <div className="relative aspect-video overflow-hidden border-b-4 border-ink" style={{ background: a.category.bg }}>
        {a.cover ? (
          <img
            src={a.cover.src}
            srcSet={a.cover.srcSet}
            alt=""
            width={400}
            height={225}
            loading="lazy"
            decoding="async"
            className="size-full object-cover [image-rendering:pixelated]"
          />
        ) : (
          <div aria-hidden="true" className="grid size-full place-items-center">
            <PixelSprite sprite={COIN_SPIN} scale={7} className="animate-spin-coin" />
          </div>
        )}
        <span className="absolute top-3 left-3 border-[3px] border-ink px-2 py-1.5 font-pixel text-[9px] leading-none" style={{ background: a.category.bg, color: a.category.fg }}>
          {a.category.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="font-pixel text-[9px] text-lv3-label">{labels.questLabel}</span>
        <H className="m-0 font-pixel text-[13px] leading-[1.6] text-ink">
          <Link href={`/artikel/${a.slug}`} className="block min-h-11 text-ink no-underline after:absolute after:inset-0 after:content-[''] group-hover:underline hover:text-ink">
            {a.title}
          </Link>
        </H>
        <p className="m-0 line-clamp-3 text-[15px] leading-normal text-paper-text">{a.excerpt}</p>
        <p className="m-0 mt-auto flex flex-wrap gap-x-2 border-t-[3px] border-dashed border-lv3-dash pt-3 text-sm text-paper-text">
          <time dateTime={a.date}>{a.dateLabel}</time>
          <span aria-hidden="true">·</span>
          <span>
            {a.readMinutes} {labels.minutesLabel}
          </span>
        </p>
        <span aria-hidden="true" className="font-pixel text-[10px] text-ruby-hover group-hover:text-ruby-dark">
          {labels.readMoreLabel}
        </span>
      </div>
    </article>
  )
}
