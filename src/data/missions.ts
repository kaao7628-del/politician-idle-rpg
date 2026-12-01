import { GameState, RewardBundle } from '../types/game';

export interface DailyMissionDef {
  id: string;
  title: string;
  target: number;
  navTarget: string;
  progress: (s: GameState) => number;
  reward: (G: number, E: number) => RewardBundle;
  isActive?: (s: GameState) => boolean;
}

export const DAILY_MISSIONS: DailyMissionDef[] = [
  {
    id: 'd_kill',
    title: '몬스터 처치',
    target: 300,
    navTarget: 'BATTLE',
    progress: (s) => s.daily.counters.kills,
    reward: () => ({ dia: 3000, dice: 1 }),
  },
  {
    id: 'd_upgrade',
    title: '스탯 강화',
    target: 20,
    navTarget: 'GROW:upgrade',
    progress: (s) => s.daily.counters.upgrades,
    reward: (G) => ({ gold: Math.floor(G * 300) }),
  },
  {
    id: 'd_summon',
    title: '영웅 소환',
    target: 30,
    navTarget: 'SUMMON',
    progress: (s) => s.daily.counters.summons,
    reward: () => ({ dice: 1 }),
  },
  {
    id: 'd_dungeon',
    title: '던전 클리어',
    target: 3,
    navTarget: 'ADVENTURE:dungeon',
    progress: (s) => s.daily.counters.dungeonClears,
    reward: () => ({ ingredients: { pork: 2, soju: 2 } }),
  },
  {
    id: 'd_worldboss',
    title: '월드보스 도전',
    target: 1,
    navTarget: 'ADVENTURE:worldboss',
    progress: (s) => s.daily.counters.worldBoss,
    reward: () => ({ dice: 2, ingredients: { kimbap: 2 } }),
    isActive: (s) => s.maxStage >= 20,
  },
  {
    id: 'd_tower',
    title: '본회의장 탑 도전',
    target: 1,
    navTarget: 'ADVENTURE:dungeon',
    progress: (s) => s.daily.counters.towerAttempts || 0,
    reward: () => ({ dice: 2, ingredients: { kimbap: 2 } }),
    isActive: (s) => s.maxStage < 20,
  },
  {
    id: 'd_dispatch',
    title: '파견 보상 수령',
    target: 2,
    navTarget: 'ADVENTURE:dispatch',
    progress: (s) => s.daily.counters.expeditionClaims,
    reward: (_G, E) => ({ exp: Math.floor(E * 300), ingredients: { kimbap: 1 } }),
  },
];

export const DAILY_ALL_CLEAR_REWARD: RewardBundle = {
  dice: 3,
  ingredients: { hanwoo: 1 },
  dia: 10000,
};

export const ATTENDANCE_REWARD_CONFIG = {
  day1Dia: 5000,
  day2Dice: 3,
  day3Ingredients: { soju: 3, pork: 3, kimbap: 3 },
  day4Dice: 5,
  day5GoldStageMult: 600,
  day5Dia: 20000,
  day6Hanwoo: 2,
  day6Dice: 5,
  day7SejongCopies: 1,
  day7MythicCopies: 3,
  day7Dice: 10,
  day7PartyPoints: 2,
} as const;

export interface AttendanceDayDef {
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  label: string;
  previewText: (cycle: number) => string;
}

export const ATTENDANCE_DAYS: AttendanceDayDef[] = [
  { day: 1, label: '1일차', previewText: () => `특활비 ${ATTENDANCE_REWARD_CONFIG.day1Dia.toLocaleString()}` },
  { day: 2, label: '2일차', previewText: () => `주사위 ${ATTENDANCE_REWARD_CONFIG.day2Dice}` },
  {
    day: 3,
    label: '3일차',
    previewText: () => `소주·삼겹·김밥 각 ${ATTENDANCE_REWARD_CONFIG.day3Ingredients.soju}`,
  },
  { day: 4, label: '4일차', previewText: () => `주사위 ${ATTENDANCE_REWARD_CONFIG.day4Dice}` },
  {
    day: 5,
    label: '5일차',
    previewText: () => `세비 대량 · 특활비 ${(ATTENDANCE_REWARD_CONFIG.day5Dia / 10000).toFixed(0)}만`,
  },
  {
    day: 6,
    label: '6일차',
    previewText: () => `한우 ${ATTENDANCE_REWARD_CONFIG.day6Hanwoo} · 주사위 ${ATTENDANCE_REWARD_CONFIG.day6Dice}`,
  },
  {
    day: 7,
    label: '7일차',
    previewText: (cycle) =>
      cycle >= 2 && cycle % 2 === 0
        ? `세종대왕 조각 ×${ATTENDANCE_REWARD_CONFIG.day7SejongCopies} · 주사위 ${ATTENDANCE_REWARD_CONFIG.day7Dice} · 당원P ${ATTENDANCE_REWARD_CONFIG.day7PartyPoints}`
        : `무작위 신화 조각 ×${ATTENDANCE_REWARD_CONFIG.day7MythicCopies} · 주사위 ${ATTENDANCE_REWARD_CONFIG.day7Dice} · 당원P ${ATTENDANCE_REWARD_CONFIG.day7PartyPoints}`,
  },
];

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  targets: number[];
  progress: (s: GameState) => number;
  reward: (stepOneBased: number) => RewardBundle;
  titleGrant?: { step: number; title: string };
}

