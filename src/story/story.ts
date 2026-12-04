/**
 * NASKAH CERITA: satu-satunya file yang perlu diubah untuk menambah/menata panel.
 *
 * Cerita = daftar bab. Tiap bab punya warna halaman sendiri dan daftar blok yang
 * disusun dari atas ke bawah di "kanvas komik":
 *
 *   title  : kartu judul bab
 *   prose  : teks naratif langsung di halaman (di sela panel)
 *   panel  : satu panel berbingkai kuas, frame klip di-scrub selama panel melintasi layar
 *   row    : beberapa panel berjajar (di HP otomatis bertumpuk)
 *   spread : momen layar penuh yang "menempel" (sticky) selama `height` vh; untuk jeda napas
 *
 * File ini dipakai di server (markup) dan klien (mesin scroll). Jangan impor modul server di sini.
 */
import clipRegistry from './clips.json';

// ---------------------------------------------------------------- tipe dasar

export type ChapterId = 'ide' | 'error' | 'burnout' | 'mudapedia';
/** Mood suara (lihat src/scripts/story/audio.ts). */
export type SoundMood = 'warm' | 'cold' | 'burn' | 'bright' | 'silence';
/** Grading warna siap pakai, atau string CSS `filter` bebas. */
export type Grade = 'none' | 'warm' | 'cold' | 'colder' | 'burn' | (string & {});
export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type Align = 'left' | 'center' | 'right';
/** Lebar panel relatif kolom halaman. */
export type Width = 'full' | 'wide' | 'large' | 'medium' | 'small';

export interface Clip {
  base: string;
  count: number;
  fps: number;
  width: number;
  height: number;
  pad: number;
  ext: string;
}

/** Efek khusus yang dijalankan mengikuti progres scroll. Lihat src/scripts/story/effects.ts. */
export type Effect =
  | { name: 'error-toasts'; messages: string[] }
  | { name: 'red-strokes' }
  | { name: 'flicker'; strength?: number };

/** Sumber gambar sebuah panel: rentang frame dari klip + gerak kamera. */
export interface Shot {
  /** ID klip di src/story/clips.json (dibuat oleh `npm run frames`). */
  clip: string;
  /** Rentang frame 1-based inklusif; boleh terbalik (mundur) atau sama (gambar diam). */
  frames: [number, number];
  /** Zoom kamera awal → akhir (1 = pas menutupi bingkai). */
  zoom?: [number, number];
  /** Titik fokus kamera dalam koordinat gambar 0..1. */
  focus?: { x: number; y: number };
  /** Fokus alternatif untuk layar portrait (HP). Default: sama dengan `focus`. */
  focusPortrait?: { x: number; y: number };
  grade?: Grade;
  /** Amplitudo getaran (px) yang ikut scroll. 0 = diam. */
  shake?: number;
  effects?: Effect[];
  /** Mood suara saat blok ini di tengah layar (default: mood bab). */
  sound?: SoundMood;
  /** Deskripsi gambar untuk pembaca layar. Wajib. */
  alt: string;
}

export interface PanelBlock extends Shot {
  type: 'panel';
  id: string;
  /** Rasio bingkai, mis. '16/9', '4/5', '21/9'. */
  aspect?: string;
  width?: Width;
  align?: Align;
  /** Kemiringan bingkai dalam derajat (di HP dikurangi separuh). */
  rotate?: number;
  /** Kotak narasi di pojok panel. */
  caption?: { text: string; corner: Corner };
  /** Balon kata/pikiran yang menempel di tepi panel. */
  bubble?: { text: string; corner: Corner; kind?: 'speech' | 'thought' };
  /** Jarak ke blok berikutnya, vh. Memberi ritme. */
  gapAfter?: number;
}

export interface RowBlock {
  type: 'row';
  id: string;
  panels: PanelBlock[];
  gapAfter?: number;
}

export interface ProseBlock {
  type: 'prose';
  id: string;
  lines: string[];
  align?: Align;
  size?: 'normal' | 'large' | 'huge';
  gapAfter?: number;
}

export interface TitleBlock {
  type: 'title';
  id: string;
  gapAfter?: number;
}

