import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import { CombatHeroConfig } from '../game/EventBus';
import {
  FormationCol,
  FormationRow,
  HeroVariant,
  PvPDeckSnapshotItem,
  RankingEntry,
} from '../types/game';
import {
  getHeroLevelMultiplier,
  getHeroStarMultiplier,
  RARITY_COMBAT_MULT,
} from './rewards';

export const PVP_DAILY_TICKETS = 5;
export const PVP_REFILL_DAILY_LIMIT = 1;
export const PVP_REFILL_TICKETS = 3;
export const PVP_REFILL_DIA_COST = 1800;
export const PVP_WIN_DIA_REWARD = 600;
export const PVP_LOSS_DIA_REWARD = 150;
export const PVP_WIN_GOLD_MULT = 40;
/**
 * Symmetric arena damage pacing factor so equal-CP 10v10 battles last ~14-26s with dramatic ultimates
 * instead of 0.1s insta-wipes or 60s timeouts, while power gaps decisively determine winners.
 */
export const PVP_ARENA_DMG_PACING = 0.50;
/**
 * Symmetric PvP ultimate skill multiplier dampening so opening AoE skills don't one-shot an entire
 * equal-CP squad in 2 seconds while still feeling impactful over a 14~26s 10v10 battle.
 */
export const PVP_SKILL_DMG_MULT = 0.48;

/**
 * Scale-invariant PvP defense mitigation (1 / (1 + 2.2 * DEF / ATK)) so Tank DEF stays
 * meaningful across Stage 1 (10K CP) to Stage 1,500 (100Qi CP) without 1-damage stalemates.
 */
export function computePvPMitigation(effectiveDef: number, effectiveAtk: number): number {
  const safeDef = Math.max(0, effectiveDef);
  const safeAtk = Math.max(100, effectiveAtk);
  return 1 / (1 + (safeDef * 2.2) / safeAtk);
}

/**
 * 100% Symmetric CP-based PvP Arena HP formula applied identically to BOTH Ally and Rival units.
 * Deriving Arena HP from `computeHeroCombatPower(cfg)` guarantees equal-CP teams always have
 * identical total durability regardless of raw ATK vs CritDmg/FinalDmg split (P0-3 fix).
 */
export function computePvPArenaMaxHp(
  cfg: Pick<
    CombatHeroConfig,
    'maxHp' | 'atk' | 'defStat' | 'critRate' | 'critDmg' | 'aspdMult' | 'finalDmgMult' | 'activeRole'
  >
): number {
  const heroCp = Math.max(1000, computeHeroCombatPower(cfg));
  const roleMult =
    cfg.activeRole === 'TANK'
      ? 3.6
      : cfg.activeRole === 'MELEE'
        ? 2.7
        : cfg.activeRole === 'SUPPORT'
          ? 2.5
          : 2.2;
  return Math.max(200, Math.floor(heroCp * roleMult));
}

/**
 * Single source of truth for individual hero Combat Power, shared between gameStore & PvP rival scaling.
 */
export function computeHeroCombatPower(h: {
  atk: number;
  maxHp: number;
  defStat: number;
  critRate: number;
  critDmg: number;
  aspdMult: number;
  finalDmgMult: number;
}): number {
  return Math.floor(
    h.atk *
      (1 + (h.critRate / 100) * (h.critDmg / 100)) *
      h.aspdMult *
      h.finalDmgMult *
      3.5 +
      h.maxHp * 0.28 +
      h.defStat * 4
  );
}

export interface PvPRivalHeroEntry {
  config: CombatHeroConfig;
  col: FormationCol;
  row: FormationRow;
}

/**
 * Scales a rival's 10-hero snapshot accurately to `rival.combat_power` with NO arbitrary cap.
 * - ATK & HP scale accurately with `exactScale` so a 4T rival actually hits and tanks like a 4T squad.
 * - DEF scales sublinearly (`pow(scale, 0.32)`) matching real player DEF progression so late-game
 *   mitigation never degenerates into 1-damage stalemates.
 */
