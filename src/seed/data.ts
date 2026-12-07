/**
 * Isi awal CMS (seed), disalin dari design-reference/Main.dc.html.
 * Hanya dipakai `npm run seed`; situs membaca semua konten dari Payload.
 */
import type { Home, InternBatch, Package, Partner, SiteSetting, TeamMember } from '../payload-types'
import { consultFormSeed, shopFormCtaSeed } from './consult'
import { recruitInterestsSeed, recruitSeed } from './intern'

type GlobalInput<T> = Omit<T, 'id' | 'updatedAt' | 'createdAt'>
type DocInput<T> = Omit<T, 'id' | 'updatedAt' | 'createdAt'>

export const siteSettings: GlobalInput<SiteSetting> = {
  siteName: 'MUDAPEDIA',
  companyName: 'PT Mudapedia Digital Indonesia',
  metaTitle: 'Mudapedia Digital Indonesia: Level Up di Web3',
  metaDescription:
    'PT Mudapedia Digital Indonesia: digital agency Web3, blockchain, dan kripto. Pembuatan token, situs web, whitepaper, sampai listing bursa.',
  waNumber: '6285119836002',
  waMessage: 'Halo Mudapedia, saya ingin konsultasi proyek.',
  packageMessage: 'Halo Mudapedia, saya tertarik dengan {paket}.',
  floatLabel: 'Chat aku!',
  floatMessage: 'Halo Mudapedia, saya ingin konsultasi proyek.',
  phoneDisplay: '0851-1983-6002',
  phoneTel: '+6285119836002',
  hours: "Senin – Jum'at, 08.00 – 16.00 WIB",
  address: 'Perum Gedong Blok. D No.5, Kertosari, Kec. Banyuwangi, Kabupaten Banyuwangi, Jawa Timur 68418',
  expLabel: 'EXP',
  ctaLabel: 'Mulai Proyek',
  nav: [
    { label: 'LAYANAN', target: 'level-2' },
    { label: 'HARGA', target: 'level-3' },
    { label: 'GALERI', target: 'level-4' },
    { label: 'TIM KAMI', target: 'level-5' },
    { label: 'TENTANG KAMI', target: 'level-6' },
    { label: 'FAQ', target: 'level-7' },
  ],
  footerNav: [
    { label: 'Tentang Kami', target: 'level-6' },
    { label: 'Tim Kami', target: 'level-5' },
    { label: 'Harga', target: 'level-3' },
    { label: 'Galeri', target: 'level-4' },
  ],
  copyright: '© 2026 MudaPedia. All rights reserved.',
}

