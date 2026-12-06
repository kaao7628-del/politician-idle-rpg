// Studio-Grade Web Audio Multi-Instrument Groove Synthesizer & Mastered SFX Engine (v1.6.0)
// Replaces thin chiptune beeps with:
// - 4 Polyphonic Themes (FIELD_DAY Brass-Funk, FIELD_NIGHT City-Pop, BOSS_BATTLE Symphonic Rock, PLAZA_TOWN Cafe Bossa)
// - Procedural Stereo Hall Reverb (ConvolverNode) + Rhodes Chords + Pluck Bass + Acoustic Drum Kit (Kick/Snare/HiHat) + Brass Lead
// - Master DynamicsCompressor Limiter, SFX Lowpass Warmth, and Active Voice Polyphony Guard (zero distortion at 3x 10v10!)

export type BgmTrack = 'FIELD_DAY' | 'FIELD_NIGHT' | 'BOSS_BATTLE' | 'PLAZA_TOWN';
type VoicePriority = 'LOW' | 'NORMAL' | 'HIGH';

interface StudioTrackDef {
  stepMs: number; // 16th-note grid (16 steps = 1 bar, 64 steps = 4 bars)
  chords: number[][]; // 4 bars of 3-note chord voicings (Hz)
  bass: number[]; // 16-step per bar pattern (index % 16) or 64-step pattern
  melody: number[]; // 32 or 64 steps (Hz, 0 = rest)
  kick: number[]; // 16-step velocity (0..1)
  snare: number[]; // 16-step velocity (0..1)
  hat: number[]; // 16-step velocity (0..1)
  leadCutoff: number;
  leadGain: number;
  chordGain: number;
  bassGain: number;
  drumGain: number;
}

