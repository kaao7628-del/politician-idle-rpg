import { CHARACTER_MAP } from '../data/characters';
import { INGREDIENT_META } from '../data/dishes';
import {
  GameState,
  GearItem,
  IngredientId,
  OwnedHero,
  Rarity,
  RewardBundle,
  StatUpgrades,
} from '../types/game';
import { formatNum } from '../utils/format';
import { getDispatchedHeroIds } from './expedition';
import { getGearDismantleGold, MAX_GEAR_INVENTORY } from './gear';

/**
 * Combat tier multiplier applied to hero ATK / HP / DEF so high-rarity heroes
 * (especially ★0 Mythic & Transcendent) genuinely outclass mid-tier duplicates.
 * Same-level baseline: ★0 Mythic (297×2.75=817) > ★4 Epic (156×1.35×2.8=590),
 * and ★0 Transcendent (405×4.2=1,701) > ★2 Mythic (1,552).
 */
export const RARITY_COMBAT_MULT: Record<Rarity, number> = {
  NORMAL: 1.0,
  RARE: 1.15,
  EPIC: 1.35,
  LEGEND: 1.8,
  MYTHIC: 2.75,
  TRANSCENDENT: 4.2,
};

/**
 * Assembly Resonance (국회 공명 — 자동 레벨 동기화):
 * Computes the 4th-highest owned hero level (or lowest of owned if <4 heroes)
 * so newly pulled ★0 Lv.1 Mythic/Transcendent heroes immediately deploy at squad level!
 */
export function computeResonanceLevel(ownedHeroes: Record<string, OwnedHero>): number {
  const levels = Object.values(ownedHeroes)
    .map((h) => Math.max(1, Math.floor(h.level || 1)))
    .sort((a, b) => b - a);
  if (levels.length === 0) return 1;
  if (levels.length >= 4) return levels[3];
  return levels[levels.length - 1];
}

export function getEffectiveHeroLevel(ownedLevel: number, resonanceLevel: number): number {
  return Math.max(1, Math.floor(ownedLevel || 1), Math.floor(resonanceLevel || 1));
}

const UPGRADE_BASE_COST: Record<keyof StatUpgrades, number> = {
  atk: 40,
  hp: 35,
  critRate: 85,
  critDmg: 65,
  aspd: 110,
  goldGain: 90,
};

const UPGRADE_GROWTH: Record<keyof StatUpgrades, number> = {
  atk: 1.13,
  hp: 1.12,
  critRate: 1.16,
  critDmg: 1.14,
  aspd: 1.18,
  goldGain: 1.15,
};

export const UPGRADE_TIER_START = 100;
export const UPGRADE_TIER_STEP = 25;
export const UPGRADE_ATK_TIER_MULT = 4.55;
export const UPGRADE_HP_TIER_MULT = 1.9;
export const HERO_BREAK_START = 60;
export const HERO_BREAK_STEP = 10;
export const HERO_LEVEL_TIER_MULT = 2.75;

/**
 * Exponential milestone multiplier for account ATK upgrade (언변력).
 * - Lv.1~99: classic linear (+22%/lv) so early/mid progression preserves authentic boss tension.
 * - Lv.100+: exponential breakthrough every 25 levels (×4.55/tier, +9.5%/step within tier),
 *   matching EnemyHP (1.22^s) asymptotically (~1.218^s combined with hero levels) past Stage 1,500+
 *   without causing either early 0.00s stomps or Stage 105~120 brick walls.
 */
export function getUpgradeAtkMultiplier(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < UPGRADE_TIER_START) {
    return 1 + (lv - 1) * 0.22;
  }
  const tier = Math.floor((lv - UPGRADE_TIER_START) / UPGRADE_TIER_STEP);
  const rem = (lv - UPGRADE_TIER_START) % UPGRADE_TIER_STEP;
  return 28 * Math.pow(UPGRADE_ATK_TIER_MULT, tier) * (1 + rem * 0.095);
}

