import { Rarity } from '../types/game';

export interface SummonLevelTier {
  level: number;
  requiredPullsToNext: number; // Cumulative pulls needed to reach NEXT level (0 at MAX Lv 30)
  rates: Record<Rarity, number>; // Percentages summing strictly to 100
  unlockHighlight: string;
}

export const MAX_SUMMON_LEVEL = 30;

/**
 * 30-Day Calibrated Lv.1 ~ Lv.30 Summon Level Progression (v1.8.1)!
 * - Lv.1~4: 노말 · 레어 · 에픽 기초 성장
 * - Lv.5 (누적 200회 도달 · 1일차): 🌟 전설(LEGEND) 26인 해금! (0.6% -> 18.0%)
 * - Lv.8 (누적 600회 도달 · 3~4일차): 🔥 신화(MYTHIC) 21인 해금! (0.08% -> 2.50%)
 * - Lv.12 (누적 1,200회 도달 · 6~8일차): 👑 초월(TRANSCENDENT) 5인방 해금! (0.02% -> 0.50%)
 * - Lv.30 MAX (누적 25,000회 도달 · 30일 목표): 초월 0.50% · 신화 2.50% · 전설 18.0%
 */
export const SUMMON_LEVELS: SummonLevelTier[] = [
  {
    level: 1,
    requiredPullsToNext: 20,
    rates: { NORMAL: 68, RARE: 28, EPIC: 4, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '노말 · 레어 · 에픽 기초 공천 오픈',
  },
  {
    level: 2,
    requiredPullsToNext: 60,
    rates: { NORMAL: 58, RARE: 34, EPIC: 8, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '에픽 확률 2배 상승 (8%)',
  },
  {
    level: 3,
    requiredPullsToNext: 120,
    rates: { NORMAL: 48, RARE: 38, EPIC: 14, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '에픽 확률 14% 돌파',
  },
  {
    level: 4,
    requiredPullsToNext: 200,
    rates: { NORMAL: 40, RARE: 40, EPIC: 20, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨(Lv.5)에서 전설 등급 해금!',
  },
  {
    level: 5,
    requiredPullsToNext: 300,
    rates: { NORMAL: 35, RARE: 39.4, EPIC: 25, LEGEND: 0.6, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '전설 26인(대상혁·슈카·문상훈·전한길 등) 해금! (0.6%)',
  },
  {
    level: 6,
    requiredPullsToNext: 430,
    rates: { NORMAL: 31, RARE: 39.8, EPIC: 28, LEGEND: 1.2, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '전설 확률 2배 상승 (1.2%)',
  },
  {
    level: 7,
    requiredPullsToNext: 600,
    rates: { NORMAL: 28, RARE: 39, EPIC: 31, LEGEND: 2.0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨(Lv.8)에서 신화 등급 해금!',
  },
  {
    level: 8,
    requiredPullsToNext: 730,
    rates: { NORMAL: 25, RARE: 38.92, EPIC: 33, LEGEND: 3.0, MYTHIC: 0.08, TRANSCENDENT: 0 },
    unlockHighlight: '신화 21인(안성재·트럼프·머스크·이재용·김성근 등) 해금! (0.08%)',
  },
  {
    level: 9,
    requiredPullsToNext: 880,
    rates: { NORMAL: 23, RARE: 37.85, EPIC: 35, LEGEND: 4.0, MYTHIC: 0.15, TRANSCENDENT: 0 },
    unlockHighlight: '신화 0.15% · 전설 4.0%',
  },
  {
    level: 10,
    requiredPullsToNext: 1040,
    rates: { NORMAL: 21, RARE: 36.75, EPIC: 37, LEGEND: 5.0, MYTHIC: 0.25, TRANSCENDENT: 0 },
    unlockHighlight: '신화 0.25% · 전설 5.0%',
  },
  {
    level: 11,
    requiredPullsToNext: 1200,
    rates: { NORMAL: 19, RARE: 36.62, EPIC: 38, LEGEND: 6.0, MYTHIC: 0.38, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨(Lv.12)에서 초월 5인방 해금!',
  },
  {
    level: 12,
    requiredPullsToNext: 1550,
    rates: { NORMAL: 18, RARE: 35.48, EPIC: 39, LEGEND: 7.0, MYTHIC: 0.50, TRANSCENDENT: 0.02 },
    unlockHighlight: '초월 5인방(세종·박정희·노무현·이순신·신창섭) 해금! (0.02%)',
  },
  {
    level: 13,
    requiredPullsToNext: 1950,
    rates: { NORMAL: 17, RARE: 34.36, EPIC: 40, LEGEND: 8.0, MYTHIC: 0.60, TRANSCENDENT: 0.04 },
    unlockHighlight: '초월 확률 2배 상승 (0.04%)',
  },
  {
    level: 14,
    requiredPullsToNext: 2450,
    rates: { NORMAL: 16, RARE: 33.74, EPIC: 40.5, LEGEND: 9.0, MYTHIC: 0.70, TRANSCENDENT: 0.06 },
    unlockHighlight: '초월 0.06% · 신화 0.70%',
  },
  {
    level: 15,
    requiredPullsToNext: 3000,
    rates: { NORMAL: 15.5, RARE: 33.12, EPIC: 41, LEGEND: 9.5, MYTHIC: 0.80, TRANSCENDENT: 0.08 },
    unlockHighlight: '초월 0.08% · 신화 0.80%',
  },
  {
    level: 16,
    requiredPullsToNext: 3650,
    rates: { NORMAL: 15, RARE: 32.5, EPIC: 41.5, LEGEND: 10.0, MYTHIC: 0.90, TRANSCENDENT: 0.10 },
    unlockHighlight: '초월 0.10% 진입! · 전설 10%',
  },
  {
    level: 17,
    requiredPullsToNext: 4400,
    rates: { NORMAL: 14.5, RARE: 31.88, EPIC: 42, LEGEND: 10.5, MYTHIC: 1.00, TRANSCENDENT: 0.12 },
    unlockHighlight: '신화 1.00% 돌파! · 초월 0.12%',
  },
  {
    level: 18,
    requiredPullsToNext: 5250,
    rates: { NORMAL: 14, RARE: 31.26, EPIC: 42.5, LEGEND: 11.0, MYTHIC: 1.10, TRANSCENDENT: 0.14 },
    unlockHighlight: '초월 0.14% · 신화 1.10%',
  },
  {
    level: 19,
    requiredPullsToNext: 6200,
    rates: { NORMAL: 13.5, RARE: 30.63, EPIC: 43, LEGEND: 11.5, MYTHIC: 1.20, TRANSCENDENT: 0.17 },
    unlockHighlight: '초월 0.17% · 신화 1.20%',
  },
  {
    level: 20,
    requiredPullsToNext: 7300,
    rates: { NORMAL: 13, RARE: 30.0, EPIC: 43.45, LEGEND: 12.0, MYTHIC: 1.35, TRANSCENDENT: 0.20 },
    unlockHighlight: '소환 Lv.20 달성! 초월 0.20% · 신화 1.35%',
  },
  {
    level: 21,
    requiredPullsToNext: 8500,
    rates: { NORMAL: 12.6, RARE: 29.47, EPIC: 43.7, LEGEND: 12.5, MYTHIC: 1.50, TRANSCENDENT: 0.23 },
    unlockHighlight: '초월 0.23% · 신화 1.50%',
  },
  {
    level: 22,
    requiredPullsToNext: 9900,
    rates: { NORMAL: 12.2, RARE: 28.89, EPIC: 44, LEGEND: 13.0, MYTHIC: 1.65, TRANSCENDENT: 0.26 },
    unlockHighlight: '초월 0.26% · 전설 13.0%',
  },
  {
    level: 23,
    requiredPullsToNext: 11400,
    rates: { NORMAL: 11.8, RARE: 28.11, EPIC: 44, LEGEND: 14.0, MYTHIC: 1.80, TRANSCENDENT: 0.29 },
    unlockHighlight: '초월 0.29% · 신화 1.80%',
  },
  {
    level: 24,
    requiredPullsToNext: 13100,
    rates: { NORMAL: 11.4, RARE: 27.33, EPIC: 44, LEGEND: 15.0, MYTHIC: 1.95, TRANSCENDENT: 0.32 },
    unlockHighlight: '초월 0.32% · 전설 15.0%',
  },
  {
    level: 25,
    requiredPullsToNext: 15000,
    rates: { NORMAL: 11.0, RARE: 27.05, EPIC: 44, LEGEND: 15.5, MYTHIC: 2.10, TRANSCENDENT: 0.35 },
    unlockHighlight: '소환 Lv.25! 초월 0.35% · 신화 2.10%',
  },
  {
    level: 26,
    requiredPullsToNext: 17100,
    rates: { NORMAL: 10.8, RARE: 26.62, EPIC: 44, LEGEND: 16.0, MYTHIC: 2.20, TRANSCENDENT: 0.38 },
    unlockHighlight: '초월 0.38% · 전설 16.0%',
  },
  {
    level: 27,
    requiredPullsToNext: 19400,
    rates: { NORMAL: 10.6, RARE: 26.19, EPIC: 44, LEGEND: 16.5, MYTHIC: 2.30, TRANSCENDENT: 0.41 },
    unlockHighlight: '초월 0.41% · 신화 2.30%',
  },
  {
    level: 28,
    requiredPullsToNext: 22000,
    rates: { NORMAL: 10.4, RARE: 25.76, EPIC: 44, LEGEND: 17.0, MYTHIC: 2.40, TRANSCENDENT: 0.44 },
    unlockHighlight: '초월 0.44% · 전설 17.0%',
  },
  {
    level: 29,
    requiredPullsToNext: 25000,
    rates: { NORMAL: 10.2, RARE: 25.38, EPIC: 44, LEGEND: 17.5, MYTHIC: 2.45, TRANSCENDENT: 0.47 },
    unlockHighlight: '초월 0.47% · 만렙 직전 공천권',
  },
  {
    level: 30,
    requiredPullsToNext: 0,
    rates: { NORMAL: 10.0, RARE: 25.0, EPIC: 44.0, LEGEND: 18.0, MYTHIC: 2.50, TRANSCENDENT: 0.50 },
    unlockHighlight: 'Lv.30 MAX! 초월 0.50% · 신화 2.50% 최종 제단!',
  },
];

export function getSummonTier(level: number): SummonLevelTier {
  const clamped = Math.max(1, Math.min(MAX_SUMMON_LEVEL, Math.floor(level)));
  return SUMMON_LEVELS[clamped - 1];
}

/** Exact cumulative pull count required to REACH `targetLevel` (Lv.1 = 0, Lv.5 = 200, Lv.8 = 600, Lv.12 = 1,200, Lv.30 = 25,000). */
export function getRequiredPullsForLevel(targetLevel: number): number {
  const lv = Math.max(1, Math.min(MAX_SUMMON_LEVEL, Math.floor(targetLevel)));
  if (lv <= 1) return 0;
  return SUMMON_LEVELS[lv - 2].requiredPullsToNext;
}

export function calculateSummonLevel(totalPulls: number): {
  level: number;
  currentExp: number;
  nextReq: number;
} {
  let prevThreshold = 0;
  for (const tier of SUMMON_LEVELS) {
    if (tier.level === MAX_SUMMON_LEVEL || totalPulls < tier.requiredPullsToNext) {
      return {
        level: tier.level,
        currentExp: Math.max(0, totalPulls - prevThreshold),
        nextReq: tier.requiredPullsToNext > 0 ? tier.requiredPullsToNext - prevThreshold : 0,
      };
    }
    prevThreshold = tier.requiredPullsToNext;
  }
  return { level: MAX_SUMMON_LEVEL, currentExp: 1, nextReq: 0 };
}

export function rollRarity(summonLevel: number): Rarity {
  const tier = getSummonTier(summonLevel);
  const r = Math.random() * 100;
  let acc = 0;
  const order: Rarity[] = ['TRANSCENDENT', 'MYTHIC', 'LEGEND', 'EPIC', 'RARE', 'NORMAL'];
  for (const rarity of order) {
    acc += tier.rates[rarity];
    if (r < acc) return rarity;
  }
  return 'NORMAL';
}
