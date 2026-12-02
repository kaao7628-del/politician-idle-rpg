import { CHARACTER_MAP } from '../data/characters';
import type {
  GearItem,
  IngredientId,
  OwnedHero,
  Rarity,
  RewardBundle,
  TownBuildingId,
  TownDecoId,
  TownState,
} from '../types/game';
import { rollGearItem } from './gear';

/**
 * Yeouido Plaza Town Management, Production & Decoration System (v1.6.0).
 * Turns Yeouido Plaza into a real Cookie-Run-Kingdom-inspired town management loop:
 * - 4 upgradeable buildings (Lv.1~10) producing Ingredients, EXP/Dice, Gold/Diamonds, and Satire Gear
 * - Hero Worker assignment (+15% ~ +60% production speed by rarity, hero works visibly on diorama)
 * - 6 purchasable & placeable decorations granting permanent account stat & production bonuses
 */

export const TOWN_BUILDING_MAX_LEVEL = 10;
export const TOWN_MAX_ACCUM_HOURS = 12;

export interface TownBuildingDef {
  id: TownBuildingId;
  name: string;
  shortName: string;
  tagline: string;
  outputLabel: string;
  /** Position on the Yeouido Plaza diorama (percentage) */
  posX: number;
  posY: number;
  baseUpgradeGold: number;
  /** Minimum minutes before harvest bubble appears */
  minHarvestMin: number;
  accentClass: string;
}

export const TOWN_BUILDINGS: TownBuildingDef[] = [
  {
    id: 'pocha',
    name: '여의도 국밥·붕어빵 포차',
    shortName: '국밥 포차',
    tagline: '회식 만찬용 식자재 & 세비 자동 생산',
    outputLabel: '식자재 + 세비',
    posX: 16,
    posY: 42,
    baseUpgradeGold: 4000,
    minHarvestMin: 1,
    accentClass: 'from-amber-700/90 to-amber-950/95 border-amber-400/75',
  },
  {
    id: 'studio',
    name: '국회 여론 방송국',
    shortName: '방송국',
    tagline: '생방송 유세로 지지율(EXP) & 주사위 수급',
    outputLabel: '지지율 + 주사위',
    posX: 39,
    posY: 38,
    baseUpgradeGold: 6000,
    minHarvestMin: 1,
    accentClass: 'from-sky-700/90 to-sky-950/95 border-sky-400/75',
  },
  {
    id: 'hq',
    name: '중앙당 후원회관',
    shortName: '후원회관',
    tagline: '당비·후원금으로 세비 & 특활비 자동 적립',
    outputLabel: '세비 + 특활비',
    posX: 62,
    posY: 38,
    baseUpgradeGold: 8000,
    minHarvestMin: 1,
    accentClass: 'from-gold-700/90 to-ink-950/95 border-gold-400/80',
  },
  {
    id: 'atelier',
    name: '여의도 의상·장비 공방',
    shortName: '장비 공방',
    tagline: '방탄조끼·대포폰·황금의사봉 장비 자동 제작',
    outputLabel: '장착품 + 세비',
    posX: 84,
    posY: 42,
    baseUpgradeGold: 10000,
    minHarvestMin: 3,
    accentClass: 'from-patina-700/90 to-patina-950/95 border-patina-400/75',
  },
];

export const TOWN_BUILDING_MAP: Record<TownBuildingId, TownBuildingDef> = Object.fromEntries(
  TOWN_BUILDINGS.map((b) => [b.id, b])
) as Record<TownBuildingId, TownBuildingDef>;

export interface TownDecoDef {
  id: TownDecoId;
  name: string;
  desc: string;
  costDia: number;
  bonusLabel: string;
  statType: 'ATK_PCT' | 'HP_PCT' | 'CRIT_DMG' | 'GOLD_PCT' | 'EXP_PCT' | 'TOWN_SPEED_PCT';
  statValue: number;
  /** Position on diorama when placed */
  posX: number;
  posY: number;
  banterLine: string;
}

