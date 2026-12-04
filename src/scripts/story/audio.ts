import type { SoundMood as Mood } from '../../story/story';

const PREF_KEY = 'mudapedia:sound';

/**
 * Mesin suara sementara (Tugas 1): pad sintesis yang lembut, berganti warna per mood.
 * Tugas 5 akan menggantinya dengan jalur file audio nyata + crossfade,
 * dengan sintesis ini sebagai fallback.
 *
 * Aturan: AudioContext hanya dibuat setelah gestur pengguna (klik di gate),
 * volume selalu naik perlahan.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private muted = true;

  static savedPreference(): boolean | null {
    try {
      const v = localStorage.getItem(PREF_KEY);
      return v === null ? null : v === 'on';
    } catch {
      return null;
    }
  }

  get isMuted(): boolean {
    return this.muted;
  }

  /** Panggil hanya dari handler klik. */
  async enable(): Promise<void> {
    if (!this.ctx) this.build();
    await this.ctx?.resume();
    this.setMuted(false);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(PREF_KEY, muted ? 'off' : 'on');
    } catch {
      /* mode privat */
    }
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.05, now + (muted ? 0.4 : 2.5));
  }

  setMood(mood: Mood): void {
    if (!this.ctx || !this.filter) return;
    const freq: Record<Mood, number> = { warm: 900, cold: 520, burn: 380, bright: 1400, silence: 200 };
    this.filter.frequency.setTargetAtTime(freq[mood], this.ctx.currentTime, 1.2);
  }

  private build(): void {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.connect(master).connect(ctx.destination);
    // Akor lembut (D mayor add9) dari osilator sinus/segitiga yang sedikit didetune.
    [146.83, 220, 293.66, 329.63].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      osc.detune.value = (i - 1.5) * 4;
      const g = ctx.createGain();
      g.gain.value = 0.25;
      osc.connect(g).connect(filter);
      osc.start();
    });
    this.ctx = ctx;
    this.master = master;
    this.filter = filter;
  }
}
