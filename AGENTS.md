# AGENTS.md

## Stack
- Astro dengan `output: 'server'`
- Svelte 5; gunakan runes `$state`, `$derived`, dan `$props`
- TypeScript strict
- Drizzle ORM + Neon PostgreSQL
- Better Auth
- Cloudinary

## Keamanan
- File `src/db/*`, `src/lib/auth.ts`, dan `src/lib/cloudinary.ts` hanya boleh diimpor pada konteks server: frontmatter `.astro` atau `src/pages/api/*`.
- Jangan pernah mengimpor file server tersebut langsung ke komponen `.svelte`.

## Modifikasi
Gunakan pendekatan additive. Jangan menimpa atau menghapus kode/fitur existing yang sudah berjalan tanpa instruksi eksplisit.