export const TOWN_DECOS: TownDecoDef[] = [
  {
    id: 'cherry_tree',
    name: '윤중로 벚꽃 가로수',
    desc: '여의도 봄바람에 사기가 오릅니다.',
    costDia: 600,
    bonusLabel: '전원 공격력 +6%',
    statType: 'ATK_PCT',
    statValue: 6,
    posX: 9,
    posY: 57,
    banterLine: '윤중로 벚꽃 아래서 사진 한 장 찍고 가시죠!',
  },
  {
    id: 'gavel_statue',
    name: '황금 의사봉 동상',
    desc: '본회의장 강행 통과의 위엄을 상징합니다.',
    costDia: 1000,
    bonusLabel: '치명 피해 +12%',
    statType: 'CRIT_DMG',
    statValue: 12,
    posX: 50,
    posY: 55,
    banterLine: '황금 의사봉 앞에서 맹세합니다, 법안 통과!',
  },
  {
    id: 'fountain',
    name: '국회 민심 분수대',
    desc: '시원한 물줄기가 의원들의 맷집을 키워줍니다.',
    costDia: 900,
    bonusLabel: '전원 체력 +8%',
    statType: 'HP_PCT',
    statValue: 8,
    posX: 28,
    posY: 64,
    banterLine: '민심 분수대에 동전 던지고 재선 기원 중입니다.',
  },
  {
    id: 'poll_board',
    name: '실시간 지지율 전광판',
    desc: '여론 추이를 실시간으로 중계합니다.',
    costDia: 1200,
    bonusLabel: '세비 획득 +10%',
    statType: 'GOLD_PCT',
    statValue: 10,
    posX: 73,
    posY: 57,
    banterLine: '어? 방금 지지율 2.4%p 반등했습니다!',
  },
  {
    id: 'coffee_truck',
    name: '팬클럽 응원 커피트럭',
    desc: '아아 한 잔에 유세 텐션이 폭발합니다.',
    costDia: 1100,
    bonusLabel: '지지율(EXP) +10%',
    statType: 'EXP_PCT',
    statValue: 10,
    posX: 90,
    posY: 63,
    banterLine: '지지자분들이 보내주신 커피트럭, 감동입니다!',
  },
  {
    id: 'red_carpet',
    name: '여의도 레드카펫',
    desc: '포토라인 버프로 광장 모든 건물이 쾌속 가동됩니다.',
    costDia: 1600,
    bonusLabel: '광장 생산속도 +25%',
    statType: 'TOWN_SPEED_PCT',
    statValue: 25,
    posX: 50,
    posY: 88,
    banterLine: '레드카펫 포토라인에서는 미소가 생명이죠!',
  },
];

export const TOWN_DECO_MAP: Record<TownDecoId, TownDecoDef> = Object.fromEntries(
  TOWN_DECOS.map((d) => [d.id, d])
) as Record<TownDecoId, TownDecoDef>;

export function makeDefaultTownState(now = Date.now()): TownState {
  // Start players with 4 minutes of pre-accumulated output so they can immediately feel their first harvest!
  const seededTs = now - 4 * 60 * 1000;
  return {
    buildings: {
      pocha: { level: 1, workerHeroId: null, lastHarvestAt: seededTs },
      studio: { level: 1, workerHeroId: null, lastHarvestAt: seededTs },
      hq: { level: 1, workerHeroId: null, lastHarvestAt: seededTs },
      atelier: { level: 1, workerHeroId: null, lastHarvestAt: seededTs },
    },
    ownedDecos: [],
    placedDecos: [],
  };
}

