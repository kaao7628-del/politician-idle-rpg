import {
  GEAR_RARITY_META,
  GEAR_RARITY_ORDER,
  GEAR_SET_MAP,
  GEAR_SETS,
  GEAR_SLOTS,
  GEAR_STAT_META,
  GearSetBonusEffect,
} from '../data/gear';
import {
  GearItem,
  GearRarity,
  GearSetId,
  GearSlot,
  GearStatType,
  Role,
} from '../types/game';

export const MAX_GEAR_LEVEL = 12;
export const MAX_GEAR_INVENTORY = 300;
export const GEAR_CRAFT_SINGLE_DIA = 300;
export const GEAR_CRAFT_FIVE_DIA = 1200;

export interface ActiveGearSetSummary {
  setId: GearSetId;
  count: number;
  tier: 2 | 4;
  desc: string;
}

export interface HeroGearBonuses {
  atkPct: number;
  hpPct: number;
  defPct: number;
  dmgReducePct: number;
  critRatePct: number;
  critDmgPct: number;
  cdrPct: number;
  aspdPct: number;
  skillDmgPct: number;
  finalDmgPct: number;
  goldPct: number;
  activeSets: ActiveGearSetSummary[];
}

export function makeEmptyGearBonuses(): HeroGearBonuses {
  return {
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    dmgReducePct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    cdrPct: 0,
    aspdPct: 0,
    skillDmgPct: 0,
    finalDmgPct: 0,
    goldPct: 0,
    activeSets: [],
  };
}

/**
 * Enhancement multiplier (+0..+12) with Cookie-Run-style +6 / +9 / +12 milestone jumps.
 */
export function getGearLevelMult(level: number): number {
  const lv = Math.max(0, Math.min(MAX_GEAR_LEVEL, Math.floor(level)));
  const linear = 1 + lv * 0.18;
  const milestone = lv >= 12 ? 1.28 : lv >= 9 ? 1.16 : lv >= 6 ? 1.08 : 1.0;
  return linear * milestone;
}

export function getGearEffectiveStats(item: GearItem): {
  mainValue: number;
  subValue: number;
} {
  const lv = Math.max(0, Math.min(MAX_GEAR_LEVEL, Math.floor(item.level || 0)));
  const mainMult = getGearLevelMult(lv);
  const subMult = 1 + lv * 0.12 + (lv >= 12 ? 0.35 : lv >= 9 ? 0.2 : lv >= 6 ? 0.1 : 0);
  return {
    mainValue: Math.round(item.mainBase * mainMult * 10) / 10,
    subValue: Math.round(item.subBase * subMult * 10) / 10,
  };
}

export function getGearEnhanceCost(item: GearItem): number {
  const lv = Math.max(0, Math.floor(item.level || 0));
  if (lv >= MAX_GEAR_LEVEL) return 0;
  const meta = GEAR_RARITY_META[item.rarity] ?? GEAR_RARITY_META.RARE;
  return Math.floor(meta.baseEnhanceGold * Math.pow(1.42, lv));
}

/**
 * Computes exact total gold cost for up to `times` consecutive enhancements (P1-4 polish).
 */
export function getBulkGearEnhanceCost(
  item: GearItem,
  times: number,
  availableGold: number
): { steps: number; cost: number } {
  const startLv = Math.max(0, Math.floor(item.level || 0));
  if (startLv >= MAX_GEAR_LEVEL) return { steps: 0, cost: 0 };
  let lv = startLv;
  let totalCost = 0;
  let steps = 0;
  for (let i = 0; i < times && lv < MAX_GEAR_LEVEL; i++) {
    const c = getGearEnhanceCost({ ...item, level: lv });
    if (availableGold < totalCost + c) break;
    totalCost += c;
    lv += 1;
    steps += 1;
  }
  if (steps === 0) {
    // Preview full cost of `times` levels (clamped to MAX_GEAR_LEVEL) so button always displays a clear cost tag
    let previewCost = 0;
    let previewSteps = 0;
    for (let i = 0; i < times && startLv + i < MAX_GEAR_LEVEL; i++) {
      previewCost += getGearEnhanceCost({ ...item, level: startLv + i });
      previewSteps += 1;
    }
    return { steps: 0, cost: previewCost || getGearEnhanceCost(item) };
  }
  return { steps, cost: totalCost };
}

