import { revalidatePath, revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, PayloadRequest } from 'payload'

/**
 * Setiap perubahan konten di admin membangun ulang halaman (on-demand ISR).
 * Level layout: header, footer, tombol WA, dan penulis artikel juga tampil di /artikel/*.
 * Script seed memberi `context.disableRevalidate` karena berjalan di luar Next.js.
 */
function revalidateHome(req: PayloadRequest) {
  if (req.context?.disableRevalidate) return
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    req.payload.logger.warn({ err }, 'revalidatePath("/") gagal')
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  revalidateHome(req)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateHome(req)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateHome(req)
  return doc
}

/** Hook revalidasi untuk collection konten. */
export const contentHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}

/** Tag cache daftar artikel (`src/lib/articles.ts`). */
export const ARTICLES_TAG = 'articles'

function revalidateArticles(req: PayloadRequest, slugs: (string | null | undefined)[]) {
  if (req.context?.disableRevalidate) return
  try {
    revalidateTag(ARTICLES_TAG, 'max')
    revalidatePath('/')
    revalidatePath('/artikel')
    for (const s of new Set(slugs.filter(Boolean))) revalidatePath(`/artikel/${s}`)
  } catch (err) {
    req.payload.logger.warn({ err }, 'revalidasi artikel gagal')
  }
}

/** Artikel: landing (Artikel terbaru), /artikel, halaman artikel (slug baru & lama), sitemap. */
export const articleHooks = {
  afterChange: [
    (({ doc, previousDoc, req }) => {
      revalidateArticles(req, [doc.slug, previousDoc?.slug])
      return doc
    }) as CollectionAfterChangeHook,
  ],
  afterDelete: [
    (({ doc, req }) => {
      revalidateArticles(req, [doc.slug])
      return doc
    }) as CollectionAfterDeleteHook,
  ],
}

/** Global Blog: teks dipakai di landing, header (menu), dan semua halaman artikel. */
export const revalidateBlogGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateArticles(req, [])
  revalidateHome(req)
  return doc
}
