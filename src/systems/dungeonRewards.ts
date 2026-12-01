import { getStageEnemyStats } from '../data/monsters';
import { GearItem, GearSetId, RewardBundle } from '../types/game';
import { rollGearItem } from './gear';

export type DungeonKind = 'gold' | 'exp' | 'raid';

/**
 * Daily paid extra-entry caps & non-exploitable diamond prices (P0-1 fix):
 * - Gold & EXP dungeons: max 1 extra/day at 5,000 dia (> max 3,900 dia return even at +30% trait).
 * - Raid (diamond dungeon): 0 paid extras (free daily tickets only, resets at midnight).
 */
export const DUNGEON_EXTRA_DAILY_LIMIT: Record<DungeonKind, number> = {
  gold: 1,
  exp: 1,
  raid: 0,
};

export const DUNGEON_EXTRA_DIA_COST: Record<DungeonKind, number> = {
  gold: 5000,
  exp: 5000,
  raid: 0,
};

export interface DungeonMetaInfo {
  kind: DungeonKind;
  mode: 'DUNGEON_GOLD' | 'DUNGEON_EXP' | 'DUNGEON_RAID';
  title: string;
  subtitle: string;
  gimmickBadge: string;
  gimmickDesc: string;
}

export const DUNGEON_META: Record<DungeonKind, DungeonMetaInfo> = {
  gold: {
    kind: 'gold',
    mode: 'DUNGEON_GOLD',
    title: '세비 금고',
    subtitle: '황금 괴수 떼거지 광역 학살 · 대량 세비 수급',
    gimmickBadge: '떼거지 20마리 광역 학살',
    gimmickDesc: '황금 금고 괴수 20마리가 연속 돌진! 광역 딜러가 압도적으로 유리합니다.',
  },
  exp: {
    kind: 'exp',
    mode: 'DUNGEON_EXP',
    title: '지지율 유세',
    subtitle: '타수 실드 파괴 유세전 · 대량 지지율 파밍',
    gimmickBadge: '타수 실드(40타) 파괴',
    gimmickDesc: '실드 유지 중 피해 -85%! 연타·공속·다단히트로 실드를 깨면 6초간 피해 2배!',
  },
  raid: {
    kind: 'raid',
    mode: 'DUNGEON_RAID',
    title: '국정감사 레이드',
    subtitle: '초거대 심판룡 생존기·광폭화 체크 · 특활비 대량',
    gimmickBadge: '단일 보스 · 충격파 & 광폭화',
    gimmickDesc: '7초마다 전군 충격파 + 15초/HP 50% 광폭화! 탱커·힐러 생존 조합이 핵심입니다.',
  },
};

export function computeDungeonBaseRewards(
  kind: DungeonKind,
  stage: number,
  goldBonusPct: number,
  expBonusPct: number
): { goldReward: number; expReward: number; diaReward: number } {
  const safeStage = Math.max(1, Math.floor(stage));
  const base = getStageEnemyStats(safeStage);
  if (kind === 'gold') {
    return {
      goldReward: Math.floor(base.goldReward * 95 * (1 + goldBonusPct / 100)),
      expReward: 0,
      diaReward: 3000,
    };
  }
  if (kind === 'exp') {
    return {
      goldReward: 0,
      expReward: Math.floor(base.expReward * 110 * (1 + expBonusPct / 100)),
      diaReward: 3000,
    };
  }
  return {
    goldReward: Math.floor(base.goldReward * 65),
    expReward: Math.floor(base.expReward * 65),
    diaReward: 12000,
  };
}

export const DUNGEON_GEAR_POOLS: Record<DungeonKind, GearSetId[]> = {
  gold: ['golden_corp_card_gear', 'golden_gavel'],
  exp: ['burner_phone', 'hearing_mic'],
  raid: ['bulletproof_vest', 'golden_gavel', 'hearing_mic'],
};

export function rollDungeonGearDrops(
  kind: DungeonKind,
  stage: number,
  runs = 1,
  rng: () => number = Math.random
): GearItem[] {
  const safeRuns = Math.max(1, Math.floor(runs));
  const setPool = DUNGEON_GEAR_POOLS[kind];
  const items: GearItem[] = [];
  for (let i = 0; i < safeRuns; i++) {
    items.push(
      rollGearItem({
        stage: Math.max(1, Math.floor(stage)),
        setPool,
        minRarity: kind === 'raid' && stage >= 10 ? 'EPIC' : undefined,
        rng,
      })
    );
  }
  return items;
}

/**
 * Exact clear reward bundle shared between live battle victory and 1-second sweep,
 * ensuring 100% reward parity (including satire gear drops).
 */
export function computeDungeonClearRewards(
  kind: DungeonKind,
  stage: number,
  goldBonusPct: number,
  expBonusPct: number,
  traitDungeonRewardPct: number,
  runs = 1,
  includeGear = true
): RewardBundle {
  const safeRuns = Math.max(1, Math.floor(runs));
  const base = computeDungeonBaseRewards(kind, stage, goldBonusPct, expBonusPct);
  const mult = 1 + Math.max(0, traitDungeonRewardPct) / 100;
  const gold = Math.floor(base.goldReward * mult) * safeRuns;
  const exp = Math.floor(base.expReward * mult) * safeRuns;
  const dia = Math.floor(base.diaReward * mult) * safeRuns;
  const gearItems = includeGear ? rollDungeonGearDrops(kind, stage, safeRuns) : undefined;
  return {
    ...(gold > 0 ? { gold } : {}),
    ...(exp > 0 ? { exp } : {}),
    ...(dia > 0 ? { dia } : {}),
    ...(gearItems && gearItems.length > 0 ? { gearItems } : {}),
  };
}