export const home: GlobalInput<Home> = {
  hero: {
    tag: 'LEVEL 0 · PRESS START',
    title: 'Kecepatan dalam Industri Web3, Blockchain, dan Kripto.',
    body: 'Kami adalah perusahaan rintisan yang berada di jantung Web3, blockchain, dan kripto, tempat teknologi dan kreativitas berpadu. Tim kami membangun solusi inovatif yang membantu bisnis berkembang di dunia desentralisasi.',
    startLabel: '▶ PRESS START',
    bubble: 'Halo! Aku Rubi.',
    sign: 'SCROLL ↓',
  },
  monsters: {
    tag: 'LEVEL 1',
    title: 'Musuh di dunia kripto',
    body: 'Mau masuk dunia Web3, tapi banyak monster menghadang? Klik monsternya untuk menyerang.',
    bubble: 'Ayo serang!',
    rewardLabel: '+100 EXP',
    counterLabel: 'monster dikalahkan',
    doneLabel: 'Semua beres! Lanjut ke Level 2 ↓',
    items: [
      { name: 'Bingung Mulai Token', hint: 'Mau rilis koin, tapi tidak tahu mulai dari mana.', fix: 'Beres! Token dibuat lewat paket yang jelas.', color: 'violet' },
      { name: 'Proyek Tanpa Arah', hint: 'Belum ada buku putih dan peta jalan.', fix: 'Beres! Buku putih & peta jalan disiapkan.', color: 'teal' },
      { name: 'Komunitas Sepi', hint: 'X/Twitter dan Telegram masih kosong.', fix: 'Beres! Media sosial siap, plus promosi.', color: 'orange' },
      { name: 'Susah Listing', hint: 'Token belum bisa diperdagangkan.', fix: 'Beres! Didaftarkan di Garuda Exchanger & bursa lainnya.', color: 'grey' },
    ],
  },
  services: {
    tag: 'LEVEL 2',
    title: 'Layanan: buat token baru',
    body: 'Scroll untuk berlayar dari pulau ke pulau. Semua ini sudah termasuk dalam paket kami.',
    networksLabel: 'JARINGAN:',
    worldPrefix: 'WORLD 2-',
    networks: ['SOLANA', 'SUI', 'ETH', 'BNB', 'TRON'].map((name) => ({ name })),
    islands: [
      { title: 'Pembuatan Token', desc: 'Token baru dengan supply koin dan tambahan likuiditas sesuai paket.', flag: 'ruby', items: [{ label: 'Supply koin' }, { label: 'Likuiditas' }] },
      { title: 'Situs Web + Domain', desc: 'Situs web untuk proyekmu, plus domain gratis 1 tahun.', flag: 'orange', items: [{ label: 'Situs web' }, { label: 'Domain 1 tahun' }] },
      { title: 'Buku Putih & Peta Jalan', desc: 'Dokumen yang menjelaskan proyekmu dan rencananya ke depan.', flag: 'teal', items: [{ label: 'Whitepaper' }, { label: 'Roadmap' }] },
      { title: 'Media Sosial & Promosi', desc: 'Akun X/Twitter dan Telegram, plus postingan promosi di paket Standar dan Lanjutan.', flag: 'violet', items: [{ label: 'X/Twitter' }, { label: 'Telegram' }] },
      { title: 'Listing Bursa', desc: 'Token didaftarkan di Garuda Exchanger dan bursa lainnya.', flag: 'gold', items: [{ label: 'Garuda Exchanger' }, { label: 'Bursa lainnya' }] },
    ],
  },
  shop: {
    tag: 'LEVEL 3',
    title: 'Item shop: pilih paketmu',
    body: 'Paket pembuatan token baru. Klik "Pilih paket" untuk langsung chat dengan tim kami.',
    sign: 'SHOP',
    unitLabel: 'per proyek',
    ctaLabel: '▶ Pilih paket',
    formCtaLabel: shopFormCtaSeed,
  },
  gallery: {
    banner: '★ ACHIEVEMENT UNLOCKED ★ ACHIEVEMENT UNLOCKED ★ ACHIEVEMENT UNLOCKED ★',
    tag: 'LEVEL 4 · GALERI',
    title: 'Achievement unlocked',
    body: 'Nama, entitas, dan proyek yang terkait dengan perjalanan kami.',
    unlockedLabel: 'UNLOCKED',
  },
  team: {
    tag: 'LEVEL 5 · TIM KAMI',
    title: 'Meet our party',
    body: 'Bersatu dalam visi, beragam dalam karya. Tim Mudapedia hadir untuk menghadirkan pengetahuan, kreativitas, dan solusi digital bagi generasi muda Indonesia.',
    bgWord1: 'PARTY',
    bgWord2: 'SELECT',
    leadLabel: 'PARTY MEMBER',
    guildTitle: 'Guild magang',
    guildGroupLabel: 'Pilih batch magang',
    statusNow: 'Sedang berjalan',
    statusPast: 'Alumni',
    statusNext: 'Segera',
    memberNow: 'Sedang magang',
    memberPast: 'Alumni magang',
    memberNext: 'Segera bergabung',
    recruit: { ...recruitSeed, interests: recruitInterestsSeed.map((label) => ({ label })) },
  },
  about: {
    tag: 'LEVEL 6 · TENTANG KAMI',
    title: 'Lore Mudapedia',
    speaker: 'RUBI',
    groupLabel: 'Pilih bagian',
    entries: [
      { label: 'VISI', text: 'Kami menjadi Perusahaan Digital Agency yang terdepan dalam membantu para pebisnis mengembangkan usahanya.' },
      { label: 'MISI', text: 'Memahami bahwa era digital telah membuka pintu menuju peluang yang tak terbatas, dan kami hadir sebagai solusi yang cerdas dan terpercaya untuk membantu Anda mengembangkan bisnis dalam dunia yang terus berubah. Sebagai perusahaan inovatif, kami menawarkan rangkaian layanan yang dirancang khusus untuk memenuhi kebutuhan bisnis modern.' },
    ],
  },
  faq: {
    tag: 'LEVEL 7 · FAQ',
    title: 'Tanya NPC',
    body: 'Pertanyaan yang sering diajukan para petualang.',
    bubble: 'Ada yang bisa\nkubantu?',
    items: [
      { question: 'Apa itu PT Mudapedia Digital Indonesia?', answer: 'Perusahaan rintisan digital agency yang bergerak di Web3, blockchain, dan kripto. Kami membangun solusi inovatif yang membantu bisnis berkembang di dunia desentralisasi.' },
      { question: 'Layanan apa saja yang ditawarkan?', answer: 'Pembuatan token baru, lengkap dengan tambahan likuiditas, situs web dan domain gratis 1 tahun, buku putih dan peta jalan, media sosial (X/Twitter dan Telegram), promosi, sampai pendaftaran di Garuda Exchanger dan bursa lainnya. Tersedia Paket Dasar, Standar, dan Lanjutan.' },
      { question: 'Bagaimana cara kerja sama dengan PT Mudapedia?', answer: 'Hubungi kami lewat telepon atau WhatsApp di 0851-1983-6002, ceritakan proyekmu, lalu pilih paket yang paling sesuai.' },
      { question: 'Siapa saja klien yang bisa menggunakan layanan Mudapedia?', answer: 'Para pebisnis dan pemilik proyek yang ingin mengembangkan usahanya di dunia Web3, blockchain, dan kripto.' },
      { question: 'Bagaimana cara menghubungi PT Mudapedia Digital Indonesia?', answer: "Telepon 0851-1983-6002 pada Senin–Jum'at, 08.00–16.00 WIB, atau datang ke Perum Gedong Blok. D No.5, Kertosari, Kec. Banyuwangi, Kabupaten Banyuwangi, Jawa Timur 68418." },
    ],
  },
  final: {
    gameClear: 'GAME CLEAR!',
    tag: 'FINAL LEVEL',
    title: 'Join the party!',
    body: 'Mari ciptakan obsesi baru dengan diri kita!',
    waLabel: '▶ Chat WhatsApp',
    phoneLabel: 'Telepon',
    hoursLabel: 'JAM OPERASIONAL',
    phoneInfoLabel: 'TELEPON',
    addressLabel: 'ALAMAT',
    form: { ...consultFormSeed },
  },
}

