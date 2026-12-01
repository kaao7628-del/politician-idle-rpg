import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { CharacterDef, Rarity } from '../types/game';

/**
 * Weekly Rotating Pickup Summon Banner & Parliamentary Agenda Buff (v1.7.0).
 * Deterministic ISO week seed ensures ALL friends see the exact same featured heroes
 * and weekly meta buff every Monday 00:00 (local time), driving 30+ day social loops!
 */

export const PICKUP_PITY_MAX = 150;

export interface WeeklyAgendaBuff {
  id: string;
  title: string;
  subtitle: string;
  atkPct: number;
  hpPct: number;
  critDmgPct: number;
  skillDmgPct: number;
  goldPct: number;
  expPct: number;
}

export const WEEKLY_AGENDAS: WeeklyAgendaBuff[] = [
  {
    id: 'agenda_bipartisan',
    title: '여야 초당적 민생 협치 주간',
    subtitle: '공격력 +12% · 세비 획득 +20%',
    atkPct: 12,
    hpPct: 0,
    critDmgPct: 0,
    skillDmgPct: 0,
    goldPct: 20,
    expPct: 0,
  },
  {
    id: 'agenda_filibuster',
    title: '본회의 필리버스터 총력전 주간',
    subtitle: '체력 +15% · 궁극기 피해 +18%',
    atkPct: 0,
    hpPct: 15,
    critDmgPct: 0,
    skillDmgPct: 18,
    goldPct: 0,
    expPct: 0,
  },
  {
    id: 'agenda_hearing',
    title: '국정감사 팩폭 청문회 주간',
    subtitle: '치명 피해 +25% · 지지율(EXP) +20%',
    atkPct: 0,
    hpPct: 0,
    critDmgPct: 25,
    skillDmgPct: 0,
    goldPct: 0,
    expPct: 20,
  },
  {
    id: 'agenda_election',
    title: '총선 유세 총동원령 주간',
    subtitle: '공격력 +10% · 체력 +10% · 세비 +15%',
    atkPct: 10,
    hpPct: 10,
    critDmgPct: 0,
    skillDmgPct: 0,
    goldPct: 15,
    expPct: 0,
  },
  {
    id: 'agenda_budget',
    title: '추경 예산안 강행 통과 주간',
    subtitle: '세비 획득 +25% · 지지율(EXP) +25%',
    atkPct: 0,
    hpPct: 0,
    critDmgPct: 0,
    skillDmgPct: 0,
    goldPct: 25,
    expPct: 25,
  },
  {
    id: 'agenda_reform',
    title: '여의도 정계 개편 대격변 주간',
    subtitle: '궁극기 피해 +22% · 치명 피해 +18%',
    atkPct: 0,
    hpPct: 0,
    critDmgPct: 18,
    skillDmgPct: 22,
    goldPct: 0,
    expPct: 0,
  },
];

/** Returns ISO calendar week key like "2026-W49" and integer week index for deterministic rotation. */
export function getIsoWeekInfo(now: Date | number = new Date()): {
  weekKey: string;
  weekIndex: number;
  daysLeft: number;
} {
  const d = new Date(now instanceof Date ? now.getTime() : now);
  // Local day of week (Mon=1..Sun=7)
  const localDow = d.getDay() === 0 ? 7 : d.getDay();
  const daysLeft = Math.max(1, 8 - localDow);

  // Compute ISO week number
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const isoYear = tmp.getUTCFullYear();
  const weekKey = `${isoYear}-W${String(weekNo).padStart(2, '0')}`;
  const weekIndex = isoYear * 53 + weekNo;

  return { weekKey, weekIndex, daysLeft };
}

export interface WeeklyPickupBanner {
  weekKey: string;
  daysLeft: number;
  transcendentId: string;
  mythicIds: string[];
  legendIds: string[];
  agenda: WeeklyAgendaBuff;
}

export function getWeeklyPickupBanner(now: Date | number = new Date()): WeeklyPickupBanner {
  const { weekKey, weekIndex, daysLeft } = getIsoWeekInfo(now);

  const transPool = CHARACTERS.filter((c) => c.rarity === 'TRANSCENDENT');
  const mythicPool = CHARACTERS.filter((c) => c.rarity === 'MYTHIC');
  const legendPool = CHARACTERS.filter((c) => c.rarity === 'LEGEND');

  const pickDistinct = (pool: CharacterDef[], count: number, offset: number): string[] => {
    if (pool.length === 0) return [];
    const out: string[] = [];
    const start = Math.abs(weekIndex * 7 + offset) % pool.length;
    for (let i = 0; i < Math.min(count, pool.length); i++) {
      out.push(pool[(start + i * 3) % pool.length].id);
    }
    return Array.from(new Set(out));
  };

  const transcendentId = pickDistinct(transPool, 1, 1)[0] || 'sejong';
  const mythicIds = pickDistinct(mythicPool, 2, 5);
  const legendIds = pickDistinct(legendPool, 3, 11);
  const agenda = WEEKLY_AGENDAS[Math.abs(weekIndex) % WEEKLY_AGENDAS.length];

  return {
    weekKey,
    daysLeft,
    transcendentId,
    mythicIds,
    legendIds,
    agenda,
  };
}

/**
 * Picks a hero for the Weekly Pickup Banner:
 * When the rolled rarity matches a featured tier, grants a 50% rate-up to pull one of the
 * weekly featured heroes (3x~8x higher chance than standard altar!).
 */
export function pickHeroForPickupBanner(
  rarity: Rarity,
  banner: WeeklyPickupBanner,
  rng: () => number = Math.random
): CharacterDef {
  const featuredIds =
    rarity === 'TRANSCENDENT'
      ? [banner.transcendentId]
      : rarity === 'MYTHIC'
        ? banner.mythicIds
        : rarity === 'LEGEND'
          ? banner.legendIds
          : [];

  if (featuredIds.length > 0 && rng() < 0.5) {
    const id = featuredIds[Math.floor(rng() * featuredIds.length)];
    if (CHARACTER_MAP[id]) return CHARACTER_MAP[id];
  }

  const pool = CHARACTERS.filter((c) => c.rarity === rarity);
  const safePool = pool.length > 0 ? pool : CHARACTERS;
  return safePool[Math.floor(rng() * safePool.length)];
}

/**
 * Guaranteed hero when hitting 150-pull Pickup Pity:
 * Respects Summon Level ceilings so Day-1 players cannot skip Lv.8 Mythic / Lv.12 Transcendent gates!
 * - Lv.1~7: Guaranteed Weekly Featured LEGEND
 * - Lv.8~11: Guaranteed Weekly Featured MYTHIC
 * - Lv.12+: Guaranteed Weekly Featured TRANSCENDENT (or MYTHIC 50% / TRANSCENDENT 50% -> pure featured TRANSCENDENT at Lv.12+!)
 */
export function resolvePickupPityHero(
  summonLevel: number,
  banner: WeeklyPickupBanner,
  rng: () => number = Math.random
): CharacterDef {
  if (summonLevel >= 12 && CHARACTER_MAP[banner.transcendentId]) {
    return CHARACTER_MAP[banner.transcendentId];
  }
  if (summonLevel >= 8 && banner.mythicIds.length > 0) {
    const id = banner.mythicIds[Math.floor(rng() * banner.mythicIds.length)];
    if (CHARACTER_MAP[id]) return CHARACTER_MAP[id];
  }
  const id = banner.legendIds[Math.floor(rng() * banner.legendIds.length)];
  return CHARACTER_MAP[id] || CHARACTERS.find((c) => c.rarity === 'LEGEND') || CHARACTERS[0];
}
