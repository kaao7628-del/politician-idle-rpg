// Zero-cost Web Audio API Procedural Sound & Multi-Track BGM Synthesizer (v1.4.0)
// Features Master DynamicsCompressor Limiter, SFX Lowpass Warmth, and Active Voice Polyphony Guard
// so 3x-speed 10v10 battles NEVER clip, distort, or crackle on mobile speakers!

export type BgmTrack = 'FIELD_DAY' | 'FIELD_NIGHT' | 'BOSS_BATTLE';
type VoicePriority = 'LOW' | 'NORMAL' | 'HIGH';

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
    leadVol: 0.022,
    bassVol: 0.03,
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
    leadVol: 0.022,
    bassVol: 0.028,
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
    leadVol: 0.016,
    bassVol: 0.03,
  },
};

const VOICE_CAP: Record<VoicePriority, number> = {
  LOW: 6,
  NORMAL: 9,
  HIGH: 14,
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private bgmBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private sfxFilter: BiquadFilterNode | null = null;

  private enabled = true;
  private bgmEnabled = true;
  private currentTrack: BgmTrack = 'FIELD_DAY';
  private bgmStep = 0;
  private bgmTimerId: number | null = null;
  private gestureBound = false;

  // Polyphony & rapid-fire throttles for 3x-speed 10v10 stability
  private activeVoices = 0;
  private lastHitAt = 0;
  private lastSkillAt = 0;
  private lastCoinAt = 0;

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
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Master Chain: [bgmBus | sfxBus -> sfxFilter] -> DynamicsCompressor -> masterGain -> destination
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);

      let mixTarget: AudioNode = masterGain;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, ctx.currentTime);
        comp.knee.setValueAtTime(12, ctx.currentTime);
        comp.ratio.setValueAtTime(10, ctx.currentTime);
        comp.attack.setValueAtTime(0.003, ctx.currentTime);
        comp.release.setValueAtTime(0.14, ctx.currentTime);
        comp.connect(masterGain);
        this.compressor = comp;
        mixTarget = comp;
      }

      const bgmBus = ctx.createGain();
      bgmBus.gain.value = 0.72;
      bgmBus.connect(mixTarget);

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.78;
      if (typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(6800, ctx.currentTime);
        filter.Q.setValueAtTime(0.7, ctx.currentTime);
        sfxBus.connect(filter);
        filter.connect(mixTarget);
        this.sfxFilter = filter;
      } else {
        sfxBus.connect(mixTarget);
      }

      this.masterGain = masterGain;
      this.bgmBus = bgmBus;
      this.sfxBus = sfxBus;
    }
    return this.ctx;
  }

  private getTargetBus(bus: 'BGM' | 'SFX'): AudioNode | null {
    const ctx = this.ensureRawCtx();
    if (!ctx) return null;
    return bus === 'BGM'
      ? this.bgmBus || this.masterGain || ctx.destination
      : this.sfxBus || this.masterGain || ctx.destination;
  }

  /**
   * Allocates a polyphony-guarded oscillator + gain pair connected to the master compressor chain.
   * Returns null cleanly when concurrent voice cap for `priority` is reached.
   */
  private acquireVoice(
    ctx: AudioContext,
    bus: 'BGM' | 'SFX',
    priority: VoicePriority
  ): { osc: OscillatorNode; gain: GainNode } | null {
    if (this.activeVoices >= VOICE_CAP[priority]) return null;
    const dest = this.getTargetBus(bus);
    if (!dest) return null;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain).connect(dest);

    this.activeVoices += 1;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
    };
    osc.onended = release;
    return { osc, gain };
  }

  getAudioLimiterStats() {
    return {
      activeVoices: this.activeVoices,
      hasCompressor: Boolean(this.compressor),
      hasSfxLowpass: Boolean(this.sfxFilter),
      voiceCaps: { ...VOICE_CAP },
    };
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
      const v = this.acquireVoice(ctx, 'BGM', 'NORMAL');
      if (v) {
        v.osc.type = pat.leadWave;
        v.osc.frequency.setValueAtTime(melFreq, now);
        v.gain.gain.setValueAtTime(0.0001, now);
        v.gain.gain.linearRampToValueAtTime(pat.leadVol, now + 0.015);
        v.gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
        v.osc.start(now);
        v.osc.stop(now + durSec + 0.01);
      }
    }

    const bassFreq = pat.bass[idx];
    if (bassFreq > 0) {
      const v = this.acquireVoice(ctx, 'BGM', 'NORMAL');
      if (v) {
        v.osc.type = pat.bassWave;
        v.osc.frequency.setValueAtTime(bassFreq, now);
        v.gain.gain.setValueAtTime(pat.bassVol, now);
        v.gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.95);
        v.osc.start(now);
        v.osc.stop(now + durSec);
      }
    }

    // Subtle hi-hat / snare pulse on Boss Battle off-beats
    if (this.currentTrack === 'BOSS_BATTLE' && idx % 2 === 1) {
      const v = this.acquireVoice(ctx, 'BGM', 'LOW');
      if (v) {
        v.osc.type = 'square';
        v.osc.frequency.setValueAtTime(idx % 4 === 3 ? 210 : 1200, now);
        v.osc.frequency.exponentialRampToValueAtTime(75, now + 0.03);
        v.gain.gain.setValueAtTime(0.008, now);
        v.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
        v.osc.start(now);
        v.osc.stop(now + 0.035);
      }
    }
  }

  private getCtx(requireRunning = false): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const ctx = this.ensureRawCtx();
    if (!ctx) return null;
    if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
      ctx.resume().catch(() => {});
      // Never queue auto-battle hit/skill oscillators onto a suspended context:
      // doing so leaks activeVoices & causes a 14-oscillator pop on the user's first tap.
      if (requireRunning) return null;
    }
    if (requireRunning && ctx.state !== 'running') return null;
    return ctx;
  }

  playClick() {
    const ctx = this.getCtx(false);
    if (!ctx) return;
    const v = this.acquireVoice(ctx, 'SFX', 'HIGH');
    if (!v) return;
    const now = ctx.currentTime;
    v.osc.type = 'triangle';
    v.osc.frequency.setValueAtTime(660, now);
    v.osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    v.gain.gain.setValueAtTime(0.07, now);
    v.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    v.osc.start(now);
    v.osc.stop(now + 0.06);
  }

  playCoin() {
    const ctx = this.getCtx(true);
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastCoinAt < 80) return;
    this.lastCoinAt = nowMs;

    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const v = this.acquireVoice(ctx, 'SFX', 'NORMAL');
      if (!v) return;
      v.osc.type = 'sine';
      v.osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      v.gain.gain.setValueAtTime(0.075, now + idx * 0.055);
      v.gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.16);
      v.osc.start(now + idx * 0.055);
      v.osc.stop(now + idx * 0.055 + 0.17);
    });
  }

  playHit(isCrit = false) {
    const ctx = this.getCtx(true);
    if (!ctx) return;
    const nowMs = performance.now();
    if (!isCrit && nowMs - this.lastHitAt < 95) return;
    if (isCrit && nowMs - this.lastHitAt < 60) return;
    this.lastHitAt = nowMs;

    const v = this.acquireVoice(ctx, 'SFX', 'LOW');
    if (!v) return;
    const now = ctx.currentTime;
    v.osc.type = isCrit ? 'sawtooth' : 'square';
    v.osc.frequency.setValueAtTime(isCrit ? 320 : 185 + Math.random() * 45, now);
    v.osc.frequency.exponentialRampToValueAtTime(isCrit ? 62 : 48, now + (isCrit ? 0.1 : 0.06));
    v.gain.gain.setValueAtTime(isCrit ? 0.08 : 0.036, now);
    v.gain.gain.exponentialRampToValueAtTime(0.001, now + (isCrit ? 0.11 : 0.065));
    v.osc.start(now);
    v.osc.stop(now + (isCrit ? 0.12 : 0.07));

    if (isCrit) {
      const ping = this.acquireVoice(ctx, 'SFX', 'LOW');
      if (!ping) return;
      ping.osc.type = 'triangle';
      ping.osc.frequency.setValueAtTime(1180, now);
      ping.osc.frequency.exponentialRampToValueAtTime(1720, now + 0.065);
      ping.gain.gain.setValueAtTime(0.048, now);
      ping.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      ping.osc.start(now);
      ping.osc.stop(now + 0.09);
    }
  }

  playSkill(kind: 'HEAVY' | 'WAVE' | 'BUFF' | 'ROYAL' = 'HEAVY') {
    const ctx = this.getCtx(true);
    if (!ctx) return;
    const nowMs = performance.now();
    // Prevent 3x-speed 10v10 simultaneous skill bursts from stacking 25+ oscillators on one frame
    if (nowMs - this.lastSkillAt < 115) return;
    this.lastSkillAt = nowMs;

    const now = ctx.currentTime;

    if (kind === 'ROYAL') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        const v = this.acquireVoice(ctx, 'SFX', 'NORMAL');
        if (!v) return;
        v.osc.type = 'triangle';
        v.osc.frequency.setValueAtTime(n, now + i * 0.05);
        v.gain.gain.setValueAtTime(0.072, now + i * 0.05);
        v.gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.38);
        v.osc.start(now + i * 0.05);
        v.osc.stop(now + i * 0.05 + 0.4);
      });
      return;
    }

    if (kind === 'WAVE') {
      const chord = [196, 293.66, 392, 493.88];
      chord.forEach((f, i) => {
        const v = this.acquireVoice(ctx, 'SFX', 'NORMAL');
        if (!v) return;
        v.osc.type = 'triangle';
        v.osc.frequency.setValueAtTime(f, now + i * 0.032);
        v.gain.gain.setValueAtTime(0.064, now + i * 0.032);
        v.gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.032 + 0.32);
        v.osc.start(now + i * 0.032);
        v.osc.stop(now + i * 0.032 + 0.34);
      });
      return;
    }

    if (kind === 'BUFF') {
      const notes = [440, 554.37, 659.25];
      notes.forEach((f, i) => {
        const v = this.acquireVoice(ctx, 'SFX', 'NORMAL');
        if (!v) return;
        v.osc.type = 'sine';
        v.osc.frequency.setValueAtTime(f, now + i * 0.045);
        v.gain.gain.setValueAtTime(0.058, now + i * 0.045);
        v.gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.24);
        v.osc.start(now + i * 0.045);
        v.osc.stop(now + i * 0.045 + 0.26);
      });
      return;
    }

    const v = this.acquireVoice(ctx, 'SFX', 'NORMAL');
    if (!v) return;
    v.osc.type = 'sawtooth';
    v.osc.frequency.setValueAtTime(160, now);
    v.osc.frequency.exponentialRampToValueAtTime(38, now + 0.26);
    v.gain.gain.setValueAtTime(0.1, now);
    v.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    v.osc.start(now);
    v.osc.stop(now + 0.3);
  }

  playBossSiren() {
    const ctx = this.getCtx(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const v = this.acquireVoice(ctx, 'SFX', 'HIGH');
      if (!v) return;
      const start = now + i * 0.42;
      v.osc.type = 'sawtooth';
      v.osc.frequency.setValueAtTime(420, start);
      v.osc.frequency.linearRampToValueAtTime(840, start + 0.2);
      v.osc.frequency.linearRampToValueAtTime(420, start + 0.4);
      v.gain.gain.setValueAtTime(0.065, start);
      v.gain.gain.exponentialRampToValueAtTime(0.001, start + 0.41);
      v.osc.start(start);
      v.osc.stop(start + 0.42);
    }
  }

  playSummonFanfare(highRarity: boolean, ultraRarity = false) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (ultraRarity) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((f, i) => {
        const v = this.acquireVoice(ctx, 'SFX', 'HIGH');
        if (!v) return;
        v.osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        v.osc.frequency.setValueAtTime(f, now + i * 0.065);
        v.gain.gain.setValueAtTime(0.072, now + i * 0.065);
        v.gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.48);
        v.osc.start(now + i * 0.065);
        v.osc.stop(now + i * 0.065 + 0.5);
      });
      return;
    }

    const notes = highRarity ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((f, i) => {
      const v = this.acquireVoice(ctx, 'SFX', 'HIGH');
      if (!v) return;
      v.osc.type = 'triangle';
      v.osc.frequency.setValueAtTime(f, now + i * 0.06);
      v.gain.gain.setValueAtTime(0.068, now + i * 0.06);
      v.gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.28);
      v.osc.start(now + i * 0.06);
      v.osc.stop(now + i * 0.06 + 0.3);
    });
  }

  playUpgrade() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const v = this.acquireVoice(ctx, 'SFX', 'HIGH');
    if (!v) return;
    const now = ctx.currentTime;
    v.osc.type = 'sine';
    v.osc.frequency.setValueAtTime(520, now);
    v.osc.frequency.exponentialRampToValueAtTime(1040, now + 0.11);
    v.gain.gain.setValueAtTime(0.068, now);
    v.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    v.osc.start(now);
    v.osc.stop(now + 0.14);
  }
}

export const sound = new SoundEngine();