const rows = (supply: string, liquidity: string, social: string, listing: string, promo: string) => [
  { label: 'Jaringan token', value: 'Pembuatan token di jaringan SOLANA' },
  { label: 'Supply koin', value: supply },
  { label: 'Tambahan likuiditas', value: liquidity },
  { label: 'Media sosial', value: social },
  { label: 'Situs web', value: 'Situs Web + Domain Gratis 1 Tahun' },
  { label: 'Dokumen', value: 'Buku Putih & Peta Jalan' },
  { label: 'Listing / bursa', value: listing },
  { label: 'Promosi', value: promo },
]

export const packages: DocInput<Package>[] = [
  { name: 'Paket Dasar', level: 'LV 1', band: 'teal', summary: 'Fitur penting untuk membuat token dasar.', price: 'Rp 35.500.000', rows: rows('1 Juta', 'Rp 900.000', 'X/Twitter, Telegram (5 anggota)', 'Daftar Garuda Exchanger & Bursa Lainnya', '—') },
  { name: 'Paket Standar', level: 'LV 2', band: 'blue', summary: 'Fitur penting untuk membuat token standar.', price: 'Rp 70.000.000', rows: rows('5 Juta', 'Rp 1.500.000', 'X/Twitter, Telegram (50 anggota)', 'Daftar Garuda Exchanger & Bursa Lainnya', '2 postingan pertama untuk promosi') },
  { name: 'Paket Lanjutan', level: 'LV 3', band: 'ruby', summary: 'Fitur penting untuk membuat token canggih.', price: 'Rp 120.000.000', rows: rows('10 Juta', 'Rp 5.000.000', 'X/Twitter, Telegram (100 anggota)', 'Daftar Garuda Exchanger & Bursa Lainnya + Pencatatan eksklusif di Garuda Exchanger dan Bursa lainnya', '10 postingan pertama untuk promosi') },
]

export const partners: DocInput<Partner>[] = [
  { name: 'Digital Blockchain Indonesia', initials: 'DBI', color: 'blue', depth: 30 },
  { name: 'Official Pavo', initials: 'OP', color: 'teal', depth: 80 },
  { name: 'Nagapara', initials: 'NG', color: 'ruby', depth: 50 },
  { name: 'Gaswin Artha Suar', initials: 'GAS', color: 'orange', depth: 100 },
]

export const teamMembers: DocInput<TeamMember>[] = [
  { name: 'Iqbal', role: 'Backend Developer', hair: 'black', shirt: 'green' },
  { name: 'Theo', role: 'Frontend Developer', hair: 'brown', shirt: 'gold' },
]

export const internBatches: DocInput<InternBatch>[] = [
  // Nama & tanggal sementara; diganti lewat admin. Status dihitung dari tanggal (WIB).
  { name: 'Batch 1', startDate: '2026-01-05T00:00:00.000+07:00', endDate: '2026-06-30T00:00:00.000+07:00', members: ['Joko', 'Izza', 'Zulfa', 'Jenny', 'Feni', 'Filfia', 'Gita', 'Wulan'].map((name) => ({ name })) },
  { name: 'Batch 2', startDate: '2026-07-01T00:00:00.000+07:00', endDate: '2027-01-31T00:00:00.000+07:00', members: ['Jasmine', 'Fauzan', 'Echa', 'Virda', 'Deisya', 'Dina', 'Deco', 'Bintang'].map((name) => ({ name })) },
]
