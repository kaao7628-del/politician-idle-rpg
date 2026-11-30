// Zero-cost Web Audio API Procedural Sound & Multi-Track BGM Synthesizer
// Produces juicy combat SFX AND lively satirical RPG background music (Field Day, Field Night, Boss Battle)!

export type BgmTrack = 'FIELD_DAY' | 'FIELD_NIGHT' | 'BOSS_BATTLE';

interface BgmPattern {
  stepMs: number;
  melody: number[]; // Hz (0 = rest)
  bass: number[];
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  leadVol: number;
  bassVol: number;
}

const BGM_PATTERNS: Record<BgmTrack, BgmPattern> = {
  // Playful quirky satirical Yeouido march (C major / pentatonic bounce)
  FIELD_DAY: {
    stepMs: 210,
    melody: [
      523.25, 0, 659.25, 587.33, 523.25, 659.25, 783.99, 0,
      880.0, 783.99, 659.25, 523.25, 587.33, 0, 493.88, 0,
      523.25, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
      523.25, 659.25, 587.33, 493.88, 523.25, 0, 392.0, 0,
    ],
    bass: [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      146.83, 0, 220.0, 0, 196.0, 0, 146.83, 196.0,
      130.81, 0, 196.0, 0, 174.61, 0, 220.0, 0,
      196.0, 0, 146.83, 0, 130.81, 196.0, 130.81, 0,
    ],
    leadWave: 'triangle',
    bassWave: 'sine',
    leadVol: 0.024,
    bassVol: 0.032,
  },
  // Sleek late-night broadcast / Gwanghwamun groove (A minor pentatonic synth)
  FIELD_NIGHT: {
    stepMs: 195,
    melody: [
      440.0, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      440.0, 523.25, 392.0, 0, 329.63, 392.0, 440.0, 0,
      523.25, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
      587.33, 523.25, 440.0, 392.0, 440.0, 0, 0, 0,
    ],
    bass: [
      110.0, 110.0, 0, 110.0, 130.81, 0, 146.83, 0,
      98.0, 98.0, 0, 98.0, 110.0, 0, 164.81, 0,
      130.81, 130.81, 0, 130.81, 146.83, 0, 164.81, 0,
      146.83, 0, 98.0, 0, 110.0, 110.0, 0, 0,
    ],
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadVol: 0.024,
    bassVol: 0.03,
  },
  // Urgent high-energy parliamentary Boss / Raid / PvP showdown (D harmonic minor)
  BOSS_BATTLE: {
    stepMs: 150,
    melody: [
      587.33, 0, 587.33, 698.46, 880.0, 0, 830.61, 880.0,
      932.33, 880.0, 698.46, 587.33, 659.25, 0, 554.37, 0,
      587.33, 698.46, 880.0, 932.33, 1046.5, 932.33, 880.0, 698.46,
      830.61, 698.46, 659.25, 554.37, 587.33, 0, 440.0, 0,
    ],
    bass: [
      146.83, 146.83, 220.0, 146.83, 146.83, 146.83, 220.0, 146.83,
      174.61, 174.61, 233.08, 174.61, 164.81, 164.81, 138.59, 138.59,
      146.83, 146.83, 220.0, 146.83, 196.0, 196.0, 174.61, 174.61,
      138.59, 138.59, 164.81, 138.59, 146.83, 220.0, 146.83, 0,
    ],
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    leadVol: 0.018,
    bassVol: 0.032,
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private bgmEnabled = true;
  private currentTrack: BgmTrack = 'FIELD_DAY';
  private bgmStep = 0;
  private bgmTimerId: number | null = null;
  private gestureBound = false;
  private lastHitAt = 0;

  constructor() {
    this.bindFirstGesture();
  }

  private bindFirstGesture() {
    if (this.gestureBound || typeof window === 'undefined') return;
    this.gestureBound = true;
    const unlock = () => {
      const ctx = this.ensureRawCtx();
      if (ctx && (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted')) {
        ctx.resume().catch(() => {});
      }
      if (this.bgmEnabled && this.bgmTimerId === null) {
        this.startBgmLoop();
      }
    };
    const onVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        if (this.ctx && (this.ctx.state === 'suspended' || (this.ctx.state as string) === 'interrupted')) {
          this.ctx.resume().catch(() => {});
        }
        if (this.bgmEnabled && this.bgmTimerId === null) {
          this.startBgmLoop();
        }
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('focus', onVisibility, { passive: true });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility, { passive: true });
    }
  }

  private ensureRawCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  setEnabled(flag: boolean) {
    this.enabled = flag;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setBgmEnabled(flag: boolean) {
    this.bgmEnabled = flag;
    if (!flag) {
      this.stopBgmLoop();
    } else {
      this.startBgmLoop();
    }
  }

  isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  setBgmTrack(track: BgmTrack) {
    if (this.currentTrack === track) return;
    this.currentTrack = track;
    this.bgmStep = 0;
    if (this.bgmEnabled) {
      this.stopBgmLoop();
      this.startBgmLoop();
    }
  }

  private startBgmLoop() {
    if (typeof window === 'undefined' || !this.bgmEnabled) return;
    if (this.bgmTimerId !== null) return;
    const pat = BGM_PATTERNS[this.currentTrack];
    this.bgmTimerId = window.setInterval(() => {
      this.tickBgmStep();
    }, pat.stepMs);
  }

  private stopBgmLoop() {
    if (this.bgmTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private tickBgmStep() {
    if (!this.bgmEnabled) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    const ctx = this.ensureRawCtx();
    if (!ctx || ctx.state !== 'running') return;

    const pat = BGM_PATTERNS[this.currentTrack];
    const idx = this.bgmStep % pat.melody.length;
    this.bgmStep += 1;

    const now = ctx.currentTime;
    const durSec = (pat.stepMs / 1000) * 0.88;

    const melFreq = pat.melody[idx];
    if (melFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = pat.leadWave;
      osc.frequency.setValueAtTime(melFreq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(pat.leadVol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durSec + 0.01);
    }

    const bassFreq = pat.bass[idx];
    if (bassFreq > 0) {
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = pat.bassWave;
      bOsc.frequency.setValueAtTime(bassFreq, now);
      bGain.gain.setValueAtTime(pat.bassVol, now);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.95);
      bOsc.connect(bGain).connect(ctx.destination);
      bOsc.start(now);
      bOsc.stop(now + durSec);
    }

    // Subtle hi-hat / snare pulse on Boss Battle off-beats
    if (this.currentTrack === 'BOSS_BATTLE' && idx % 2 === 1) {
      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'square';
      tickOsc.frequency.setValueAtTime(idx % 4 === 3 ? 210 : 1200, now);
      tickOsc.frequency.exponentialRampToValueAtTime(75, now + 0.03);
      tickGain.gain.setValueAtTime(0.009, now);
      tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      tickOsc.connect(tickGain).connect(ctx.destination);
      tickOsc.start(now);
      tickOsc.stop(now + 0.035);
    }
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const ctx = this.ensureRawCtx();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  playClick() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playCoin() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.09, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.17);
    });
  }

  playHit(isCrit = false) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const nowMs = performance.now();
    if (!isCrit && nowMs - this.lastHitAt < 65) return;
    if (isCrit && nowMs - this.lastHitAt < 40) return;
    this.lastHitAt = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCrit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isCrit ? 340 : 190 + Math.random() * 50, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 62 : 48, now + (isCrit ? 0.11 : 0.065));

    gain.gain.setValueAtTime(isCrit ? 0.11 : 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isCrit ? 0.12 : 0.07));

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isCrit ? 0.13 : 0.075));

    if (isCrit) {
      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(1180, now);
      ping.frequency.exponentialRampToValueAtTime(1760, now + 0.07);
      pGain.gain.setValueAtTime(0.06, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      ping.connect(pGain).connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.1);
    }
  }

  playSkill(kind: 'HEAVY' | 'WAVE' | 'BUFF' | 'ROYAL' = 'HEAVY') {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'ROYAL') {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n, now + i * 0.05);
        gain.gain.setValueAtTime(0.09, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.45);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.46);
      });
      return;
    }

    if (kind === 'WAVE') {
      const chord = [196, 246.94, 293.66, 392, 493.88];
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.03);
        gain.gain.setValueAtTime(0.08, now + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.36);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + i * 0.03 + 0.38);
      });
      return;
    }

    if (kind === 'BUFF') {
      const notes = [440, 554.37, 659.25];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.045);
        gain.gain.setValueAtTime(0.07, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.26);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.28);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playBossSiren() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.42;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, start);
      osc.frequency.linearRampToValueAtTime(840, start + 0.2);
      osc.frequency.linearRampToValueAtTime(420, start + 0.4);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.41);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.42);
    }
  }

  playSummonFanfare(highRarity: boolean, ultraRarity = false) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (ultraRarity) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.065);
        gain.gain.setValueAtTime(0.09, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.52);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.55);
      });
      return;
    }

    const notes = highRarity ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.08, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.32);
    });
  }

  playUpgrade() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

export const sound = new SoundEngine();
