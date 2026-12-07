'use client'

import { useRef } from 'react'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Bubble, Lead, SectionTitle, Tag } from '@/components/ui/pixel-ui'

export type FaqContent = {
  tag: string
  title: string
  body: string
  bubble: string
  items: { q: string; a: string }[]
}

const SYMBOLS = [
  { ch: '?', pos: 'top-[8%] left-[4%]', size: 'text-[96px]', float: 200 },
  { ch: '?', pos: 'top-[40%] right-[5%]', size: 'text-[140px]', float: -140 },
  { ch: '?', pos: 'bottom-[6%] left-[12%]', size: 'text-[64px]', float: 90 },
  { ch: '!', pos: 'top-[12%] right-[26%]', size: 'text-5xl', float: -60 },
]

/** Level 7: FAQ "Tanya NPC". Accordion <details> native; Rubi + balon melayang. */
export function Faq({ content }: { content: FaqContent }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)

  return (
    <section ref={ref} id="level-7" aria-labelledby="level-7-title" className="relative overflow-hidden bg-ink px-6 pt-24 pb-[120px] text-white">
      <div aria-hidden="true" className="absolute inset-0 font-pixel text-lv7-symbol">
        {SYMBOLS.map((s) => (
          <span key={s.pos} data-float={s.float} className={`absolute ${s.pos} ${s.size}`}>
            {s.ch}
          </span>
        ))}
      </div>

      {/* Rubi + balon di margin kanan; hanya ≥1280px supaya tidak tertutup kartu FAQ */}
      <div data-float="-80" className="absolute right-[4%] bottom-0 flex flex-col items-center gap-3 max-xl:hidden">
        <Bubble className="border-lv5-outline p-2.5 text-[9px] whitespace-pre-line">{content.bubble}</Bubble>
        <RubiTrigger size={112} />
      </div>

      <div className="relative mx-auto flex max-w-[900px] flex-col gap-7">
        <div className="flex flex-col gap-4">
          <Tag className="bg-orange text-ink">{content.tag}</Tag>
          <SectionTitle id="level-7-title">{content.title}</SectionTitle>
          <Lead className="text-ink-soft">{content.body}</Lead>
        </div>

        <div className="flex flex-col gap-3.5">
          {content.items.map((it) => (
            <details key={it.q} className="group border-4 border-lv5-outline bg-dialog shadow-px-sm shadow-lv5-outline">
              <summary className="flex cursor-pointer list-none items-start gap-3.5 px-5 py-[18px] font-pixel text-xs leading-[1.7] group-open:text-gold [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="text-gold">
                  ?
                </span>
                <span>{it.q}</span>
              </summary>
              <p className="m-0 pr-5 pb-5 pl-12 text-base leading-[1.65] text-lv7-answer">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
