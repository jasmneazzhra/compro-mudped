/**
 * Daftar bab & panel cerita. File ini aman dipakai di server (markup Astro)
 * maupun di klien (mesin scroll). Jangan impor modul server di sini.
 *
 * Catatan: skema ini masih versi awal (Tugas 1). Tugas 2 akan melengkapinya
 * (grading, getaran, efek khusus, mood suara, dsb.).
 */
import clipRegistry from './clips.json';

export type ChapterId = 'ide' | 'error' | 'burnout' | 'mudapedia';
export type Mood = 'warm' | 'cold' | 'burn' | 'bright';
export type TextPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';

export interface Clip {
  base: string;
  count: number;
  fps: number;
  width: number;
  height: number;
  pad: number;
  ext: string;
}

export interface Chapter {
  id: ChapterId;
  /** Nomor bab yang ditampilkan. */
  number: number;
  title: string;
  mood: Mood;
}

export interface Panel {
  id: string;
  chapter: ChapterId;
  /** Tinggi lajur scroll panel, dalam vh (minimal 100). */
  height: number;
  /** ID klip di src/story/clips.json. */
  clip: string;
  /** Rentang frame (1-based, inklusif). Boleh terbalik untuk memutar mundur. */
  frames: [number, number];
  /** Zoom kamera dari awal ke akhir panel (1 = cover penuh). */
  zoom?: [number, number];
  /** Titik fokus kamera dalam koordinat gambar 0..1. */
  focus?: { x: number; y: number };
  text?: {
    lines: string[];
    position: TextPosition;
  };
  /** Deskripsi gambar untuk pembaca layar. */
  alt: string;
}

export const clips = clipRegistry as Record<string, Clip>;

export const chapters: Chapter[] = [
  { id: 'ide', number: 1, title: 'Ide', mood: 'warm' },
  { id: 'error', number: 2, title: 'Error', mood: 'cold' },
  { id: 'burnout', number: 3, title: 'Burnout', mood: 'burn' },
  { id: 'mudapedia', number: 4, title: 'Mudapedia', mood: 'bright' },
];

export const panels: Panel[] = [
  {
    id: 'p1-meja',
    chapter: 'ide',
    height: 220,
    clip: 'ch1-wireframe',
    frames: [1, 16],
    zoom: [1.0, 1.08],
    focus: { x: 0.45, y: 0.45 },
    text: { lines: ['Mau bikin web sendiri...'], position: 'top-left' },
    alt: 'Dari atas bahu, seorang kreator di meja kayu yang hangat mulai menggambar kerangka situs di kertas cat air.',
  },
  {
    id: 'p2-kertas',
    chapter: 'ide',
    height: 240,
    clip: 'ch1-wireframe',
    frames: [16, 40],
    zoom: [1.35, 1.55],
    focus: { x: 0.5, y: 0.5 },
    text: { lines: ['Mumpung dapat ide keren.'], position: 'bottom-left' },
    alt: 'Dekat ke kertas: kotak-kotak tata letak halaman mulai terbentuk dari garis spidol.',
  },
  {
    id: 'p3-tangan',
    chapter: 'ide',
    height: 240,
    clip: 'ch1-wireframe',
    frames: [40, 63],
    zoom: [1.6, 1.25],
    focus: { x: 0.66, y: 0.6 },
    text: { lines: ['Gampanglah bikin sendiri...'], position: 'top-right' },
    alt: 'Tangan kreator mengarsir kotak gambar terakhir dengan percaya diri.',
  },
  {
    id: 'p4-error',
    chapter: 'error',
    height: 260,
    clip: 'ch1-wireframe',
    frames: [63, 52],
    zoom: [1.2, 1.4],
    focus: { x: 0.52, y: 0.5 },
    text: { lines: ['...tapi kok', 'error terus?'], position: 'center' },
    alt: 'Kertas yang sama, kini bernuansa dingin kebiruan; garis-garis tata letak terasa tidak pada tempatnya.',
  },
  {
    id: 'p5-amuk',
    chapter: 'burnout',
    height: 260,
    clip: 'ch1-wireframe',
    frames: [63, 63],
    zoom: [1.3, 1.7],
    focus: { x: 0.5, y: 0.52 },
    text: { lines: ['Rusak aja semua.'], position: 'bottom-right' },
    alt: 'Ruangan meredup kemerahan; kreator menatap kerangka situs yang gagal dengan frustrasi.',
  },
];

export function frameUrl(clip: Clip, n: number): string {
  return `${clip.base}${String(n).padStart(clip.pad, '0')}.${clip.ext}`;
}
