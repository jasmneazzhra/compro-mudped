import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { DefaultNodeTypes, SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Media } from '@/payload-types'
import { mediaUrl } from '@/lib/content'

/** Tautan internal (fitur Link → artikel lain) menjadi /artikel/<slug>. */
const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const doc = linkNode.fields.doc?.value
  return doc && typeof doc === 'object' && 'slug' in doc && doc.slug ? `/artikel/${doc.slug}` : '/artikel'
}

const converters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  // Judul artikel sudah <h1>; heading di isi mulai dari <h2>.
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag === 'h1' ? 'h2' : node.tag
    return <Tag>{nodesToJSX({ nodes: node.children })}</Tag>
  },
  upload: ({ node }) => {
    const m = node.value as Media | number | undefined
    if (!m || typeof m !== 'object' || !m.url || !m.mimeType?.startsWith('image/')) return null
    const src = mediaUrl(m, 'w_1400,c_limit') ?? m.url
    return (
      <figure>
        <img src={src} alt={m.alt ?? ''} width={m.width ?? undefined} height={m.height ?? undefined} loading="lazy" decoding="async" />
      </figure>
    )
  },
})

/** Isi artikel dengan tipografi baca `.article-body` (globals.css). */
export function ArticleBody({ data }: { data: SerializedEditorState }) {
  return <RichText data={data} converters={converters} className="article-body" disableContainer={false} />
}
