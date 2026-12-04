import { allShots, clips, story, type Chapter, type SoundMood } from '../../story/story';
import { FrameStore } from './frames';
import { ProseView, ShotView } from './shot-view';
import { SoundEngine } from './audio';

/** Berapa frame awal yang wajib siap sebelum tombol gate aktif. */
const CRITICAL_FRAMES = 10;
/** Batas tunggu gate; setelah ini tombol tetap diaktifkan meski frame belum lengkap. */
const GATE_TIMEOUT_MS = 8000;

function boot(): void {
  const root = document.documentElement;
  const sound = new SoundEngine();
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  // ---- Frame store per klip ----
  const shots = allShots();
  const stores = new Map<string, FrameStore>();
  for (const s of shots) {
    if (stores.has(s.clip)) continue;
    const clip = clips[s.clip];
    if (!clip) throw new Error(`Klip "${s.clip}" belum terdaftar di src/story/clips.json`);
    stores.set(s.clip, new FrameStore(clip));
  }

  // ---- View ----
  const views: ShotView[] = [];
  for (const s of shots) {
    const el = document.querySelector<HTMLElement>(`[data-shot="${s.id}"]`);
    const store = stores.get(s.clip);
    if (el && store) views.push(new ShotView(el, s, store));
  }
  const proses = Array.from(document.querySelectorAll<HTMLElement>('[data-prose]')).map((el) => {
    const hostEl = el.closest<HTMLElement>('.spread');
    return new ProseView(el, views.find((v) => v.el === hostEl) ?? null);
  });

  // ---- Loop render: hanya jalan saat ada perubahan ----
  let scheduled = false;
  const requestRender = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  };
  function frame() {
    scheduled = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    for (const v of views) {
      v.reducedMotion = reducedMotion;
      v.update(y, vh);
      v.render();
    }
    for (const p of proses) p.update(y, vh, reducedMotion);
    updateChapterAndMood(y, vh);
  }

  const measure = () => {
    views.forEach((v) => v.measure());
    proses.forEach((p) => p.measure());
    measureChapters();
    requestRender();
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) views.find((x) => x.el === e.target)?.setActive(e.isIntersecting);
      requestRender();
    },
    { rootMargin: '60% 0px 60% 0px' },
  );
  views.forEach((v) => io.observe(v.el));

  stores.forEach((s) => s.onLoad(requestRender));
  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  motionQuery.addEventListener('change', (e) => {
    reducedMotion = e.matches;
    requestRender();
  });

  // ---- Bab, warna halaman, mood suara ----
  const chapterEls = story
    .map((c) => ({ chapter: c, el: document.getElementById(`bab-${c.id}`) }))
    .filter((x): x is { chapter: Chapter; el: HTMLElement } => x.el !== null);
  let chapterTops: number[] = [];
  let currentChapter: Chapter | null = null;
  let currentSound: SoundMood | null = null;
  const dots = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]'));

  function measureChapters() {
    chapterTops = chapterEls.map((c) => c.el.getBoundingClientRect().top + window.scrollY);
  }

  function updateChapterAndMood(y: number, vh: number) {
    const probe = y + vh * 0.5;
    let idx = 0;
    chapterTops.forEach((t, i) => {
      if (probe >= t) idx = i;
    });
    const c = chapterEls[idx]?.chapter;
    if (c && c !== currentChapter) {
      currentChapter = c;
      root.dataset.chapter = c.id;
      root.style.setProperty('--page-bg', c.page.bg);
      root.style.setProperty('--page-fg', c.page.fg);
      dots.forEach((d) => {
        const on = d.dataset.chapterLink === c.id;
        d.classList.toggle('is-current', on);
        if (on) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });
    }
    // Mood suara: shot yang sedang di tengah layar menang, kalau tidak ada pakai mood bab.
    const centerShot = views.find((v) => v.active && v.top <= probe && v.top + v.height >= probe);
    const mood = centerShot?.shot.sound ?? c?.sound ?? 'warm';
    if (mood !== currentSound) {
      currentSound = mood;
      sound.setMood(mood);
    }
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

  const firstStore = stores.get(shots[0]!.clip)!;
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
      if (bar) bar.style.transform = `scaleX(${done / critical.length})`;
      gate?.querySelector('[role="progressbar"]')?.setAttribute('aria-valuenow', String(Math.round((done / critical.length) * 100)));
    })
    .then(() => {
      readyGate();
      const queue = [firstStore, ...Array.from(stores.values()).filter((s) => s !== firstStore)];
      return queue.reduce<Promise<void>>((acc, s) => acc.then(() => s.loadAll(restOrder.get(s) ?? [], 3)), Promise.resolve());
    })
    .catch(readyGate);
  window.setTimeout(readyGate, GATE_TIMEOUT_MS);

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
