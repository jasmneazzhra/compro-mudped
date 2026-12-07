import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Inter, Press_Start_2P } from 'next/font/google'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { FloatingWa } from '@/components/layout/FloatingWa'
import { getFloatingWa, getSiteSettings } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'
import './globals.css'

const pressStart = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-press-start',
})

const inter = Inter({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

// Judul & deskripsi dari Payload: Pengaturan Situs → Umum & SEO.
// Ikon & gambar OG lewat konvensi file: icon.svg, apple-icon.tsx, opengraph-image.tsx.
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return {
    metadataBase: new URL(siteUrl()),
    title: s.metaTitle,
    description: s.metaDescription,
    applicationName: s.siteName,
    alternates: { canonical: '/' },
    openGraph: {
      title: s.metaTitle,
      description: s.metaDescription,
      url: '/',
      siteName: s.companyName || s.siteName,
      locale: 'id_ID',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: s.metaTitle, description: s.metaDescription },
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: '#1b1f3b',
  colorScheme: 'light',
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const floatingWa = await getFloatingWa()
  return (
    <html lang="id" className={`${pressStart.variable} ${inter.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <FloatingWa {...floatingWa} />
      </body>
    </html>
  )
}