export function getGearDismantleGold(item: GearItem): number {
  const meta = GEAR_RARITY_META[item.rarity] ?? GEAR_RARITY_META.RARE;
  return Math.floor(meta.dismantleGold * (1 + (item.level || 0) * 0.35));
}

export function getGearItemName(item: GearItem): string {
  const setDef = GEAR_SET_MAP[item.setId];
  return setDef?.slotNames[item.slot] || '여의도 장착품';
}

export function formatGearStatText(stat: GearStatType, value: number): string {
  const meta = GEAR_STAT_META[stat];
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return `${meta.short} +${rounded}${meta.suffix}`;
}

export function getGearScore(item: GearItem, preferredSets?: GearSetId[]): number {
  const meta = GEAR_RARITY_META[item.rarity] ?? GEAR_RARITY_META.RARE;
  const lvBonus = 1 + (item.level || 0) * 0.18;
  const setPrefMult =
    preferredSets && preferredSets.length > 0
      ? preferredSets[0] === item.setId
        ? 1.38
        : preferredSets.includes(item.setId)
          ? 1.18
          : 1.0
      : 1.0;
  return meta.scoreBase * lvBonus * setPrefMult;
}

function addStatToBonuses(acc: HeroGearBonuses, stat: GearStatType, value: number) {
  switch (stat) {
    case 'ATK_PCT':
      acc.atkPct += value;
      break;
    case 'HP_PCT':
      acc.hpPct += value;
      break;
    case 'DEF_PCT':
      acc.defPct += value;
      break;
    case 'DMG_REDUCE':
      acc.dmgReducePct += value;
      break;
    case 'CRIT_RATE':
      acc.critRatePct += value;
      break;
    case 'CRIT_DMG':
      acc.critDmgPct += value;
      break;
    case 'CDR_PCT':
      acc.cdrPct += value;
      break;
    case 'ASPD_PCT':
      acc.aspdPct += value;
      break;
    case 'SKILL_DMG':
      acc.skillDmgPct += value;
      break;
    case 'GOLD_PCT':
      acc.goldPct += value;
      break;
  }
}

function addSetEffectToBonuses(acc: HeroGearBonuses, eff: GearSetBonusEffect) {
  if (eff.atkPct) acc.atkPct += eff.atkPct;
  if (eff.hpPct) acc.hpPct += eff.hpPct;
  if (eff.defPct) acc.defPct += eff.defPct;
  if (eff.dmgReducePct) acc.dmgReducePct += eff.dmgReducePct;
  if (eff.critRatePct) acc.critRatePct += eff.critRatePct;
  if (eff.critDmgPct) acc.critDmgPct += eff.critDmgPct;
  if (eff.cdrPct) acc.cdrPct += eff.cdrPct;
  if (eff.aspdPct) acc.aspdPct += eff.aspdPct;
  if (eff.skillDmgPct) acc.skillDmgPct += eff.skillDmgPct;
  if (eff.finalDmgPct) acc.finalDmgPct += eff.finalDmgPct;
  if (eff.goldPct) acc.goldPct += eff.goldPct;
}

export function getHeroEquippedGear(
  heroId: string,
  inventory: GearItem[] = []
): Partial<Record<GearSlot, GearItem>> {
  const out: Partial<Record<GearSlot, GearItem>> = {};
  for (const item of inventory) {
    if (item.equippedHeroId === heroId && !out[item.slot]) {
      out[item.slot] = item;
    }
  }
  return out;
}