function countOwnedSssLines(s: GameState): number {
  let count = 0;
  for (const oh of Object.values(s.ownedHeroes)) {
    const pot = oh.potential ?? s.heroPotentials?.[oh.id];
    if (!pot?.lines) continue;
    for (const line of pot.lines) {
      if (line && line.grade === 'SSS') count += 1;
    }
  }
  return count;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'a_stage',
    name: '여의도 정복',
    desc: '최고 스테이지 돌파',
    targets: [10, 25, 50, 100, 200],
    progress: (s) => s.maxStage,
    reward: (step) => ({ partyPoints: 3, dia: 20000 * step }),
    titleGrant: { step: 5, title: '여의도 터줏대감' },
  },
  {
    id: 'a_tower',
    name: '본회의장 등반',
    desc: '무한의 탑 최고 층수',
    targets: [10, 25, 50, 100],
    progress: (s) => s.towerFloor,
    reward: () => ({ partyPoints: 3, dice: 5 }),
  },
  {
    id: 'a_summon',
    name: '공천 중독',
    desc: '누적 영웅 소환 횟수',
    targets: [100, 500, 2000, 10000],
    progress: (s) => s.totalSummons,
    reward: (step) => ({ dice: 3 * step }),
  },
  {
    id: 'a_collect',
    name: '인맥 부자',
    desc: '보유 정치인·영웅 수',
    targets: [15, 35, 60, 85, 108],
    progress: (s) => Object.keys(s.ownedHeroes).length,
    reward: (step) => ({ dice: 5 + step * 2 }),
    titleGrant: { step: 5, title: '인맥왕' },
  },
  {
    id: 'a_stars',
    name: '초월 장인',
    desc: '보유 영웅 총 ★ 합계',
    targets: [20, 60, 140, 260, 450],
    progress: (s) => Object.values(s.ownedHeroes).reduce((sum, h) => sum + (h.stars || 0), 0),
    reward: () => ({ dia: 30000, dice: 3 }),
  },
  {
    id: 'a_pvp',
    name: '결투장 승리',
    desc: '결투장 누적 승리',
    targets: [5, 20, 50, 100],
    progress: (s) => s.arenaWins,
    reward: () => ({ dia: 20000 }),
    titleGrant: { step: 4, title: '결투장의 제왕' },
  },
  {
    id: 'a_wb',
    name: '언론 카르텔 격파',
    desc: '월드보스 최고 티어 달성',
    targets: [5, 10, 15, 20],
    progress: (s) => s.worldBoss.bestTier,
    reward: (step) => ({ dice: 5 * step, ingredients: { hanwoo: 1 } }),
    titleGrant: { step: 4, title: '카르텔 파괴자' },
  },
  {
    id: 'a_sss',
    name: '여론 조작단',
    desc: 'SSS 잠재력 줄 보유',
    targets: [1, 3, 10],
    progress: (s) => countOwnedSssLines(s),
    reward: () => ({ dice: 10 }),
    titleGrant: { step: 3, title: 'SSS 여론조작단' },
  },
  {
    id: 'a_dispatch',
    name: '지역구 관리',
    desc: '파견 보상 누적 수령',
    targets: [10, 50, 200],
    progress: (s) => s.stats.expeditionClaims,
    reward: () => ({ ingredients: { soju: 3, pork: 3, kimbap: 3 } }),
  },
  {
    id: 'a_dish',
    name: '회식 부장',
    desc: '여의도 회식 누적 진행',
    targets: [10, 50, 200],
    progress: (s) => s.stats.dishes,
    reward: () => ({ ingredients: { hanwoo: 2 } }),
  },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export interface TitleDef {
  title: string;
  achievementId: string;
  requiredStep: number;
  sourceLabel: string;
}

export const TITLE_CATALOG: TitleDef[] = ACHIEVEMENTS.filter((a) => Boolean(a.titleGrant)).map(
  (a) => ({
    title: a.titleGrant!.title,
    achievementId: a.id,
    requiredStep: a.titleGrant!.step,
    sourceLabel: `${a.name} ${a.titleGrant!.step}단계`,
  })
);
