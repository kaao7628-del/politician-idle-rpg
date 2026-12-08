import { getStageEnemyStats } from '../data/monsters';
import { GameState } from '../types/game';
import { traitSpent } from './traits';

export interface GuideQuestDef {
  step: number;
  title: string;
  target: number;
  navTarget: string;
  progress: (s: GameState) => number;
  rewardDia: number;
  rewardGold: number;
  rewardDice?: number;
  rewardSoulStones?: number;
}

export interface PoliticalRankBadge {
  rank: number;
  title: string;
  shortTitle: string;
  minStep: number;
}

export const POLITICAL_RANKS: PoliticalRankBadge[] = [
  { rank: 1, title: '초선 의원', shortTitle: '초선', minStep: 0 },
  { rank: 2, title: '재선 의원', shortTitle: '재선', minStep: 10 },
  { rank: 3, title: '3선 중진', shortTitle: '3선', minStep: 20 },
  { rank: 4, title: '상임위원장', shortTitle: '위원장', minStep: 35 },
  { rank: 5, title: '원내대표', shortTitle: '원내대표', minStep: 50 },
  { rank: 6, title: '당대표', shortTitle: '당대표', minStep: 70 },
  { rank: 7, title: '국무총리', shortTitle: '총리', minStep: 95 },
  { rank: 8, title: '대통령 권한대행', shortTitle: '권한대행', minStep: 125 },
  { rank: 9, title: '대통령', shortTitle: '대통령', minStep: 160 },
  { rank: 10, title: '여의도 황제', shortTitle: '황제', minStep: 200 },
];

export function getPoliticalRank(step: number): PoliticalRankBadge {
  const s = Math.max(0, Math.floor(step));
  let best = POLITICAL_RANKS[0];
  for (const r of POLITICAL_RANKS) {
    if (s >= r.minStep) best = r;
  }
  return best;
}

export const CORE_GUIDE_QUESTS: GuideQuestDef[] = [
  {
    step: 0,
    title: '언변력 Lv.10 달성하기',
    target: 10,
    navTarget: 'GROW:upgrade',
    progress: (s) => s.upgrades.atk,
    rewardDia: 800,
    rewardGold: 3000,
  },
  {
    step: 1,
    title: '정치인 소환 30회 달성하기',
    target: 30,
    navTarget: 'SUMMON',
    progress: (s) => s.totalSummons,
    rewardDia: 1000,
    rewardGold: 5000,
  },
  {
    step: 2,
    title: '출전 덱 8명 이상 편성하기',
    target: 8,
    navTarget: 'DECK',
    progress: (s) => s.deck.length,
    rewardDia: 1200,
    rewardGold: 8000,
  },
  {
    step: 3,
    title: '스테이지 3 돌파하기',
    target: 3,
    navTarget: 'BATTLE',
    progress: (s) => s.maxStage,
    rewardDia: 1200,
    rewardGold: 15000,
  },
  {
    step: 4,
    title: '일일 추경 보급 1회 받기',
    target: 1,
    navTarget: 'SUMMON',
    progress: (s) => s.specialFundClicks,
    rewardDia: 1000,
    rewardGold: 20000,
  },
  {
    step: 5,
    title: '소환 레벨 Lv.8(신화 해금) 도달',
    target: 8,
    navTarget: 'SUMMON',
    progress: (s) => s.summonLevel,
    rewardDia: 3500,
    rewardGold: 50000,
  },
  {
    step: 6,
    title: '소환 레벨 Lv.12(초월 5인방 해금) 도달',
    target: 12,
    navTarget: 'SUMMON',
    progress: (s) => s.summonLevel,
    rewardDia: 6000,
    rewardGold: 100000,
  },
  {
    step: 7,
    title: '본회의장 무한의 탑 5층 도달',
    target: 5,
    navTarget: 'ADVENTURE:dungeon',
    progress: (s) => s.towerFloor,
    rewardDia: 3000,
    rewardGold: 150000,
  },
  {
    step: 8,
    title: '스테이지 15 돌파하기',
    target: 15,
    navTarget: 'BATTLE',
    progress: (s) => s.maxStage,
    rewardDia: 4000,
    rewardGold: 300000,
  },
  {
    step: 9,
    title: '잠재력 리롤 1회 실시',
    target: 1,
    navTarget: 'HEROES',
    progress: (s) => s.stats.rerolls,
    rewardDia: 2500,
    rewardGold: 200000,
    rewardDice: 3,
  },
  {
    step: 10,
    title: '당헌 특성 1포인트 투자',
    target: 1,
    navTarget: 'GROW:trait',
    progress: (s) => traitSpent(s.traits),
    rewardDia: 2500,
    rewardGold: 250000,
    rewardDice: 3,
  },
  {
    step: 11,
    title: '여의도 회식 1회 열기',
    target: 1,
    navTarget: 'SHEET:dish',
    progress: (s) => s.stats.dishes,
    rewardDia: 3000,
    rewardGold: 400000,
    rewardDice: 5,
  },
  {
    step: 12,
    title: '월드보스 1회 도전하기',
    target: 1,
    navTarget: 'ADVENTURE:worldboss',
    progress: (s) => s.stats.worldBoss,
    rewardDia: 4500,
    rewardGold: 600000,
    rewardDice: 5,
  },
];

