import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { id } from '@payloadcms/translations/languages/id'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './payload/collections/Users'
import { Media } from './payload/collections/Media'
import { Packages } from './payload/collections/Packages'
import { Partners } from './payload/collections/Partners'
import { TeamMembers } from './payload/collections/TeamMembers'
import { InternBatches } from './payload/collections/InternBatches'
import { Consultations } from './payload/collections/Consultations'
import { InternApplicants } from './payload/collections/InternApplicants'
import { InternCvs } from './payload/collections/InternCvs'
import { Articles } from './payload/collections/Articles'
import { SiteSettings } from './payload/globals/SiteSettings'
import { Home } from './payload/globals/Home'
import { Blog } from './payload/globals/Blog'
import { RubiWardrobe } from './payload/globals/RubiWardrobe'
import { cloudinaryAdapter, cloudinaryPrivateAdapter } from './payload/storage/cloudinary'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env
const cloudinaryReady = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Admin Mudapedia' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: { supportedLanguages: { id, en }, fallbackLanguage: 'id' },
  collections: [Articles, Packages, Partners, TeamMembers, InternBatches, Consultations, InternApplicants, InternCvs, Media, Users],
  globals: [Home, Blog, SiteSettings, RubiWardrobe],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Dev: skema disinkronkan otomatis (push). Produksi: lewat migrasi di src/migrations,
  // dijalankan `npm run ci` (payload migrate) sebelum build di Vercel.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  // Vercel menolak request > 4,5 MB; batasi di sini supaya admin mendapat pesan yang jelas.
  upload: { limits: { fileSize: 4_000_000 } },
  plugins: [
    // Media ke Cloudinary kalau kredensial ada; tanpa itu (dev lokal) disimpan di disk.
    // Vercel tidak punya disk permanen, jadi production WAJIB mengisi CLOUDINARY_*.
    cloudStoragePlugin({
      enabled: cloudinaryReady,
      collections: {
        media: {
          adapter: cloudinaryReady
            ? cloudinaryAdapter({
                cloudName: CLOUDINARY_CLOUD_NAME!,
                apiKey: CLOUDINARY_API_KEY!,
                apiSecret: CLOUDINARY_API_SECRET!,
                folder: 'mudapedia',
              })
            : null,
          disableLocalStorage: true,
          disablePayloadAccessControl: true,
        },
        // CV pendaftar: PRIVAT. Tanpa disablePayloadAccessControl, file hanya lewat
        // /api/intern-cvs/file/... yang memeriksa hak baca (admin) dulu.
        'intern-cvs': {
          adapter: cloudinaryReady
            ? cloudinaryPrivateAdapter({
                cloudName: CLOUDINARY_CLOUD_NAME!,
                apiKey: CLOUDINARY_API_KEY!,
                apiSecret: CLOUDINARY_API_SECRET!,
                folder: 'mudapedia-private',
              })
            : null,
          disableLocalStorage: true,
        },
      },
    }),
  ],
})