export function computeHeroGearBonuses(
  heroId: string,
  inventory: GearItem[] = []
): HeroGearBonuses {
  const acc = makeEmptyGearBonuses();
  if (!inventory || inventory.length === 0) return acc;

  const equippedMap = getHeroEquippedGear(heroId, inventory);
  const equippedList = Object.values(equippedMap).filter((g): g is GearItem => Boolean(g));
  if (equippedList.length === 0) return acc;

  const setCounts = new Map<GearSetId, number>();
  for (const item of equippedList) {
    const { mainValue, subValue } = getGearEffectiveStats(item);
    addStatToBonuses(acc, item.mainStat, mainValue);
    addStatToBonuses(acc, item.subStat, subValue);
    setCounts.set(item.setId, (setCounts.get(item.setId) || 0) + 1);
  }

  for (const [setId, count] of setCounts.entries()) {
    const def = GEAR_SET_MAP[setId];
    if (!def) continue;
    if (count >= 4) {
      // 4-set supersedes 2-set with stronger total bonus
      addSetEffectToBonuses(acc, def.fourSetBonus);
      acc.activeSets.push({ setId, count, tier: 4, desc: def.fourSetDesc });
    } else if (count >= 2) {
      addSetEffectToBonuses(acc, def.twoSetBonus);
      acc.activeSets.push({ setId, count, tier: 2, desc: def.twoSetDesc });
    }
  }

  // Clamp damage reduction from gear reasonably so heroes can never become 100% immune from gear alone
  acc.dmgReducePct = Math.min(45, acc.dmgReducePct);
  return acc;
}

export function computeDeckGearGoldPct(
  deck: string[],
  inventory: GearItem[] = []
): number {
  if (!inventory || inventory.length === 0 || deck.length === 0) return 0;
  let total = 0;
  for (const heroId of deck) {
    total += computeHeroGearBonuses(heroId, inventory).goldPct;
  }
  return Math.round(total * 10) / 10;
}

let gearUidSeq = 1;

function makeGearUid(rng: () => number): string {
  const r = Math.floor(rng() * 1e9).toString(36);
  const seq = (gearUidSeq++).toString(36);
  return `g_${Date.now().toString(36)}_${seq}_${r}`;
}

export function rollGearRarity(
  stage: number,
  guaranteedMinRarity?: GearRarity,
  rng: () => number = Math.random
): GearRarity {
  const s = Math.max(1, stage);
  // Mythic unlocks meaningfully around St.25+, Legend around St.10+
  const mythicChance = s >= 45 ? 0.14 : s >= 25 ? 0.08 : s >= 12 ? 0.03 : 0.01;
  const legendChance = s >= 30 ? 0.34 : s >= 15 ? 0.24 : s >= 6 ? 0.14 : 0.06;
  const epicChance = s >= 20 ? 0.42 : 0.38;

  const r = rng();
  let rolled: GearRarity;
  if (r < mythicChance) rolled = 'MYTHIC';
  else if (r < mythicChance + legendChance) rolled = 'LEGEND';
  else if (r < mythicChance + legendChance + epicChance) rolled = 'EPIC';
  else rolled = 'RARE';

  if (guaranteedMinRarity) {
    if (GEAR_RARITY_ORDER.indexOf(rolled) < GEAR_RARITY_ORDER.indexOf(guaranteedMinRarity)) {
      return guaranteedMinRarity;
    }
  }
  return rolled;
}

