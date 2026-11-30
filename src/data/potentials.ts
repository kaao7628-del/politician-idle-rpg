import { PotentialGrade, PotentialStat } from '../types/game';

export const POTENTIAL_UNLOCK_STAGE = 10;
export const POTENTIAL_PITY_MAX = 150;
export const DICE_DIA_PRICE = 5000;
export const DICE_DAILY_BUY_LIMIT = 30;

export const POTENTIAL_GRADE_ORDER: PotentialGrade[] = ['C', 'B', 'A', 'S', 'SS', 'SSS'];

export const POTENTIAL_GRADE_RATES: Record<PotentialGrade, number> = {
  C: 40,
  B: 30,
  A: 18,
  S: 8.4,
  SS: 3,
  SSS: 0.6,
};

export const POTENTIAL_GRADE_META: Record<
  PotentialGrade,
  { label: string; color: string; isPrism?: boolean }
> = {
  C: { label: 'C', color: '#8a94a6' },
  B: { label: 'B', color: '#4aa3df' },
  A: { label: 'A', color: '#56b8a1' },
  S: { label: 'S', color: '#9b6bdf' },
  SS: { label: 'SS', color: '#e9b949' },
  SSS: { label: 'SSS', color: '#fff3b0', isPrism: true },
};

export const POTENTIAL_STAT_ORDER: PotentialStat[] = [
  'ATK_PCT',
  'HP_PCT',
  'CRIT_RATE',
  'CRIT_DMG',
  'ASPD_PCT',
  'SKILL_DMG',
  'CDR_PCT',
  'FINAL_DMG',
];

export const POTENTIAL_STAT_META: Record<
  PotentialStat,
  { label: string; weight: number; unit: string; minGrade?: PotentialGrade }
> = {
  ATK_PCT: { label: '공격력', weight: 20, unit: '%' },
  HP_PCT: { label: '체력', weight: 18, unit: '%' },
  CRIT_RATE: { label: '치명 확률', weight: 14, unit: '%p' },
  CRIT_DMG: { label: '치명 피해', weight: 14, unit: '%p' },
  ASPD_PCT: { label: '공격 속도', weight: 12, unit: '%' },
  SKILL_DMG: { label: '궁극기 피해', weight: 12, unit: '%' },
  CDR_PCT: { label: '쿨타임 감소', weight: 6, unit: '%' },
  FINAL_DMG: { label: '최종 피해', weight: 4, unit: '%', minGrade: 'A' },
};

export const POTENTIAL_VALUES: Record<PotentialStat, Partial<Record<PotentialGrade, number>>> = {
  ATK_PCT: { C: 3, B: 6, A: 10, S: 16, SS: 25, SSS: 40 },
  HP_PCT: { C: 4, B: 8, A: 13, S: 20, SS: 30, SSS: 48 },
  CRIT_RATE: { C: 1, B: 2, A: 3.5, S: 5, SS: 7.5, SSS: 12 },
  CRIT_DMG: { C: 5, B: 10, A: 18, S: 30, SS: 45, SSS: 70 },
  ASPD_PCT: { C: 2, B: 4, A: 6, S: 9, SS: 13, SSS: 20 },
  SKILL_DMG: { C: 4, B: 8, A: 14, S: 22, SS: 34, SSS: 55 },
  CDR_PCT: { C: 1, B: 2, A: 3, S: 5, SS: 7, SSS: 10 },
  FINAL_DMG: { A: 4, S: 7, SS: 11, SSS: 18 },
};