/**
 * Exponential milestone multiplier for account HP upgrade (맷집).
 * - Lv.1~99: classic linear (+24%/lv).
 * - Lv.100+: exponential breakthrough every 25 levels (×1.90/tier, +2.8%/step within tier),
 *   aligned with EnemyATK (1.16^s) asymptotically (~1.160^s combined with hero levels).
 */
export function getUpgradeHpMultiplier(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < UPGRADE_TIER_START) {
    return 1 + (lv - 1) * 0.24;
  }
  const tier = Math.floor((lv - UPGRADE_TIER_START) / UPGRADE_TIER_STEP);
  const rem = (lv - UPGRADE_TIER_START) % UPGRADE_TIER_STEP;
  return 28 * Math.pow(UPGRADE_HP_TIER_MULT, tier) * (1 + rem * 0.028);
}

/**
 * Exponential 10-level breakthrough multiplier for individual hero levels.
 * - Lv.1~59: classic linear (+18%/lv).
 * - Lv.60+: exponential breakthrough every 10 levels (×2.75/tier, +12%/step within tier).
 */
export function getHeroLevelMultiplier(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < HERO_BREAK_START) {
    return 1 + (lv - 1) * 0.18;
  }
  const tier = Math.floor((lv - HERO_BREAK_START) / HERO_BREAK_STEP);
  const rem = (lv - HERO_BREAK_START) % HERO_BREAK_STEP;
  return 15 * Math.pow(HERO_LEVEL_TIER_MULT, tier) * (1 + rem * 0.12);
}

export function getUpgradeTier(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < UPGRADE_TIER_START) return 0;
  return Math.floor((lv - UPGRADE_TIER_START) / UPGRADE_TIER_STEP) + 1;
}

export function getNextMilestoneLevel(level: number, step: number, startAt = step): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < startAt) return startAt;
  return startAt + (Math.floor((lv - startAt) / step) + 1) * step;
}

export function getUpgradeMaxLevel(stat: keyof StatUpgrades): number {
  if (stat === 'critRate') return 120; // up to +60%
  if (stat === 'aspd') return 100; // up to +100%
  return 999999;
}

export function getUpgradeCost(
  stat: keyof StatUpgrades,
  level: number,
  discountPct = 0
): number {
  const raw = Math.floor(
    UPGRADE_BASE_COST[stat] * Math.pow(UPGRADE_GROWTH[stat], Math.max(0, level - 1))
  );
  if (!Number.isFinite(raw)) return Infinity;
  if (discountPct > 0) {
    return Math.max(1, Math.floor(raw * (1 - discountPct / 100)));
  }
  return raw;
}

/**
 * Computes exact total cost for the actual number of levels that can be purchased
 * up to `count` (or `'MAX'`). When affordable levels is 0 and not yet maxed,
 * returns `{ levels: 0, cost: nextSingleLevelCost }` so UI displays a meaningful price tag.
 */
export function getBulkUpgradeCost(
  stat: keyof StatUpgrades,
  level: number,
  count: number | 'MAX',
  gold: number,
  discountPct = 0
): { levels: number; cost: number } {
  const maxLv = getUpgradeMaxLevel(stat);
  if (level >= maxLv) return { levels: 0, cost: 0 };

  const limit = count === 'MAX' ? 1000 : Math.max(1, Math.floor(count));
  let levels = 0;
  let cost = 0;
  let lv = level;

  for (let i = 0; i < limit && lv < maxLv; i++) {
    const c = getUpgradeCost(stat, lv, discountPct);
    if (!Number.isFinite(c) || cost + c > gold) break;
    cost += c;
    lv += 1;
    levels += 1;
  }

  if (levels === 0) {
    return { levels: 0, cost: getUpgradeCost(stat, level, discountPct) };
  }

  return { levels, cost };
}

export function getHeroAscendRequirement(stars: number): number {
  if (stars < 5) {
    // ★1 ~ ★5 노란별: 2, 4, 6, 8, 10
    return Math.max(1, stars + 1) * 2;
  }
  if (stars < 10) {
    // ★6 ~ ★10 붉은별: 14, 18, 22, 26, 30
    return 14 + (stars - 5) * 4;
  }
  // 🌙1 ~ 🌙5 달 등급 (11 ~ 15성): 40, 60, 80, 100, 120
  return 40 + (stars - 10) * 20;
}