export function rollGearItem(options?: {
  stage?: number;
  setPool?: GearSetId[];
  slot?: GearSlot;
  rarity?: GearRarity;
  minRarity?: GearRarity;
  rng?: () => number;
}): GearItem {
  const rng = options?.rng ?? Math.random;
  const stage = options?.stage ?? 1;
  const pool =
    options?.setPool && options.setPool.length > 0
      ? options.setPool
      : GEAR_SETS.map((s) => s.id);
  const setId = pool[Math.floor(rng() * pool.length)] || 'golden_gavel';
  const setDef = GEAR_SET_MAP[setId];
  const slot = options?.slot ?? GEAR_SLOTS[Math.floor(rng() * GEAR_SLOTS.length)];
  const rarity = options?.rarity ?? rollGearRarity(stage, options?.minRarity, rng);
  const rMult = GEAR_RARITY_META[rarity].statMult;

  const mainStat = setDef.primaryStat;
  const subCandidates = setDef.subStatPool.filter((st) => st !== mainStat);
  const subStat =
    subCandidates.length > 0
      ? subCandidates[Math.floor(rng() * subCandidates.length)]
      : 'ATK_PCT';

  const jitterMain = 0.92 + rng() * 0.16;
  const jitterSub = 0.9 + rng() * 0.2;
  const mainBase =
    Math.round(GEAR_STAT_META[mainStat].baseVal * rMult * jitterMain * 10) / 10;
  const subBase =
    Math.round(GEAR_STAT_META[subStat].subBaseVal * rMult * jitterSub * 10) / 10;

  return {
    uid: makeGearUid(rng),
    setId,
    slot,
    rarity,
    level: 0,
    mainStat,
    mainBase,
    subStat,
    subBase,
    equippedHeroId: null,
  };
}

/**
 * Starter 4-piece satire gear kit granted to fresh/migrated accounts so players can
 * immediately experience 2-set/4-set bonuses and +0~+12 enhancement from Day 1.
 */
export function createStarterGearKit(): GearItem[] {
  const makeFixed = (
    uid: string,
    setId: GearSetId,
    slot: GearSlot,
    rarity: GearRarity,
    subStat: GearStatType
  ): GearItem => {
    const setDef = GEAR_SET_MAP[setId];
    const rMult = GEAR_RARITY_META[rarity].statMult;
    const mainStat = setDef.primaryStat;
    return {
      uid,
      setId,
      slot,
      rarity,
      level: 0,
      mainStat,
      mainBase: Math.round(GEAR_STAT_META[mainStat].baseVal * rMult * 10) / 10,
      subStat,
      subBase: Math.round(GEAR_STAT_META[subStat].subBaseVal * rMult * 10) / 10,
      equippedHeroId: null,
    };
  };

  return [
    makeFixed('starter_gavel_weapon', 'golden_gavel', 'WEAPON', 'EPIC', 'CRIT_DMG'),
    makeFixed('starter_gavel_head', 'golden_gavel', 'HEAD', 'EPIC', 'SKILL_DMG'),
    makeFixed('starter_vest_outfit', 'bulletproof_vest', 'OUTFIT', 'EPIC', 'DMG_REDUCE'),
    makeFixed('starter_vest_acc', 'bulletproof_vest', 'ACCESSORY', 'RARE', 'DEF_PCT'),
  ];
}

export function getPreferredSetsForRole(role: Role): GearSetId[] {
  switch (role) {
    case 'TANK':
      return ['bulletproof_vest', 'burner_phone', 'golden_gavel'];
    case 'SUPPORT':
      return ['burner_phone', 'golden_corp_card_gear', 'bulletproof_vest'];
    case 'RANGED':
      return ['hearing_mic', 'golden_gavel', 'golden_corp_card_gear'];
    case 'MELEE':
    default:
      return ['golden_gavel', 'hearing_mic', 'bulletproof_vest'];
  }
}

/**
 * Plans optimal 4-slot equipment assignment for a hero, preferring 4-set or 2+2 set synergies
 * from unequipped inventory + items already equipped on this hero.
 */
