import { RubiTrigger } from '@/components/rubi/RubiTrigger'

export type SiteFooterProps = {
  nav: { label: string; href: string }[]
  copyright: string
}

/** Footer tanah untuk halaman selain landing (gaya sama dengan footer section Final). */
export function SiteFooter({ nav, copyright }: SiteFooterProps) {
  return (
    <div className="relative mt-auto flex flex-col items-center bg-final-bg pt-10">
      <div className="animate-bob">
        <RubiTrigger size={80} />
      </div>
      <div aria-hidden="true" className="h-3.5 w-full border-t-[6px] border-final-grass-edge bg-final-grass" />
      <footer className="box-border flex w-full flex-col items-center gap-3.5 bg-[repeating-conic-gradient(var(--color-final-dirt)_0_25%,var(--color-final-dirt-dark)_0_50%)] bg-[length:32px_32px] px-6 py-7">
        <nav aria-label="Tautan perusahaan" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="px-1 py-3 text-sm text-final-link">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="m-0 text-sm text-final-copy">{copyright}</p>
      </footer>
    </div>
  )
}
