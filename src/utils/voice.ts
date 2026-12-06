import { CHARACTER_MAP } from '../data/characters';
import { resolvePublicAsset } from '../router';
import type { Rarity, Role, VoiceMode } from '../types/game';
import { isQaMode } from './qaMode';
import { sound } from './sound';

/**
 * Real Archival Meme Voice & Smart Anti-Fatigue Voice Director (v2.1.0).
 * - Replaces repetitive generic AI-TTS auto-skill spam ("여론 총공세! 팩폭 난사 개시!" every 4s)
 *   with genuine archival speech highlights (e.g., 노무현 "야~ 기분 좋다!", "이쯤 가면 막 하자는 거지요?",
 *   "부끄러운 줄 알아야지!", 안철수 "제가 MB 아바타입니까?", 문재인, 이명박).
 * - Multi-layer Anti-Fatigue Director:
 *   1) Zero generic TTS chatter in auto-battle (crisp studio SFX handles normal skills).
 *   2) Real voice clips play on:
 *      • Milestone/Tower Politician Boss entrance (immediate signature impact)
 *      • Player manual skill tap (instant tactile feedback, 1.2s guard)
 *      • Auto-battle highlights ONLY in 'HIGHLIGHT' mode with a strict 35s global + 60s per-hero cooldown
 *        and non-repeating round-robin clip rotation so voices stay hilarious, never annoying!
 *   3) 3-way user setting (`HIGHLIGHT` / `IMPORTANT` / `OFF`) independent of combat SFX.
 */

export type VoiceClipId =
  | 'real_roh_good'
  | 'real_roh_mak'
  | 'real_roh_shame'
  | 'real_ahn_mb'
  | 'real_moon_debate'
  | 'real_mb_lie'
  | 'summon_legend'
  | 'summon_mythic'
  | 'summon_transcendent'
  | 'summon_female'
  | 'ult_tank_m'
  | 'ult_tank_f'
  | 'ult_warrior_m'
  | 'ult_warrior_f'
  | 'ult_ranged_m'
  | 'ult_ranged_f'
  | 'ult_mage_m'
  | 'ult_mage_f'
  | 'ult_assassin_m'
  | 'ult_assassin_f'
  | 'ult_support_m'
  | 'ult_support_f'
  | 'plaza_m1'
  | 'plaza_m2'
  | 'plaza_m3'
  | 'plaza_f1'
  | 'plaza_f2'
  | 'plaza_harvest'
  | 'ann_boss'
  | 'ann_victory'
  | 'ann_unlock'
  | 'ann_fever';

/**
 * Authentic archival broadcast voice pools per heroId.
 * Multi-clip heroes (e.g., Roh Moo-hyun) cycle non-repeatingly so consecutive triggers vary!
 */
export const HERO_REAL_VOICE_POOL: Record<string, VoiceClipId[]> = {
  roh_mh: ['real_roh_good', 'real_roh_mak', 'real_roh_shame'],
  ahn_cs: ['real_ahn_mb'],
  moon_ji: ['real_moon_debate'],
  lee_mb: ['real_mb_lie'],
};

export const AUTO_ULT_VOICE_COOLDOWN_MS = 35_000;
export const HERO_SAME_VOICE_COOLDOWN_MS = 60_000;

// Known female politician IDs for natural Korean male/female voice matching
const FEMALE_HERO_IDS = new Set<string>([
  'park_gh',
  'min_hj',
  'sim_sj',
  'na_kw',
  'chu_ma',
  'choo_ma',
  'yong_hi',
  'bae_hj',
  'go_mj',
  'ryu_hj',
  'jang_hy',
  'kim_gh',
  'park_ys',
  'jeon_hj',
  'seo_yg',
  'jin_sm',
  'han_my',
  'kang_kw',
  'yoo_eh',
  'lee_hj',
  'kim_hy',
  'cho_yj',
  'yoon_hj',
  'heo_ea',
  'lee_sj',
  'shin_hj',
  'park_jh_f',
  'hwang_ba',
  'choi_mj',
  'kim_ea',
  'yang_hj',
]);

