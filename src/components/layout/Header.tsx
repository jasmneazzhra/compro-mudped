'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ExpBar } from './ExpBar'

export type NavItem = { label: string; href: string; /** Halaman yang sedang dibuka (aria-current). */ current?: boolean }

export type HeaderProps = {
  logo: string
  /** Default "#level-0" (landing). Halaman lain: "/". */
  logoHref?: string
  nav: NavItem[]
  expLabel: string
  cta: { label: string; href: string }
}

/** Header sticky: logo, nav level, bar EXP, tombol CTA (WhatsApp). */
export function Header({ logo, logoHref = '#level-0', nav, expLabel, cta }: HeaderProps) {
  const ref = useRef<HTMLElement>(null)

  // Tinggi header dipakai untuk offset anchor (scroll-padding & Lenis) dan posisi pin Level 2.
  // Diisi langsung saat mount (sebelum effect section lain berjalan), lalu dipantau.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    let last = -1
    const sync = () => {
      const h = el.offsetHeight
      if (h === last) return
      const first = last === -1
      last = h
      root.style.setProperty('--header-h', `${h}px`)
      if (!first) ScrollTrigger.refresh()
    }
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Menu HP: tutup dengan Escape atau saat layar dilebarkan ke desktop.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus() // jangan biarkan fokus tertinggal di link yang disembunyikan
    }
    const mq = window.matchMedia('(min-width: 761px)')
    const onMq = () => mq.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  return (
    <header
      ref={ref}
      className="sticky top-0 z-50 flex flex-wrap items-center gap-x-5 gap-y-2 border-b-4 border-ink-shadow bg-ink px-4 py-2 text-white md:gap-y-3 md:px-6 md:py-2.5"
    >
      <a
        href={logoHref}
        className="inline-flex min-h-11 items-center font-pixel text-sm text-gold no-underline hover:text-white max-md:mr-auto max-md:text-xs"
      >
        {logo}
      </a>
      {/* Tombol menu sebelum <nav> di DOM: Tab berikutnya setelah membuka menu masuk ke isinya. */}
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setOpen((v) => !v)}
        className="grid size-11 place-items-center border-2 border-ink-line text-ink-soft hover:border-gold hover:text-white md:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
          {open ? (
            <path d="M0 0h1v1H0zM4 0h1v1H4zM1 1h1v1H1zM3 1h1v1H3zM2 2h1v1H2zM1 3h1v1H1zM3 3h1v1H3zM0 4h1v1H0zM4 4h1v1H4z" />
          ) : (
            <path d="M0 0h5v1H0zM0 2h5v1H0zM0 4h5v1H0z" />
          )}
        </svg>
      </button>
      {/*
        < 761px: panel melayang di bawah header (position absolute), jadi tinggi header
        (dipakai offset anchor & pin Level 2) tidak berubah saat menu dibuka.
      */}
      <nav
        id={menuId}
        aria-label="Menu utama"
        className={`flex-wrap gap-1.5 md:flex max-md:absolute max-md:inset-x-0 max-md:top-full max-md:border-b-4 max-md:border-ink-shadow max-md:bg-ink max-md:px-4 max-md:pt-2 max-md:pb-4 ${open ? 'flex' : 'hidden'}`}
      >
        {nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={item.current ? 'page' : undefined}
            onClick={() => setOpen(false)}
            className="border-2 border-ink-line px-[9px] aria-[current=page]:border-gold aria-[current=page]:text-gold py-4 font-pixel text-[9px] leading-none text-ink-soft no-underline hover:border-gold hover:text-white max-md:grow max-md:text-center"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <ExpBar label={expLabel} className="max-md:order-last max-md:basis-full" />
      <a
        href={cta.href}
        target="_blank"
        rel="noopener"
        className="inline-flex min-h-11 items-center bg-ruby-hover p-4 font-pixel text-[11px] leading-[1.3] text-white no-underline shadow-px-sm hover:bg-ruby-dark hover:text-white max-md:px-3 max-md:py-2 max-md:text-[9px]"
      >
        {cta.label}
      </a>
    </header>
  )
}