export interface SpreadBlock extends Shot {
  type: 'spread';
  id: string;
  /** Panjang lajur scroll, vh (≥ 150). Semakin panjang, semakin lama momen ini "ditahan". */
  height: number;
  text?: { lines: string[]; position: Corner | 'center' };
}

export type Block = TitleBlock | ProseBlock | PanelBlock | RowBlock | SpreadBlock;

export interface Chapter {
  id: ChapterId;
  number: number;
  title: string;
  /** Warna kertas & tinta halaman pada bab ini. */
  page: { bg: string; fg: string };
  sound: SoundMood;
  blocks: Block[];
}

// ---------------------------------------------------------------- data

export const clips = clipRegistry as Record<string, Clip>;

const C = 'ch1-wireframe';

export const story: Chapter[] = [
  {
    id: 'ide',
    number: 1,
    title: 'Ide',
    page: { bg: '#F3EBDD', fg: '#2B2A28' },
    sound: 'warm',
    blocks: [
      { type: 'title', id: 'ide-title', gapAfter: 8 },
      {
        type: 'panel',
        id: 'ide-meja',
        clip: C,
        frames: [1, 22],
        zoom: [1, 1.06],
        focus: { x: 0.45, y: 0.45 },
        aspect: '21/9',
        width: 'full',
        caption: { text: 'Sore itu, mejanya hangat.', corner: 'top-left' },
        alt: 'Dari atas bahu, seorang kreator di meja kayu yang disinari matahari sore mulai menggambar kerangka situs di kertas cat air.',
        gapAfter: 10,
      },
      { type: 'prose', id: 'ide-p1', lines: ['Mau bikin web sendiri...'], size: 'large', align: 'left', gapAfter: 8 },
      {
        type: 'row',
        id: 'ide-row',
        gapAfter: 10,
        panels: [
          {
            type: 'panel',
            id: 'ide-kertas',
            clip: C,
            frames: [22, 42],
            zoom: [1.5, 1.7],
            focus: { x: 0.5, y: 0.5 },
            aspect: '4/5',
            rotate: -1.2,
            alt: 'Dekat ke kertas: kotak-kotak tata letak halaman mulai terbentuk dari garis spidol.',
          },
          {
            type: 'panel',
            id: 'ide-tangan',
            clip: C,
            frames: [42, 56],
            zoom: [2.1, 1.9],
            focus: { x: 0.74, y: 0.55 },
            aspect: '4/5',
            rotate: 1.6,
            bubble: { text: 'Mumpung dapat ide keren.', corner: 'bottom-left', kind: 'thought' },
            alt: 'Tangan kreator memegang spidol, mengarsir kotak gambar dengan semangat.',
          },
        ],
      },
      {
        type: 'panel',
        id: 'ide-jadi',
        clip: C,
        frames: [56, 63],
        zoom: [1.25, 1.12],
        focus: { x: 0.55, y: 0.48 },
        aspect: '16/10',
        width: 'large',
        align: 'right',
        rotate: -0.8,
        caption: { text: 'Gampanglah bikin sendiri...', corner: 'bottom-right' },
        alt: 'Kerangka situs di kertas hampir selesai: header, kolom, dan kotak-kotak gambar yang diarsir.',
        gapAfter: 22,
      },
    ],
  },
  {
    id: 'error',
    number: 2,
    title: 'Error',
    page: { bg: '#DCE3E6', fg: '#1F2A33' },
    sound: 'cold',
    blocks: [
      { type: 'title', id: 'error-title', gapAfter: 6 },
      { type: 'prose', id: 'error-p1', lines: ['...tapi kok', 'error terus?'], size: 'huge', align: 'center', gapAfter: 8 },
      {
        type: 'panel',
        id: 'error-layar',
        clip: C,
        frames: [63, 57],
        zoom: [1.15, 1.3],
        focus: { x: 0.52, y: 0.5 },
        aspect: '16/9',
        width: 'full',
        grade: 'cold',
        shake: 2,
        sound: 'cold',
        effects: [{ name: 'error-toasts', messages: ['Gambar tidak muncul', 'Tata letak bergeser 37px', 'Gagal memuat style.css'] }],
        alt: 'Kertas yang sama kini bernuansa dingin kebiruan; beberapa catatan error bermunculan di atasnya.',
        gapAfter: 10,
      },
      {
        type: 'row',
        id: 'error-row',
        gapAfter: 8,
        panels: [
          {
            type: 'panel',
            id: 'error-geser',
            clip: C,
            frames: [63, 63],
            zoom: [2.4, 2.6],
            focus: { x: 0.36, y: 0.38 },
            aspect: '1/1',
            rotate: -2.5,
            grade: 'cold',
            shake: 3,
            caption: { text: 'CSS-nya geser.', corner: 'top-left' },
            alt: 'Detail kerangka: kotak header yang miring dan tidak sejajar.',
          },
          {
            type: 'panel',
            id: 'error-merah',
            clip: C,
            frames: [60, 63],
            zoom: [2.2, 2.5],
            focus: { x: 0.62, y: 0.66 },
            aspect: '1/1',
            rotate: 1.8,
            grade: 'colder',
            shake: 4,
            caption: { text: 'Kodenya error semua.', corner: 'bottom-right' },
            alt: 'Detail kotak-kotak gambar yang diarsir berantakan, warnanya memucat.',
          },
        ],
      },
      { type: 'prose', id: 'error-p2', lines: ['Dibetulkan satu,', 'rusak dua.'], size: 'large', align: 'right', gapAfter: 16 },
    ],
  },
  {
    id: 'burnout',
    number: 3,
    title: 'Burnout',
    page: { bg: '#1E1412', fg: '#F3EBDD' },
    sound: 'burn',
    blocks: [
      { type: 'title', id: 'burnout-title', gapAfter: 6 },
      { type: 'prose', id: 'burnout-p1', lines: ['Sudah jam dua pagi.', 'Kopinya dingin. Kepalanya panas.'], align: 'center', gapAfter: 8 },
      {
        type: 'spread',
        id: 'burnout-coret',
        height: 260,
        clip: C,
        frames: [63, 63],
        zoom: [1.2, 1.55],
        focus: { x: 0.52, y: 0.52 },
        focusPortrait: { x: 0.5, y: 0.55 },
        grade: 'burn',
        shake: 6,
        sound: 'burn',
        effects: [{ name: 'red-strokes' }, { name: 'flicker', strength: 0.25 }],
        text: { lines: ['Rusak aja semua.'], position: 'bottom-left' },
        alt: 'Ruangan meredup kemerahan. Coretan spidol merah menyapu kerangka situs di kertas sampai tak terbaca.',
      },
    ],
  },
  {
    id: 'mudapedia',
    number: 4,
    title: 'Mudapedia',
    page: { bg: '#FBF3D9', fg: '#2B2A28' },
    sound: 'bright',
    blocks: [],
  },
];