/**
 * Infinite scaling Political Career Guide Quest generator (v1.1.0).
 * - Steps 0..12: Onboarding & system discovery milestones.
 * - Steps 13+: Endless 8-slot rotating progression compass (Stage -> ATK -> Summon -> Tower -> Dungeon -> PvP -> Potential -> HP)
 *   with every 5th quest granting bonus Poll Dice + SoulStones so players ALWAYS have an active goal!
 */
export function getGuideQuest(step: number): GuideQuestDef {
  const s = Math.max(0, Math.floor(step));
  if (s < CORE_GUIDE_QUESTS.length) {
    return CORE_GUIDE_QUESTS[s];
  }

  const offset = s - CORE_GUIDE_QUESTS.length;
  const cycle = Math.floor(offset / 8);
  const slot = offset % 8;
  const isMilestone5 = (s + 1) % 5 === 0;
  const rewardDia = 800 + Math.min(2200, cycle * 150) + (isMilestone5 ? 500 : 0);
  const refStage = Math.max(1, 15 + cycle * 5);
  const rewardGold = Math.floor(getStageEnemyStats(refStage).goldReward * 18);
  const bonus = isMilestone5 ? { rewardDice: 3, rewardSoulStones: 15 } : {};

  switch (slot) {
    case 0: {
      const target = 20 + cycle * 5;
      return {
        step: s,
        title: `스테이지 ${target} 돌파하기`,
        target,
        navTarget: 'BATTLE',
        progress: (st) => st.maxStage,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 1: {
      const target = 35 + cycle * 15;
      return {
        step: s,
        title: `언변력 Lv.${target} 달성하기`,
        target,
        navTarget: 'GROW:upgrade',
        progress: (st) => st.upgrades.atk,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 2: {
      const target = 120 + cycle * 60;
      return {
        step: s,
        title: `누적 영웅 소환 ${target.toLocaleString()}회`,
        target,
        navTarget: 'SUMMON',
        progress: (st) => st.totalSummons,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 3: {
      const target = 8 + cycle * 3;
      return {
        step: s,
        title: `본회의장 무한의 탑 ${target}층 도달`,
        target,
        navTarget: 'ADVENTURE:dungeon',
        progress: (st) => st.towerFloor,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 4: {
      const target = 3 + cycle * 3;
      return {
        step: s,
        title: `일일 던전 누적 ${target}회 클리어`,
        target,
        navTarget: 'ADVENTURE:dungeon',
        progress: (st) =>
          (st.dungeonClears?.gold || 0) +
          (st.dungeonClears?.exp || 0) +
          (st.dungeonClears?.raid || 0),
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 5: {
      const target = 2 + cycle * 2;
      return {
        step: s,
        title: `10v10 결투장 누적 ${target}승 달성`,
        target,
        navTarget: 'ADVENTURE:pvp',
        progress: (st) => st.arenaWins,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    case 6: {
      const target = 3 + cycle * 3;
      return {
        step: s,
        title: `잠재력 리롤 누적 ${target}회`,
        target,
        navTarget: 'HEROES',
        progress: (st) => st.stats.rerolls,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
    default: {
      const target = 35 + cycle * 15;
      return {
        step: s,
        title: `맷집 Lv.${target} 달성하기`,
        target,
        navTarget: 'GROW:upgrade',
        progress: (st) => st.upgrades.hp,
        rewardDia,
        rewardGold,
        ...bonus,
      };
    }
  }
}