export function planAutoEquipGear(
  heroId: string,
  role: Role,
  inventory: GearItem[]
): GearItem[] {
  const available = inventory.filter(
    (g) => !g.equippedHeroId || g.equippedHeroId === heroId
  );
  if (available.length === 0) return [];

  const preferred = getPreferredSetsForRole(role);
  const bySlot = new Map<GearSlot, GearItem[]>();
  for (const slot of GEAR_SLOTS) {
    const list = available
      .filter((g) => g.slot === slot)
      .sort((a, b) => getGearScore(b, preferred) - getGearScore(a, preferred));
    if (list.length > 0) bySlot.set(slot, list);
  }

  // Try each set as a 4-set candidate, plus greedy best-per-slot with 2-set bonus check
  let bestPicks: GearItem[] = [];
  let bestTotalScore = -1;

  const evaluateCombo = (picks: GearItem[]): number => {
    let score = picks.reduce((s, item) => s + getGearScore(item, preferred), 0);
    const counts = new Map<GearSetId, number>();
    for (const p of picks) counts.set(p.setId, (counts.get(p.setId) || 0) + 1);
    for (const [setId, cnt] of counts.entries()) {
      const prefBoost = preferred[0] === setId ? 1.3 : preferred.includes(setId) ? 1.15 : 1.0;
      if (cnt >= 4) score += 480 * prefBoost;
      else if (cnt >= 2) score += 190 * prefBoost;
    }
    return score;
  };

  // Candidate 0: greedy top item per slot
  const greedy: GearItem[] = [];
  for (const slot of GEAR_SLOTS) {
    const top = bySlot.get(slot)?.[0];
    if (top) greedy.push(top);
  }
  bestPicks = greedy;
  bestTotalScore = evaluateCombo(greedy);

  // Candidates 1..5: force each set wherever available to complete 4-set / 2+2 sets
  for (const setDef of GEAR_SETS) {
    const picks: GearItem[] = [];
    for (const slot of GEAR_SLOTS) {
      const list = bySlot.get(slot);
      if (!list || list.length === 0) continue;
      const matching = list.find((g) => g.setId === setDef.id);
      picks.push(matching || list[0]);
    }
    const sc = evaluateCombo(picks);
    if (sc > bestTotalScore) {
      bestTotalScore = sc;
      bestPicks = picks;
    }
  }

  return bestPicks;
}

export function normalizeGearInventory(raw: unknown): GearItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: GearItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const g = item as Partial<GearItem>;
    if (
      typeof g.uid !== 'string' ||
      seen.has(g.uid) ||
      !g.setId ||
      !GEAR_SET_MAP[g.setId] ||
      !g.slot ||
      !GEAR_SLOTS.includes(g.slot) ||
      !g.rarity ||
      !GEAR_RARITY_META[g.rarity]
    ) {
      continue;
    }
    seen.add(g.uid);
    const setDef = GEAR_SET_MAP[g.setId];
    const mainStat = g.mainStat && GEAR_STAT_META[g.mainStat] ? g.mainStat : setDef.primaryStat;
    const subStat = g.subStat && GEAR_STAT_META[g.subStat] ? g.subStat : setDef.subStatPool[0];
    const rMult = GEAR_RARITY_META[g.rarity].statMult;
    out.push({
      uid: g.uid,
      setId: g.setId,
      slot: g.slot,
      rarity: g.rarity,
      level: Math.max(0, Math.min(MAX_GEAR_LEVEL, Math.floor(g.level || 0))),
      mainStat,
      mainBase:
        typeof g.mainBase === 'number' && g.mainBase > 0
          ? g.mainBase
          : Math.round(GEAR_STAT_META[mainStat].baseVal * rMult * 10) / 10,
      subStat,
      subBase:
        typeof g.subBase === 'number' && g.subBase > 0
          ? g.subBase
          : Math.round(GEAR_STAT_META[subStat].subBaseVal * rMult * 10) / 10,
      equippedHeroId: typeof g.equippedHeroId === 'string' ? g.equippedHeroId : null,
    });
  }
  return out.slice(0, MAX_GEAR_INVENTORY);
}
