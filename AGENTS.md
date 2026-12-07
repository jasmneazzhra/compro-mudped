# AGENTS.md

Aturan lengkap proyek ada di **CLAUDE.md**: ringkasan, design tokens, katalog efek,
aturan pixel art, dan cara kerja. Baca file itu dulu.

## Stack
- Next.js (App Router) + TypeScript strict
- Tailwind CSS v4
- GSAP + ScrollTrigger, Lenis
- Payload CMS 3 (di dalam app Next.js, `/admin`)
- Neon Postgres (`@payloadcms/db-postgres`)
- Cloudinary untuk media
- Deploy di Vercel

## Keamanan
- Payload Local API, config, dan kredensial hanya dipakai di Server Component,
  Route Handler, atau Server Action. Jangan diimpor ke file `'use client'`.
- Rahasia hanya lewat environment variable (lihat `.env.example`); jangan commit `.env`.

## Modifikasi
Gunakan pendekatan additive. Jangan menimpa atau menghapus kode/fitur yang sudah
berjalan tanpa instruksi eksplisit.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
