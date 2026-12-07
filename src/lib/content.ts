import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, SiteSetting } from '@/payload-types'
import { HAIR, PALETTE, type HairKey, type PaletteKey } from '@/payload/fields'
import type { HeaderProps } from '@/components/layout/Header'
import type { FloatingWaProps } from '@/components/layout/FloatingWa'
import type { SiteFooterProps } from '@/components/layout/SiteFooter'
import type { HeroContent } from '@/components/sections/Hero'
import type { MonstersContent } from '@/components/sections/Monsters'
import type { IslandsContent } from '@/components/sections/Islands'
import type { ShopContent } from '@/components/sections/Shop'
import type { GalleryContent } from '@/components/sections/Gallery'
import type { Member, TeamContent } from '@/components/sections/Team'
import type { AboutContent } from '@/components/sections/About'
import type { FaqContent } from '@/components/sections/Faq'
import type { FinalContent } from '@/components/sections/Final'
import type { RubiWardrobeContent } from '@/components/rubi/types'
import { OPTIONS, PARTS, type EnabledOptions } from '@/components/pixel/rubi-outfit'

/**
 * Satu-satunya pintu konten halaman: membaca Payload (Local API, di server)
 * dan mengubahnya menjadi props komponen. Komponen tidak tahu soal CMS.
 */

export type HomeContent = {
  header: HeaderProps
  hero: HeroContent
  monsters: MonstersContent
  islands: IslandsContent
  shop: ShopContent
  gallery: GalleryContent
  team: TeamContent
  about: AboutContent
  faq: FaqContent
  final: FinalContent
}

const hex = (k: PaletteKey | null | undefined) => (k ? PALETTE[k].hex : undefined)
const hair = (k: HairKey | null | undefined) => (k ? HAIR[k].hex : undefined)
/**
 * URL gambar dari CMS. Untuk Cloudinary, minta versi kecil yang sudah dipotong
 * (`transform`, mis. "w_192,h_192,c_fill") dan format otomatis (WebP/AVIF), supaya
 * pengunjung tidak mengunduh file asli yang bisa berukuran megabyte.
 */
export const mediaUrl = (m: number | Media | null | undefined, transform?: string) => {
  const url = m && typeof m === 'object' && m.url ? m.url : undefined
  if (!url || !transform || !url.includes('res.cloudinary.com') || url.endsWith('.svg')) return url
  return url.replace('/image/upload/', `/image/upload/${transform},f_auto,q_auto/`)
}
// Ukuran tampil maks ×2 untuk layar retina.
const PHOTO = 'w_192,h_192,c_fill,g_face'
const LOGO = 'h_176,c_limit'
const anchor = (target: string) => `#${target}`

/** Link WhatsApp dengan pesan awal. */
export function waLink(settings: Pick<SiteSetting, 'waNumber'>, message: string) {
  return `https://wa.me/${settings.waNumber}?text=${encodeURIComponent(message)}`
}

/** Pesan "Pilih paket": {paket} diganti nama paket. */
export function packageMessage(template: string, packageName: string) {
  return template.replaceAll('{paket}', packageName)
}

/** Tanggal CMS (ISO) → YYYY-MM-DD menurut WIB, supaya tanggal tidak bergeser karena zona waktu. */
export function toJakartaDate(iso: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso))
}

export const getPayloadClient = cache(() => getPayload({ config }))

export const getBlog = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'blog', depth: 0 })
})

/**
 * Header & footer untuk halaman selain landing (mis. /artikel): anchor level diarahkan ke
 * landing ("/#level-x"), logo ke "/", dan menu Artikel ditandai aktif.
 */
export const getChrome = cache(async (current?: 'artikel') => {
  const [s, blog] = await Promise.all([getSiteSettings(), getBlog()])
  const header: HeaderProps = {
    logo: s.siteName,
    logoHref: '/',
    expLabel: s.expLabel,
    nav: [
      ...(s.nav ?? []).map((n) => ({ label: n.label, href: `/${anchor(n.target)}` })),
      { label: blog.navLabel, href: '/artikel', current: current === 'artikel' },
    ],
    cta: { label: s.ctaLabel, href: waLink(s, s.waMessage) },
  }
  const footer: SiteFooterProps = {
    nav: (s.footerNav ?? []).map((n) => ({ label: n.label, href: `/${anchor(n.target)}` })),
    copyright: s.copyright,
  }
  return { header, footer, settings: s, blog }
})

export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0 })
})

/** Opsi "Jenis proyek" form konsultasi: nama paket (urutan admin) + opsi lain. Dipakai form & server action. */
export async function getConsultProjectTypes(): Promise<string[]> {
  const payload = await getPayloadClient()
  const [h, packages] = await Promise.all([
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload.find({ collection: 'packages', sort: '_order', limit: 50, depth: 0 }),
  ])
  return projectTypesFrom(packages.docs, h.final.form.otherLabel)
}

