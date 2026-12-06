import { TRAIT_NODE_MAP, TRAIT_NODES, TRAIT_TIER_REQ, TRAIT_UNLOCK_STAGE } from '../data/traits';
import { GameState, TraitBranch, TraitTier } from '../types/game';

export interface TraitBonuses {
  atkPct: number;
  critDmgPct: number;
  skillDmgPct: number;
  bossDmgPct: number;
  feverBonusSec: number;
  feverFinalDmgPct: number;
  hpPct: number;
  defPct: number;
  bossTimerBonusSec: number;
  dmgReducePct: number;
  reviveOnce: boolean;
  goldPct: number;
  expPct: number;
  offlineCapBonusH: number;
  upgradeDiscountPct: number;
  dungeonRewardPct: number;
  dungeonTicketBonus: number;
}

export function traitSpent(traits: Record<string, number>): number {
  let total = 0;
  for (const node of TRAIT_NODES) {
    const lv = traits[node.id] || 0;
    if (lv > 0) total += lv * node.costPerLv;
  }
  return total;
}

export function branchSpent(traits: Record<string, number>, branch: TraitBranch): number {
  let total = 0;
  for (const node of TRAIT_NODES) {
    if (node.branch !== branch) continue;
    const lv = traits[node.id] || 0;
    if (lv > 0) total += lv * node.costPerLv;
  }
  return total;
}

export function availablePartyPoints(
  partyPointsEarned: number,
  traits: Record<string, number>
): number {
  return Math.max(0, partyPointsEarned - traitSpent(traits));
}

export function isTraitTierUnlocked(
  traits: Record<string, number>,
  branch: TraitBranch,
  tier: TraitTier
): boolean {
  return branchSpent(traits, branch) >= TRAIT_TIER_REQ[tier];
}

export function maxAffordableTraitLevels(
  state: Pick<GameState, 'maxStage' | 'partyPointsEarned' | 'traits'>,
  nodeId: string
): number {
  const check = canLevelTrait(state, nodeId);
  if (!check.ok) return 0;
  const node = TRAIT_NODE_MAP[nodeId];
  if (!node) return 0;
  const curLv = state.traits[nodeId] || 0;
  const avail = availablePartyPoints(state.partyPointsEarned, state.traits);
  return Math.max(0, Math.min(node.maxLv - curLv, Math.floor(avail / node.costPerLv)));
}

export function canLevelTrait(
  state: Pick<GameState, 'maxStage' | 'partyPointsEarned' | 'traits'>,
  nodeId: string
): { ok: boolean; reason?: '포인트 부족' | '선행 티어 미달' | '최대 레벨' | '미해금' } {
  const node = TRAIT_NODE_MAP[nodeId];
  if (!node) return { ok: false, reason: '미해금' };
  if (state.maxStage < TRAIT_UNLOCK_STAGE) {
    return { ok: false, reason: '미해금' };
  }
  const curLv = state.traits[nodeId] || 0;
  if (curLv >= node.maxLv) {
    return { ok: false, reason: '최대 레벨' };
  }
  if (!isTraitTierUnlocked(state.traits, node.branch, node.tier)) {
    return { ok: false, reason: '선행 티어 미달' };
  }
  const avail = availablePartyPoints(state.partyPointsEarned, state.traits);
  if (avail < node.costPerLv) {
    return { ok: false, reason: '포인트 부족' };
  }
  return { ok: true };
}

export function hasAnyLevelableTrait(
  state: Pick<GameState, 'maxStage' | 'partyPointsEarned' | 'traits'>
): boolean {
  if (state.maxStage < TRAIT_UNLOCK_STAGE) return false;
  return TRAIT_NODES.some((n) => canLevelTrait(state, n.id).ok);
}

export function computeTraitBonuses(traits: Record<string, number> = {}): TraitBonuses {
  const lv = (id: string) => Math.max(0, traits[id] || 0);
  return {
    atkPct: lv('hard_atk') * 2 + lv('hard_mastery') * 4,
    critDmgPct: lv('hard_critdmg') * 6,
    skillDmgPct: lv('hard_skill') * 6,
    bossDmgPct: lv('hard_boss') * 6 + lv('hard_mastery') * 3,
    feverBonusSec: lv('hard_cap') >= 1 ? 3 : 0,
    feverFinalDmgPct: lv('hard_cap') >= 1 ? 30 : 0,
    hpPct: lv('tank_hp') * 3 + lv('tank_mastery') * 5,
    defPct: lv('tank_def') * 4 + lv('tank_mastery') * 4,
    bossTimerBonusSec: lv('tank_timer') * 2,
    dmgReducePct: lv('tank_dr') * 3,
    reviveOnce: lv('tank_cap') >= 1,
    goldPct: lv('fund_gold') * 6 + lv('fund_mastery') * 8,
    expPct: lv('fund_exp') * 6 + lv('fund_mastery') * 8,
    offlineCapBonusH: lv('fund_offline') * 1,
    upgradeDiscountPct: lv('fund_discount') * 3,
    dungeonRewardPct: lv('fund_cap') >= 1 ? 30 : 0,
    dungeonTicketBonus: lv('fund_cap') >= 1 ? 1 : 0,
  };
}
