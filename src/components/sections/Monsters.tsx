'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { PixelSprite } from '@/components/pixel/PixelSprite'
import { RubiTrigger } from '@/components/rubi/RubiTrigger'
import { COIN_REWARD, monster } from '@/components/pixel/sprites/game'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Bubble, Lead, PixelButton, SectionTitle, Tag } from '@/components/ui/pixel-ui'

export type MonsterItem = { id: string; name: string; hint: string; fix: string; color: string }

export type MonstersContent = {
  tag: string
  title: string
  body: string
  bubble: string
  rewardLabel: string
  counterLabel: string
  doneCta: { label: string; href: string }
  monsters: MonsterItem[]
}

/**
 * Level 1: monster = masalah klien. Klik monster → jadi koin, "+100 EXP",
 * section bergetar. Klik lagi → monster muncul kembali.
 */
export function Monsters({ content }: { content: MonstersContent }) {
  const ref = useRef<HTMLElement>(null)
  const [defeated, setDefeated] = useState<Record<string, boolean>>({})
  const [shake, setShake] = useState(false)
  const baseId = useId()
  const shakeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useScrollFx(ref)
  useEffect(() => () => clearTimeout(shakeTimer.current), [])

  const hit = (id: string) => {
    const wasDefeated = !!defeated[id]
    setDefeated((d) => ({ ...d, [id]: !d[id] }))
    if (wasDefeated) return
    setShake(true)
    clearTimeout(shakeTimer.current)
    shakeTimer.current = setTimeout(() => setShake(false), 380)
  }

  const total = content.monsters.length
  const count = content.monsters.filter((m) => defeated[m.id]).length

  return (
    <section
      ref={ref}
      id="level-1"
      aria-labelledby="level-1-title"
      className={`relative overflow-hidden bg-lv1-bg px-6 pt-24 pb-[136px] text-lv1-text ${shake ? 'animate-shake' : ''}`}
    >
      {/* Pilar */}
      <div data-float="140" aria-hidden="true" className="absolute inset-x-0 -inset-y-[140px]">
        {['left-[3%]', 'left-[52%]', 'right-[3%]'].map((pos) => (
          <div key={pos} className={`absolute inset-y-0 ${pos} w-[72px] border-x-[6px] border-lv1-pillar-edge bg-lv1-pillar`} />
        ))}
      </div>

      {/* Obor */}
      <div data-float="-70" aria-hidden="true" className="absolute inset-0">
        {[
          // Obor tidak menimpa judul: kiri menempel di pilar tengah; keduanya disembunyikan < 1024px.
          { pos: 'top-[110px] left-[calc(52%+96px)] max-lg:hidden', delay: '0s' },
          { pos: 'top-[150px] left-[78%] max-lg:hidden', delay: '.3s' },
        ].map((t) => (
          <div key={t.pos} className={`absolute ${t.pos} flex flex-col items-center`}>
            <div
              className="h-5 w-4 animate-flick bg-torch shadow-[0_0_0_4px_var(--color-torch-glow)]"
              style={{ animationDelay: t.delay }}
            />
            <div className="h-[30px] w-2 bg-wood-dark" />
          </div>
        ))}
      </div>

      <div className="relative mx-auto flex max-w-[1120px] flex-col gap-10">
        <div className="flex max-w-[680px] flex-col gap-4">
          <Tag className="bg-orange text-ink">{content.tag}</Tag>
          <SectionTitle id="level-1-title">{content.title}</SectionTitle>
          <Lead className="text-lv1-muted">{content.body}</Lead>
        </div>

        <div className="flex flex-wrap items-end gap-8">
          <div className="flex flex-none flex-col items-center gap-3">
            <Bubble className="border-lv1-outline">{content.bubble}</Bubble>
            <div className="animate-bob">
              <RubiTrigger size={112} />
            </div>
          </div>

          <div className="grid min-w-0 flex-[999_1_560px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
            {content.monsters.map((m) => {
              const isDown = !!defeated[m.id]
              return (
                <button
                  key={m.id}
                  type="button"
                  data-pop
                  onClick={() => hit(m.id)}
                  aria-pressed={isDown}
                  aria-describedby={`${baseId}-${m.id}`}
                  className="relative flex min-h-[250px] cursor-pointer flex-col items-center gap-2.5 border-4 border-lv1-outline bg-lv1-card px-4 py-5 text-inherit shadow-px-md shadow-lv1-outline hover:bg-lv1-card-hover"
                >
                  {isDown ? (
                    <>
                      <PixelSprite sprite={COIN_REWARD} scale={12} className="animate-boom" />
                      <span aria-hidden="true" className="absolute top-[18px] right-3.5 animate-exp-up font-pixel text-[11px] text-gold">
                        {content.rewardLabel}
                      </span>
                    </>
                  ) : (
                    <PixelSprite sprite={monster(m.color)} scale={12} className="animate-wob" />
                  )}
                  {/* Nama tombol = teks yang terlihat (+ kata kerja generik); kalah/belum lewat aria-pressed. */}
                  <span className="text-center font-pixel text-xs leading-normal">
                    <span className="sr-only-text">Serang monster </span>
                    {m.name}
                  </span>
                  <span
                    id={`${baseId}-${m.id}`}
                    className={`text-center text-sm leading-normal ${isDown ? 'text-exp' : 'text-lv1-muted'}`}
                  >
                    {isDown ? m.fix : m.hint}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <p className="m-0 font-pixel text-xs text-exp" aria-live="polite">
            {count} / {total} {content.counterLabel}
          </p>
          {count === total && (
            <PixelButton href={content.doneCta.href} className="bg-teal text-ink! hover:text-ink!">
              {content.doneCta.label}
            </PixelButton>
          )}
        </div>
      </div>

      {/* Lantai */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 border-t-[6px] border-lv1-outline bg-lv1-card-hover" />
    </section>
  )
}