export function normalizeTownState(raw: Partial<TownState> | undefined, now = Date.now()): TownState {
  const base = makeDefaultTownState(now);
  if (!raw || typeof raw !== 'object') return base;

  const buildings = { ...base.buildings };
  for (const def of TOWN_BUILDINGS) {
    const incoming = raw.buildings?.[def.id];
    if (incoming && typeof incoming === 'object') {
      buildings[def.id] = {
        level: Math.max(1, Math.min(TOWN_BUILDING_MAX_LEVEL, Math.floor(incoming.level || 1))),
        workerHeroId: typeof incoming.workerHeroId === 'string' ? incoming.workerHeroId : null,
        lastHarvestAt:
          typeof incoming.lastHarvestAt === 'number' && Number.isFinite(incoming.lastHarvestAt)
            ? incoming.lastHarvestAt
            : base.buildings[def.id].lastHarvestAt,
      };
    }
  }

  const validDecoIds = new Set<TownDecoId>(TOWN_DECOS.map((d) => d.id));
  const ownedDecos = Array.isArray(raw.ownedDecos)
    ? Array.from(new Set(raw.ownedDecos.filter((id): id is TownDecoId => validDecoIds.has(id as TownDecoId))))
    : [];
  const ownedSet = new Set(ownedDecos);
  const placedDecos = Array.isArray(raw.placedDecos)
    ? Array.from(new Set(raw.placedDecos.filter((id): id is TownDecoId => ownedSet.has(id as TownDecoId))))
    : [];

  return { buildings, ownedDecos, placedDecos };
}

export function getWorkerSpeedBonusPct(workerHeroId: string | null, ownedHeroes: Record<string, OwnedHero>): number {
  if (!workerHeroId || !ownedHeroes[workerHeroId]) return 0;
  const def = CHARACTER_MAP[workerHeroId];
  if (!def) return 15;
  const map: Record<Rarity, number> = {
    NORMAL: 15,
    RARE: 22,
    EPIC: 32,
    LEGEND: 45,
    MYTHIC: 55,
    TRANSCENDENT: 65,
  };
  return map[def.rarity] ?? 20;
}

export interface TownAccountBonuses {
  atkPct: number;
  hpPct: number;
  critDmgPct: number;
  goldPct: number;
  expPct: number;
  townSpeedPct: number;
}

export function computeTownBonuses(town: TownState | undefined): TownAccountBonuses {
  const out: TownAccountBonuses = {
    atkPct: 0,
    hpPct: 0,
    critDmgPct: 0,
    goldPct: 0,
    expPct: 0,
    townSpeedPct: 0,
  };
  if (!town) return out;
  for (const id of town.ownedDecos) {
    const def = TOWN_DECO_MAP[id];
    if (!def) continue;
    // Placed decorations give full 100% bonus; owned-only gives 50% passive collection bonus
    const mult = town.placedDecos.includes(id) ? 1 : 0.5;
    const val = Math.round(def.statValue * mult);
    switch (def.statType) {
      case 'ATK_PCT':
        out.atkPct += val;
        break;
      case 'HP_PCT':
        out.hpPct += val;
        break;
      case 'CRIT_DMG':
        out.critDmgPct += val;
        break;
      case 'GOLD_PCT':
        out.goldPct += val;
        break;
      case 'EXP_PCT':
        out.expPct += val;
        break;
      case 'TOWN_SPEED_PCT':
        out.townSpeedPct += val;
        break;
    }
  }
  return out;
}

export function getTownBuildingUpgradeCost(id: TownBuildingId, currentLevel: number): number {
  const def = TOWN_BUILDING_MAP[id];
  return Math.floor(def.baseUpgradeGold * Math.pow(1.65, Math.max(0, currentLevel - 1)));
}

export interface BuildingPendingHarvest {
  buildingId: TownBuildingId;
  elapsedMin: number;
  ready: boolean;
  fillRatio: number; // 0..1 toward 12h cap
  speedMult: number;
  reward: RewardBundle;
  summaryText: string;
}

const INGREDIENTS_POOL: IngredientId[] = ['soju', 'pork', 'kimbap', 'hanwoo'];

