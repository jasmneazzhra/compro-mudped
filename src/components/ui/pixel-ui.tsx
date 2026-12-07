import type { AnchorHTMLAttributes, CSSProperties, ReactNode } from 'react'

/**
 * Komponen UI dasar pixel-art yang dipakai semua level.
 * Warna lewat className (token) atau style (warna dinamis dari CMS).
 */

export function Tag({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <p className={`m-0 self-start px-3 py-2 font-pixel text-[11px] leading-normal shadow-px-sm ${className}`} style={style}>
      {children}
    </p>
  )
}

export function SectionTitle({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <h2 id={id} className={`m-0 font-pixel text-[clamp(22px,3.2vw,36px)] leading-[1.4] ${className}`}>
      {children}
    </h2>
  )
}

export function Lead({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-lg leading-relaxed ${className}`}>{children}</p>
}

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: 'btn' | 'start' }

/** Tombol pixel: `btn` (11px, bayangan 4px) atau `start` (14px, berkedip, bayangan 6px). */
export function PixelButton({ variant = 'btn', className = '', children, ...rest }: ButtonProps) {
  const base =
    variant === 'start'
      ? 'animate-blink px-[22px] py-[18px] text-sm shadow-px-md shadow-ink'
      : 'p-4 text-[11px] shadow-px-sm shadow-ink-shadow'
  return (
    <a
      {...rest}
      className={`inline-block font-pixel leading-[1.3] text-white no-underline hover:text-white hover:brightness-90 ${base} ${className}`}
    >
      {children}
    </a>
  )
}

/** Balon dialog putih berbingkai. */
export function Bubble({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`m-0 border-4 bg-white px-3 py-2.5 font-pixel text-[10px] leading-relaxed text-ink ${className}`}>
      {children}
    </p>
  )
}
