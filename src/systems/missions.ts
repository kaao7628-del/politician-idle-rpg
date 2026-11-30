import { CHARACTERS } from '../data/characters';
import {
  ACHIEVEMENT_MAP,
  ACHIEVEMENTS,
  DAILY_MISSIONS,
  DailyMissionDef,
  TITLE_CATALOG,
  TitleDef,
} from '../data/missions';
import { getStageEnemyStats } from '../data/monsters';
import { AttendanceState, GameState, RewardBundle } from '../types/game';

export function getActiveDailyMissions(state: GameState): DailyMissionDef[] {
  return DAILY_MISSIONS.filter((m) => (m.isActive ? m.isActive(state) : true));
}

export function isDailyMissionClaimable(state: GameState, missionId: string): boolean {
  const active = getActiveDailyMissions(state);
  const def = active.find((m) => m.id === missionId);
  if (!def) return false;
  if (state.daily.claimed.includes(missionId)) return false;
  return def.progress(state) >= def.target;
}

export function canClaimDailyAllClear(state: GameState): boolean {
  if (state.daily.allClearClaimed) return false;
  const active = getActiveDailyMissions(state);
  return active.length > 0 && active.every((m) => state.daily.claimed.includes(m.id));
}

export function countClaimableDailyMissions(state: GameState): number {
  const active = getActiveDailyMissions(state);
  let count = 0;
  for (const m of active) {
    if (!state.daily.claimed.includes(m.id) && m.progress(state) >= m.target) {
      count += 1;
    }
  }
  if (canClaimDailyAllClear(state)) count += 1;
  return count;
}

export function canClaimAttendanceToday(state: GameState, today: string): boolean {
  return state.attendance.lastClaimDate !== today;
}

export function getNextAttendanceSlot(attendance: AttendanceState): {
  cycle: number;
  dayIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7;
} {
  if (attendance.day >= 7) {
    return { cycle: Math.max(1, attendance.cycle) + 1, dayIndex: 1 };
  }
  return {
    cycle: Math.max(1, attendance.cycle),
    dayIndex: (attendance.day + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7,
  };
}

export function buildAttendanceReward(
  cycle: number,
  dayIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  maxStage: number,
  rng: () => number = Math.random
): RewardBundle {
  const G = getStageEnemyStats(Math.max(1, maxStage)).goldReward;
  switch (dayIndex) {
    case 1:
      return { dia: 10000 };
    case 2:
      return { dice: 3 };
    case 3:
      return { ingredients: { soju: 3, pork: 3, kimbap: 3 } };
    case 4:
      return { dice: 5 };
    case 5:
      return { gold: Math.floor(G * 600), dia: 30000 };
    case 6:
      return { ingredients: { hanwoo: 2 }, dice: 5 };
    case 7: {
      if (cycle >= 2 && cycle % 2 === 0) {
        return {
          heroCopies: [{ heroId: 'sejong', n: 1 }],
          dice: 10,
          partyPoints: 2,
        };
      }
      const mythics = CHARACTERS.filter((c) => c.rarity === 'MYTHIC');
      const picked =
        mythics.length > 0
          ? mythics[Math.floor(rng() * mythics.length)].id
          : 'park_jh';
      return {
        heroCopies: [{ heroId: picked, n: 3 }],
        dice: 10,
        partyPoints: 2,
      };
    }
  }
}

export function getAchievementProgress(state: GameState, achId: string): number {
  const def = ACHIEVEMENT_MAP[achId];
  return def ? def.progress(state) : 0;
}

export function isAchievementClaimable(state: GameState, achId: string): boolean {
  const def = ACHIEVEMENT_MAP[achId];
  if (!def) return false;
  const claimedStep = state.achievements[achId] || 0;
  if (claimedStep >= def.targets.length) return false;
  return def.progress(state) >= def.targets[claimedStep];
}

export function countClaimableAchievements(state: GameState): number {
  let count = 0;
  for (const def of ACHIEVEMENTS) {
    if (isAchievementClaimable(state, def.id)) count += 1;
  }
  return count;
}

export function getUnlockedTitles(state: GameState): TitleDef[] {
  return TITLE_CATALOG.filter(
    (t) => (state.achievements[t.achievementId] || 0) >= t.requiredStep
  );
}
