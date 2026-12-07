import type { Field, SelectField, TextField, TextareaField } from 'payload'

/**
 * Palet warna yang boleh dipilih admin (token dari CLAUDE.md). Warna dipilih dari
 * daftar, bukan input bebas, supaya situs tetap konsisten dengan palet pixel-art.
 * `dark` = varian gelap untuk teks kecil di atas kertas (mis. "WORLD 2-1").
 * `surface` + `on` = latar & warna teks di atasnya dengan kontras ≥ 4.5:1 (WCAG AA).
 * Ruby dan ungu tidak lolos dengan teks putih maupun ink, jadi latarnya versi gelap.
 */
export const PALETTE = {
  ruby: { label: 'Merah ruby', hex: '#e8335f', dark: '#b5173f', surface: '#c81f4b', on: '#ffffff' },
  orange: { label: 'Oranye', hex: '#ff8a3d', dark: '#a34a0b', surface: '#ff8a3d', on: '#1b1f3b' },
  gold: { label: 'Emas', hex: '#ffd23f', dark: '#8a5a00', surface: '#ffd23f', on: '#1b1f3b' },
  teal: { label: 'Teal', hex: '#22b8a7', dark: '#0f6d63', surface: '#22b8a7', on: '#1b1f3b' },
  blue: { label: 'Biru hero', hex: '#2b59c3', dark: '#1d3d8f', surface: '#2b59c3', on: '#ffffff' },
  violet: { label: 'Ungu', hex: '#7c5cff', dark: '#5236c9', surface: '#5236c9', on: '#ffffff' },
  green: { label: 'Hijau EXP', hex: '#8ef0a5', dark: '#2f7a3a', surface: '#8ef0a5', on: '#1b1f3b' },
  pink: { label: 'Pink', hex: '#ff8fae', dark: '#b5173f', surface: '#ff8fae', on: '#1b1f3b' },
  grey: { label: 'Abu-abu', hex: '#9aa0b5', dark: '#3a3f5c', surface: '#9aa0b5', on: '#1b1f3b' },
} as const
export type PaletteKey = keyof typeof PALETTE

export const HAIR = {
  black: { label: 'Hitam', hex: '#1b1f3b' },
  brown: { label: 'Cokelat', hex: '#5c3a1a' },
  darkBrown: { label: 'Cokelat tua', hex: '#3b2a1a' },
  chestnut: { label: 'Kastanye', hex: '#7a4c22' },
} as const
export type HairKey = keyof typeof HAIR

export function paletteField(name: string, label: string, defaultValue?: PaletteKey, required = true): SelectField {
  return {
    name,
    label,
    type: 'select',
    required,
    defaultValue,
    options: Object.entries(PALETTE).map(([value, c]) => ({ value, label: c.label })),
  }
}

export function hairField(name = 'hair', label = 'Warna rambut avatar'): SelectField {
  return {
    name,
    label,
    type: 'select',
    options: Object.entries(HAIR).map(([value, c]) => ({ value, label: c.label })),
    admin: { description: 'Dipakai kalau tidak ada foto. Kosongkan untuk warna otomatis.' },
  }
}

/** Anchor section yang bisa dituju menu. */
export const SECTION_ANCHORS = [
  { value: 'level-0', label: 'Level 0 · Hero' },
  { value: 'level-1', label: 'Level 1 · Monster' },
  { value: 'level-2', label: 'Level 2 · Layanan' },
  { value: 'level-3', label: 'Level 3 · Harga' },
  { value: 'level-4', label: 'Level 4 · Galeri' },
  { value: 'level-5', label: 'Level 5 · Tim' },
  { value: 'level-6', label: 'Level 6 · Tentang Kami' },
  { value: 'level-7', label: 'Level 7 · FAQ' },
  { value: 'mulai', label: 'Final · Kontak' },
]

export function anchorField(name = 'target', label = 'Tujuan'): SelectField {
  return { name, label, type: 'select', required: true, options: SECTION_ANCHORS }
}

export function text(name: string, label: string, extra: Partial<TextField> = {}): TextField {
  return { name, label, type: 'text', required: true, ...extra } as TextField
}

export function textarea(name: string, label: string, extra: Partial<TextareaField> = {}): TextareaField {
  return { name, label, type: 'textarea', required: true, ...extra } as TextareaField
}

/** Judul standar setiap level: tag kecil, judul, dan paragraf pembuka. */
export function sectionHeading({ body = true }: { body?: boolean } = {}): Field[] {
  return [
    {
      type: 'row',
      fields: [
        text('tag', 'Tag level', { admin: { width: '35%', description: 'Mis. "LEVEL 3"' } }),
        text('title', 'Judul', { admin: { width: '65%' } }),
      ],
    },
    ...(body ? [textarea('body', 'Paragraf pembuka')] : []),
  ]
}