export function getHeroStarMultiplier(stars: number): number {
  if (stars <= 10) {
    return 1 + Math.max(0, stars) * 0.45;
  }
  // 달 등급(11~15성) 구간은 단계당 +0.90배 급상승!
  return 1 + 10 * 0.45 + (stars - 10) * 0.9;
}

export function formatHeroStarText(stars: number): string {
  if (stars <= 0) return '★0';
  if (stars <= 5) return `★${stars}`;
  if (stars <= 10) return `붉은★${stars - 5}`;
  return `🌙${stars - 10}`;
}

export function getRelicUpgradeRequirement(level: number): number {
  return Math.min(30, 2 + Math.floor(Math.max(1, level) / 3));
}

export function getHeroLevelUpCost(level: number): number {
  const raw = Math.floor(45 * Math.pow(1.16, Math.max(0, level - 1)));
  return Number.isFinite(raw) ? raw : Infinity;
}

export function getBulkHeroLevelUpCost(
  level: number,
  times: number,
  exp: number
): { levels: number; cost: number } {
  let levels = 0;
  let cost = 0;
  let lv = level;
  for (let i = 0; i < times; i++) {
    const c = getHeroLevelUpCost(lv);
    if (!Number.isFinite(c) || cost + c > exp) break;
    cost += c;
    lv += 1;
    levels += 1;
  }
  if (levels === 0) {
    return { levels: 0, cost: getHeroLevelUpCost(level) };
  }
  return { levels, cost };
}

export function mergeRewardBundles(bundles: RewardBundle[]): RewardBundle {
  const out: RewardBundle = {};
  const ing: Partial<Record<IngredientId, number>> = {};
  const copyMap = new Map<string, number>();
  const gearList: GearItem[] = [];

  for (const b of bundles) {
    if (b.gold) out.gold = (out.gold || 0) + b.gold;
    if (b.exp) out.exp = (out.exp || 0) + b.exp;
    if (b.dia) out.dia = (out.dia || 0) + b.dia;
    if (b.dice) out.dice = (out.dice || 0) + b.dice;
    if (b.cashWon) out.cashWon = (out.cashWon || 0) + b.cashWon;
    if (b.soulStones) out.soulStones = (out.soulStones || 0) + b.soulStones;
    if (b.partyPoints) out.partyPoints = (out.partyPoints || 0) + b.partyPoints;
    if (b.ingredients) {
      for (const [k, v] of Object.entries(b.ingredients) as Array<[IngredientId, number]>) {
        if (v) ing[k] = (ing[k] || 0) + v;
      }
    }
    if (b.heroCopies) {
      for (const item of b.heroCopies) {
        if (item.n > 0) {
          copyMap.set(item.heroId, (copyMap.get(item.heroId) || 0) + item.n);
        }
      }
    }
    if (b.gearItems && b.gearItems.length > 0) {
      gearList.push(...b.gearItems);
    }
  }

  if (Object.keys(ing).length > 0) out.ingredients = ing;
  if (copyMap.size > 0) {
    out.heroCopies = Array.from(copyMap.entries()).map(([heroId, n]) => ({ heroId, n }));
  }
  if (gearList.length > 0) out.gearItems = gearList;

  return out;
}

