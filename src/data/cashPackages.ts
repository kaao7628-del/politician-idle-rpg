import { IngredientId, Rarity } from '../types/game';

/** Daily virtual cash stipend automatically granted every calendar day on login (₩150,000). */
export const DAILY_CASH_STIPEND_WON = 150_000;

/** Daily free emergency special-activity-fund subsidy limit (replaces broken infinite 100k button). */
export const DAILY_SPECIAL_FUND_LIMIT = 3;

export function getDailySpecialFundAmount(maxStage: number): number {
  return 600 + Math.min(900, Math.max(0, maxStage - 1) * 30);
}

/** 1~5 노란별 -> 6~10 붉은별 -> 11~15 달(🌙) 등급 각성 */
export const MAX_HERO_STARS = 15;

/** 유물 최대 강화 레벨 (Lv.1 ~ Lv.999 엔드게임 파밍) */
export const MAX_RELIC_LEVEL = 999;

export type PackageLimitType = 'PERMANENT' | 'MONTHLY' | 'DAILY' | 'ACCOUNT' | 'UNLIMITED';

export interface PackageUnlockReq {
  minSummonLevel?: number;
  minMaxStage?: number;
}

export interface CashPackageDef {
  id: string;
  name: string;
  subtitle: string;
  badgeText: string;
  tone: 'gold' | 'patina' | 'danger';
  priceWon: number;
  limitType: PackageLimitType;
  maxPurchases?: number;
  /** Progression gate preventing Day-1 bypass of Summon Level ceilings (Lv.8 Mythic / Lv.12 Transcendent) */
  unlockReq?: PackageUnlockReq;
  /** Immediate currencies & items granted on purchase */
  grantDia?: number;
  grantDice?: number;
  grantPartyPoints?: number;
  grantSoulStones?: number;
  grantIngredients?: Partial<Record<IngredientId, number>>;
  /** Optional probability (0..1) of triggering a 1.5x jackpot bonus on purchase */
  luckyJackpotChance?: number;
  guaranteedRarity?: 'LEGEND' | 'MYTHIC' | 'TRANSCENDENT';
  /** Permanent passive description lines */
  perks: string[];
}

export function checkPackageUnlock(
  pkg: CashPackageDef,
  progress: { summonLevel: number; maxStage: number }
): { unlocked: boolean; reason?: string } {
  const req = pkg.unlockReq;
  if (!req) return { unlocked: true };
  const missing: string[] = [];
  if (req.minSummonLevel && progress.summonLevel < req.minSummonLevel) {
    missing.push(`소환 Lv.${req.minSummonLevel} (현재 Lv.${progress.summonLevel})`);
  }
  if (req.minMaxStage && progress.maxStage < req.minMaxStage) {
    missing.push(`스테이지 ${req.minMaxStage} (현재 ${progress.maxStage})`);
  }
  if (missing.length > 0) {
    return { unlocked: false, reason: `해금 조건: ${missing.join(' · ')}` };
  }
  return { unlocked: true };
}

/**
 * Seven Knights Idle Adventure (세나키) authentic Cash Package Shop!
 * Priced in virtual political donation cash (₩), replenished by +₩150,000 every day on login.
 */
