import { Rarity } from '../types/game';

export interface SummonLevelTier {
  level: number;
  requiredPullsToNext: number; // Cumulative pulls needed to reach NEXT level (0 at MAX Lv 15)
  rates: Record<Rarity, number>; // Percentages summing to 100
  unlockHighlight: string;
}

export const MAX_SUMMON_LEVEL = 15;

/**
 * Seven Knights Idle Adventure (세나키) authentic Lv.1 ~ Lv.15 Summon Level progression!
 * - Lv.1~3: Normal / Rare / Epic foundational growth
 * - Lv.4: Legend 23인 unlocked!
 * - Lv.7: Mythic 16인 (역대 대통령 · 한동훈 · 이준석 · 조국 · 민희진 등) unlocked!
 * - Lv.10: Transcendent 4인방 (세종대왕 · 박정희 · 노무현 · 이순신) unlocked!
 * - Lv.11~15: Endgame high-tier rate escalation!
 */
export const SUMMON_LEVELS: SummonLevelTier[] = [
  {
    level: 1,
    requiredPullsToNext: 30,
    rates: { NORMAL: 64, RARE: 30, EPIC: 6, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '노말 · 레어 · 에픽 기초 공천 오픈',
  },
  {
    level: 2,
    requiredPullsToNext: 80,
    rates: { NORMAL: 52, RARE: 35, EPIC: 13, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '에픽 확률 2배 상승',
  },
  {
    level: 3,
    requiredPullsToNext: 160,
    rates: { NORMAL: 42, RARE: 36, EPIC: 22, LEGEND: 0, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨에서 전설 등급 해금!',
  },
  {
    level: 4,
    requiredPullsToNext: 280,
    rates: { NORMAL: 34, RARE: 34, EPIC: 28, LEGEND: 4, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '🌟 전설 23인(홍명보·오은영·원영·대상혁 등) 해금!',
  },
  {
    level: 5,
    requiredPullsToNext: 450,
    rates: { NORMAL: 28, RARE: 31, EPIC: 32, LEGEND: 9, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '전설 확률 2배 이상 증가',
  },
  {
    level: 6,
    requiredPullsToNext: 680,
    rates: { NORMAL: 23, RARE: 28, EPIC: 34, LEGEND: 15, MYTHIC: 0, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨에서 신화 등급 해금!',
  },
  {
    level: 7,
    requiredPullsToNext: 1000,
    rates: { NORMAL: 18, RARE: 25, EPIC: 35, LEGEND: 19, MYTHIC: 3, TRANSCENDENT: 0 },
    unlockHighlight: '🔥 신화 16인(한동훈·이준석·조국·민희진·대통령) 해금!',
  },
  {
    level: 8,
    requiredPullsToNext: 1450,
    rates: { NORMAL: 14, RARE: 22, EPIC: 34, LEGEND: 24, MYTHIC: 6, TRANSCENDENT: 0 },
    unlockHighlight: '신화 확률 2배 상승 (6%)',
  },
  {
    level: 9,
    requiredPullsToNext: 2050,
    rates: { NORMAL: 11, RARE: 19, EPIC: 33, LEGEND: 27, MYTHIC: 10, TRANSCENDENT: 0 },
    unlockHighlight: '다음 레벨에서 초월 특전 4인방 해금!',
  },
  {
    level: 10,
    requiredPullsToNext: 2850,
    rates: { NORMAL: 8, RARE: 17, EPIC: 31, LEGEND: 29, MYTHIC: 13.5, TRANSCENDENT: 1.5 },
    unlockHighlight: '👑 초월 4인방(세종대왕·박정희·노무현·이순신) 해금!',
  },
  {
    level: 11,
    requiredPullsToNext: 3900,
    rates: { NORMAL: 6, RARE: 15, EPIC: 29, LEGEND: 31, MYTHIC: 16.5, TRANSCENDENT: 2.5 },
    unlockHighlight: '초월 2.5% · 신화 16.5% 본격 파밍',
  },
  {
    level: 12,
    requiredPullsToNext: 5200,
    rates: { NORMAL: 5, RARE: 13, EPIC: 27, LEGEND: 32, MYTHIC: 19, TRANSCENDENT: 4 },
    unlockHighlight: '초월 4% · 신화 19% 중진 공천권',
  },
  {
    level: 13,
    requiredPullsToNext: 6800,
    rates: { NORMAL: 4, RARE: 11, EPIC: 25, LEGEND: 33, MYTHIC: 21.5, TRANSCENDENT: 5.5 },
    unlockHighlight: '초월 5.5% · 전설 이상 합산 60%!',
  },
  {
    level: 14,
    requiredPullsToNext: 8800,
    rates: { NORMAL: 3, RARE: 9, EPIC: 23, LEGEND: 34, MYTHIC: 24, TRANSCENDENT: 7 },
    unlockHighlight: '초월 7% · 신화 24% 준종결 제단',
  },
  {
    level: 15,
    requiredPullsToNext: 0,
    rates: { NORMAL: 2, RARE: 7, EPIC: 20, LEGEND: 35, MYTHIC: 27, TRANSCENDENT: 9 },
    unlockHighlight: '💎 Lv.15 MAX! 초월 9% · 신화 27% 도파민 풀개방!',
  },
];

export function getSummonTier(level: number): SummonLevelTier {
  const clamped = Math.max(1, Math.min(MAX_SUMMON_LEVEL, Math.floor(level)));
  return SUMMON_LEVELS[clamped - 1];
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
