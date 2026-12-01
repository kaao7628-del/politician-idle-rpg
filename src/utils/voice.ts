import { CHARACTER_MAP } from '../data/characters';
import { resolvePublicAsset } from '../router';
import type { Rarity, Role } from '../types/game';
import { isQaMode } from './qaMode';

/**
 * Korean Neural Voice Acting Manager (v1.6.0).
 * Plays studio-synthesized Korean neural voice clips (.mp3) with automatic gender/role routing,
 * single-channel non-overlapping priority control, and smooth volume ducking.
 */

export type VoiceClipId =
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

// Known female politician IDs for natural Korean male/female voice matching
const FEMALE_HERO_IDS = new Set<string>([
  'park_gh',
  'min_hj',
  'sim_sj',
  'na_kw',
  'chu_ma',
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
  // Heuristic keywords in title/bio for female roster members
  const text = `${def.name} ${def.title}`;
  return /(여사|여걸|여성|언니|누나|여왕|마녀|공주|여제)/.test(text);
}

class VoiceEngine {
  private enabled = true;
  private volume = 0.82;
  private currentAudio: HTMLAudioElement | null = null;
  private currentPriority = 0;
  private lastPlayedAt = 0;
  private lastUltAt = 0;
  private cache = new Map<VoiceClipId, HTMLAudioElement>();

  setEnabled(flag: boolean): void {
    this.enabled = flag;
    if (!flag && this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
      this.currentPriority = 0;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  play(clipId: VoiceClipId, priority: 1 | 2 | 3 = 1, minCooldownMs = 1400): void {
    if (!this.enabled || typeof window === 'undefined' || isQaMode()) return;

    const now = Date.now();
    const isPlaying =
      this.currentAudio &&
      !this.currentAudio.paused &&
      !this.currentAudio.ended &&
      this.currentAudio.currentTime > 0;

    if (isPlaying) {
      if (priority <= this.currentPriority) return;
      try {
        this.currentAudio?.pause();
        if (this.currentAudio) this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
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
      audio.volume = this.volume;
      audio.currentTime = 0;
      this.currentAudio = audio;
      this.currentPriority = priority;
      this.lastPlayedAt = now;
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

  playHeroUlt(heroId: string, role: Role, rarity: Rarity): void {
    const now = Date.now();
    // Prevent voice spam during fast 3x auto-battle
    const cd = rarity === 'TRANSCENDENT' || rarity === 'MYTHIC' ? 4200 : 6500;
    if (now - this.lastUltAt < cd) return;
    this.lastUltAt = now;

    const female = isFemaleHero(heroId);
    const sex = female ? 'f' : 'm';
    let voiceRole = 'warrior';
    if (role === 'TANK') voiceRole = 'tank';
    else if (role === 'RANGED') voiceRole = 'ranged';
    else if (role === 'SUPPORT') voiceRole = 'support';
    else if (role === 'MELEE') {
      // Split MELEE heroes between heavy warrior / agile assassin / prosecutor mage vibes deterministically
      const hash = heroId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      voiceRole = hash % 3 === 0 ? 'assassin' : hash % 3 === 1 ? 'mage' : 'warrior';
    }
    const clipId = `ult_${voiceRole}_${sex}` as VoiceClipId;
    this.play(clipId, rarity === 'TRANSCENDENT' ? 2 : 1, 2500);
  }

  playSummonReveal(rarity: Rarity, heroId?: string): void {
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
    const female = isFemaleHero(heroId);
    const pool: VoiceClipId[] = female
      ? ['plaza_f1', 'plaza_f2']
      : ['plaza_m1', 'plaza_m2', 'plaza_m3'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.play(pick, 2, 1100);
  }

  playHarvest(): void {
    this.play('plaza_harvest', 2, 1200);
  }

  playBossWarning(): void {
    this.play('ann_boss', 2, 4500);
  }

  playVictory(): void {
    this.play('ann_victory', 2, 3500);
  }

  playUnlock(): void {
    this.play('ann_unlock', 3, 1000);
  }

  playFever(): void {
    this.play('ann_fever', 2, 5000);
  }
}

export const voice = new VoiceEngine();
