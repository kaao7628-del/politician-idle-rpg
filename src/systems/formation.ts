import { FormationCol, FormationCoord, FormationRow, Role } from '../types/game';

export interface FormationColumnBonus {
  col: FormationCol;
  label: string;
  shortLabel: string;
  slotCount: 3 | 4;
  bonusShort: string;
  bonusDesc: string;
  recommendedRoles: Role[];
  atkPct: number;
  hpPct: number;
  defPct: number;
  critRatePct: number;
  skillDmgPct: number;
  dmgReducePct: number;
  rangeBonus: number;
}

/**
 * 3-Column Tactical Formation (후열 3칸 · 중열 4칸 · 전열 3칸 = 총 10칸)
 * Left-to-right matches the live Phaser battlefield (Back left -> Front right facing enemies).
 */
export const FORMATION_COLUMNS: Record<FormationCol, FormationColumnBonus> = {
  0: {
    col: 0,
    label: '후열',
    shortLabel: '후열 3',
    slotCount: 3,
    bonusShort: '치확+8% · 피감8%',
    bonusDesc: '치명 확률 +8% · 사거리 보호(받는 피해 -8%, 사거리 +24)',
    recommendedRoles: ['RANGED', 'SUPPORT'],
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    critRatePct: 8,
    skillDmgPct: 0,
    dmgReducePct: 8,
    rangeBonus: 24,
  },
  1: {
    col: 1,
    label: '중열',
    shortLabel: '중열 4',
    slotCount: 4,
    bonusShort: '공격+10% · 스킬+8%',
    bonusDesc: '공격력 +10% · 궁극기 피해 +8%',
    recommendedRoles: ['MELEE', 'RANGED'],
    atkPct: 10,
    hpPct: 0,
    defPct: 0,
    critRatePct: 0,
    skillDmgPct: 8,
    dmgReducePct: 0,
    rangeBonus: 0,
  },
  2: {
    col: 2,
    label: '전열',
    shortLabel: '전열 3',
    slotCount: 3,
    bonusShort: '방어+15% · 체력+12%',
    bonusDesc: '방어력 +15% · 최대 체력 +12%',
    recommendedRoles: ['TANK', 'MELEE'],
    atkPct: 0,
    hpPct: 12,
    defPct: 15,
    critRatePct: 0,
    skillDmgPct: 0,
    dmgReducePct: 0,
    rangeBonus: 0,
  },
};

export const FORMATION_COL_ORDER: FormationCol[] = [0, 1, 2];

export function getColumnSlotCount(col: FormationCol): 3 | 4 {
  return col === 1 ? 4 : 3;
}

export function isValidFormationCoord(coord?: FormationCoord | null): coord is FormationCoord {
  if (!coord) return false;
  if (coord.col !== 0 && coord.col !== 1 && coord.col !== 2) return false;
  const maxRows = getColumnSlotCount(coord.col);
  return Number.isInteger(coord.row) && coord.row >= 0 && coord.row < maxRows;
}

export function formationKey(coord: FormationCoord): string {
  return `${coord.col}:${coord.row}`;
}

export function getFormationColumnBonus(col: FormationCol): FormationColumnBonus {
  return FORMATION_COLUMNS[col] ?? FORMATION_COLUMNS[1];
}

function getPreferredColOrderForRole(role: Role): FormationCol[] {
  switch (role) {
    case 'TANK':
      return [2, 1, 0];
    case 'MELEE':
      return [2, 1, 0];
    case 'RANGED':
      return [0, 1, 2];
    case 'SUPPORT':
      return [0, 1, 2];
  }
}

function pickFirstOpenSlot(
  occupied: Set<string>,
  preferredCols: FormationCol[]
): FormationCoord {
  for (const col of preferredCols) {
    const count = getColumnSlotCount(col);
    for (let r = 0; r < count; r++) {
      const coord: FormationCoord = { col, row: r as FormationRow };
      if (!occupied.has(formationKey(coord))) {
        return coord;
      }
    }
  }
  return { col: 1, row: 0 };
}

/**
 * Arranges all heroes in `deck` into optimal Front (TANK -> MELEE), Mid (MELEE/RANGED),
 * and Back (SUPPORT -> RANGED) slots so squishy ranged/support never get pushed into Frontline
 * while tanks or melee bruisers are available.
 */
