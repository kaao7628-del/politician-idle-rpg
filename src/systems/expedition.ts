import { CHARACTER_MAP } from '../data/characters';
import {
  EXPEDITION_INSTANT_DIA_PER_10MIN,
  EXPEDITION_REGION_MAP,
  EXPEDITION_SLOT_2_STAGE,
  EXPEDITION_SLOT_3_TOWER,
} from '../data/expeditions';
import { getStageEnemyStats } from '../data/monsters';
import {
  ExpeditionSlot,
  GameState,
  IngredientId,
  OwnedHero,
  RARITY_META,
  RARITY_ORDER,
  RewardBundle,
} from '../types/game';

export function makeEmptyExpeditions(): ExpeditionSlot[] {
  return [0, 1, 2].map((i) => ({
    index: i as 0 | 1 | 2,
    regionId: null,
    heroIds: [],
    startedAt: 0,
    endsAt: 0,
  }));
}

export function isExpeditionSlotUnlocked(
  slotIndex: 0 | 1 | 2,
  state: Pick<GameState, 'maxStage' | 'towerFloor'>
): boolean {
  if (slotIndex === 0) return true;
  if (slotIndex === 1) return state.maxStage >= EXPEDITION_SLOT_2_STAGE;
  return state.towerFloor >= EXPEDITION_SLOT_3_TOWER;
}

export function getDispatchedHeroIds(expeditions: ExpeditionSlot[]): Set<string> {
  const set = new Set<string>();
  for (const slot of expeditions) {
    if (!slot.regionId) continue;
    for (const id of slot.heroIds) {
      set.add(id);
    }
  }
  return set;
}

export function computeTeamFactor(
  heroIds: string[],
  ownedHeroes: Record<string, OwnedHero>
): number {
  let teamPower = 0;
  for (const id of heroIds) {
    const def = CHARACTER_MAP[id];
    if (!def) continue;
    const oh = ownedHeroes[id];
    const stars = oh?.stars || 0;
    const bt = oh?.breakthrough || 0;
    teamPower += RARITY_META[def.rarity].powerMult * (1 + stars * 0.1 + bt * 0.08);
  }
  return 1 + teamPower / 10;
}

export function computeExpeditionSnapshot(
  regionId: string,
  heroIds: string[],
  ownedHeroes: Record<string, OwnedHero>,
  maxStage: number,
  rng: () => number = Math.random
): { reward: RewardBundle; teamFactor: number; hasBonus: boolean } {
  const region = EXPEDITION_REGION_MAP[regionId];
  const stageStats = getStageEnemyStats(Math.max(1, maxStage));
  const G = stageStats.goldReward;
  const E = stageStats.expReward;

  const defs = heroIds
    .map((id) => CHARACTER_MAP[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const teamFactor = computeTeamFactor(heroIds, ownedHeroes);
  const hasBonus = region ? region.checkBonus(defs) : false;
  const bonus = hasBonus ? 1.5 : 1.0;

  let reward: RewardBundle = {};

  switch (regionId) {
    case 'jongno':
      reward = {
        gold: Math.round(G * 30 * 6 * teamFactor * bonus),
        ingredients: { pork: Math.round(1 * bonus) },
      };
      break;
    case 'gangnam':
      reward = {
        gold: Math.round(G * 60 * 8 * teamFactor * bonus),
        dia: 3000,
      };
      break;
    case 'seomun':
      reward = {
        exp: Math.round(E * 120 * 6 * teamFactor * bonus),
        ingredients: {
          soju: Math.round(2 * bonus),
          pork: Math.round(2 * bonus),
        },
      };
      break;
    case 'yangdong':
      reward = {
        exp: Math.round(E * 120 * 6 * teamFactor * bonus),
        ingredients: {
          kimbap: Math.round(2 * bonus),
          soju: Math.round(2 * bonus),
        },
      };
      break;
    case 'pangyo':
      reward = {
        dice: 2 + Math.floor(teamFactor),
        ingredients: { kimbap: Math.round(2 * bonus) },
      };
      break;
    case 'jeju': {
      const basePool: IngredientId[] = ['soju', 'pork', 'kimbap'];
      const ing: Partial<Record<IngredientId, number>> = {
        hanwoo: 1 + (hasBonus ? 1 : 0),
      };
      for (let i = 0; i < 4; i++) {
        const pick = basePool[Math.floor(rng() * basePool.length)];
        ing[pick] = (ing[pick] || 0) + 1;
      }
      reward = {
        ingredients: ing,
        // heroCopies is resolved at claim time (§2.3.4)
      };
      break;
    }
    default:
      reward = {};
      break;
  }

  return { reward, teamFactor, hasBonus };
}

export function resolveExpeditionClaimReward(
  slot: ExpeditionSlot,
  ownedHeroes: Record<string, OwnedHero>,
  rng: () => number = Math.random
): RewardBundle {
  const base = slot.rewardSnapshot || {};
  const reward: RewardBundle = {
    ...base,
    ingredients: base.ingredients ? { ...base.ingredients } : undefined,
    heroCopies: base.heroCopies ? [...base.heroCopies] : undefined,
  };

  if (slot.regionId === 'jeju' && (!reward.heroCopies || reward.heroCopies.length === 0)) {
    let maxRarityIdx = 0;
    for (const id of slot.heroIds) {
      const def = CHARACTER_MAP[id];
      if (!def) continue;
      const idx = RARITY_ORDER.indexOf(def.rarity);
      if (idx > maxRarityIdx) maxRarityIdx = idx;
    }
    const candidates = Object.keys(ownedHeroes).filter((id) => {
      const def = CHARACTER_MAP[id];
      return def && RARITY_ORDER.indexOf(def.rarity) <= maxRarityIdx;
    });
    if (candidates.length > 0) {
      const picked = candidates[Math.floor(rng() * candidates.length)];
      reward.heroCopies = [{ heroId: picked, n: 1 }];
    }
  }

  return reward;
}

export function isExpeditionComplete(slot: ExpeditionSlot, now: number): boolean {
  return Boolean(slot.regionId) && slot.endsAt > 0 && now >= slot.endsAt;
}

export function getInstantExpeditionCost(slot: ExpeditionSlot, now: number): number {
  if (!slot.regionId || now >= slot.endsAt) return 0;
  const remainingMs = Math.max(0, slot.endsAt - now);
  const blocks = Math.ceil(remainingMs / (10 * 60 * 1000));
  return blocks * EXPEDITION_INSTANT_DIA_PER_10MIN;
}
