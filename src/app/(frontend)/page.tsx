import { Header } from '@/components/layout/Header'
import { Hero } from '@/components/sections/Hero'
import { Monsters } from '@/components/sections/Monsters'
import { Islands } from '@/components/sections/Islands'
import { Shop } from '@/components/sections/Shop'
import { Gallery } from '@/components/sections/Gallery'
import { Team } from '@/components/sections/Team'
import { About } from '@/components/sections/About'
import { Faq } from '@/components/sections/Faq'
import { LatestArticles } from '@/components/sections/LatestArticles'
import { getArticleCards } from '@/lib/articles'
import { Final } from '@/components/sections/Final'
import { getBlog, getHomeContent, getSiteSettings, toJakartaDate } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'

/**
 * Halaman utama: semua konten dari Payload (lihat src/lib/content.ts).
 * Halaman dibangun statis dan dibangun ulang setiap kali konten disimpan di admin
 * (hook revalidatePath); `revalidate` jadi jaring pengaman.
 */
export const revalidate = 3600

export default async function HomePage() {
  const [c, s, blog, articles] = await Promise.all([getHomeContent(), getSiteSettings(), getBlog(), getArticleCards()])
  const latest = articles.slice(0, 3)
  const serverToday = toJakartaDate(new Date().toISOString())

  // Data terstruktur untuk Google (kartu perusahaan di hasil pencarian). Semua dari CMS.
  const url = siteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: s.companyName || s.siteName,
    alternateName: s.siteName,
    description: s.metaDescription,
    url: `${url}/`,
    logo: `${url}/assets/favicon-rubi.svg`,
    telephone: s.phoneTel,
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'ID' },
    contactPoint: { '@type': 'ContactPoint', telephone: s.phoneTel, contactType: 'customer service', availableLanguage: 'Indonesian' },
  }

  return (
    <>
      {/* Label aksesibilitas generik (bukan copy CMS): muncul hanya saat difokus keyboard. */}
      <a
        href="#konten"
        className="sr-only z-[60] font-pixel text-[11px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:bg-gold focus:p-4 focus:text-ink"
      >
        Langsung ke konten
      </a>
      <script
        type="application/ld+json"
        // `<` di-escape supaya isi CMS tidak bisa menutup tag <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Header {...c.header} />
      <main id="konten" tabIndex={-1}>
        <Hero content={c.hero} />
        <Monsters content={c.monsters} />
        <Islands content={c.islands} />
        <Shop content={c.shop} />
        <Gallery content={c.gallery} />
        <Team content={c.team} serverToday={serverToday} />
        <About content={c.about} />
        {latest.length > 0 && (
          <LatestArticles
            articles={latest}
            content={{
              tag: blog.landingTag,
              title: blog.landingTitle,
              body: blog.landingBody,
              linkLabel: blog.landingLinkLabel,
              questLabel: blog.questLabel,
              minutesLabel: blog.minutesLabel,
              readMoreLabel: blog.readMoreLabel,
            }}
          />
        )}
        <Faq content={c.faq} />
        <Final content={c.final} />
      </main>
    </>
  )
}