export function buildOptimalFormation(
  deck: string[],
  getRole: (heroId: string) => Role
): Record<string, FormationCoord> {
  const result: Record<string, FormationCoord> = {};
  const occupied = new Set<string>();
  // Frontliners claim Front first (TANK), RANGED carries claim Back+Mid before SUPPORT, MELEE fills Front->Mid
  const priority: Record<Role, number> = { TANK: 0, RANGED: 1, MELEE: 2, SUPPORT: 3 };
  const sorted = [...deck].sort((a, b) => priority[getRole(a)] - priority[getRole(b)]);

  for (const heroId of sorted) {
    const role = getRole(heroId);
    const slot = pickFirstOpenSlot(occupied, getPreferredColOrderForRole(role));
    result[heroId] = slot;
    occupied.add(formationKey(slot));
  }
  return result;
}

/**
 * Ensures every hero in `deck` has a unique, valid tactical slot while preserving existing placements.
 */
export function normalizeFormation(
  deck: string[],
  existing: Record<string, FormationCoord> | undefined,
  getRole: (heroId: string) => Role
): Record<string, FormationCoord> {
  const result: Record<string, FormationCoord> = {};
  const occupied = new Set<string>();
  const deckSet = new Set(deck);

  // Pass 1: preserve valid existing slots for heroes currently in deck
  if (existing) {
    for (const heroId of deck) {
      if (!deckSet.has(heroId)) continue;
      const pos = existing[heroId];
      if (isValidFormationCoord(pos)) {
        const key = formationKey(pos);
        if (!occupied.has(key)) {
          result[heroId] = { col: pos.col, row: pos.row };
          occupied.add(key);
        }
      }
    }
  }

  // Pass 2: assign open role-preferred slots to any newly added or displaced heroes
  for (const heroId of deck) {
    if (result[heroId]) continue;
    const slot = pickFirstOpenSlot(occupied, getPreferredColOrderForRole(getRole(heroId)));
    result[heroId] = slot;
    occupied.add(formationKey(slot));
  }

  return result;
}

export function getFormationCellOccupant(
  formation: Record<string, FormationCoord>,
  target: FormationCoord
): string | null {
  for (const [heroId, pos] of Object.entries(formation)) {
    if (pos.col === target.col && pos.row === target.row) {
      return heroId;
    }
  }
  return null;
}

/**
 * Moves `heroId` into `target` slot; if occupied by another hero, swaps both cleanly.
 */
export function moveHeroToFormationSlot(
  existing: Record<string, FormationCoord> | undefined,
  deck: string[],
  heroId: string,
  target: FormationCoord,
  getRole: (heroId: string) => Role
): Record<string, FormationCoord> {
  if (!deck.includes(heroId) || !isValidFormationCoord(target)) {
    return normalizeFormation(deck, existing, getRole);
  }
  const normalized = normalizeFormation(deck, existing, getRole);
  const prevCoord = normalized[heroId];
  const occupant = getFormationCellOccupant(normalized, target);
  if (occupant === heroId) return normalized;

  const next = { ...normalized };
  next[heroId] = { col: target.col, row: target.row };
  if (occupant && prevCoord) {
    next[occupant] = { col: prevCoord.col, row: prevCoord.row };
  }
  return next;
}

/**
 * Maps a tactical (col, row) coordinate to concrete Phaser battlefield coordinates inside arena bounds.
 */
export function getArenaCoordForFormation(
  col: FormationCol,
  row: FormationRow,
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): { x: number; y: number } {
  const spanX = Math.max(120, bounds.maxX - bounds.minX);
  const spanY = Math.max(64, bounds.maxY - bounds.minY - 12);

  // col 0 = 후열 (left), col 1 = 중열 (middle), col 2 = 전열 (frontline)
  // Wide 3-column separation + alternating row stagger prevents shoulder-to-shoulder overlap
  const colFractions: Record<FormationCol, number> = {
    0: 0.04,
    1: 0.22,
    2: 0.40,
  };
  const slotCount = getColumnSlotCount(col);
  const clampedRow = Math.max(0, Math.min(slotCount - 1, row));
  const rowFrac = (clampedRow + 0.5) / slotCount;

  const rowStagger = (clampedRow % 2) * 14;
  const x = Math.min(
    bounds.maxX - 44,
    Math.max(bounds.minX, bounds.minX + spanX * colFractions[col] + rowStagger)
  );
  const y = Math.min(
    bounds.maxY - 6,
    Math.max(bounds.minY + 6, bounds.minY + 6 + rowFrac * spanY)
  );
  return { x, y };
}