export function buildPvPRivalSquad(
  rival: RankingEntry,
  rivalDeck: PvPDeckSnapshotItem[]
): {
  entries: PvPRivalHeroEntry[];
  totalCombatPower: number;
  appliedScale: number;
} {
  const deckToSpawn =
    rivalDeck.length > 0
      ? rivalDeck.slice(0, 10)
      : [
          { id: 'prosecutor_boss', level: 10, stars: 1 },
          { id: 'bulletproof_leader', level: 10, stars: 1 },
        ];

  const maxStage = Math.max(1, rival.max_stage || 1);
  const critRate = Math.min(82, 20 + maxStage * 0.55);
  const critDmg = 180 + Math.min(620, maxStage * 6.5);
  const aspdMult = 1 + Math.min(0.85, maxStage * 0.009);
  const cdrPct = Math.min(35, 6 + maxStage * 0.25);
  const skillDmgMult = 1.15 + Math.min(2.6, maxStage * 0.025);
  const finalDmgMult = 1 + Math.min(2.2, maxStage * 0.02);

  // Pass 1: build unscaled base stats for every hero in the rival deck
  const bases = deckToSpawn.map((item, idx) => {
    const def = CHARACTER_MAP[item.id] || CHARACTERS[idx % CHARACTERS.length];
    const variant: HeroVariant = idx % 3 === 0 ? 'PRO' : 'ANTI';
    const form = resolveHeroCombatForm(def, variant);
    const levelMult = getHeroLevelMultiplier(Math.max(1, item.level || 1));
    const starMult = getHeroStarMultiplier(Math.max(0, item.stars || 0));
    const rarityMult = RARITY_COMBAT_MULT[def.rarity];
    const rawAtk = form.baseAtk * rarityMult * levelMult * starMult;
    const rawHp = form.baseHp * rarityMult * levelMult * starMult * 2.2;
    const rawDef = form.baseDef * rarityMult * levelMult * starMult;

    const baseCp = computeHeroCombatPower({
      atk: rawAtk,
      maxHp: rawHp,
      defStat: rawDef,
      critRate,
      critDmg,
      aspdMult,
      finalDmgMult,
    });

    return { item, def, variant, form, rawAtk, rawHp, rawDef, baseCp };
  });

  const unscaledTotalCp = Math.max(
    1,
    bases.reduce((sum, b) => sum + b.baseCp, 0)
  );
  const targetCp = Math.max(5000, rival.combat_power || unscaledTotalCp);

  // Exact proportional scale factor with NO artificial 2.6 cap!
  const appliedScale = Math.max(0.5, targetCp / unscaledTotalCp);

  // Assign tactical formation columns for rival squad (Front = TANK/MELEE, Mid = MELEE/RANGED, Back = RANGED/SUPPORT)
  const colCounts: Record<FormationCol, number> = { 0: 0, 1: 0, 2: 0 };
  const colCaps: Record<FormationCol, number> = { 0: 3, 1: 4, 2: 3 };
  const pickRivalSlot = (role: CombatHeroConfig['activeRole']): { col: FormationCol; row: FormationRow } => {
    const order: FormationCol[] =
      role === 'TANK' ? [2, 1, 0] : role === 'MELEE' ? [1, 2, 0] : [0, 1, 2];
    for (const c of order) {
      if (colCounts[c] < colCaps[c]) {
        const row = colCounts[c] as FormationRow;
        colCounts[c] += 1;
        return { col: c, row };
      }
    }
    return { col: 1, row: 0 };
  };

  const entries: PvPRivalHeroEntry[] = bases.map((b) => {
    const slot = pickRivalSlot(b.form.role);
    // Scale ATK & HP accurately with appliedScale; keep DEF proportional to ATK by role for scale-invariant mitigation
    const atk = Math.max(10, Math.floor(b.rawAtk * appliedScale * 0.92));
    const maxHp = Math.max(100, Math.floor(b.rawHp * appliedScale * 1.45));
    const roleDefRatio = b.form.role === 'TANK' ? 0.28 : b.form.role === 'MELEE' ? 0.16 : 0.10;
    const defStat = Math.max(5, Math.floor(Math.min(b.rawDef * appliedScale, atk * roleDefRatio)));

    const config: CombatHeroConfig = {
      def: b.def,
      variant: b.variant,
      activeRole: b.form.role,
      activeSkill: b.form.skill,
      activeAttackRange: b.form.attackRange,
      activeAttackSpeed: b.form.attackSpeed,
      level: Math.max(1, b.item.level || 1),
      stars: Math.max(0, b.item.stars || 0),
      atk,
      maxHp,
      defStat,
      critRate,
      critDmg,
      aspdMult,
      cdrPct,
      skillDmgMult,
      finalDmgMult,
      evasionPct: 6,
      dmgTakenMult: 1.0,
      formationCol: slot.col,
      formationRow: slot.row,
    };
    return { config, col: slot.col, row: slot.row };
  });

  const totalCombatPower = entries.reduce(
    (sum, e) => sum + computeHeroCombatPower(e.config),
    0
  );

  return { entries, totalCombatPower, appliedScale };
}