export function computeBuildingPendingHarvest(
  town: TownState,
  buildingId: TownBuildingId,
  maxStage: number,
  ownedHeroes: Record<string, OwnedHero>,
  now = Date.now(),
  rollGearNow = false
): BuildingPendingHarvest {
  const def = TOWN_BUILDING_MAP[buildingId];
  const st = town.buildings[buildingId];
  const townBonuses = computeTownBonuses(town);
  const workerPct = getWorkerSpeedBonusPct(st.workerHeroId, ownedHeroes);
  const speedMult = 1 + (workerPct + townBonuses.townSpeedPct) / 100;

  const rawElapsedMin = Math.max(0, (now - st.lastHarvestAt) / 60000);
  const cappedMin = Math.min(TOWN_MAX_ACCUM_HOURS * 60, rawElapsedMin);
  const effectiveMin = cappedMin * speedMult;
  const ready = effectiveMin >= def.minHarvestMin;
  // Gauge fills to 100% strictly at the actual 12h accumulation cap (speedMult boosts hourly yield & ready threshold)
  const fillRatio = Math.min(1, cappedMin / (TOWN_MAX_ACCUM_HOURS * 60));

  const stageScale = 1 + Math.max(0, maxStage - 1) * 0.14;
  const lvScale = 1 + (st.level - 1) * 0.35;
  const reward: RewardBundle = {};
  const parts: string[] = [];

  if (ready) {
    if (buildingId === 'pocha') {
      const gold = Math.max(150, Math.floor(140 * effectiveMin * lvScale * stageScale));
      const ingCount = Math.max(1, Math.min(15, Math.floor(effectiveMin / 4) + 1));
      const ingId = INGREDIENTS_POOL[(st.level + Math.floor(now / 60000)) % INGREDIENTS_POOL.length];
      reward.gold = gold;
      reward.ingredients = { [ingId]: ingCount };
      parts.push(`식자재 +${ingCount}`);
      parts.push(`세비 +${gold.toLocaleString()}`);
    } else if (buildingId === 'studio') {
      const exp = Math.max(120, Math.floor(110 * effectiveMin * lvScale * stageScale));
      const dice = Math.min(6, Math.floor(effectiveMin / 20) + (effectiveMin >= 3 ? 1 : 0));
      reward.exp = exp;
      if (dice > 0) reward.dice = dice;
      parts.push(`지지율 +${exp.toLocaleString()}`);
      if (dice > 0) parts.push(`주사위 +${dice}`);
    } else if (buildingId === 'hq') {
      const gold = Math.max(250, Math.floor(220 * effectiveMin * lvScale * stageScale));
      const dia = Math.max(25, Math.min(900, Math.floor(6 * effectiveMin * (1 + (st.level - 1) * 0.2))));
      reward.gold = gold;
      reward.dia = dia;
      parts.push(`특활비 +${dia.toLocaleString()}`);
      parts.push(`세비 +${gold.toLocaleString()}`);
    } else if (buildingId === 'atelier') {
      const gold = Math.max(120, Math.floor(100 * effectiveMin * lvScale * stageScale));
      const gearCount = Math.max(1, Math.min(4, Math.floor(effectiveMin / 30) + 1));
      reward.gold = gold;
      if (rollGearNow) {
        const items: GearItem[] = [];
        for (let i = 0; i < gearCount; i++) {
          items.push(rollGearItem({ stage: Math.max(1, maxStage + st.level * 5) }));
        }
        reward.gearItems = items;
      }
      parts.push(`장착품 ×${gearCount}`);
      parts.push(`세비 +${gold.toLocaleString()}`);
    }
  }

  return {
    buildingId,
    elapsedMin: cappedMin,
    ready,
    fillRatio,
    speedMult,
    reward,
    summaryText: ready ? parts.join(' · ') : `${Math.ceil(def.minHarvestMin - cappedMin)}분 후 수확`,
  };
}

export function countReadyTownBuildings(
  town: TownState | undefined,
  maxStage: number,
  ownedHeroes: Record<string, OwnedHero>,
  now = Date.now()
): number {
  if (!town) return 0;
  let count = 0;
  for (const def of TOWN_BUILDINGS) {
    if (computeBuildingPendingHarvest(town, def.id, maxStage, ownedHeroes, now, false).ready) {
      count += 1;
    }
  }
  return count;
}