const projectTypesFrom = (packages: { name: string }[], otherLabel: string) => [...packages.map((p) => p.name), otherLabel]

/** Tombol WhatsApp melayang (layout, semua halaman): Pengaturan Situs → Kontak & WhatsApp. */
export const getFloatingWa = cache(async (): Promise<FloatingWaProps> => {
  const s = await getSiteSettings()
  return { href: waLink(s, s.floatMessage || s.waMessage), label: s.floatLabel || undefined }
})

/** Jendela "Lemari Rubi" (layout, semua halaman). Pilihan nonaktif dibuang; default selalu ada. */
export const getRubiWardrobe = cache(async (): Promise<RubiWardrobeContent> => {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'rubi-wardrobe', depth: 0 })
  const lines = (l: { text?: string | null }[] | null | undefined) => (l ?? []).map((x) => x.text?.trim() ?? '').filter(Boolean)
  const enabled: Record<string, string[]> = {}
  const parts = {} as Record<string, { label: string; lines: string[]; options: { key: string; label: string }[] }>
  for (const part of PARTS) {
    const p = doc.parts?.[part]
    const opts = (p?.options ?? {}) as Record<string, { label?: string | null; enabled?: boolean | null } | undefined>
    const keys = (OPTIONS[part] as readonly string[]).filter((k, i) => i === 0 || opts[k]?.enabled !== false)
    enabled[part] = keys
    parts[part] = { label: p?.label ?? '', lines: lines(p?.lines), options: keys.map((key) => ({ key, label: opts[key]?.label || key })) }
  }
  return {
    title: doc.title,
    triggerLabel: doc.triggerLabel,
    hintLabel: doc.hintLabel,
    heroLines: lines(doc.heroLines),
    closeLabel: doc.closeLabel,
    randomLabel: doc.randomLabel,
    resetLabel: doc.resetLabel,
    greeting: lines(doc.greeting),
    randomLines: lines(doc.randomLines),
    resetLines: lines(doc.resetLines),
    parts: parts as RubiWardrobeContent['parts'],
    enabled: enabled as EnabledOptions,
  }
})

/** Teks untuk gambar pratinjau (OG) dan data terstruktur. */
export const getOgContent = cache(async () => {
  const payload = await getPayloadClient()
  const [s, h] = await Promise.all([getSiteSettings(), payload.findGlobal({ slug: 'home', depth: 0 })])
  return { name: s.siteName, title: h.hero.title, tag: h.hero.tag, alt: s.metaTitle }
})