export function isFemaleHero(heroId: string): boolean {
  if (FEMALE_HERO_IDS.has(heroId)) return true;
  const def = CHARACTER_MAP[heroId];
  if (!def) return false;
  const text = `${def.name} ${def.title}`;
  return /(여사|여걸|여성|언니|누나|여왕|마녀|공주|여제)/.test(text);
}

class VoiceEngine {
  private enabled = true;
  private mode: VoiceMode = 'HIGHLIGHT';
  private volume = 0.86;
  private currentAudio: HTMLAudioElement | null = null;
  private currentPriority = 0;
  private lastPlayedAt = 0;
  private lastAutoUltAt = 0;
  private lastManualUltAt = 0;
  private lastBossAnnounceAt = 0;
  private lastFeverAt = 0;
  private heroLastVoiceAt = new Map<string, number>();
  private heroRotationCursor = new Map<string, number>();
  private cache = new Map<VoiceClipId, HTMLAudioElement>();

  setEnabled(flag: boolean): void {
    this.enabled = flag;
    if (!flag) this.stopCurrent();
  }

  isEnabled(): boolean {
    return this.enabled && this.mode !== 'OFF';
  }

  setMode(mode: VoiceMode): void {
    this.mode = mode;
    if (mode === 'OFF') this.stopCurrent();
  }

  getMode(): VoiceMode {
    return this.mode;
  }

