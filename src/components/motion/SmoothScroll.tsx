'use client'

import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Instance Lenis yang aktif (null pada reduced-motion / sebelum mount), mis. untuk stop() saat dialog terbuka. */
export const lenisRef: { current: Lenis | null } = { current: null }

/**
 * Satu-satunya instance Lenis, disinkronkan dengan ticker GSAP dan ScrollTrigger.
 * Dengan prefers-reduced-motion: tanpa Lenis, scroll native.
 * Juga menangani link anchor (#level-x) supaya memperhitungkan tinggi header.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (!reduce) {
      lenis = new Lenis({ autoRaf: false })
      lenisRef.current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const l = lenis
      tick = (time) => l.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      const hash = a?.getAttribute('href')
      if (!hash || hash.length < 2) return
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!target) return
      e.preventDefault()
      // Offset header sudah ditangani lewat `scroll-padding-top: var(--header-h)` di <html>,
      // yang dibaca oleh Lenis maupun scroll native.
      if (lenis) lenis.scrollTo(target)
      else target.scrollIntoView()
      history.replaceState(null, '', hash)
      // Pindahkan fokus ke tujuan (seperti anchor bawaan browser) supaya Tab berikutnya
      // melanjutkan dari section itu, bukan dari header.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
    }
    document.addEventListener('click', onClick)

    // Font pixel mengubah tinggi teks: hitung ulang posisi trigger/pin setelah font siap.
    let alive = true
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh())

    return () => {
      alive = false
      document.removeEventListener('click', onClick)
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      if (lenisRef.current === lenis) lenisRef.current = null
    }
  }, [])

  return <>{children}</>
}
