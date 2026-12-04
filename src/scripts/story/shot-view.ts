import { gradeTint, type PanelBlock, type SpreadBlock } from '../../story/story';
import type { FrameStore } from './frames';
import { createEffect, type EffectInstance } from './effects';

const MAX_DPR = 1.5;
const MAX_BACKING_WIDTH = 2048;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Noise halus deterministik dari progres: getaran ikut scroll, berhenti saat scroll berhenti. */
function wobble(x: number, seed: number): number {
  return Math.sin(x * 71.3 + seed) * 0.6 + Math.sin(x * 157.9 + seed * 2.1) * 0.4;
}

/**
 * Satu "shot" di kanvas komik.
 *  - panel  (mode 'pass')  : progres dihitung selama bingkai melintasi layar.
 *  - spread (mode 'pinned'): stage sticky; progres dihitung sepanjang lajur `height` vh.
 * Canvas hanya digambar saat aktif (dekat layar); backing store dibebaskan saat tidak aktif.
 */
export class ShotView {
  readonly shot: PanelBlock | SpreadBlock;
  readonly el: HTMLElement;
  readonly mode: 'pass' | 'pinned';
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly shakeEl: HTMLElement | null;
  private readonly effects: EffectInstance[];
  private readonly store: FrameStore;
  private readonly seed: number;
  private readonly tint: string | null;

  top = 0;
  height = 0;
  active = false;
  progress = 0;
  revealed = false;
  reducedMotion = false;
  private lastDrawKey = '';

  constructor(el: HTMLElement, shot: PanelBlock | SpreadBlock, store: FrameStore) {
    this.el = el;
    this.shot = shot;
    this.store = store;
    this.mode = shot.type === 'spread' ? 'pinned' : 'pass';
    const canvas = el.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) throw new Error(`Shot ${shot.id} tidak punya canvas`);
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D tidak tersedia');
    this.ctx = ctx;
    this.shakeEl = el.querySelector<HTMLElement>('[data-shake]');
    const fxLayer = el.querySelector<HTMLElement>('[data-fx-layer]');
    this.effects = fxLayer ? (shot.effects ?? []).map((fx) => createEffect(fx, fxLayer)) : [];
    this.seed = [...shot.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    this.tint = gradeTint(shot.grade);
  }

  measure(): void {
    // Rect elemen dalam (tanpa rotasi) supaya posisi tidak terpengaruh kemiringan bingkai.
    const rect = this.el.getBoundingClientRect();
    this.top = rect.top + window.scrollY;
    this.height = this.el.offsetHeight;
    this.lastDrawKey = '';
  }

  setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    if (!active) {
      this.canvas.width = 0;
      this.canvas.height = 0;
      this.lastDrawKey = '';
    }
  }

  update(scrollY: number, vh: number): void {
    if (this.mode === 'pinned') {
      this.progress = clamp01((scrollY - this.top) / Math.max(1, this.height - vh));
    } else {
      this.progress = clamp01((scrollY + vh - this.top) / (vh + this.height));
    }
    if (!this.revealed && scrollY + vh * 0.88 > this.top) {
      this.revealed = true;
      this.el.classList.add('is-in');
    }
  }

  /** Progres animasi isi panel. Panel 'pass' bermain saat sebagian besar terlihat. */
  private get playhead(): number {
    return this.mode === 'pinned' ? this.progress : clamp01((this.progress - 0.12) / 0.6);
  }

  render(): void {
    if (!this.active) return;
    this.resizeBackingStore();
    const t = this.reducedMotion ? 1 : this.playhead;
    const [f0, f1] = this.shot.frames;
    const img = this.store.nearest(lerp(f0, f1, t));
    const [z0, z1] = this.shot.zoom ?? [1, 1];
    const zoom = lerp(z0, z1, easeInOut(t));
    const key = `${img?.src ?? ''}|${zoom.toFixed(4)}|${this.canvas.width}x${this.canvas.height}`;
    if (key !== this.lastDrawKey) {
      this.lastDrawKey = key;
      this.draw(img, zoom);
    }
    this.renderShake();
    for (const fx of this.effects) fx.update(this.reducedMotion ? 1 : this.progress, this.reducedMotion);
  }

  private renderShake(): void {
    const amp = this.reducedMotion ? 0 : (this.shot.shake ?? 0);
    if (!this.shakeEl || !amp) return;
    // Getaran paling kuat di tengah lintasan, mereda di awal/akhir.
    const env = Math.sin(Math.PI * this.progress);
    const x = wobble(this.progress * 10, this.seed) * amp * env;
    const y = wobble(this.progress * 10, this.seed + 9) * amp * env * 0.7;
    this.shakeEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }

  private resizeBackingStore(): void {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (w * dpr > MAX_BACKING_WIDTH) dpr = MAX_BACKING_WIDTH / w;
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
      this.lastDrawKey = '';
    }
  }

  private draw(img: HTMLImageElement | null, zoom: number): void {
    const { ctx, canvas } = this;
    const cw = canvas.width;
    const ch = canvas.height;
    if (!cw || !ch) return;
    if (!img) {
      ctx.fillStyle = '#E9DFCC';
      ctx.fillRect(0, 0, cw, ch);
      return;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const portrait = cw / ch < 0.9;
    // Di bingkai portrait, cover sudah memperbesar banyak: redam zoom tambahan.
    const z = portrait ? 1 + (zoom - 1) * 0.35 : zoom;
    const scale = Math.max(cw / iw, ch / ih) * z;
    const dw = iw * scale;
    const dh = ih * scale;
    const focus = (portrait && this.shot.focusPortrait) || this.shot.focus || { x: 0.5, y: 0.5 };
    let dx = cw / 2 - focus.x * dw;
    let dy = ch / 2 - focus.y * dh;
    dx = Math.min(0, Math.max(cw - dw, dx));
    dy = Math.min(0, Math.max(ch - dh, dy));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
    if (this.tint) {
      // Duotone: kertas mengambil warna tint, garis gelap tetap gelap.
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = this.tint;
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}

/** Teks prosa di halaman: kata muncul satu per satu saat paragraf naik ke tengah layar. */
export class ProseView {
  readonly el: HTMLElement;
  private readonly words: HTMLElement[];
  private readonly pinned: boolean;
  private host: ShotView | null;
  top = 0;
  private shown = -1;

  constructor(el: HTMLElement, host: ShotView | null) {
    this.el = el;
    this.host = host;
    this.pinned = host !== null;
    this.words = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
  }

  measure(): void {
    if (!this.pinned) this.top = this.el.getBoundingClientRect().top + window.scrollY;
  }

  update(scrollY: number, vh: number, reducedMotion: boolean): void {
    let t: number;
    if (reducedMotion) t = 1;
    else if (this.host) t = clamp01((this.host.progress - 0.1) / 0.3);
    else t = clamp01((scrollY + vh * 0.92 - this.top) / (vh * 0.35));
    const count = Math.ceil(t * this.words.length);
    if (count === this.shown) return;
    this.shown = count;
    this.words.forEach((w, i) => w.classList.toggle('is-on', i < count));
  }
}
