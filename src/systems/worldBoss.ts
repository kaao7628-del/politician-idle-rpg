import { GearItem, IngredientId, RewardBundle } from '../types/game';
import { rollGearItem } from './gear';

export const WORLD_BOSS_UNLOCK_STAGE = 20;
export const WORLD_BOSS_DAILY_ATTEMPTS = 2;
export const WORLD_BOSS_EXTRA_DIA_COST = 10000;
export const WORLD_BOSS_EXTRA_DAILY_LIMIT = 1;
export const WORLD_BOSS_DURATION_SEC = 60;
export const WORLD_BOSS_MAX_TIER = 25;

export interface WorldBossPhaseInfo {
  phase: 0 | 1 | 2 | 3;
  startSec: number;
  endSec: number;
  name: string;
  desc: string;
}

export const WORLD_BOSS_PHASES: WorldBossPhaseInfo[] = [
  { phase: 0, startSec: 0, endSec: 15, name: '찌라시 살포', desc: '일반 공격' },
  { phase: 1, startSec: 15, endSec: 30, name: '단독 보도 미사일', desc: '3초마다 아군 전체 광역 공격' },
  { phase: 2, startSec: 30, endSec: 45, name: '프레임 씌우기', desc: '32~37초 보스 받는 피해 -70%' },
  { phase: 3, startSec: 45, endSec: 60, name: '속보 폭주', desc: '보스 받는 피해 +50% · 총공격' },
];

export type WorldBossGrade = '—' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export function computeWorldBossTier(damage: number): number {
  if (!Number.isFinite(damage) || damage < 100_000) return 0;
  const raw = Math.floor(Math.log(damage / 100_000) / Math.log(3)) + 1;
  return Math.max(0, Math.min(WORLD_BOSS_MAX_TIER, raw));
}

export function worldBossGradeLabel(tier: number): WorldBossGrade {
  if (tier <= 0) return '—';
  if (tier <= 3) return 'C';
  if (tier <= 6) return 'B';
  if (tier <= 9) return 'A';
  if (tier <= 13) return 'S';
  if (tier <= 17) return 'SS';
  return 'SSS';
}

export function nextWorldBossTierThreshold(tier: number): number | null {
  if (tier >= WORLD_BOSS_MAX_TIER) return null;
  return Math.floor(100_000 * Math.pow(3, Math.max(0, tier)));
}

export function computeWorldBossRewards(
  damage: number,
  G: number,
  prevBestTier: number
): {
  tier: number;
  grade: WorldBossGrade;
  isNewRecord: boolean;
  recordBonusDice: number;
  rewards: RewardBundle;
} {
  const tier = computeWorldBossTier(damage);
  const grade = worldBossGradeLabel(tier);
  const isNewRecord = tier > prevBestTier;
  const recordBonusDice = isNewRecord ? (tier - prevBestTier) * 2 : 0;

  const baseIng = Math.floor(tier / 3) + 1;
  const ingredients: Partial<Record<IngredientId, number>> = {
    soju: baseIng,
    pork: baseIng,
    kimbap: baseIng,
  };
  if (tier >= 14) {
    ingredients.hanwoo = 2;
  } else if (tier >= 8) {
    ingredients.hanwoo = 1;
  }

  const gold = tier >= 1 ? Math.floor(G * 25 * tier) : 0;
  const dia = tier >= 1 ? 2000 * tier : 0;
  const dice = (tier >= 1 ? 1 + Math.ceil(tier / 2) : 0) + recordBonusDice;

  const gearCount = tier >= 14 ? 3 : tier >= 7 ? 2 : tier >= 1 ? 1 : 0;
  const gearItems: GearItem[] = [];
  for (let i = 0; i < gearCount; i++) {
    gearItems.push(
      rollGearItem({
        stage: Math.max(10, tier * 3),
        minRarity: tier >= 14 ? 'LEGEND' : tier >= 7 ? 'EPIC' : undefined,
      })
    );
  }

  const rewards: RewardBundle = {
    ...(gold > 0 ? { gold } : {}),
    ...(dia > 0 ? { dia } : {}),
    ...(dice > 0 ? { dice } : {}),
    ingredients,
    ...(gearItems.length > 0 ? { gearItems } : {}),
  };

  return { tier, grade, isNewRecord, recordBonusDice, rewards };
}
