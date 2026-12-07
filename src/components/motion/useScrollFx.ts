'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export type FxConditions = { desktop: boolean }
/** Efek khusus section; boleh mengembalikan fungsi cleanup. Dipanggil di dalam gsap.matchMedia (sudah bebas reduced-motion). */
export type ExtraFx = (root: HTMLElement, c: FxConditions) => void | (() => void)

/**
 * Efek scroll bersama, setara kelas di design-reference/Main.dc.html:
 *
 * - `data-pop`        muncul dari bawah (opacity 0, y 60, scale .7), rentang "entry 0% → cover 30%"
 * - `data-sin="x"`    masuk dari samping. x dalam px ("-260") atau persen ("-100%"), "entry 0% → cover 35%"
 * - `data-zin`        zoom-in dari scale 2.4, "entry 10% → cover 40%"
 * - `data-float="d"`  parallax: y dari d ke -d selama elemen melintasi layar (desktop saja)
 *
 * Semua di-scrub dengan scroll, posisi dibulatkan ke piksel penuh.
 * Reduced-motion: tidak ada efek, konten tampil apa adanya.
 */
export function useScrollFx(scope: RefObject<HTMLElement | null>, extra?: ExtraFx) {
  const extraRef = useRef(extra)
  useEffect(() => {
    extraRef.current = extra
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const mm = gsap.matchMedia()

    mm.add(
      { desktop: '(min-width: 761px)', reduce: '(prefers-reduced-motion: reduce)' },
      (ctx) => {
        const { desktop = false, reduce = false } = ctx.conditions ?? {}
        if (reduce) return

        const q = gsap.utils.selector(root)
        const vh = () => window.innerHeight
        /** Panjang rentang "cover" (CSS view timeline) sebanyak `pct` untuk elemen el. */
        const cover = (el: HTMLElement, pct: number) => () => `+=${pct * (vh() + el.offsetHeight)}`

        for (const el of q('[data-pop]') as HTMLElement[]) {
          gsap.fromTo(
            el,
            { opacity: 0, y: 60, scale: 0.7 },
            {
              opacity: 1, y: 0, scale: 1, ease: 'none', snap: 'y',
              scrollTrigger: { trigger: el, start: 'top bottom', end: cover(el, 0.3), scrub: true },
            },
          )
        }

        for (const el of q('[data-sin]') as HTMLElement[]) {
          const v = el.dataset.sin ?? '-200'
          const from = v.endsWith('%') ? { xPercent: parseFloat(v), x: 0 } : { x: parseFloat(v), xPercent: 0 }
          gsap.fromTo(
            el,
            { ...from, opacity: 0 },
            {
              x: 0, xPercent: 0, opacity: 1, ease: 'none', snap: 'x',
              scrollTrigger: { trigger: el, start: 'top bottom', end: cover(el, 0.35), scrub: true },
            },
          )
        }

        for (const el of q('[data-zin]') as HTMLElement[]) {
          gsap.fromTo(
            el,
            { scale: 2.4, opacity: 0 },
            {
              scale: 1, opacity: 1, ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: () => `top bottom-=${0.1 * el.offsetHeight}`,
                end: cover(el, 0.3),
                scrub: true,
              },
            },
          )
        }

        if (desktop) {
          for (const el of q('[data-float]') as HTMLElement[]) {
            const d = parseFloat(el.dataset.float ?? '0')
            gsap.fromTo(
              el,
              { y: d },
              {
                y: -d, ease: 'none', snap: 'y',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
              },
            )
          }
        }

        return extraRef.current?.(root, { desktop }) ?? undefined
      },
      root,
    )

    return () => mm.revert()
  }, [scope])
}
