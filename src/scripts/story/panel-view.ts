import type { Panel } from '../../story/panels';
import type { FrameStore } from './frames';

const MAX_DPR = 1.5;
const MAX_BACKING_WIDTH = 2048;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Satu panel di DOM: lajur scroll setinggi `panel.height` vh dengan stage sticky
 * berisi canvas. Canvas hanya digambar saat panel terlihat, dan backing store-nya
 * dibebaskan saat panel jauh dari layar.
 */
export class PanelView {
  readonly panel: Panel;
  readonly el: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly words: HTMLElement[];
  private readonly store: FrameStore;

  top = 0;
  height = 0;
  active = false;
  progress = 0;
  private lastDrawKey = '';
  private visibleWords = -1;

  constructor(el: HTMLElement, panel: Panel, store: FrameStore) {
    this.el = el;
    this.panel = panel;
    this.store = store;
    const canvas = el.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) throw new Error(`Panel ${panel.id} tidak punya canvas`);
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D tidak tersedia');
    this.ctx = ctx;
    this.words = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
  }

  measure(): void {
    const rect = this.el.getBoundingClientRect();
    this.top = rect.top + window.scrollY;
    this.height = this.el.offsetHeight;
    this.lastDrawKey = '';
  }

  setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    if (!active) {
      // Bebaskan memori backing store saat panel jauh dari layar.
      this.canvas.width = 0;
      this.canvas.height = 0;
      this.lastDrawKey = '';
    }
  }

  /** Hitung progres 0..1 berdasarkan posisi scroll. */
  update(scrollY: number, viewportH: number): void {
    const travel = Math.max(1, this.height - viewportH);
    this.progress = clamp01((scrollY - this.top) / travel);
  }

  render(): void {
    if (!this.active) return;
    this.resizeBackingStore();

    const p = this.progress;
    const [f0, f1] = this.panel.frames;
    const frame = lerp(f0, f1, p);
    const img = this.store.nearest(frame);

    const [z0, z1] = this.panel.zoom ?? [1, 1];
    const zoom = lerp(z0, z1, easeInOut(p));
    const key = `${img?.src ?? ''}|${zoom.toFixed(4)}|${this.canvas.width}x${this.canvas.height}`;
    if (key !== this.lastDrawKey) {
      this.lastDrawKey = key;
      this.draw(img, zoom);
    }
    this.renderText(p);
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
      ctx.fillStyle = '#F3EBDD';
      ctx.fillRect(0, 0, cw, ch);
      return;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const focus = this.panel.focus ?? { x: 0.5, y: 0.5 };
    // Letakkan titik fokus di tengah canvas, lalu jepit agar gambar tetap menutupi canvas.
    let dx = cw / 2 - focus.x * dw;
    let dy = ch / 2 - focus.y * dh;
    dx = Math.min(0, Math.max(cw - dw, dx));
    dy = Math.min(0, Math.max(ch - dh, dy));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /** Teks muncul kata demi kata pada rentang progres 0.08–0.45. */
  private renderText(p: number): void {
    if (!this.words.length) return;
    const t = clamp01((p - 0.08) / 0.37);
    const count = Math.ceil(t * this.words.length);
    if (count === this.visibleWords) return;
    this.visibleWords = count;
    this.words.forEach((w, i) => w.classList.toggle('is-on', i < count));
  }
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
