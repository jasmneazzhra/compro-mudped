import { frameUrl, type Clip } from '../../story/panels';

type Listener = () => void;

/**
 * Memuat frame sebuah klip secara progresif.
 *
 * Urutan muat memakai "stride": frame 1, lalu tiap ke-8, ke-4, ke-2, baru sisanya.
 * Jadi scrubbing sudah bisa dipakai (meski kasar) sejak awal, lalu makin halus
 * seiring frame lain masuk. `nearest()` selalu mengembalikan frame terdekat
 * yang sudah siap, sehingga canvas tidak pernah kosong.
 */
export class FrameStore {
  readonly clip: Clip;
  private readonly images: (HTMLImageElement | null)[];
  private readonly listeners = new Set<Listener>();
  private loadedCount = 0;

  constructor(clip: Clip) {
    this.clip = clip;
    this.images = new Array<HTMLImageElement | null>(clip.count + 1).fill(null);
  }

  get loaded(): number {
    return this.loadedCount;
  }

  /** Urutan muat progresif (1-based). */
  order(): number[] {
    const n = this.clip.count;
    // Frame pertama & terakhir di depan (keduanya sering jadi frame diam).
    const seen = new Set<number>([1, n]);
    const out: number[] = n > 1 ? [1, n] : [1];
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 1; i <= n; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          out.push(i);
        }
      }
    }
    return out;
  }

  onLoad(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  has(n: number): boolean {
    return this.images[n] != null;
  }

  /** Frame siap yang paling dekat dengan n. */
  nearest(n: number): HTMLImageElement | null {
    const target = Math.min(this.clip.count, Math.max(1, Math.round(n)));
    if (this.images[target]) return this.images[target];
    for (let d = 1; d < this.clip.count; d++) {
      const a = this.images[target - d];
      if (a) return a;
      const b = this.images[target + d];
      if (b) return b;
    }
    return null;
  }

  load(n: number): Promise<void> {
    if (this.images[n]) return Promise.resolve();
    const img = new Image();
    img.decoding = 'async';
    img.src = frameUrl(this.clip, n);
    return img
      .decode()
      .then(() => {
        this.images[n] = img;
        this.loadedCount++;
        this.listeners.forEach((fn) => fn());
      })
      .catch(() => {
        /* frame gagal dimuat: biarkan, nearest() memakai tetangganya */
      });
  }

  /** Muat daftar frame dengan batas paralel. */
  async loadAll(list: number[], concurrency = 4, onProgress?: (done: number) => void): Promise<void> {
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < list.length) {
        const n = list[next++]!;
        await this.load(n);
        done++;
        onProgress?.(done);
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
  }
}