  private stopCurrent(): void {
    if (!this.currentAudio) return;
    try {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    this.currentAudio = null;
    this.currentPriority = 0;
  }

  private pickRealHeroClip(heroId: string): VoiceClipId | null {
    const pool = HERO_REAL_VOICE_POOL[heroId];
    if (!pool || pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const idx = this.heroRotationCursor.get(heroId) ?? 0;
    const picked = pool[idx % pool.length];
    this.heroRotationCursor.set(heroId, (idx + 1) % pool.length);
    return picked;
  }

  play(clipId: VoiceClipId, priority: 1 | 2 | 3 = 1, minCooldownMs = 1400): void {
    if (!this.enabled || this.mode === 'OFF' || typeof window === 'undefined' || isQaMode()) {
      return;
    }

    const now = Date.now();
    const isPlaying =
      this.currentAudio &&
      !this.currentAudio.paused &&
      !this.currentAudio.ended &&
      this.currentAudio.currentTime > 0;

    if (isPlaying) {
      if (priority <= this.currentPriority) return;
      this.stopCurrent();
    } else if (now - this.lastPlayedAt < minCooldownMs && priority < 3) {
      return;
    }

    try {
      let audio = this.cache.get(clipId);
      if (!audio) {
        audio = new Audio(resolvePublicAsset(`/assets/audio/voices/${clipId}.mp3`));
        audio.preload = 'auto';
        this.cache.set(clipId, audio);
      }
      const isReal = clipId.startsWith('real_');
      audio.volume = isReal ? Math.min(1, this.volume * 1.08) : this.volume * 0.85;
      audio.currentTime = 0;
      this.currentAudio = audio;
      this.currentPriority = priority;
      this.lastPlayedAt = now;
      if (isReal) {
        sound.duckBgm(2600);
      }
      audio.onended = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.currentPriority = 0;
        }
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Browser autoplay policy blocked before first user gesture — ignore silently
        });
      }
    } catch {
      // ignore audio decode failures
    }
  }

  /**
   * Smart Anti-Fatigue Hero Ultimate Voice Router:
   * - Manual tap (`isManual = true`): plays immediately (prefers real archival clip; falls back to role clip).
   * - Auto-battle (`isManual = false`):
   *   • NEVER spams generic AI-TTS role lines ("여론 총공세! 팩폭 난사 개시!" eliminated from auto-loop!)
   *   • Only plays genuine archival clips in 'HIGHLIGHT' mode with a 35s global + 60s per-hero cooldown!
   */
  playHeroUlt(heroId: string, role: Role, rarity: Rarity, isManual = false): void {
    if (!this.enabled || this.mode === 'OFF') return;
    const now = Date.now();
    const realClip = this.pickRealHeroClip(heroId);

    if (isManual) {
      if (now - this.lastManualUltAt < 1200) return;
      this.lastManualUltAt = now;
      if (realClip) {
        this.heroLastVoiceAt.set(heroId, now);
        this.play(realClip, 3, 600);
        return;
      }
      const female = isFemaleHero(heroId);
      const sex = female ? 'f' : 'm';
      let voiceRole = 'warrior';
      if (role === 'TANK') voiceRole = 'tank';
      else if (role === 'RANGED') voiceRole = 'ranged';
      else if (role === 'SUPPORT') voiceRole = 'support';
      else if (role === 'MELEE') {
        const hash = heroId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        voiceRole = hash % 3 === 0 ? 'assassin' : hash % 3 === 1 ? 'mage' : 'warrior';
      }
      this.play(`ult_${voiceRole}_${sex}` as VoiceClipId, 2, 1200);
      return;
    }

    // Auto-battle: skip completely in 'IMPORTANT' mode or for heroes without real archival clips!
    if (this.mode === 'IMPORTANT' || !realClip) return;
    if (now - this.lastAutoUltAt < AUTO_ULT_VOICE_COOLDOWN_MS) return;
    const lastHeroAt = this.heroLastVoiceAt.get(heroId) ?? 0;
    if (now - lastHeroAt < HERO_SAME_VOICE_COOLDOWN_MS) return;

    this.lastAutoUltAt = now;
    this.heroLastVoiceAt.set(heroId, now);
    void rarity;
    this.play(realClip, 2, 3000);
  }

  playSummonReveal(rarity: Rarity, heroId?: string): void {
    if (!this.enabled || this.mode === 'OFF') return;
    if (heroId) {
      const realClip = this.pickRealHeroClip(heroId);
      if (realClip && (rarity === 'TRANSCENDENT' || rarity === 'MYTHIC' || rarity === 'LEGEND')) {
        this.play(realClip, 3, 500);
        return;
      }
    }
    if (rarity === 'TRANSCENDENT') {
      this.play('summon_transcendent', 3, 600);
    } else if (rarity === 'MYTHIC') {
      this.play('summon_mythic', 3, 600);
    } else if (rarity === 'LEGEND') {
      if (heroId && isFemaleHero(heroId)) {
        this.play('summon_female', 2, 800);
      } else {
        this.play('summon_legend', 2, 800);
      }
    }
  }

  playPlazaGreeting(heroId: string): void {
    if (!this.enabled || this.mode === 'OFF') return;
    const realClip = this.pickRealHeroClip(heroId);
    if (realClip) {
      this.play(realClip, 2, 1500);
      return;
    }
    const female = isFemaleHero(heroId);
    const pool: VoiceClipId[] = female
      ? ['plaza_f1', 'plaza_f2']
      : ['plaza_m1', 'plaza_m2', 'plaza_m3'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.play(pick, 2, 2200);
  }

  playHarvest(): void {
    if (this.mode === 'IMPORTANT') return;
    this.play('plaza_harvest', 2, 4000);
  }

  playBossWarning(bossHeroId?: string): void {
    if (!this.enabled || this.mode === 'OFF') return;
    if (bossHeroId) {
      const realClip = this.pickRealHeroClip(bossHeroId);
      if (realClip) {
        this.heroLastVoiceAt.set(bossHeroId, Date.now());
        this.play(realClip, 3, 1200);
        return;
      }
    }
    const now = Date.now();
    if (now - this.lastBossAnnounceAt < 18_000) return;
    this.lastBossAnnounceAt = now;
    this.play('ann_boss', 2, 8000);
  }

  playVictory(): void {
    if (this.mode === 'IMPORTANT') return;
    this.play('ann_victory', 2, 16_000);
  }

  playUnlock(): void {
    this.play('ann_unlock', 3, 2500);
  }

  playFever(): void {
    if (this.mode === 'IMPORTANT') return;
    const now = Date.now();
    if (now - this.lastFeverAt < 45_000) return;
    this.lastFeverAt = now;
    this.play('ann_fever', 2, 20_000);
  }
}

export const voice = new VoiceEngine();
