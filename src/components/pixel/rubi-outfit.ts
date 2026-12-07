/**
 * Model outfit Rubi: satu sumber kebenaran untuk kunci pilihan, warna, validasi,
 * CSS lapisan, dan skrip boot di <head>.
 *
 * File ini sengaja TANPA import (bisa dijalankan Node langsung lewat `npm test`), dan
 * fungsi `pickOutfit`/`varsFor`/`bootFn` tidak boleh memakai apa pun di luar dirinya,
 * karena sumbernya disalin ke skrip inline lewat `toString()`.
 */

export const PARTS = ['gem', 'mask', 'cape', 'weapon', 'head', 'face'] as const
export type PartKey = (typeof PARTS)[number]

/** Indeks 0 = default (Rubi seperti di desain). */
export const OPTIONS = {
  gem: ['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz', 'diamond'],
  mask: ['blue', 'black', 'gold', 'green', 'purple'],
  cape: ['blue', 'crimson', 'green', 'purple', 'black', 'white'],
  weapon: ['sword', 'staff', 'hammer', 'shield', 'none'],
  head: ['plain', 'crown', 'wizard', 'headband'],
  face: ['plain', 'glasses', 'scarf'],
} as const

export type GemKey = (typeof OPTIONS.gem)[number]
export type MaskKey = (typeof OPTIONS.mask)[number]
export type CapeKey = (typeof OPTIONS.cape)[number]
export type RubiOutfit = { [P in PartKey]: (typeof OPTIONS)[P][number] }

export const DEFAULT_OUTFIT: RubiOutfit = {
  gem: 'ruby',
  mask: 'blue',
  cape: 'blue',
  weapon: 'sword',
  head: 'plain',
  face: 'plain',
}

/** Pilihan aktif per bagian (dari CMS). Bagian yang tidak disebut = semua aktif. Default selalu aktif. */
export type EnabledOptions = Partial<{ [P in PartKey]: readonly string[] }>

/** Nada permata, cahaya dari kiri atas: light (kilau), base, dark (bayangan), outline, blush (pipi). */
export const GEM_COLORS: Record<GemKey, { base: string; light: string; dark: string; outline: string; blush: string }> = {
  ruby: { base: '#e8335f', light: '#ff8fae', dark: '#b5173f', outline: '#4a0d22', blush: '#ffb3c7' },
  sapphire: { base: '#3f9bf5', light: '#a8d8ff', dark: '#2366c4', outline: '#0d2a5c', blush: '#cfe8ff' },
  emerald: { base: '#22b86a', light: '#8ef0a5', dark: '#157a45', outline: '#0a3320', blush: '#c2f5cf' },
  amethyst: { base: '#9a5cff', light: '#c9a8ff', dark: '#6a3bc9', outline: '#2a1250', blush: '#e0ccff' },
  topaz: { base: '#ff9a1f', light: '#ffd27a', dark: '#c46a00', outline: '#4a2600', blush: '#ffe3b0' },
  diamond: { base: '#bfe9ff', light: '#ffffff', dark: '#7fb8d9', outline: '#23465c', blush: '#e8f7ff' },
}

export const MASK_COLORS: Record<MaskKey, string> = {
  blue: '#2b59c3',
  black: '#2a2e4f',
  gold: '#e0a800',
  green: '#2f7a3a',
  purple: '#5236c9',
}

export const CAPE_COLORS: Record<CapeKey, { base: string; dark: string }> = {
  blue: { base: '#2b59c3', dark: '#1d3d8f' },
  crimson: { base: '#a3173a', dark: '#6b0f27' },
  green: { base: '#2f7a3a', dark: '#1f5428' },
  purple: { base: '#6a3bc9', dark: '#46238f' },
  black: { base: '#2a2e4f', dark: '#14172e' },
  white: { base: '#f4f1ff', dark: '#c9cdf0' },
}

export const STORAGE_KEY = 'rubi-outfit-v1'
/** Diisi '1' setelah pengunjung pertama kali membuka Lemari Rubi: label "ganti gaya" di Hero berhenti tampil. */
export const SEEN_KEY = 'rubi-wardrobe-seen'

type Colors = { gem: typeof GEM_COLORS; mask: typeof MASK_COLORS; cape: typeof CAPE_COLORS }
const COLORS: Colors = { gem: GEM_COLORS, mask: MASK_COLORS, cape: CAPE_COLORS }

/** Bagian yang punya lapisan sprite (bukan warna). */
const LAYER_PARTS = ['weapon', 'head', 'face'] as const
/** Kunci tanpa lapisan (tidak menggambar apa pun). */
const EMPTY_KEYS = ['none', 'plain']

// ---- Fungsi mandiri (disalin ke skrip boot) ---------------------------------

function pickOutfit(raw: unknown, options: Record<string, readonly string[]>, enabled?: Record<string, readonly string[] | undefined>) {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const out: Record<string, string> = {}
  for (const part of Object.keys(options)) {
    const list = options[part]
    const allowed = enabled && enabled[part]
    const v = src[part]
    const ok = typeof v === 'string' && list.indexOf(v) >= 0 && (v === list[0] || !allowed || allowed.indexOf(v) >= 0)
    out[part] = ok ? (v as string) : list[0]
  }
  return out
}

