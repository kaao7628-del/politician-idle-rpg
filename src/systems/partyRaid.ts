import { CHARACTERS } from '../data/characters';
import { PartyCoopState, RankingEntry, RewardBundle } from '../types/game';
import { rollGearItem } from './gear';
import { getIsoWeekInfo } from './weeklyEvents';

/**
 * Friend-Room Weekly Co-op Party Raid & Shared Milestones (친구 정당 주간 협동 총공세, v1.7.0).
 * Aggregates every friend in the same `roomCode` (synced via 24/7 cloud rankings) into
 * 5 weekly shared party milestones so friend groups push stages, CP, and World Boss together!
 */

export interface PartyCoopMilestoneDef {
  tier: number;
  title: string;
  targetCombinedStages: number;
  targetCombinedWbDamage: number;
  rewardLabel: string;
  buildReward: (maxStage: number) => RewardBundle;
}

function randomHeroByRarity(rarity: 'LEGEND' | 'MYTHIC'): string {
  const pool = CHARACTERS.filter((c) => c.rarity === rarity);
  return (pool[Math.floor(Math.random() * pool.length)] || CHARACTERS[0]).id;
}

export const PARTY_COOP_MILESTONES: PartyCoopMilestoneDef[] = [
  {
    tier: 1,
    title: '1단계 · 원내 교섭단체 결성',
    targetCombinedStages: 15,
    targetCombinedWbDamage: 500_000,
    rewardLabel: '특활비 1,000 · 회식 재료 ×2',
    buildReward: () => ({
      dia: 1000,
      ingredients: { soju: 2, pork: 2, kimbap: 2 },
    }),
  },
  {
    tier: 2,
    title: '2단계 · 상임위 법안 상정',
    targetCombinedStages: 50,
    targetCombinedWbDamage: 5_000_000,
    rewardLabel: '주사위 5 · 에픽 장착품 ×1',
    buildReward: (maxStage) => ({
      dice: 5,
      gearItems: [rollGearItem({ stage: Math.max(10, maxStage), minRarity: 'EPIC' })],
    }),
  },
  {
    tier: 3,
    title: '3단계 · 본회의 단독 처리',
    targetCombinedStages: 120,
    targetCombinedWbDamage: 50_000_000,
    rewardLabel: '특활비 2,200 · 전설 공천권 ×1',
    buildReward: () => ({
      dia: 2200,
      heroCopies: [{ heroId: randomHeroByRarity('LEGEND'), n: 1 }],
    }),
  },
  {
    tier: 4,
    title: '4단계 · 여의도 압승 선언',
    targetCombinedStages: 300,
    targetCombinedWbDamage: 500_000_000,
    rewardLabel: '주사위 10 · 전설 장착품 ×1 · 당원P +2',
    buildReward: (maxStage) => ({
      dice: 10,
      partyPoints: 2,
      gearItems: [rollGearItem({ stage: Math.max(25, maxStage), minRarity: 'LEGEND' })],
    }),
  },
  {
    tier: 5,
    title: '5단계 · 헌정 사상 최강 정당',
    targetCombinedStages: 700,
    targetCombinedWbDamage: 5_000_000_000,
    rewardLabel: '특활비 4,500 · 신화 조각 ×1 · 한우 3',
    buildReward: () => ({
      dia: 4500,
      ingredients: { hanwoo: 3 },
      heroCopies: [{ heroId: randomHeroByRarity('MYTHIC'), n: 1 }],
    }),
  },
];

export interface PartyCoopSummary {
  weekKey: string;
  daysLeft: number;
  memberCount: number;
  combinedStages: number;
  combinedWbDamage: number;
  combinedPower: number;
  mvpStageName: string;
  mvpWbName: string;
  tiers: Array<{
    def: PartyCoopMilestoneDef;
    unlocked: boolean;
    claimed: boolean;
    stagePct: number;
    wbPct: number;
  }>;
  claimableCount: number;
}

export function makeDefaultPartyCoop(now: Date | number = new Date()): PartyCoopState {
  return {
    weekKey: getIsoWeekInfo(now).weekKey,
    claimedTiers: [],
  };
}

export function normalizePartyCoop(
  raw: Partial<PartyCoopState> | undefined,
  now: Date | number = new Date()
): PartyCoopState {
  const { weekKey } = getIsoWeekInfo(now);
  if (!raw || raw.weekKey !== weekKey) {
    return makeDefaultPartyCoop(now);
  }
  return {
    weekKey,
    claimedTiers: Array.isArray(raw.claimedTiers)
      ? Array.from(new Set(raw.claimedTiers.filter((n) => typeof n === 'number' && n >= 1 && n <= 5)))
      : [],
  };
}

export function evaluatePartyCoop(
  rankings: RankingEntry[],
  selfFallback: { nickname: string; maxStage: number; combatPower: number; wbBest: number },
  coopState: PartyCoopState,
  now: Date | number = new Date()
): PartyCoopSummary {
  const { weekKey, daysLeft } = getIsoWeekInfo(now);
  const members: RankingEntry[] =
    rankings.length > 0
      ? rankings
      : [
          {
            player_id: 'self',
            nickname: selfFallback.nickname,
            room_code: 'yeouido777',
            max_stage: selfFallback.maxStage,
            tower_floor: 1,
            combat_power: selfFallback.combatPower,
            arena_score: 1000,
            wins: 0,
            losses: 0,
            world_boss_best: selfFallback.wbBest,
            deck_snapshot: [],
            updated_at: new Date().toISOString(),
          },
        ];

  let combinedStages = 0;
  let combinedWbDamage = 0;
  let combinedPower = 0;
  let mvpStage = members[0];
  let mvpWb = members[0];

  for (const m of members) {
    combinedStages += Math.max(0, m.max_stage || 0);
    combinedWbDamage += Math.max(0, m.world_boss_best || 0);
    combinedPower += Math.max(0, m.combat_power || 0);
    if ((m.max_stage || 0) > (mvpStage.max_stage || 0)) mvpStage = m;
    if ((m.world_boss_best || 0) > (mvpWb.world_boss_best || 0)) mvpWb = m;
  }

  let claimableCount = 0;
  const tiers = PARTY_COOP_MILESTONES.map((def) => {
    const stagePct = Math.min(100, Math.round((combinedStages / def.targetCombinedStages) * 100));
    const wbPct = Math.min(100, Math.round((combinedWbDamage / def.targetCombinedWbDamage) * 100));
    // Unlock via EITHER combined friend stages OR combined friend World Boss damage!
    const unlocked =
      combinedStages >= def.targetCombinedStages || combinedWbDamage >= def.targetCombinedWbDamage;
    const claimed = coopState.weekKey === weekKey && coopState.claimedTiers.includes(def.tier);
    if (unlocked && !claimed) claimableCount += 1;
    return { def, unlocked, claimed, stagePct, wbPct };
  });

  return {
    weekKey,
    daysLeft,
    memberCount: members.length,
    combinedStages,
    combinedWbDamage,
    combinedPower,
    mvpStageName: mvpStage.nickname,
    mvpWbName: mvpWb.nickname,
    tiers,
    claimableCount,
  };
}