export const CASH_PACKAGES: CashPackageDef[] = [
  {
    id: 'pkg_ad_remove_vip',
    name: '광고제거 · 3배속 영구 패스',
    subtitle: '쾌적한 본회의 고속 진행 필수 패스',
    badgeText: '영구 패스',
    tone: 'patina',
    priceWon: 19_000,
    limitType: 'PERMANENT',
    maxPurchases: 1,
    grantDia: 1_500,
    perks: [
      '전투 3배속 영구 해금 & 자동 FEVER 발동',
      '세비 · 지지율 획득량 영구 +50%',
      '구매 즉시 특활비 +1,500 지급',
    ],
  },
  {
    id: 'pkg_auto_hunt_master',
    name: '24시간 자동 사냥 마스터 패스',
    subtitle: '잠든 사이에도 지역구 표심 풀가동',
    badgeText: '자동사냥',
    tone: 'patina',
    priceWon: 29_000,
    limitType: 'PERMANENT',
    maxPurchases: 1,
    grantDia: 2_000,
    perks: [
      '오프라인 방치 최대 시간 +12시간 (최대 24시간)',
      '전투 및 방치 세비 · 지지율 획득 ×1.5배 증폭',
      '아군 전원 궁극기 쿨타임 영구 -10%',
      '구매 즉시 특활비 +2,000 지급',
    ],
  },
  {
    id: 'pkg_dmg_12x',
    name: '초선 사이다 데미지 ×1.2배 팩',
    subtitle: '곱연산 최종 피해 1.2배 영구 각인 (스테이지 5 해금)',
    badgeText: 'DMG ×1.2',
    tone: 'gold',
    priceWon: 49_000,
    limitType: 'PERMANENT',
    maxPurchases: 1,
    unlockReq: { minMaxStage: 5 },
    grantDia: 3_000,
    perks: [
      '아군 전원 최종 피해량 영구 ×1.2배 (+20%)',
      '아군 전원 공격 속도 영구 +15%',
      '구매 즉시 특활비 +3,000 지급',
    ],
  },
  {
    id: 'pkg_dmg_20x',
    name: '본회의장 학살자 데미지 ×2.0배 패스',
    subtitle: '세나키식 최상위 딜뻥 영구 패스 (스테이지 20 해금 · 1.2배와 중첩!)',
    badgeText: 'DMG ×2.0',
    tone: 'danger',
    priceWon: 199_000,
    limitType: 'PERMANENT',
    maxPurchases: 1,
    unlockReq: { minMaxStage: 20 },
    grantDia: 6_000,
    perks: [
      '아군 전원 최종 피해량 영구 ×2.0배 (+100%)',
      '보스 · 월드보스 대상 추가 피해 +35%',
      '구매 즉시 특활비 +6,000 지급',
    ],
  },
  {
    id: 'pkg_monthly_pass',
    name: '공천 하이패스 30일 월정액',
    subtitle: '매일 자정 특활비 · 주사위 자동 우편 보급',
    badgeText: '30일 정액',
    tone: 'gold',
    priceWon: 33_000,
    limitType: 'MONTHLY',
    grantDia: 2_500,
    grantDice: 6,
    perks: [
      '구매 즉시 특활비 +2,500 · 주사위 +6 지급',
      '30일간 매일 접속 시 특활비 +1,500 · 주사위 +3 자동 지급',
    ],
  },
  {
    id: 'pkg_mythic_starter',
    name: '신화 공천 스타터 패키지',
    subtitle: '소환 Lv.8 & 스테이지 15 해금 · 신화 21인 확정 영입',
    badgeText: '계정 3회',
    tone: 'gold',
    priceWon: 180_000,
    limitType: 'ACCOUNT',
    maxPurchases: 3,
    unlockReq: { minSummonLevel: 8, minMaxStage: 15 },
    grantDia: 5_000,
    grantDice: 10,
    grantIngredients: { hanwoo: 2 },
    guaranteedRarity: 'MYTHIC',
    perks: [
      '신화 등급 영웅 21인 중 1명 즉시 확정 영입 (소환 Lv.8 천장 준수)',
      '특활비 +5,000 · 여론조사 주사위 +10',
      '특등급 한우 회식 재료 +2개',
    ],
  },
  {
    id: 'pkg_transcendent_emperor',
    name: '여의도 초월 황제 트럭 패키지',
    subtitle: '6일 후원금 적금 목표! 소환 Lv.12 & 스테이지 35 해금 · 초월 5인방 확정',
    badgeText: '일일 1회',
    tone: 'danger',
    priceWon: 900_000,
    limitType: 'DAILY',
    maxPurchases: 1,
    unlockReq: { minSummonLevel: 12, minMaxStage: 35 },
    grantDia: 12_000,
    grantDice: 20,
    grantPartyPoints: 3,
    grantIngredients: { hanwoo: 3 },
    guaranteedRarity: 'TRANSCENDENT',
    perks: [
      '초월 5인방(세종·박정희·노무현·이순신·신창섭) 중 1명 확정 강림!',
      '특활비 +12,000 · 여론조사 주사위 +20',
      '당헌 포인트 +3 · 특등급 한우 +3개',
    ],
  },
  {
    id: 'pkg_daily_lucky_treasury',
    name: '일일 국고 탕진 럭키박스',
    subtitle: '매일 일당으로 즐기는 공천 인장·주사위 보급 (25% 확률 대박 ×1.5배!)',
    badgeText: '일일 1회 · 럭키',
    tone: 'patina',
    priceWon: 100_000,
    limitType: 'DAILY',
    maxPurchases: 1,
    grantDia: 3_200,
    grantDice: 8,
    grantSoulStones: 25,
    grantIngredients: { hanwoo: 1 },
    luckyJackpotChance: 0.25,
    perks: [
      '특활비 +3,200 · 여론조사 주사위 +8 · 공천 인장 +25 · 한우 +1',
      '구매 시 25% 확률로 「국고 대박」 발동 → 모든 지급량 ×1.5배!',
    ],
  },
  {
    id: 'pkg_daily_growth_supply',
    name: '일일 여의도 전력 보급 트럭',
    subtitle: '중·후반 일일 후원금 풀소모용 고효율 성장·인장 패키지 (스테이지 10 해금)',
    badgeText: '일일 1회',
    tone: 'gold',
    priceWon: 150_000,
    limitType: 'DAILY',
    maxPurchases: 1,
    unlockReq: { minMaxStage: 10 },
    grantDia: 4_500,
    grantDice: 12,
    grantSoulStones: 45,
    grantPartyPoints: 1,
    grantIngredients: { hanwoo: 2 },
    perks: [
      '특활비 +4,500 · 주사위 +12 · 공천 인장 +45 · 당헌 포인트 +1',
      '특등급 한우 +2개 (초월 트럭 적금과 매일 전략 선택!)',
    ],
  },
  {
    id: 'pkg_dia_pouch',
    name: '일일 특활비 충전 서류가방',
    subtitle: '일일 후원금으로 매일 1회 알뜰 교환 (인플레 방지 1일 1회 제한)',
    badgeText: '일일 1회',
    tone: 'gold',
    priceWon: 30_000,
    limitType: 'DAILY',
    maxPurchases: 1,
    grantDia: 2_500,
    grantDice: 4,
    perks: ['특활비 +2,500 · 여론조사 주사위 +4 즉시 지급 (일일 1회)'],
  },
];

