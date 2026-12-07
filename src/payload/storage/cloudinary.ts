import path from 'path'
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'

type Options = {
  cloudName: string
  apiKey: string
  apiSecret: string
  /** Folder di Cloudinary, mis. "mudapedia" */
  folder: string
}

/**
 * Adapter penyimpanan Cloudinary untuk @payloadcms/plugin-cloud-storage.
 * public_id = <folder>/<prefix>/<nama-file-tanpa-ekstensi>; URL publik langsung ke CDN Cloudinary.
 */
export function cloudinaryAdapter({ cloudName, apiKey, apiSecret, folder }: Options): Adapter {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

  const publicId = (filename: string, prefix?: string) => {
    const base = filename.replace(/\.[^.]+$/, '')
    return path.posix.join(folder, prefix ?? '', base)
  }
  // Media hanya menerima gambar (termasuk SVG), jadi selalu resource_type image.
  const RESOURCE = 'image' as const
  const urlFor = (filename: string, prefix?: string) => {
    const ext = path.extname(filename).slice(1).toLowerCase()
    return cloudinary.url(publicId(filename, prefix), { resource_type: RESOURCE, format: ext, secure: true })
  }

  return ({ prefix }) => ({
    name: 'cloudinary',

    handleUpload: async ({ file }) => {
      await new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { public_id: publicId(file.filename, prefix), resource_type: RESOURCE, overwrite: true },
          (err, res) => (err || !res ? reject(err ?? new Error('Upload Cloudinary gagal')) : resolve(res)),
        )
        stream.end(file.buffer)
      })
    },

    handleDelete: async ({ filename, doc }) => {
      await cloudinary.uploader.destroy(publicId(filename, doc.prefix ?? prefix), { resource_type: RESOURCE, invalidate: true })
    },

    generateURL: ({ filename, prefix: p }) => urlFor(filename, p ?? prefix),

    // Dipakai kalau file diminta lewat /api/media/file/...: arahkan ke CDN.
    staticHandler: (_req, { params }) => Response.redirect(urlFor(params.filename, params.prefix ?? prefix), 302),
  })
}

/**
 * Adapter PRIVAT untuk dokumen (CV pendaftar magang): resource_type "raw", type "private".
 * File tidak punya URL publik. URL di Payload = /api/<slug>/file/<nama>; Payload memeriksa
 * hak baca collection dulu (hanya admin), lalu `staticHandler` mengarahkan ke link unduh
 * Cloudinary bertanda tangan yang kedaluwarsa dalam 5 menit.
 */
export function cloudinaryPrivateAdapter({ cloudName, apiKey, apiSecret, folder }: Options): Adapter {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

  const RESOURCE = 'raw' as const
  const TYPE = 'private' as const
  // Untuk raw, ekstensi termasuk dalam public_id.
  const publicId = (filename: string, prefix?: string) => path.posix.join(folder, prefix ?? '', filename)

  return ({ collection, prefix }) => ({
    name: 'cloudinary-private',

    handleUpload: async ({ file }) => {
      await new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { public_id: publicId(file.filename, prefix), resource_type: RESOURCE, type: TYPE, overwrite: false },
          (err, res) => (err || !res ? reject(err ?? new Error('Upload Cloudinary gagal')) : resolve(res)),
        )
        stream.end(file.buffer)
      })
    },

    handleDelete: async ({ filename, doc }) => {
      await cloudinary.uploader.destroy(publicId(filename, doc.prefix ?? prefix), { resource_type: RESOURCE, type: TYPE, invalidate: true })
    },

    generateURL: ({ filename }) => `/api/${collection.slug}/file/${encodeURIComponent(filename)}`,

    staticHandler: (_req, { params }) => {
      const url = cloudinary.utils.private_download_url(publicId(params.filename, params.prefix ?? prefix), '', {
        resource_type: RESOURCE,
        type: TYPE,
        attachment: true,
        expires_at: Math.floor(Date.now() / 1000) + 300,
      })
      return new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'private, no-store' } })
    },
  })
}
