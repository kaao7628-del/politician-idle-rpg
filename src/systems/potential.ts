import {
  POTENTIAL_GRADE_ORDER,
  POTENTIAL_GRADE_RATES,
  POTENTIAL_PITY_MAX,
  POTENTIAL_STAT_META,
  POTENTIAL_STAT_ORDER,
  POTENTIAL_VALUES,
} from '../data/potentials';
import {
  HeroPotential,
  OwnedHero,
  PotentialGrade,
  PotentialLine,
  PotentialStat,
  Rarity,
} from '../types/game';

export { POTENTIAL_GRADE_RATES, POTENTIAL_VALUES };

export interface PotentialBonuses {
  atkPct: number;
  hpPct: number;
  critRatePct: number;
  critDmgPct: number;
  aspdPct: number;
  skillDmgPct: number;
  cdrPct: number;
  finalDmgPct: number;
}

/**
 * Unlocked potential lines:
 * - Base by star rank: ★1 -> 1 line, ★3 -> 2 lines, ★5 -> 3 lines
 * - High-tier ★0 floor (v1.8.1): MYTHIC opens 1 line immediately at ★0, TRANSCENDENT opens 2 lines immediately at ★0!
 */
export function unlockedLineCount(stars: number, rarity?: Rarity): 0 | 1 | 2 | 3 {
  const byStar = stars >= 5 ? 3 : stars >= 3 ? 2 : stars >= 1 ? 1 : 0;
  const byRarity = rarity === 'TRANSCENDENT' ? 2 : rarity === 'MYTHIC' ? 1 : 0;
  return Math.max(byStar, byRarity) as 0 | 1 | 2 | 3;
}

export function createEmptyPotential(): HeroPotential {
  return { lines: [null, null, null] };
}

export function normalizePotential(p?: HeroPotential): HeroPotential {
  const src = p?.lines || [];
  const lines: Array<PotentialLine | null> = [
    src[0] ? { ...src[0] } : null,
    src[1] ? { ...src[1] } : null,
    src[2] ? { ...src[2] } : null,
  ];
  const out: HeroPotential = { lines };
  if (p?.pending) {
    out.pending = [
      p.pending[0] ? { ...p.pending[0] } : null,
      p.pending[1] ? { ...p.pending[1] } : null,
      p.pending[2] ? { ...p.pending[2] } : null,
    ];
  }
  return out;
}

export function countLockedLines(lines: HeroPotential['lines']): number {
  let count = 0;
  for (const line of lines) {
    if (line && line.locked) count += 1;
  }
  return count;
}

export function canLockLine(
  lines: HeroPotential['lines'],
  lineIdx: 0 | 1 | 2,
  stars: number,
  rarity?: Rarity
): boolean {
  const unlocked = unlockedLineCount(stars, rarity);
  if (lineIdx >= unlocked) return false;
  const line = lines[lineIdx];
  if (!line) return false;
  if (line.locked) return true; // unlocking is always allowed
  const currentLocked = countLockedLines(lines);
  // Cannot lock all unlocked lines; max 2 locked lines
  return currentLocked < Math.min(2, unlocked - 1);
}

export function rerollCost(lines: HeroPotential['lines']): number {
  const locked = countLockedLines(lines);
  if (locked >= 2) return 4;
  if (locked === 1) return 2;
  return 1;
}

export function rollPotentialGrade(
  rng: () => number = Math.random,
  minGrade?: PotentialGrade
): PotentialGrade {
  const minIdx = minGrade ? POTENTIAL_GRADE_ORDER.indexOf(minGrade) : 0;
  const pool = POTENTIAL_GRADE_ORDER.slice(Math.max(0, minIdx));
  const totalWeight = pool.reduce((sum, g) => sum + POTENTIAL_GRADE_RATES[g], 0);
  let r = rng() * totalWeight;
  for (const g of pool) {
    r -= POTENTIAL_GRADE_RATES[g];
    if (r <= 0) return g;
  }
  return pool[pool.length - 1];
}