// ---------------------------------------------------------------- helper

export function frameUrl(clip: Clip, n: number): string {
  return `${clip.base}${String(n).padStart(clip.pad, '0')}.${clip.ext}`;
}

/** Semua shot (panel & spread) secara berurutan, termasuk yang di dalam row. */
export function allShots(): (PanelBlock | SpreadBlock)[] {
  const out: (PanelBlock | SpreadBlock)[] = [];
  for (const ch of story) {
    for (const b of ch.blocks) {
      if (b.type === 'panel' || b.type === 'spread') out.push(b);
      else if (b.type === 'row') out.push(...b.panels);
    }
  }
  return out;
}

/**
 * Grading siap pakai.
 *  - filter: CSS filter di atas canvas (murah, cocok untuk geser suhu warna)
 *  - tint  : warna yang di-multiply langsung di canvas. Untuk frame sketsa (hampir monokrom)
 *            ini memberi duotone yang bersih: kertas berwarna, garis pensil tetap gelap.
 */
export const GRADES: Record<string, { filter: string; tint?: string }> = {
  none: { filter: 'none' },
  warm: { filter: 'none', tint: '#F6E7CC' },
  cold: { filter: 'contrast(1.05)', tint: '#B6C9DF' },
  colder: { filter: 'contrast(1.12) brightness(0.94)', tint: '#9FB5D0' },
  burn: { filter: 'contrast(1.15) brightness(0.85)', tint: '#6B302A' },
};

export function gradeFilter(g: Grade | undefined): string {
  if (!g) return 'none';
  return GRADES[g]?.filter ?? g;
}

export function gradeTint(g: Grade | undefined): string | null {
  if (!g) return null;
  return GRADES[g]?.tint ?? null;
}