export const CASH_PACKAGE_MAP: Record<string, CashPackageDef> = Object.fromEntries(
  CASH_PACKAGES.map((p) => [p.id, p])
);

/** Minimum star rank (★10 붉은별 5개 = 140카피) to freely salvage excess shards into SoulStones */
export const MIN_SALVAGE_STARS = 10;

/** Soul-stone yield per excess duplicate shard of a ★10+ hero */
export const SHARD_SOULSTONE_YIELD: Record<Rarity, number> = {
  NORMAL: 2,
  RARE: 4,
  EPIC: 10,
  LEGEND: 25,
  MYTHIC: 60,
  TRANSCENDENT: 150,
};

export function getBreakthroughCopyCost(curBreakthrough: number): number {
  return 6 + Math.max(0, curBreakthrough) * 3;
}

export const MAX_HERO_BREAKTHROUGH = 30;

/** Total copies still required from `curBreakthrough` to reach `+30` MAX breakthrough. */
export function getRemainingBreakthroughCopies(curBreakthrough: number): number {
  let needed = 0;
  for (let b = Math.max(0, curBreakthrough); b < MAX_HERO_BREAKTHROUGH; b++) {
    needed += getBreakthroughCopyCost(b);
  }
  return needed;
}

const HIGH_TIER_SALVAGE_PROTECTED = new Set<Rarity>(['LEGEND', 'MYTHIC', 'TRANSCENDENT']);

/**
 * Overflow shard count eligible for SoulStone salvage (v1.8.2):
 * - Manual salvage (`bulkSafe = false`, default): Any ★10+ hero's excess copies are salvageable.
 * - Bulk Salvage (`bulkSafe = true`): Automatically protects LEGEND / MYTHIC / TRANSCENDENT heroes
 *   below 🌙5 (15★) so Moon awakening shards are NEVER wiped by one-click bulk salvage, while freeing
 *   all ★10+ NORMAL/RARE/EPIC duplicates and 🌙5+ excess shards into the Shard Exchange Shop.
 */
export function getSalvageableShardCount(
  stars: number,
  _breakthrough: number | undefined,
  copies: number,
  options?: { rarity?: Rarity; bulkSafe?: boolean }
): number {
  if (copies <= 0) return 0;
  if (options?.bulkSafe && options.rarity && HIGH_TIER_SALVAGE_PROTECTED.has(options.rarity)) {
    if (stars < MAX_HERO_STARS) return 0;
  } else if (stars < MIN_SALVAGE_STARS) {
    return 0;
  }
  return copies;
}

export interface ShardShopItem {
  id: string;
  name: string;
  desc: string;
  costSoulStones: number;
  tone: 'gold' | 'patina' | 'danger';
  guaranteedRarity?: 'LEGEND' | 'MYTHIC' | 'TRANSCENDENT';
  grantDia?: number;
  grantDice?: number;
  grantIngredients?: Partial<Record<IngredientId, number>>;
}

export const SHARD_SHOP_ITEMS: ShardShopItem[] = [
  {
    id: 'shard_transcendent_box',
    name: '초월 특전 공천장',
    desc: '초월 5인방(세종대왕·박정희·노무현·이순신·신창섭) 중 1명 확정 획득',
    costSoulStones: 300,
    tone: 'danger',
    guaranteedRarity: 'TRANSCENDENT',
  },
  {
    id: 'shard_mythic_box',
    name: '신화 대선후보 영입권',
    desc: '신화 21인 중 1명 확정 획득',
    costSoulStones: 120,
    tone: 'gold',
    guaranteedRarity: 'MYTHIC',
  },
  {
    id: 'shard_legend_box',
    name: '전설 중진·밈스타 영입권',
    desc: '전설 26인 중 1명 확정 획득',
    costSoulStones: 45,
    tone: 'gold',
    guaranteedRarity: 'LEGEND',
  },
  {
    id: 'shard_dice_bundle',
    name: '여론조사 주사위 25개 묶음',
    desc: '잠재력 SSS 저격용 주사위 보급',
    costSoulStones: 30,
    tone: 'patina',
    grantDice: 25,
  },
  {
    id: 'shard_dia_bundle',
    name: '특활비 20,000 보급함',
    desc: '공천 소환 및 유물 소환용 특활비',
    costSoulStones: 35,
    tone: 'patina',
    grantDia: 20_000,
  },
  {
    id: 'shard_hanwoo_bundle',
    name: '특등급 한우 세트 (+3)',
    desc: '최상급 여의도 회식 요리 재료',
    costSoulStones: 25,
    tone: 'gold',
    grantIngredients: { hanwoo: 3 },
  },
];
