import { GearRarity, GearSetId, GearSlot, GearStatType } from '../types/game';

export interface GearSetBonusEffect {
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  dmgReducePct?: number;
  critRatePct?: number;
  critDmgPct?: number;
  cdrPct?: number;
  aspdPct?: number;
  skillDmgPct?: number;
  finalDmgPct?: number;
  goldPct?: number;
}

export interface GearSetDef {
  id: GearSetId;
  name: string;
  shortName: string;
  tagline: string;
  accentColor: string;
  badgeClass: string;
  primaryStat: GearStatType;
  subStatPool: GearStatType[];
  slotNames: Record<GearSlot, string>;
  twoSetDesc: string;
  fourSetDesc: string;
  twoSetBonus: GearSetBonusEffect;
  fourSetBonus: GearSetBonusEffect;
}

export const GEAR_SLOTS: GearSlot[] = ['HEAD', 'WEAPON', 'OUTFIT', 'ACCESSORY'];

export const GEAR_SLOT_META: Record<GearSlot, { label: string; short: string }> = {
  HEAD: { label: '모자·헤드셋', short: '모자' },
  WEAPON: { label: '전용 소품', short: '무기' },
  OUTFIT: { label: '국회 의상', short: '의상' },
  ACCESSORY: { label: '장신구·배지', short: '장신구' },
};

export const GEAR_RARITY_ORDER: GearRarity[] = ['RARE', 'EPIC', 'LEGEND', 'MYTHIC'];

export const GEAR_RARITY_META: Record<
  GearRarity,
  {
    label: string;
    statMult: number;
    baseEnhanceGold: number;
    dismantleGold: number;
    scoreBase: number;
  }
> = {
  RARE: {
    label: '레어',
    statMult: 1.0,
    baseEnhanceGold: 350,
    dismantleGold: 500,
    scoreBase: 100,
  },
  EPIC: {
    label: '에픽',
    statMult: 1.55,
    baseEnhanceGold: 850,
    dismantleGold: 1600,
    scoreBase: 220,
  },
  LEGEND: {
    label: '전설',
    statMult: 2.35,
    baseEnhanceGold: 2200,
    dismantleGold: 4800,
    scoreBase: 440,
  },
  MYTHIC: {
    label: '신화',
    statMult: 3.45,
    baseEnhanceGold: 5200,
    dismantleGold: 14000,
    scoreBase: 820,
  },
};

export const GEAR_STAT_META: Record<
  GearStatType,
  { label: string; short: string; baseVal: number; subBaseVal: number; suffix: string }
> = {
  ATK_PCT: { label: '공격력', short: '공격', baseVal: 10, subBaseVal: 4, suffix: '%' },
  HP_PCT: { label: '최대 체력', short: '체력', baseVal: 11, subBaseVal: 5, suffix: '%' },
  DEF_PCT: { label: '방어력', short: '방어', baseVal: 12, subBaseVal: 5, suffix: '%' },
  DMG_REDUCE: { label: '피해 감소', short: '피감', baseVal: 2.8, subBaseVal: 1.2, suffix: '%' },
  CRIT_RATE: { label: '치명 확률', short: '치확', baseVal: 2.6, subBaseVal: 1.2, suffix: '%' },
  CRIT_DMG: { label: '치명 피해', short: '치피', baseVal: 12, subBaseVal: 5.5, suffix: '%' },
  CDR_PCT: { label: '쿨타임 감소', short: '쿨감', baseVal: 2.2, subBaseVal: 1.0, suffix: '%' },
  ASPD_PCT: { label: '공격 속도', short: '공속', baseVal: 6, subBaseVal: 2.8, suffix: '%' },
  SKILL_DMG: { label: '궁극기 피해', short: '스킬', baseVal: 10, subBaseVal: 4.5, suffix: '%' },
  GOLD_PCT: { label: '세비 획득', short: '세비', baseVal: 5.5, subBaseVal: 2.5, suffix: '%' },
};

