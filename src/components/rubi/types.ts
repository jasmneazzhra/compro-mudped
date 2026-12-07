import type { EnabledOptions, OPTIONS, PartKey } from '@/components/pixel/rubi-outfit'

/** Konten jendela "Lemari Rubi" dari Payload (global `rubi-wardrobe`). */
export type RubiWardrobeContent = {
  title: string
  triggerLabel: string
  /** Label kecil di atas Rubi yang bisa diklik (selalu di Hero sampai lemari dibuka, lainnya saat hover). */
  hintLabel: string
  /** Kalimat yang diketik bergantian di balon Rubi Hero, setelah kalimat balon Hero. */
  heroLines: string[]
  closeLabel: string
  randomLabel: string
  resetLabel: string
  greeting: string[]
  randomLines: string[]
  resetLines: string[]
  /** `options` hanya pilihan aktif, urut sesuai OPTIONS; default selalu ada. */
  parts: { [P in PartKey]: { label: string; lines: string[]; options: { key: (typeof OPTIONS)[P][number]; label: string }[] } }
  enabled: EnabledOptions
}
