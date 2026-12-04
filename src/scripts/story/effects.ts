import type { Effect } from '../../story/story';

/**
 * Efek khusus yang digerakkan progres scroll (0..1) sebuah shot.
 * Menambah efek baru: tambahkan varian di tipe `Effect` (src/story/story.ts)
 * lalu daftarkan pembuatnya di `factories` di bawah.
 *
 * Catatan: tampilan efek masih versi dasar; Tugas 4 memperhalus visualnya.
 */
export interface EffectInstance {
  update(progress: number, reducedMotion: boolean): void;
}

type Factory<E extends Effect> = (fx: E, layer: HTMLElement) => EffectInstance;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const errorToasts: Factory<Extract<Effect, { name: 'error-toasts' }>> = (fx, layer) => {
  const wrap = document.createElement('div');
  wrap.className = 'fx-toasts';
  wrap.setAttribute('aria-hidden', 'true');
  const toasts = fx.messages.map((msg, i) => {
    const t = document.createElement('div');
    t.className = 'fx-toast';
    t.style.setProperty('--i', String(i));
    t.innerHTML = '<span class="fx-toast__dot"></span><span class="fx-toast__msg"></span>';
    t.querySelector('.fx-toast__msg')!.textContent = msg;
    wrap.appendChild(t);
    return t;
  });
  layer.appendChild(wrap);
  return {
    update(p) {
      toasts.forEach((t, i) => t.classList.toggle('is-on', p > 0.32 + i * 0.1));
    },
  };
};

/** Coretan spidol: tiap goresan "tergambar" berurutan mengikuti scroll. */
const STROKES = [
  'M8 30 C 25 22, 45 40, 62 26 S 88 30, 94 22',
  'M12 62 C 30 48, 52 70, 70 52 S 90 58, 92 46',
  'M18 18 L 82 78',
  'M86 16 C 70 34, 40 58, 14 84',
  'M10 48 C 30 40, 34 56, 52 46 S 76 40, 90 56 S 60 74, 30 70',
];

const redStrokes: Factory<Extract<Effect, { name: 'red-strokes' }>> = (_fx, layer) => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'fx-strokes');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  const paths = STROKES.map((d) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    p.setAttribute('pathLength', '1');
    svg.appendChild(p);
    return p;
  });
  layer.appendChild(svg);
  const start = 0.18;
  const span = 0.55;
  return {
    update(progress) {
      paths.forEach((p, i) => {
        const a = start + (i / paths.length) * span;
        const b = a + span / paths.length;
        const t = clamp01((progress - a) / (b - a));
        p.style.strokeDashoffset = String(1 - t);
      });
    },
  };
};

const flicker: Factory<Extract<Effect, { name: 'flicker' }>> = (fx, layer) => {
  const veil = document.createElement('div');
  veil.className = 'fx-flicker';
  veil.setAttribute('aria-hidden', 'true');
  layer.appendChild(veil);
  const strength = fx.strength ?? 0.2;
  return {
    update(p, reduced) {
      if (reduced) {
        veil.style.opacity = '0';
        return;
      }
      const n = Math.max(0, Math.sin(p * 211) * Math.sin(p * 97));
      veil.style.opacity = String((n * strength).toFixed(3));
    },
  };
};

export function createEffect(fx: Effect, layer: HTMLElement): EffectInstance {
  switch (fx.name) {
    case 'error-toasts':
      return errorToasts(fx, layer);
    case 'red-strokes':
      return redStrokes(fx, layer);
    case 'flicker':
      return flicker(fx, layer);
  }
}
