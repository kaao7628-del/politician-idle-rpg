import { CHARACTERS } from '../data/characters';
import { GearItem, RewardBundle, SeasonPassState } from '../types/game';
import { rollGearItem } from './gear';

/**
 * 30-Day Monthly Parliamentary Season Pass (국회 정기회 시즌 패스, v1.7.0).
 * - Resets automatically on the 1st of every calendar month (`YYYY-MM`)
 * - 30 progression tiers (200 Season XP/tier = 6,000 XP total -> ~20~30 days of steady play)
 * - Free Track + Golden Plenary Track (unlocked with virtual ₩99,000 donation cash!)
 */

export const SEASON_PASS_MAX_TIER = 30;
export const SEASON_XP_PER_TIER = 200;
export const SEASON_PASS_GOLDEN_PRICE_WON = 99_000;

export function getCurrentSeasonKey(now: Date | number = new Date()): {
  seasonKey: string;
  seasonNumber: number;
  seasonTitle: string;
  daysLeft: number;
} {
  const d = new Date(now instanceof Date ? now.getTime() : now);
  const y = d.getFullYear();
  const m = d.getMonth() + 1; // 1..12
  const seasonKey = `${y}-${String(m).padStart(2, '0')}`;
  const seasonNumber = (y - 2026) * 12 + m + 21; // e.g., 제22대~ 정기국회
  const lastDay = new Date(y, m, 0).getDate();
  const daysLeft = Math.max(1, lastDay - d.getDate() + 1);
  return {
    seasonKey,
    seasonNumber,
    seasonTitle: `제${seasonNumber}회 여의도 정기국회 (${m}월 시즌)`,
    daysLeft,
  };
}

export interface SeasonPassTierDef {
  tier: number;
  freeLabel: string;
  goldenLabel: string;
  isMilestone?: boolean;
  buildFreeReward: (maxStage: number) => RewardBundle;
  buildGoldenReward: (maxStage: number) => RewardBundle;
}

function pickRandomHeroId(rarity: 'LEGEND' | 'MYTHIC' | 'TRANSCENDENT'): string {
  const pool = CHARACTERS.filter((c) => c.rarity === rarity);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || CHARACTERS[0];
  return chosen.id;
}