function varsFor(o: Record<string, string>, colors: Colors) {
  const g = colors.gem[o.gem as GemKey]
  const c = colors.cape[o.cape as CapeKey]
  return {
    '--rubi-gem': g.base,
    '--rubi-gem-light': g.light,
    '--rubi-gem-dark': g.dark,
    '--rubi-gem-outline': g.outline,
    '--rubi-blush': g.blush,
    '--rubi-mask': colors.mask[o.mask as MaskKey],
    '--rubi-cape': c.base,
    '--rubi-cape-dark': c.dark,
  }
}

type BootCfg = { key: string; seenKey: string; options: Record<string, readonly string[]>; enabled?: EnabledOptions; colors: Colors; layers: readonly string[] }

function bootFn(pick: typeof pickOutfit, vars: typeof varsFor, cfg: BootCfg) {
  try {
    if (localStorage.getItem(cfg.seenKey)) document.documentElement.setAttribute('data-rubi-seen', '')
    const stored = localStorage.getItem(cfg.key)
    if (!stored) return
    const o = pick(JSON.parse(stored), cfg.options, cfg.enabled)
    const root = document.documentElement
    const v = vars(o, cfg.colors) as Record<string, string>
    for (const k in v) root.style.setProperty(k, v[k])
    for (let i = 0; i < cfg.layers.length; i++) root.setAttribute('data-rubi-' + cfg.layers[i], o[cfg.layers[i]])
  } catch {
    // Penyimpanan diblokir atau data rusak: Rubi default.
  }
}

// ---- API --------------------------------------------------------------------

export function parseOutfit(raw: unknown, enabled?: EnabledOptions): RubiOutfit {
  return pickOutfit(raw, OPTIONS, enabled) as RubiOutfit
}

export function outfitVars(o: RubiOutfit): Record<string, string> {
  return varsFor(o, COLORS)
}

export function outfitAttrs(o: RubiOutfit) {
  return {
    'data-rubi-weapon': o.weapon as string,
    'data-rubi-head': o.head as string,
    'data-rubi-face': o.face as string,
  }
}

export function applyOutfitToRoot(
  root: { style: { setProperty(k: string, v: string): void }; setAttribute(k: string, v: string): void },
  o: RubiOutfit,
): void {
  const v = outfitVars(o)
  for (const k in v) root.style.setProperty(k, v[k])
  const a = outfitAttrs(o)
  for (const k in a) root.setAttribute(k, a[k as keyof typeof a])
}

/** Pilihan aktif untuk satu bagian, urut sesuai OPTIONS; default selalu ada. */
export function activeOptions<P extends PartKey>(part: P, enabled?: EnabledOptions): RubiOutfit[P][] {
  const list = OPTIONS[part] as unknown as readonly RubiOutfit[P][]
  const allowed = enabled?.[part]
  return list.filter((k, i) => i === 0 || !allowed || allowed.includes(k))
}

/** `rand` mengembalikan [0, 1); `() => 0` selalu memilih default. */
export function randomOutfit(rand: () => number, enabled?: EnabledOptions): RubiOutfit {
  const out = {} as Record<PartKey, string>
  for (const part of PARTS) {
    const list = activeOptions(part, enabled)
    out[part] = list[Math.min(list.length - 1, Math.floor(rand() * list.length))]
  }
  return out as RubiOutfit
}

/**
 * Aturan tampil lapisan sprite Rubi (mode global). Semua lapisan ada di SVG; atribut
 * `data-rubi-<bagian>` di <html> menentukan yang tampil. Tanpa atribut = pedang, tanpa aksesori.
 */
export function layerCss(): string {
  let css = ''
  for (const part of LAYER_PARTS) {
    const list = OPTIONS[part] as readonly string[]
    css += `[data-rubi-layer^="${part}-"]{display:none}`
    if (!EMPTY_KEYS.includes(list[0])) css += `:root:not([data-rubi-${part}]) [data-rubi-layer="${part}-${list[0]}"]{display:inline}`
    for (const k of list) {
      if (!EMPTY_KEYS.includes(k)) css += `:root[data-rubi-${part}="${k}"] [data-rubi-layer="${part}-${k}"]{display:inline}`
    }
  }
  // Label "ganti gaya" yang selalu tampil (Hero) disembunyikan setelah lemari pernah dibuka.
  css += ':root[data-rubi-seen] [data-rubi-hint="always"]{display:none}'
  return css
}

/** Sumber JS untuk <script> di <head>: memasang outfit tersimpan sebelum halaman tampil. */
export function bootScript(enabled?: EnabledOptions): string {
  const cfg: BootCfg = { key: STORAGE_KEY, seenKey: SEEN_KEY, options: OPTIONS, enabled, colors: COLORS, layers: LAYER_PARTS }
  return `(${bootFn.toString()})(${pickOutfit.toString()},${varsFor.toString()},${JSON.stringify(cfg)})`
}
