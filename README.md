# Mudapedia Digital Indonesia: landing scrollytelling

Landing page cerita scroll (4 bab: Ide → Error → Burnout → Mudapedia), dibangun di Astro yang sudah ada di repo ini.
Halaman `/` dirender statis (`prerender = true`); mesin scroll ditulis dalam TypeScript vanilla.

## Struktur

```text
public/assets/frames/<id-klip>/   frame WebP hasil ekstraksi + manifest.json
scripts/extract-frames.mjs        ekstraksi frame dari video (ffmpeg-static)
source-media/                     video sumber (di-.gitignore)
src/story/clips.json              registry klip (ditulis otomatis oleh skrip ekstraksi)
src/story/panels.ts               definisi bab & panel cerita
src/scripts/story/                mesin scroll: frames.ts (preload progresif), panel-view.ts (canvas), audio.ts, main.ts
src/styles/story.css              gaya halaman cerita
src/pages/index.astro             markup halaman
```

## Menambah klip baru

```sh
npm run frames -- <id-klip> source-media/<video>.mp4            # default: 8 fps, lebar 1280, WebP q50, budget 4 MB
npm run frames -- <id-klip> source-media/<video>.mp4 --fps 10 --quality 45
```

Lalu tambahkan panel yang memakai `clip: '<id-klip>'` di `src/story/panels.ts`.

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