export function rollPotentialStat(
  grade: PotentialGrade,
  rng: () => number = Math.random
): PotentialStat {
  const pool = POTENTIAL_STAT_ORDER.filter((st) => POTENTIAL_VALUES[st][grade] !== undefined);
  const totalWeight = pool.reduce((sum, st) => sum + POTENTIAL_STAT_META[st].weight, 0);
  let r = rng() * totalWeight;
  for (const st of pool) {
    r -= POTENTIAL_STAT_META[st].weight;
    if (r <= 0) return st;
  }
  return pool[0];
}

export function rollPotential(
  cur: HeroPotential | undefined,
  stars: number,
  pity: number,
  rng: () => number = Math.random,
  rarity?: Rarity
): {
  pending: Array<PotentialLine | null>;
  nextPity: number;
  hitSss: boolean;
  hitSOrAbove: boolean;
  pityTriggered: boolean;
} {
  const unlocked = unlockedLineCount(stars, rarity);
  const base = normalizePotential(cur).lines;
  const pityTriggered = pity >= POTENTIAL_PITY_MAX;
  let pityConsumed = false;
  let hitSss = false;
  let hitSOrAbove = false;

  const pending: Array<PotentialLine | null> = [null, null, null];

  for (let i = 0; i < 3; i++) {
    if (i >= unlocked) {
      pending[i] = null;
      continue;
    }
    const existing = base[i];
    if (existing && existing.locked) {
      pending[i] = { ...existing };
      continue;
    }

    const usePity = pityTriggered && !pityConsumed;
    if (usePity) pityConsumed = true;

    const grade = rollPotentialGrade(rng, usePity ? 'SS' : undefined);
    const stat = rollPotentialStat(grade, rng);
    const value = POTENTIAL_VALUES[stat][grade]!;
    pending[i] = { stat, grade, value, locked: false };

    if (grade === 'SSS') hitSss = true;
    if (grade === 'S' || grade === 'SS' || grade === 'SSS') hitSOrAbove = true;
  }

  let nextPity: number;
  if (pityTriggered || hitSss) {
    nextPity = 0;
  } else {
    nextPity = Math.min(POTENTIAL_PITY_MAX, pity + 1);
  }

  return { pending, nextPity, hitSss, hitSOrAbove, pityTriggered };
}

export function computePotentialBonuses(p?: HeroPotential): PotentialBonuses {
  const out: PotentialBonuses = {
    atkPct: 0,
    hpPct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    aspdPct: 0,
    skillDmgPct: 0,
    cdrPct: 0,
    finalDmgPct: 0,
  };
  if (!p?.lines) return out;
  for (const line of p.lines) {
    if (!line) continue;
    switch (line.stat) {
      case 'ATK_PCT':
        out.atkPct += line.value;
        break;
      case 'HP_PCT':
        out.hpPct += line.value;
        break;
      case 'CRIT_RATE':
        out.critRatePct += line.value;
        break;
      case 'CRIT_DMG':
        out.critDmgPct += line.value;
        break;
      case 'ASPD_PCT':
        out.aspdPct += line.value;
        break;
      case 'SKILL_DMG':
        out.skillDmgPct += line.value;
        break;
      case 'CDR_PCT':
        out.cdrPct += line.value;
        break;
      case 'FINAL_DMG':
        out.finalDmgPct += line.value;
        break;
    }
  }
  return out;
}

export function countSssLines(
  ownedHeroes: Record<string, OwnedHero>,
  heroPotentials?: Record<string, HeroPotential>
): number {
  let count = 0;
  for (const oh of Object.values(ownedHeroes)) {
    const pot = oh.potential ?? heroPotentials?.[oh.id];
    if (!pot?.lines) continue;
    for (const line of pot.lines) {
      if (line && line.grade === 'SSS') count += 1;
    }
  }
  return count;
}

export function comparePotentialGrade(a: PotentialGrade, b: PotentialGrade): number {
  return POTENTIAL_GRADE_ORDER.indexOf(a) - POTENTIAL_GRADE_ORDER.indexOf(b);
}
