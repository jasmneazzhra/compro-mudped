# Mudapedia Digital Indonesia: landing scrollytelling

Landing page cerita scroll (4 bab: Ide → Error → Burnout → Mudapedia), dibangun di Astro yang sudah ada di repo ini.
Halaman `/` dirender statis (`prerender = true`); mesin scroll ditulis dalam TypeScript vanilla.

## Struktur

```text
public/assets/frames/<id-klip>/   frame WebP hasil ekstraksi + manifest.json
scripts/extract-frames.mjs        ekstraksi frame dari video (ffmpeg-static)
source-media/                     video sumber (di-.gitignore)
src/story/clips.json              registry klip (ditulis otomatis oleh skrip ekstraksi)
src/story/story.ts                NASKAH: bab, warna halaman, blok (title/prose/panel/row/spread)
src/components/story/             komponen Astro per blok (Panel, InkFrame, Words, Block)
src/scripts/story/                mesin scroll: frames.ts (preload), shot-view.ts (canvas), effects.ts, audio.ts, main.ts
src/styles/story.css              gaya halaman cerita
src/pages/index.astro             markup halaman
```

## Menambah klip baru

```sh
npm run frames -- <id-klip> source-media/<video>.mp4                       # default: sketsa pensil, 8 fps, 1280px, budget 4 MB
npm run frames -- <id-klip> source-media/<video>.mp4 --style pencil-wash   # gaya lain: pencil-wash, ink, none
```

Lalu tambahkan blok di `src/story/story.ts`, contoh:

```ts
{ type: 'panel', id: 'ide-baru', clip: '<id-klip>', frames: [1, 40], aspect: '16/9', width: 'large',
  align: 'right', rotate: -1, caption: { text: 'Teks narasi', corner: 'top-left' }, alt: 'Deskripsi gambar' }
```

Daftar klip yang disarankan untuk dibuat di Google Flow ada di `docs/shotlist-flow.md`.

Jenis blok: `title`, `prose`, `panel`, `row` (beberapa panel berjajar), `spread` (layar penuh, sticky).
Field penting: `frames`, `zoom`, `focus`/`focusPortrait`, `grade`, `shake`, `effects`, `sound`, `gapAfter`.

---

# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