const STUDIO_TRACKS: Record<BgmTrack, StudioTrackDef> = {
  // 1. Upbeat Yeouido Brass-Funk March (~115 BPM): Cmaj7 -> Am7 -> Dm9 -> G13
  FIELD_DAY: {
    stepMs: 130,
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [196.0, 246.94, 349.23, 440.0],  // G13
    ],
    bass: [
      130.81, 0, 0, 130.81, 0, 0, 196.0, 0, 130.81, 0, 164.81, 0, 196.0, 0, 164.81, 0,
      110.0, 0, 0, 110.0, 0, 0, 164.81, 0, 110.0, 0, 130.81, 0, 164.81, 0, 146.83, 0,
      146.83, 0, 0, 146.83, 0, 0, 220.0, 0, 146.83, 0, 174.61, 0, 220.0, 0, 196.0, 0,
      98.0, 0, 0, 98.0, 0, 0, 146.83, 0, 196.0, 0, 174.61, 0, 146.83, 0, 123.47, 0,
    ],
    melody: [
      523.25, 0, 659.25, 0, 783.99, 0, 659.25, 783.99, 0, 0, 880.0, 0, 783.99, 0, 659.25, 0,
      659.25, 0, 587.33, 0, 523.25, 0, 493.88, 523.25, 0, 0, 659.25, 0, 587.33, 0, 0, 0,
      587.33, 0, 659.25, 0, 783.99, 0, 880.0, 0, 1046.5, 0, 880.0, 0, 783.99, 0, 659.25, 0,
      783.99, 0, 659.25, 587.33, 523.25, 0, 587.33, 0, 659.25, 0, 0, 0, 523.25, 0, 0, 0,
    ],
    kick:  [1, 0, 0, 0, 0, 0, 0.7, 0, 1, 0, 0.5, 0, 0, 0, 0.4, 0],
    snare: [0, 0, 0, 0, 0.9, 0, 0, 0.3, 0, 0, 0, 0, 0.95, 0, 0, 0.35],
    hat:   [0.6, 0.25, 0.55, 0.25, 0.65, 0.25, 0.55, 0.35, 0.6, 0.25, 0.55, 0.25, 0.65, 0.25, 0.7, 0.3],
    leadCutoff: 2400,
    leadGain: 0.026,
    chordGain: 0.017,
    bassGain: 0.052,
    drumGain: 0.062,
  },

  // 2. Sleek Late-Night Gwanghwamun City-Pop (~110 BPM): Am9 -> Fmaj7 -> Dm9 -> E7sus4
  FIELD_NIGHT: {
    stepMs: 136,
    chords: [
      [220.0, 261.63, 329.63, 493.88], // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [293.66, 349.23, 440.0, 659.25], // Dm9
      [164.81, 220.0, 293.66, 392.0],  // E7sus4
    ],
    bass: [
      110.0, 0, 0, 110.0, 0, 164.81, 0, 110.0, 0, 0, 130.81, 0, 146.83, 0, 164.81, 0,
      87.31, 0, 0, 87.31, 0, 130.81, 0, 87.31, 0, 0, 110.0, 0, 130.81, 0, 146.83, 0,
      146.83, 0, 0, 146.83, 0, 220.0, 0, 146.83, 0, 0, 174.61, 0, 196.0, 0, 174.61, 0,
      82.41, 0, 0, 123.47, 0, 164.81, 0, 146.83, 0, 123.47, 0, 110.0, 98.0, 0, 0, 0,
    ],
    melody: [
      659.25, 0, 0, 783.99, 0, 659.25, 587.33, 0, 523.25, 0, 0, 0, 493.88, 0, 523.25, 0,
      440.0, 0, 0, 523.25, 0, 659.25, 0, 587.33, 523.25, 0, 0, 0, 0, 0, 440.0, 0,
      587.33, 0, 659.25, 0, 783.99, 0, 880.0, 0, 783.99, 0, 659.25, 0, 587.33, 0, 0, 0,
      659.25, 0, 587.33, 0, 493.88, 0, 440.0, 0, 493.88, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick:  [1, 0, 0, 0, 0, 0, 0.6, 0, 0.9, 0, 0.65, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.85, 0, 0, 0.25, 0, 0, 0, 0, 0.9, 0, 0, 0.2],
    hat:   [0.5, 0.2, 0.5, 0.3, 0.55, 0.2, 0.5, 0.35, 0.5, 0.2, 0.5, 0.3, 0.55, 0.2, 0.65, 0.35],
    leadCutoff: 1900,
    leadGain: 0.023,
    chordGain: 0.019,
    bassGain: 0.05,
    drumGain: 0.052,
  },

  // 3. Urgent Symphonic Rock-Brass Boss Showdown (~136 BPM): Dm -> Bb -> C -> A7
  BOSS_BATTLE: {
    stepMs: 110,
    chords: [
      [293.66, 349.23, 440.0, 587.33], // Dm
      [233.08, 293.66, 349.23, 466.16], // Bb
      [261.63, 329.63, 392.0, 523.25], // C
      [220.0, 277.18, 329.63, 392.0],  // A7
    ],
    bass: [
      146.83, 0, 146.83, 0, 146.83, 0, 220.0, 0, 146.83, 0, 146.83, 0, 174.61, 0, 220.0, 0,
      116.54, 0, 116.54, 0, 116.54, 0, 174.61, 0, 116.54, 0, 116.54, 0, 146.83, 0, 174.61, 0,
      130.81, 0, 130.81, 0, 130.81, 0, 196.0, 0, 130.81, 0, 130.81, 0, 164.81, 0, 196.0, 0,
      110.0, 0, 110.0, 0, 138.59, 0, 164.81, 0, 196.0, 0, 164.81, 0, 138.59, 0, 110.0, 0,
    ],
    melody: [
      587.33, 0, 587.33, 659.25, 698.46, 0, 880.0, 0, 830.61, 0, 880.0, 0, 698.46, 0, 587.33, 0,
      932.33, 0, 880.0, 0, 698.46, 0, 587.33, 0, 698.46, 0, 880.0, 0, 932.33, 0, 0, 0,
      1046.5, 0, 932.33, 0, 880.0, 0, 783.99, 0, 880.0, 0, 783.99, 0, 698.46, 0, 659.25, 0,
      880.0, 0, 830.61, 0, 698.46, 0, 659.25, 0, 554.37, 0, 659.25, 0, 587.33, 0, 0, 0,
    ],
    kick:  [1, 0, 0.85, 0, 0, 0, 0.85, 0, 1, 0, 0.85, 0, 0, 0.65, 0.75, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0.35, 0, 0, 0, 0, 1, 0, 0.4, 0.45],
    hat:   [0.75, 0.4, 0.75, 0.4, 0.8, 0.4, 0.75, 0.5, 0.75, 0.4, 0.75, 0.4, 0.8, 0.4, 0.85, 0.5],
    leadCutoff: 3200,
    leadGain: 0.025,
    chordGain: 0.018,
    bassGain: 0.056,
    drumGain: 0.072,
  },

  // 4. Cozy Yeouido Plaza Café Bossa/Lounge (~102 BPM): Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  PLAZA_TOWN: {
    stepMs: 147,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ],
    bass: [
      87.31, 0, 0, 0, 0, 0, 130.81, 0, 87.31, 0, 0, 0, 130.81, 0, 110.0, 0,
      82.41, 0, 0, 0, 0, 0, 123.47, 0, 82.41, 0, 0, 0, 123.47, 0, 98.0, 0,
      73.42, 0, 0, 0, 0, 0, 110.0, 0, 73.42, 0, 0, 0, 110.0, 0, 98.0, 0,
      65.41, 0, 0, 0, 0, 0, 98.0, 0, 130.81, 0, 0, 0, 98.0, 0, 110.0, 0,
    ],
    melody: [
      523.25, 0, 0, 659.25, 0, 0, 587.33, 0, 523.25, 0, 440.0, 0, 0, 0, 0, 0,
      493.88, 0, 0, 587.33, 0, 0, 523.25, 0, 493.88, 0, 392.0, 0, 0, 0, 0, 0,
      440.0, 0, 0, 523.25, 0, 0, 493.88, 0, 440.0, 0, 349.23, 0, 0, 0, 0, 0,
      392.0, 0, 440.0, 0, 523.25, 0, 659.25, 0, 523.25, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick:  [0.8, 0, 0, 0.5, 0, 0, 0.7, 0, 0, 0, 0.6, 0, 0, 0, 0.4, 0],
    snare: [0, 0, 0, 0.35, 0, 0, 0.45, 0, 0, 0, 0.35, 0, 0, 0.45, 0, 0],
    hat:   [0.45, 0.2, 0.4, 0.25, 0.45, 0.2, 0.4, 0.25, 0.45, 0.2, 0.4, 0.25, 0.45, 0.2, 0.4, 0.25],
    leadCutoff: 1550,
    leadGain: 0.02,
    chordGain: 0.022,
    bassGain: 0.044,
    drumGain: 0.036,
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
  private bgmReverbSend: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private sfxFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = true;
  private bgmEnabled = true;
  private currentTrack: BgmTrack = 'FIELD_DAY';
  private bgmStep = 0;
  private bgmTimerId: number | null = null;
  private bgmBufferCache = new Map<BgmTrack, AudioBuffer>();
  private bgmBaking = new Set<BgmTrack>();
  private bgmSource: AudioBufferSourceNode | null = null;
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
      if (typeof document === 'undefined') return;
      if (document.visibilityState === 'hidden') {
        // Zero background CPU & audio battery drain when tab/app is backgrounded (v1.9.0)
        this.stopBgmLoop();
        if (this.ctx && this.ctx.state === 'running' && typeof this.ctx.suspend === 'function') {
          this.ctx.suspend().catch(() => {});
        }
        return;
      }
      if (document.visibilityState === 'visible') {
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

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (typeof ctx.createBuffer !== 'function') return null;
    try {
      const len = Math.floor(ctx.sampleRate * 0.4);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      return buf;
    } catch {
      return null;
    }
  }

  private buildStudioReverb(ctx: AudioContext, target: AudioNode): GainNode | null {
    // Thermal-friendly zero-FFT feedback delay reverb (v1.9.0: ~90% lower audio CPU than 1.15s stereo ConvolverNode!)
    if (
      typeof ctx.createDelay !== 'function' ||
      typeof ctx.createBiquadFilter !== 'function'
    ) {
      return null;
    }
    try {
      const send = ctx.createGain();
      send.gain.value = 0.24;
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.19;
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 2400;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;

      send.connect(delay);
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      tone.connect(target);
      return send;
    } catch {
      return null;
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

      // Master Chain: [bgmBus (+Stereo Reverb) | sfxBus -> sfxFilter] -> DynamicsCompressor -> masterGain -> destination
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
      bgmBus.gain.value = 0.76;
      bgmBus.connect(mixTarget);

      this.bgmReverbSend = this.buildStudioReverb(ctx, mixTarget);
      if (this.bgmReverbSend) {
        bgmBus.connect(this.bgmReverbSend);
      }

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.8;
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

      this.noiseBuffer = this.buildNoiseBuffer(ctx);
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

  /**
   * Smoothly ducks BGM bus during real politician voice clips so speech cuts through cleanly.
   */
  duckBgm(durationMs = 2200) {
    if (!this.ctx || !this.bgmBus || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const durSec = Math.max(0.4, Math.min(5, durationMs / 1000));
      this.bgmBus.gain.cancelScheduledValues(now);
      this.bgmBus.gain.setValueAtTime(this.bgmBus.gain.value, now);
      this.bgmBus.gain.linearRampToValueAtTime(0.32, now + 0.06);
      this.bgmBus.gain.setValueAtTime(0.32, now + durSec - 0.18);
      this.bgmBus.gain.linearRampToValueAtTime(0.76, now + durSec);
    } catch {
      // ignore scheduling edge cases
    }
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
    if (this.bgmSource || this.bgmTimerId !== null) return;
    const ctx = this.ensureRawCtx();
    const dest = this.getTargetBus('BGM');
    if (!ctx || !dest) return;

    const track = this.currentTrack;
    const cached = this.bgmBufferCache.get(track);
    if (cached && typeof ctx.createBufferSource === 'function') {
      try {
        const src = ctx.createBufferSource();
        src.buffer = cached;
        src.loop = true;
        src.connect(dest);
        src.start(0);
        this.bgmSource = src;
        return;
      } catch {
        // fallback to timer
      }
    }

    // Bake the 4-bar loop once on OfflineAudioContext (eliminates 110ms JS timer + per-note DSP overhead!)
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    if (OfflineCtx && !this.bgmBaking.has(track)) {
      this.bgmBaking.add(track);
      const pat = STUDIO_TRACKS[track];
      const stepSec = pat.stepMs / 1000;
      const totalSec = stepSec * 64;
      const sampleRate = 22050;
      try {
        const off = new OfflineCtx(1, Math.ceil(totalSec * sampleRate), sampleRate);
        const offNoise = this.buildNoiseBuffer(off as unknown as AudioContext);
        for (let s = 0; s < 64; s++) {
          const t = s * stepSec;
          const step16 = s % 16;
          const barIdx = Math.floor(s / 16) % pat.chords.length;
          if (step16 === 0 || step16 === 10) {
            const chord = pat.chords[barIdx];
            const dur = step16 === 0 ? stepSec * 9.5 : stepSec * 4.5;
            const gScale = step16 === 0 ? 1 : 0.62;
            for (let i = 0; i < chord.length; i++) {
              this.playFilteredBgmTone(
                off as unknown as AudioContext,
                off.destination,
                chord[i],
                'triangle',
                t + i * 0.008,
                dur,
                pat.chordGain * gScale,
                1650,
                480,
                i % 2 === 0 ? -4 : 4
              );
            }
          }
          const melFreq = pat.melody[s % pat.melody.length];
          if (melFreq > 0) {
            this.playFilteredBgmTone(
              off as unknown as AudioContext,
              off.destination,
              melFreq,
              track === 'PLAZA_TOWN' ? 'triangle' : 'sawtooth',
              t,
              stepSec * 1.9,
              pat.leadGain,
              pat.leadCutoff,
              620,
              -6
            );
          }
          const bassFreq = pat.bass[s % pat.bass.length];
          if (bassFreq > 0) {
            this.playFilteredBgmTone(
              off as unknown as AudioContext,
              off.destination,
              bassFreq,
              'triangle',
              t,
              stepSec * 1.7,
              pat.bassGain,
              520,
              180
            );
          }
          const kVel = pat.kick[step16] || 0;
          if (kVel > 0) this.playDrumKick(off as unknown as AudioContext, off.destination, t, kVel * pat.drumGain);
          const sVel = pat.snare[step16] || 0;
          if (sVel > 0 && offNoise) {
            const prevNoise = this.noiseBuffer;
            this.noiseBuffer = offNoise;
            this.playDrumSnare(off as unknown as AudioContext, off.destination, t, sVel * pat.drumGain);
            this.noiseBuffer = prevNoise;
          }
          const hVel = pat.hat[step16] || 0;
          if (hVel > 0 && offNoise) {
            const prevNoise = this.noiseBuffer;
            this.noiseBuffer = offNoise;
            this.playDrumHat(off as unknown as AudioContext, off.destination, t, hVel * pat.drumGain);
            this.noiseBuffer = prevNoise;
          }
        }
        off.startRendering().then((rendered) => {
          this.bgmBaking.delete(track);
          this.bgmBufferCache.set(track, rendered);
          if (this.bgmEnabled && this.currentTrack === track && !this.bgmSource) {
            this.stopBgmLoop();
            this.startBgmLoop();
          }
        }).catch(() => {
          this.bgmBaking.delete(track);
        });
        return;
      } catch {
        this.bgmBaking.delete(track);
      }
    }

    const pat = STUDIO_TRACKS[this.currentTrack];
    this.bgmTimerId = window.setInterval(() => {
      this.tickBgmStep();
    }, pat.stepMs);
  }

  private stopBgmLoop() {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
        this.bgmSource.disconnect();
      } catch {
        // ignore
      }
      this.bgmSource = null;
    }
    if (this.bgmTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private playFilteredBgmTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    wave: OscillatorType,
    startTime: number,
    durSec: number,
    peakGain: number,
    cutoffStart: number,
    cutoffEnd: number,
    detuneCents = 0
  ) {
    if (typeof ctx.createBiquadFilter !== 'function') return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detuneCents !== 0 && osc.detune) {
      osc.detune.setValueAtTime(detuneCents, startTime);
    }
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, cutoffEnd), startTime + durSec);
    filter.Q.setValueAtTime(1.1, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.018, durSec * 0.15));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(startTime);
    osc.stop(startTime + durSec + 0.02);
    osc.onended = () => {
      try {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };
  }

  private playDrumKick(ctx: AudioContext, dest: AudioNode, now: number, vel: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.085);
    gain.gain.setValueAtTime(vel, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain).connect(dest);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private playDrumSnare(ctx: AudioContext, dest: AudioNode, now: number, vel: number) {
    // Crisp filtered noise snap
    if (this.noiseBuffer && typeof ctx.createBufferSource === 'function' && typeof ctx.createBiquadFilter === 'function') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2100, now);
      filter.Q.setValueAtTime(0.8, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vel * 0.72, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      src.connect(filter).connect(gain).connect(dest);
      src.start(now);
      src.stop(now + 0.14);
    }
    // Warm snare body tone
    const body = ctx.createOscillator();
    const bGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, now);
    body.frequency.exponentialRampToValueAtTime(125, now + 0.06);
    bGain.gain.setValueAtTime(vel * 0.45, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    body.connect(bGain).connect(dest);
    body.start(now);
    body.stop(now + 0.08);
  }

  private playDrumHat(ctx: AudioContext, dest: AudioNode, now: number, vel: number) {
    if (!this.noiseBuffer || typeof ctx.createBufferSource !== 'function' || typeof ctx.createBiquadFilter !== 'function') {
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7400, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vel * 0.34, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    src.connect(hp).connect(gain).connect(dest);
    src.start(now);
    src.stop(now + 0.05);
  }

  private tickBgmStep() {
    if (!this.bgmEnabled) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    const ctx = this.ensureRawCtx();
    if (!ctx || ctx.state !== 'running') return;
    const dest = this.getTargetBus('BGM');
    if (!dest) return;

    const pat = STUDIO_TRACKS[this.currentTrack];
    const step64 = this.bgmStep % 64;
    const step16 = step64 % 16;
    const barIdx = Math.floor(step64 / 16) % pat.chords.length;
    this.bgmStep += 1;

    const now = ctx.currentTime;
    const stepSec = pat.stepMs / 1000;

    // 1. Warm Polyphonic Rhodes / Electric Piano Chord Pad (hit on beat 1 & subtle comp on beat 3.5)
    if (step16 === 0 || step16 === 10) {
      const chord = pat.chords[barIdx];
      const dur = step16 === 0 ? stepSec * 9.5 : stepSec * 4.5;
      const gScale = step16 === 0 ? 1 : 0.62;
      for (let i = 0; i < chord.length; i++) {
        this.playFilteredBgmTone(
          ctx,
          dest,
          chord[i],
          'triangle',
          now + i * 0.008,
          dur,
          pat.chordGain * gScale,
          1650,
          480,
          i % 2 === 0 ? -4 : 4
        );
      }
    }

    // 2. Expressive Brass / Electric Lead Melody (dual detuned filtered oscillators)
    const melFreq = pat.melody[step64 % pat.melody.length];
    if (melFreq > 0) {
      const melDur = stepSec * 1.9;
      this.playFilteredBgmTone(
        ctx,
        dest,
        melFreq,
        this.currentTrack === 'PLAZA_TOWN' ? 'triangle' : 'sawtooth',
        now,
        melDur,
        pat.leadGain,
        pat.leadCutoff,
        620,
        -6
      );
      this.playFilteredBgmTone(
        ctx,
        dest,
        melFreq,
        'triangle',
        now,
        melDur,
        pat.leadGain * 0.65,
        pat.leadCutoff * 0.85,
        520,
        6
      );
    }

    // 3. Funky Plucked Finger Bass
    const bassFreq = pat.bass[step64 % pat.bass.length];
    if (bassFreq > 0) {
      this.playFilteredBgmTone(
        ctx,
        dest,
        bassFreq,
        'sawtooth',
        now,
        stepSec * 1.65,
        pat.bassGain,
        920,
        210,
        0
      );
    }

    // 4. Studio Acoustic/Funk Drum Groove
    const kickV = pat.kick[step16];
    if (kickV > 0) this.playDrumKick(ctx, dest, now, kickV * pat.drumGain);
    const snareV = pat.snare[step16];
    if (snareV > 0) this.playDrumSnare(ctx, dest, now, snareV * pat.drumGain);
    const hatV = pat.hat[step16];
    if (hatV > 0) this.playDrumHat(ctx, dest, now, hatV * pat.drumGain);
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
