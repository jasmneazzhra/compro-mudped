'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Bar EXP: terisi sesuai progres scroll seluruh halaman.
 * Posisi isi dibulatkan ke piksel penuh supaya tetap tajam.
 */
export function ExpBar({ label, className = '' }: { label: string; className?: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const fill = fillRef.current
    if (!track || !fill) return

    let progress = 0
    let lastPct = -1
    const render = () => {
      // Hanya transform (tanpa layout): isi selebar track, digeser ke kiri sesuai sisa progres.
      const w = track.clientWidth
      fill.style.transform = `translateX(${Math.round(progress * w) - w}px)`
      const pct = Math.round(progress * 100)
      if (pct !== lastPct) {
        lastPct = pct
        track.setAttribute('aria-valuenow', String(pct))
      }
    }

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        progress = self.progress
        render()
      },
      onRefresh: (self) => {
        progress = self.progress
        render()
      },
    })

    const ro = new ResizeObserver(render)
    ro.observe(track)
    return () => {
      ro.disconnect()
      st.kill()
    }
  }, [])

  return (
    <div className={`flex min-w-[140px] flex-[1_1_140px] items-center gap-2.5 ${className}`}>
      <span className="font-pixel text-[10px] text-exp" aria-hidden="true">
        {label}
      </span>
      <div
        ref={trackRef}
        role="progressbar"
        aria-label="Progres halaman"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="h-3.5 flex-1 overflow-hidden border-2 border-ink-line bg-ink-shadow"
      >
        {/* Posisi awal lewat style (bukan kelas -translate-x-full: di Tailwind v4 itu properti `translate` terpisah yang akan ditumpuk dengan transform). */}
        <div ref={fillRef} className="h-full w-full bg-exp" style={{ transform: 'translateX(-100%)' }} />
      </div>
    </div>
  )
}
