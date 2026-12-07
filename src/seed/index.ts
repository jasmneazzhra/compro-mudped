/**
 * Isi awal CMS dari design-reference.
 *
 *   npm run seed            mengisi yang masih kosong saja (aman dijalankan ulang)
 *   npm run seed -- force   menimpa kedua global dengan isi awal (collection tidak disentuh)
 *
 * Catatan: `payload run` hanya meneruskan argumen posisi, jadi tulis `force` tanpa "--".
 *
 * Tidak membuat akun admin: buat lewat /admin saat pertama kali dibuka.
 *
 * Script npm menjalankan ini dengan NODE_ENV=production: Payload TIDAK menyinkronkan skema
 * (push). Push ke database produksi meninggalkan penanda "dev" yang membuat `payload migrate`
 * di Vercel berhenti menunggu konfirmasi. Tabel harus sudah ada: `npm run migrate` dulu.
 */
import { getPayload, type CollectionSlug } from 'payload'
import config from '../payload.config'
import * as data from './data'

const force = process.argv.slice(2).some((a) => a === 'force' || a === '--force')
const payload = await getPayload({ config })
const context = { disableRevalidate: true }

async function seedGlobal(slug: 'home' | 'site-settings', value: Record<string, unknown>, isEmpty: (doc: Record<string, unknown>) => boolean) {
  const current = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown>
  if (!force && !isEmpty(current)) {
    payload.logger.info(`Global "${slug}" sudah berisi, dilewati.`)
    return
  }
  await payload.updateGlobal({ slug, data: value as never, context })
  payload.logger.info(`Global "${slug}" diisi.`)
}

async function seedCollection(slug: CollectionSlug, docs: object[]) {
  const { totalDocs } = await payload.count({ collection: slug })
  if (totalDocs > 0) {
    payload.logger.info(`Collection "${slug}" sudah berisi ${totalDocs} dokumen, dilewati.`)
    return
  }
  for (const doc of docs) await payload.create({ collection: slug, data: doc as never, context })
  payload.logger.info(`Collection "${slug}" diisi ${docs.length} dokumen.`)
}

try {
  await payload.count({ collection: 'users' })
} catch {
  payload.logger.error('Tabel belum ada. Jalankan `npm run migrate` (atau `npm run dev` sekali untuk database lokal) lalu ulangi.')
  process.exit(1)
}

await seedGlobal('site-settings', data.siteSettings, (d) => !d.waNumber)
await seedGlobal('home', data.home, (d) => !(d.hero as { title?: string } | undefined)?.title)
await seedCollection('packages', data.packages)
await seedCollection('partners', data.partners)
await seedCollection('team-members', data.teamMembers)
await seedCollection('intern-batches', data.internBatches)

payload.logger.info('Seed selesai.')
process.exit(0)
