/** Estimasi waktu baca dari isi rich text Lexical (JSON): ~200 kata/menit, minimal 1 menit. */
export const WORDS_PER_MINUTE = 200

type LexicalNode = { text?: unknown; children?: unknown }

export function lexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as LexicalNode & { root?: unknown }
  if (n.root) return lexicalText(n.root)
  const own = typeof n.text === 'string' ? n.text : ''
  const kids = Array.isArray(n.children) ? n.children.map(lexicalText).join(' ') : ''
  return `${own} ${kids}`
}

export function readingMinutes(content: unknown): number {
  const words = lexicalText(content).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

/** Slug URL dari judul: huruf kecil, tanpa aksen, kata dipisah "-". */
export function slugify(input: string) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
}
