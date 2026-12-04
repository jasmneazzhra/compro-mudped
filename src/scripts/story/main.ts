import { chapters, clips, panels, type Mood } from '../../story/panels';
import { FrameStore } from './frames';
import { PanelView } from './panel-view';
import { SoundEngine } from './audio';

/** Berapa frame awal yang wajib siap sebelum tombol gate aktif. */
const CRITICAL_FRAMES = 10;
/** Batas tunggu gate; setelah ini tombol tetap diaktifkan meski frame belum lengkap. */
const GATE_TIMEOUT_MS = 8000;

function boot(): void {
  const root = document.documentElement;
  const sound = new SoundEngine();

  // ---- Frame stores per klip ----
  const stores = new Map<string, FrameStore>();
  for (const p of panels) {
    if (!stores.has(p.clip)) {
      const clip = clips[p.clip];
      if (!clip) throw new Error(`Klip "${p.clip}" belum terdaftar di src/story/clips.json`);
      stores.set(p.clip, new FrameStore(clip));
    }
  }

  // ---- Panel views ----
  const views: PanelView[] = [];
  for (const p of panels) {
    const el = document.querySelector<HTMLElement>(`[data-panel="${p.id}"]`);
    const store = stores.get(p.clip);
    if (el && store) views.push(new PanelView(el, p, store));
  }

  // ---- Loop render: hanya jalan saat ada perubahan ----
  let dirty = false;
  const requestRender = () => {
    if (!dirty) {
      dirty = true;
      requestAnimationFrame(frame);
    }
  };
  const frame = () => {
    dirty = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    for (const v of views) {
      v.update(y, vh);
      v.render();
    }
    updateChapter(y + vh * 0.5);
  };

  const measure = () => {
    views.forEach((v) => v.measure());
    measureChapters();
    requestRender();
  };

  // Aktifkan panel yang dekat layar saja (memori & kerja GPU).
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = views.find((x) => x.el === e.target);
        v?.setActive(e.isIntersecting);
      }
      requestRender();
    },
    { rootMargin: '50% 0px 50% 0px' },
  );
  views.forEach((v) => io.observe(v.el));

  stores.forEach((s) => s.onLoad(requestRender));
  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);

  // ---- Navigasi bab ----
  const chapterEls = chapters
    .map((c) => ({ chapter: c, el: document.getElementById(`bab-${c.id}`) }))
    .filter((x): x is { chapter: (typeof chapters)[number]; el: HTMLElement } => x.el !== null);
  let chapterTops: number[] = [];
  let currentMood: Mood | null = null;
  const dots = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]'));

  function measureChapters() {
    chapterTops = chapterEls.map((c) => c.el.getBoundingClientRect().top + window.scrollY);
  }

  function updateChapter(probeY: number) {
    let idx = 0;
    chapterTops.forEach((t, i) => {
      if (probeY >= t) idx = i;
    });
    const c = chapterEls[idx]?.chapter;
    if (!c || c.mood === currentMood) return;
    currentMood = c.mood;
    root.dataset.mood = c.mood;
    sound.setMood(c.mood);
    dots.forEach((d) => {
      const on = d.dataset.chapterLink === c.id;
      d.classList.toggle('is-current', on);
      if (on) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
  }

  // ---- Tombol suara ----
  const soundBtn = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  const syncSoundBtn = () => {
    if (!soundBtn) return;
    soundBtn.setAttribute('aria-pressed', String(!sound.isMuted));
    soundBtn.setAttribute('aria-label', sound.isMuted ? 'Nyalakan suara' : 'Matikan suara');
    soundBtn.dataset.state = sound.isMuted ? 'off' : 'on';
  };
  soundBtn?.addEventListener('click', async () => {
    if (sound.isMuted) await sound.enable();
    else sound.setMuted(true);
    syncSoundBtn();
  });

  // ---- Gate & preload progresif ----
  const gate = document.querySelector<HTMLElement>('[data-gate]');
  const bar = document.querySelector<HTMLElement>('[data-gate-progress]');
  const status = document.querySelector<HTMLElement>('[data-gate-status]');
  const gateButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gate-choice]'));

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const firstStore = stores.get(panels[0]!.clip)!;
  const restOrder = new Map<FrameStore, number[]>();
  stores.forEach((s) => restOrder.set(s, s.order()));
  const critical = restOrder.get(firstStore)!.splice(0, CRITICAL_FRAMES);

  let gateReady = false;
  const readyGate = () => {
    if (gateReady) return;
    gateReady = true;
    gate?.classList.add('is-ready');
    if (status) status.textContent = 'Siap. Mau ditemani suara?';
    gateButtons.forEach((b) => (b.disabled = false));
    gateButtons[0]?.focus({ preventScroll: true });
  };

  firstStore
    .loadAll(critical, 4, (done) => {
      const pct = Math.round((done / critical.length) * 100);
      if (bar) bar.style.transform = `scaleX(${done / critical.length})`;
      gate?.querySelector('[role="progressbar"]')?.setAttribute('aria-valuenow', String(pct));
    })
    .then(() => {
      readyGate();
      // Sisanya dimuat di belakang layar, klip pertama dulu.
      const queue = [firstStore, ...Array.from(stores.values()).filter((s) => s !== firstStore)];
      return queue.reduce<Promise<void>>((acc, s) => acc.then(() => s.loadAll(restOrder.get(s) ?? [], 3)), Promise.resolve());
    })
    .catch(readyGate);
  window.setTimeout(readyGate, GATE_TIMEOUT_MS);

  const saved = SoundEngine.savedPreference();
  if (saved === false) gateButtons.find((b) => b.dataset.gateChoice === 'mute')?.classList.add('is-preferred');

  gateButtons.forEach((btn) =>
    btn.addEventListener('click', async () => {
      if (btn.dataset.gateChoice === 'sound') await sound.enable();
      else sound.setMuted(true);
      syncSoundBtn();
      root.classList.remove('is-gated');
      gate?.setAttribute('hidden', '');
      document.getElementById('cerita')?.focus({ preventScroll: true });
      measure();
    }),
  );

  measure();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