export const SEASON_PASS_TIERS: SeasonPassTierDef[] = Array.from(
  { length: SEASON_PASS_MAX_TIER },
  (_, idx) => {
    const tier = idx + 1;

    if (tier === 10) {
      return {
        tier,
        isMilestone: true,
        freeLabel: '전설 공천권 ×1 · 특활비 1,500',
        goldenLabel: '전설 공천권 ×2 · 주사위 10',
        buildFreeReward: () => ({
          dia: 1500,
          heroCopies: [{ heroId: pickRandomHeroId('LEGEND'), n: 1 }],
        }),
        buildGoldenReward: () => ({
          dice: 10,
          heroCopies: [{ heroId: pickRandomHeroId('LEGEND'), n: 2 }],
        }),
      };
    }

    if (tier === 20) {
      return {
        tier,
        isMilestone: true,
        freeLabel: '신화 공천권 ×1 · 주사위 8',
        goldenLabel: '신화 공천권 ×2 · 신화 장착품 ×1',
        buildFreeReward: () => ({
          dice: 8,
          heroCopies: [{ heroId: pickRandomHeroId('MYTHIC'), n: 1 }],
        }),
        buildGoldenReward: (maxStage) => ({
          heroCopies: [{ heroId: pickRandomHeroId('MYTHIC'), n: 2 }],
          gearItems: [rollGearItem({ stage: Math.max(20, maxStage), minRarity: 'MYTHIC' })],
        }),
      };
    }

    if (tier === 30) {
      return {
        tier,
        isMilestone: true,
        freeLabel: '신화 확정 ×2 · 특활비 4,000',
        goldenLabel: '초월 4인방 확정 ×1 · 특활비 6,000',
        buildFreeReward: () => ({
          dia: 4000,
          dice: 12,
          heroCopies: [{ heroId: pickRandomHeroId('MYTHIC'), n: 2 }],
        }),
        buildGoldenReward: () => ({
          dia: 6000,
          partyPoints: 5,
          heroCopies: [{ heroId: pickRandomHeroId('TRANSCENDENT'), n: 1 }],
        }),
      };
    }

    if (tier % 5 === 0) {
      return {
        tier,
        isMilestone: true,
        freeLabel: `장착품 ×1 · 특활비 ${600 + tier * 20}`,
        goldenLabel: `전설 장착품 ×1 · 주사위 6 · 한우 2`,
        buildFreeReward: (maxStage) => ({
          dia: 600 + tier * 20,
          gearItems: [rollGearItem({ stage: Math.max(5, maxStage), minRarity: 'EPIC' })],
        }),
        buildGoldenReward: (maxStage) => ({
          dice: 6,
          ingredients: { hanwoo: 2 },
          gearItems: [rollGearItem({ stage: Math.max(15, maxStage), minRarity: 'LEGEND' })],
        }),
      };
    }

    // Standard daily tiers alternating Dice / Dia / Ingredients / Gear / Party Points
    const mod = tier % 4;
    if (mod === 1) {
      return {
        tier,
        freeLabel: '특활비 450',
        goldenLabel: '특활비 900 · 주사위 2',
        buildFreeReward: () => ({ dia: 450 }),
        buildGoldenReward: () => ({ dia: 900, dice: 2 }),
      };
    }
    if (mod === 2) {
      return {
        tier,
        freeLabel: '주사위 2',
        goldenLabel: '주사위 4 · 당원P +1',
        buildFreeReward: () => ({ dice: 2 }),
        buildGoldenReward: () => ({ dice: 4, partyPoints: 1 }),
      };
    }
    if (mod === 3) {
      return {
        tier,
        freeLabel: '회식 재료 세트 ×2',
        goldenLabel: '특활비 800 · 장착품 ×1',
        buildFreeReward: () => ({ ingredients: { soju: 2, pork: 2, kimbap: 2 } }),
        buildGoldenReward: (maxStage) => {
          const item: GearItem = rollGearItem({ stage: Math.max(1, maxStage) });
          return { dia: 800, gearItems: [item] };
        },
      };
    }
    return {
      tier,
      freeLabel: '특활비 550 · 당원P +1',
      goldenLabel: '특활비 1,100 · 주사위 3',
      buildFreeReward: () => ({ dia: 550, partyPoints: 1 }),
      buildGoldenReward: () => ({ dia: 1100, dice: 3 }),
    };
  }
);

export function makeDefaultSeasonPass(now: Date | number = new Date()): SeasonPassState {
  return {
    seasonKey: getCurrentSeasonKey(now).seasonKey,
    xp: 0,
    goldenUnlocked: false,
    claimedFree: [],
    claimedGolden: [],
  };
}

export function normalizeSeasonPass(
  raw: Partial<SeasonPassState> | undefined,
  now: Date | number = new Date()
): SeasonPassState {
  const currentKey = getCurrentSeasonKey(now).seasonKey;
  if (!raw || raw.seasonKey !== currentKey) {
    return makeDefaultSeasonPass(now);
  }
  return {
    seasonKey: currentKey,
    xp: Math.max(0, Math.floor(raw.xp || 0)),
    goldenUnlocked: Boolean(raw.goldenUnlocked),
    claimedFree: Array.isArray(raw.claimedFree)
      ? Array.from(new Set(raw.claimedFree.filter((n) => typeof n === 'number' && n >= 1 && n <= SEASON_PASS_MAX_TIER)))
      : [],
    claimedGolden: Array.isArray(raw.claimedGolden)
      ? Array.from(new Set(raw.claimedGolden.filter((n) => typeof n === 'number' && n >= 1 && n <= SEASON_PASS_MAX_TIER)))
      : [],
  };
}

export function getSeasonPassTier(xp: number): number {
  return Math.min(SEASON_PASS_MAX_TIER, Math.floor(Math.max(0, xp) / SEASON_XP_PER_TIER));
}

export function countClaimableSeasonPassRewards(pass: SeasonPassState | undefined): number {
  if (!pass) return 0;
  const unlockedTier = getSeasonPassTier(pass.xp);
  let count = 0;
  for (let t = 1; t <= unlockedTier; t++) {
    if (!pass.claimedFree.includes(t)) count += 1;
    if (pass.goldenUnlocked && !pass.claimedGolden.includes(t)) count += 1;
  }
  return count;
}