export const GEAR_SETS: GearSetDef[] = [
  {
    id: 'bulletproof_vest',
    name: '5겹 방탄조끼',
    shortName: '방탄조끼',
    tagline: '회기 중 절대 뚫리지 않는 불체포 생존 세팅',
    accentColor: '#38bdf8',
    badgeClass: 'bg-sky-900/80 border-sky-400/70 text-sky-200',
    primaryStat: 'HP_PCT',
    subStatPool: ['DMG_REDUCE', 'DEF_PCT', 'HP_PCT'],
    slotNames: {
      HEAD: '방탄 철모',
      WEAPON: '불체포 방패',
      OUTFIT: '5겹 방탄조끼',
      ACCESSORY: '면책특권 배지',
    },
    twoSetDesc: '체력 +18% · 받는 피해 -6%',
    fourSetDesc: '체력 +42% · 방어 +30% · 받는 피해 -14%',
    twoSetBonus: { hpPct: 18, dmgReducePct: 6 },
    fourSetBonus: { hpPct: 42, defPct: 30, dmgReducePct: 14 },
  },
  {
    id: 'burner_phone',
    name: '대포폰',
    shortName: '대포폰',
    tagline: '지령 한 통에 궁극기 쿨타임 초고속 순환',
    accentColor: '#c084fc',
    badgeClass: 'bg-purple-900/80 border-purple-400/70 text-purple-200',
    primaryStat: 'CDR_PCT',
    subStatPool: ['SKILL_DMG', 'ASPD_PCT', 'ATK_PCT'],
    slotNames: {
      HEAD: '보안 블루투스 이어피스',
      WEAPON: '차명 대포폰',
      OUTFIT: '비밀 회동 트렌치코트',
      ACCESSORY: '선불 유심칩 묶음',
    },
    twoSetDesc: '쿨타임 감소 +8%',
    fourSetDesc: '쿨타임 감소 +18% · 궁극기 피해 +24%',
    twoSetBonus: { cdrPct: 8 },
    fourSetBonus: { cdrPct: 18, skillDmgPct: 24 },
  },
  {
    id: 'golden_gavel',
    name: '황금 의사봉',
    shortName: '황금의사봉',
    tagline: '땅땅땅! 강행 통과로 화력을 뚫어버리는 정공법',
    accentColor: '#fbbf24',
    badgeClass: 'bg-amber-900/80 border-amber-400/70 text-amber-200',
    primaryStat: 'ATK_PCT',
    subStatPool: ['SKILL_DMG', 'CRIT_DMG', 'ASPD_PCT'],
    slotNames: {
      HEAD: '의장 금관',
      WEAPON: '황금 의사봉',
      OUTFIT: '본회의장 금박 예복',
      ACCESSORY: '강행통과 직인',
    },
    twoSetDesc: '공격력 +20%',
    fourSetDesc: '공격력 +48% · 최종 피해 +16%',
    twoSetBonus: { atkPct: 20 },
    fourSetBonus: { atkPct: 48, finalDmgPct: 16 },
  },
  {
    id: 'hearing_mic',
    name: '청문회 핀마이크',
    shortName: '핀마이크',
    tagline: '단독 팩폭 한 방에 치명타가 폭발하는 극딜 세팅',
    accentColor: '#fb7185',
    badgeClass: 'bg-rose-900/80 border-rose-400/70 text-rose-200',
    primaryStat: 'CRIT_RATE',
    subStatPool: ['CRIT_DMG', 'ATK_PCT', 'SKILL_DMG'],
    slotNames: {
      HEAD: '생방송 헤드셋',
      WEAPON: '청문회 호통 마이크',
      OUTFIT: '질의서 포켓 정장',
      ACCESSORY: '청문회 핀마이크',
    },
    twoSetDesc: '치명 확률 +8% · 치명 피해 +25%',
    fourSetDesc: '치명 확률 +16% · 치명 피해 +68%',
    twoSetBonus: { critRatePct: 8, critDmgPct: 25 },
    fourSetBonus: { critRatePct: 16, critDmgPct: 68 },
  },
  {
    id: 'golden_corp_card_gear',
    name: '황금 법카',
    shortName: '황금법카',
    tagline: '한도 없이 긁을수록 공속과 세비가 함께 폭주',
    accentColor: '#34d399',
    badgeClass: 'bg-emerald-900/80 border-emerald-400/70 text-emerald-200',
    primaryStat: 'ASPD_PCT',
    subStatPool: ['GOLD_PCT', 'ATK_PCT', 'CRIT_RATE'],
    slotNames: {
      HEAD: 'VIP 선글라스',
      WEAPON: '한도초과 황금 법카',
      OUTFIT: '특활비 명품 캐시미어',
      ACCESSORY: '영수증 파쇄기 키링',
    },
    twoSetDesc: '공격 속도 +14% · 세비 획득 +10%',
    fourSetDesc: '공격 속도 +32% · 세비 +25% · 공격력 +18%',
    twoSetBonus: { aspdPct: 14, goldPct: 10 },
    fourSetBonus: { aspdPct: 32, goldPct: 25, atkPct: 18 },
  },
];

export const GEAR_SET_MAP: Record<GearSetId, GearSetDef> = Object.fromEntries(
  GEAR_SETS.map((s) => [s.id, s])
) as Record<GearSetId, GearSetDef>;