export const getHomeContent = cache(async (): Promise<HomeContent> => {
  const payload = await getPayloadClient()
  const [s, h, packages, partners, leads, batches, blog] = await Promise.all([
    getSiteSettings(),
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload.find({ collection: 'packages', sort: '_order', limit: 50, depth: 0 }),
    payload.find({ collection: 'partners', sort: '_order', limit: 100, depth: 1 }),
    payload.find({ collection: 'team-members', sort: '_order', limit: 50, depth: 1 }),
    payload.find({ collection: 'intern-batches', sort: 'startDate', limit: 100, depth: 1 }),
    getBlog(),
  ])

  const waGeneral = waLink(s, s.waMessage)
  const projectTypes = projectTypesFrom(packages.docs, h.final.form.otherLabel)

  return {
    header: {
      logo: s.siteName,
      expLabel: s.expLabel,
      nav: [...(s.nav ?? []).map((n) => ({ label: n.label, href: anchor(n.target) })), { label: blog.navLabel, href: '/artikel' }],
      cta: { label: s.ctaLabel, href: waGeneral },
    },

    hero: {
      tag: h.hero.tag,
      title: h.hero.title,
      body: h.hero.body,
      start: { label: h.hero.startLabel, href: anchor('level-1') },
      bubble: h.hero.bubble,
      sign: h.hero.sign,
    },

    monsters: {
      tag: h.monsters.tag,
      title: h.monsters.title,
      body: h.monsters.body,
      bubble: h.monsters.bubble,
      rewardLabel: h.monsters.rewardLabel,
      counterLabel: h.monsters.counterLabel,
      doneCta: { label: h.monsters.doneLabel, href: anchor('level-2') },
      monsters: (h.monsters.items ?? []).map((m, i) => ({
        id: m.id ?? String(i),
        name: m.name,
        hint: m.hint,
        fix: m.fix,
        color: PALETTE[m.color].hex,
      })),
    },

    islands: {
      tag: h.services.tag,
      title: h.services.title,
      body: h.services.body,
      networksLabel: h.services.networksLabel,
      networks: (h.services.networks ?? []).map((n) => n.name),
      worldPrefix: h.services.worldPrefix,
      islands: (h.services.islands ?? []).map((isl) => ({
        title: isl.title,
        desc: isl.desc,
        flag: PALETTE[isl.flag].hex,
        dark: PALETTE[isl.flag].dark,
        items: (isl.items ?? []).map((it) => it.label),
      })),
    },

    shop: {
      tag: h.shop.tag,
      title: h.shop.title,
      body: h.shop.body,
      sign: h.shop.sign,
      unitLabel: h.shop.unitLabel,
      ctaLabel: h.shop.ctaLabel,
      formCtaLabel: h.shop.formCtaLabel,
      packages: packages.docs.map((p) => ({
        name: p.name,
        level: p.level,
        band: PALETTE[p.band].surface,
        bandText: PALETTE[p.band].on,
        summary: p.summary,
        price: p.price,
        href: waLink(s, packageMessage(s.packageMessage, p.name)),
        rows: (p.rows ?? []).map((r) => ({ label: r.label, value: r.value })),
      })),
    },

    gallery: {
      banner: h.gallery.banner,
      tag: h.gallery.tag,
      title: h.gallery.title,
      body: h.gallery.body,
      unlockedLabel: h.gallery.unlockedLabel,
      partners: partners.docs.map((p) => ({
        name: p.name,
        initials: p.initials,
        bg: PALETTE[p.color].surface,
        fg: PALETTE[p.color].on,
        depth: p.depth ?? 50,
        logo: mediaUrl(p.logo, LOGO),
      })),
    },

    team: {
      tag: h.team.tag,
      title: h.team.title,
      body: h.team.body,
      bgWords: [h.team.bgWord1, h.team.bgWord2],
      leadLabel: h.team.leadLabel,
      leads: leads.docs.map(
        (m): Member => ({
          name: m.name,
          role: m.role,
          hair: hair(m.hair),
          shirt: hex(m.shirt),
          roleBg: PALETTE[m.shirt].surface,
          roleText: PALETTE[m.shirt].on,
          photo: mediaUrl(m.photo, PHOTO),
        }),
      ),
      guildTitle: h.team.guildTitle,
      guildGroupLabel: h.team.guildGroupLabel,
      batches: batches.docs.map((b) => ({
        id: String(b.id),
        name: b.name,
        start: toJakartaDate(b.startDate),
        end: toJakartaDate(b.endDate),
        // Hanya dikirim kalau dicentang; tampil/tidaknya kartu dihitung dari tanggal di browser.
        registration:
          b.registrationOpen && b.registrationDeadline ? { deadline: toJakartaDate(b.registrationDeadline) } : undefined,
        members: (b.members ?? []).map(
          (m): Member => ({ name: m.name, hair: hair(m.hair), shirt: hex(m.shirt), photo: mediaUrl(m.photo, PHOTO) }),
        ),
      })),
      status: {
        now: { badge: h.team.statusNow, member: h.team.memberNow },
        past: { badge: h.team.statusPast, member: h.team.memberPast },
        next: { badge: h.team.statusNext, member: h.team.memberNext },
      },
      recruit: (({ interests, ...labels }) => ({ ...labels, interests: (interests ?? []).map((i) => i.label) }))(h.team.recruit),
    },

    about: {
      tag: h.about.tag,
      title: h.about.title,
      speaker: h.about.speaker,
      groupLabel: h.about.groupLabel,
      entries: (h.about.entries ?? []).map((e) => ({ label: e.label, text: e.text })),
    },

    faq: {
      tag: h.faq.tag,
      title: h.faq.title,
      body: h.faq.body,
      bubble: h.faq.bubble,
      items: (h.faq.items ?? []).map((f) => ({ q: f.question, a: f.answer })),
    },

    final: {
      gameClear: h.final.gameClear,
      tag: h.final.tag,
      title: h.final.title,
      body: h.final.body,
      waCta: { label: h.final.waLabel, href: waGeneral },
      phoneCta: { label: `${h.final.phoneLabel} ${s.phoneDisplay}`, href: `tel:${s.phoneTel}` },
      info: [
        { label: h.final.hoursLabel, value: s.hours },
        { label: h.final.phoneInfoLabel, value: s.phoneDisplay },
        { label: h.final.addressLabel, value: s.address },
      ],
      footerNav: (s.footerNav ?? []).map((n) => ({ label: n.label, href: anchor(n.target) })),
      copyright: s.copyright,
      form: (({ otherLabel: _other, ...labels }) => ({ ...labels, projectTypes }))(h.final.form),
    },
  }
})