export function applyRewardBundle(
  state: GameState,
  bundle: RewardBundle
): { nextState: GameState; acquiredNewHeroes: string[] } {
  const acquiredNewHeroes: string[] = [];
  let nextOwned = state.ownedHeroes;
  let nextDeck = state.deck;
  let nextIngredients = state.ingredients;
  let nextGear = state.gearInventory || [];
  let overflowGearGold = 0;

  if (bundle.ingredients && Object.keys(bundle.ingredients).length > 0) {
    nextIngredients = { ...state.ingredients };
    for (const [id, n] of Object.entries(bundle.ingredients) as Array<[IngredientId, number]>) {
      if (n && n > 0) {
        nextIngredients[id] = (nextIngredients[id] || 0) + n;
      }
    }
  }

  if (bundle.heroCopies && bundle.heroCopies.length > 0) {
    nextOwned = { ...state.ownedHeroes };
    const dispatched = getDispatchedHeroIds(state.expeditions);
    let deckCopied = false;

    for (const { heroId, n } of bundle.heroCopies) {
      if (!CHARACTER_MAP[heroId] || n <= 0) continue;
      const existing = nextOwned[heroId];
      if (!existing) {
        nextOwned[heroId] = {
          id: heroId,
          level: 1,
          stars: 0,
          copies: Math.max(0, n - 1),
        };
        acquiredNewHeroes.push(heroId);
        if (nextDeck.length < 10 && !dispatched.has(heroId) && !nextDeck.includes(heroId)) {
          if (!deckCopied) {
            nextDeck = [...nextDeck];
            deckCopied = true;
          }
          nextDeck.push(heroId);
        }
      } else {
        nextOwned[heroId] = {
          ...existing,
          copies: existing.copies + n,
        };
      }
    }
  }

  if (bundle.gearItems && bundle.gearItems.length > 0) {
    const existingUids = new Set(nextGear.map((g) => g.uid));
    const merged = [...nextGear];
    for (const g of bundle.gearItems) {
      if (existingUids.has(g.uid)) continue;
      if (merged.length < MAX_GEAR_INVENTORY) {
        merged.push(g);
        existingUids.add(g.uid);
      } else {
        overflowGearGold += getGearDismantleGold(g);
      }
    }
    nextGear = merged;
  }

  const nextState: GameState = {
    ...state,
    gold: state.gold + (bundle.gold || 0) + overflowGearGold,
    exp: state.exp + (bundle.exp || 0),
    diamonds: state.diamonds + (bundle.dia || 0),
    cashWon: (state.cashWon || 0) + (bundle.cashWon || 0),
    soulStones: (state.soulStones || 0) + (bundle.soulStones || 0),
    pollDice: state.pollDice + (bundle.dice || 0),
    partyPointsEarned: state.partyPointsEarned + (bundle.partyPoints || 0),
    ingredients: nextIngredients,
    ownedHeroes: nextOwned,
    deck: nextDeck,
    gearInventory: nextGear,
  };

  return { nextState, acquiredNewHeroes };
}

export function formatRewardSummary(bundle: RewardBundle): string {
  const parts: string[] = [];
  if (bundle.gold && bundle.gold > 0) parts.push(`세비 +${formatNum(bundle.gold)}`);
  if (bundle.exp && bundle.exp > 0) parts.push(`지지율 +${formatNum(bundle.exp)}`);
  if (bundle.dia && bundle.dia > 0) parts.push(`특활비 +${formatNum(bundle.dia)}`);
  if (bundle.cashWon && bundle.cashWon > 0) parts.push(`후원금 +₩${bundle.cashWon.toLocaleString()}`);
  if (bundle.soulStones && bundle.soulStones > 0) parts.push(`공천인장 +${bundle.soulStones}`);
  if (bundle.dice && bundle.dice > 0) parts.push(`주사위 +${bundle.dice}`);
  if (bundle.partyPoints && bundle.partyPoints > 0) parts.push(`당원P +${bundle.partyPoints}`);
  if (bundle.ingredients) {
    for (const [id, n] of Object.entries(bundle.ingredients) as Array<[IngredientId, number]>) {
      if (n && n > 0) {
        parts.push(`${INGREDIENT_META[id]?.name || id} +${n}`);
      }
    }
  }
  if (bundle.heroCopies) {
    for (const item of bundle.heroCopies) {
      const name = CHARACTER_MAP[item.heroId]?.name || item.heroId;
      parts.push(`${name} 조각 +${item.n}`);
    }
  }
  if (bundle.gearItems && bundle.gearItems.length > 0) {
    parts.push(`장착품 +${bundle.gearItems.length}`);
  }
  return parts.join(' · ');
}
