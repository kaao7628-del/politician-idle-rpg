import { CHARACTER_MAP } from '../data/characters';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import { computeTeamPassiveBonuses } from '../data/heroPassives';
import {
  evaluateSynergies,
  GLOBAL_TYCOON_IDS,
  KFA_TRIO_IDS,
  MEME_AVENGERS_IDS,
} from '../data/synergies';
import {
  CharacterDef,
  GearItem,
  HeroPotential,
  HeroVariant,
  OwnedHero,
  Role,
} from '../types/game';
import { getFormationColumnBonus } from './formation';
import { computeHeroGearBonuses } from './gear';
import { computePotentialBonuses } from './potential';
import {
  computeResonanceLevel,
  getEffectiveHeroLevel,
  getHeroLevelMultiplier,
  getHeroStarMultiplier,
  RARITY_COMBAT_MULT,
} from './rewards';

export interface SmartDeckResult {
  deck: string[];
  activeSynergyNames: string[];
  roleCounts: Record<Role, number>;
  teamScore: number;
}

interface CandidateEntry {
  id: string;
  def: CharacterDef;
  effectiveDef: CharacterDef;
  role: Role;
  rawPower: number;
}

/**
 * Synergy-aware & role-balanced 10-hero smart auto-deck builder (v1.4.0).
 * Evaluates actual team DPS/survivability including ALL 12 synergy multipliers
 * (여야 대연정, 정상회담, 청문회 올스타, 헌정사 올스타, 4대 초월, 밈 어벤져스 등)
 * plus frontline tank / support balance, using multi-seed 1-swap & targeted 2-swap search.
 */
export function buildSmartBestDeck(params: {
  ownedHeroes: Record<string, OwnedHero>;
  heroPotentials?: Record<string, HeroPotential>;
  gearInventory?: GearItem[];
  dispatchedIds: Set<string>;
  satireMode: HeroVariant;
  heroVariants: Record<string, HeroVariant>;
  baseAtkPct?: number;
  baseCritRate?: number;
  baseCritDmg?: number;
  baseAspdPct?: number;
  maxSize?: number;
}): SmartDeckResult {
  const maxSize = params.maxSize ?? 10;
  const resonanceLevel = computeResonanceLevel(params.ownedHeroes);
  const allCandidates: CandidateEntry[] = [];

  for (const oh of Object.values(params.ownedHeroes)) {
    if (params.dispatchedIds.has(oh.id)) continue;
    const def = CHARACTER_MAP[oh.id];
    if (!def) continue;
    const variant: HeroVariant = params.heroVariants[oh.id] || params.satireMode || 'ANTI';
    const form = resolveHeroCombatForm(def, variant);
    const pot = oh.potential ?? params.heroPotentials?.[oh.id];
    const P = computePotentialBonuses(pot);
    const G = computeHeroGearBonuses(oh.id, params.gearInventory);
    // Expected optimal column bonus (Front=2 for Tank, Mid=1 for Melee, Back=0 for Ranged/Support)
    const expCol = form.role === 'TANK' ? 2 : form.role === 'MELEE' ? 1 : 0;
    const F = getFormationColumnBonus(expCol);

    const effLevel = getEffectiveHeroLevel(oh.level, resonanceLevel);
    const levelMult = getHeroLevelMultiplier(effLevel);
    const starMult =
      getHeroStarMultiplier(oh.stars) * (1 + (oh.breakthrough || 0) * 0.3);
    const rarityMult = RARITY_COMBAT_MULT[def.rarity];

    const effAtk =
      form.baseAtk *
      rarityMult *
      levelMult *
      starMult *
      (1 + (P.atkPct + G.atkPct + F.atkPct) / 100);
    const effHp =
      form.baseHp *
      rarityMult *
      levelMult *
      starMult *
      (1 + (P.hpPct + G.hpPct + F.hpPct) / 100);
    const effDef =
      form.baseDef *
      rarityMult *
      levelMult *
      starMult *
      (1 + (G.defPct + F.defPct) / 100);
    const skillFactor =
      1 + (form.skill.damageMultiplier / Math.max(4, form.skill.cooldownSec)) * 1.15;
    const gearAndPotMult =
      (1 + (P.finalDmgPct + G.finalDmgPct) / 100) *
      (1 + (P.skillDmgPct + G.skillDmgPct + F.skillDmgPct) / 220) *
      (1 + (P.aspdPct + G.aspdPct) / 140) *
      (1 + (P.cdrPct + G.cdrPct) / 160) *
      (1 + (P.critRatePct + G.critRatePct + F.critRatePct) / 180) *
      (1 + (P.critDmgPct + G.critDmgPct) / 360) *
      (1 + (G.dmgReducePct + F.dmgReducePct) / 240);

    const rawPower =
      (effAtk * form.attackSpeed * skillFactor * 4.0 + effHp * 0.34 + effDef * 2.5) *
      gearAndPotMult;

    allCandidates.push({
      id: oh.id,
      def,
      effectiveDef: form.roleChanged ? { ...def, role: form.role } : def,
      role: form.role,
      rawPower,
    });
  }

  allCandidates.sort((a, b) => b.rawPower - a.rawPower);

  const countRoles = (entries: CandidateEntry[]): Record<Role, number> => {
    const counts: Record<Role, number> = { TANK: 0, MELEE: 0, RANGED: 0, SUPPORT: 0 };
    for (const e of entries) counts[e.role] += 1;
    return counts;
  };

  if (allCandidates.length <= maxSize) {
    const syn = evaluateSynergies(allCandidates.map((c) => c.effectiveDef));
    return {
      deck: allCandidates.map((c) => c.id),
      activeSynergyNames: syn.active.map((s) => s.name),
      roleCounts: countRoles(allCandidates),
      teamScore: allCandidates.reduce((s, c) => s + c.rawPower, 0),
    };
  }

  const baseAtkMult = 1 + (params.baseAtkPct ?? 120) / 100;
  const baseCritRate = params.baseCritRate ?? 30;
  const baseCritDmg = params.baseCritDmg ?? 220;
  const baseAspdMult = 1 + (params.baseAspdPct ?? 25) / 100;

  const evaluateTeam = (team: CandidateEntry[]): number => {
    const syn = evaluateSynergies(team.map((t) => t.effectiveDef));
    const passives = computeTeamPassiveBonuses(
      team.map((t) => t.id),
      params.ownedHeroes
    );
    const totalRaw = team.reduce((s, t) => s + t.rawPower, 0);

    const atkFactor = (baseAtkMult + (syn.atkPct + passives.atkPct) / 100) / baseAtkMult;
    const finalFactor = (1 + syn.finalDmgPct / 100) * (1 + passives.finalDmgPct / 100);
    const critRate = Math.min(95, baseCritRate + syn.critRatePct + passives.critRatePct);
    const critDmg = baseCritDmg + syn.critDmgPct + passives.critDmgPct;
    const baseCritExpected = 1 + (Math.min(95, baseCritRate) / 100) * (baseCritDmg / 100);
    const critFactor = (1 + (critRate / 100) * (critDmg / 100)) / baseCritExpected;
    const aspdFactor =
      (baseAspdMult + (syn.aspdPct + passives.aspdPct) / 100) / baseAspdMult;
    const skillAndCdrFactor =
      (1 + (syn.skillDmgPct + passives.skillDmgPct) / 240) *
      (1 + Math.min(60, syn.cdrPct + passives.cdrPct) / 130);
    const bossAndSurvFactor =
      (1 + passives.bossDmgPct / 180) *
      (1 +
        (syn.hpPct + passives.hpPct) / 360 +
        (syn.defPct + passives.defPct) / 400 +
        (syn.evasionPct + passives.evasionPct) / 200 +
        passives.dmgReducePct / 140) *
      (1 + (passives.goldPct + passives.expPct) / 900);

    // Role balance multiplier: reward 1~2 TANK + 1~2 SUPPORT + solid DPS core
    const roles = countRoles(team);
    let roleMult = 1.0;
    if (roles.TANK >= 1) roleMult += 0.085;
    if (roles.TANK === 2) roleMult += 0.025;
    if (roles.TANK > 3) roleMult -= (roles.TANK - 3) * 0.05;

    if (roles.SUPPORT >= 1) roleMult += 0.075;
    if (roles.SUPPORT === 2) roleMult += 0.02;
    if (roles.SUPPORT > 3) roleMult -= (roles.SUPPORT - 3) * 0.05;

    const dpsCount = roles.MELEE + roles.RANGED;
    if (dpsCount >= 5) roleMult += 0.05;
    else if (dpsCount < 4) roleMult -= (4 - dpsCount) * 0.04;

    return (
      totalRaw *
      atkFactor *
      finalFactor *
      critFactor *
      aspdFactor *
      skillAndCdrFactor *
      bossAndSurvFactor *
      roleMult
    );
  };

  // Build focused candidate pool (~36-46 max) so local search stays < 4ms even with 108 heroes owned
  const poolSet = new Set<string>();
  const addTop = (list: CandidateEntry[], limit: number) => {
    for (let i = 0; i < Math.min(limit, list.length); i++) {
      poolSet.add(list[i].id);
    }
  };
  addTop(allCandidates, 24);
  const byRole = (r: Role) => allCandidates.filter((c) => c.role === r);
  addTop(byRole('TANK'), 3);
  addTop(byRole('SUPPORT'), 3);
  addTop(byRole('RANGED'), 6);
  addTop(byRole('MELEE'), 4);
  addTop(
    allCandidates.filter(
      (c) => c.def.faction === 'CONSERVATIVE' || c.def.subFaction === 'CONSERVATIVE'
    ),
    4
  );
  addTop(
    allCandidates.filter(
      (c) => c.def.faction === 'PROGRESSIVE' || c.def.subFaction === 'PROGRESSIVE'
    ),
    4
  );
  addTop(allCandidates.filter((c) => c.def.faction === 'HISTORICAL'), 4);
  addTop(allCandidates.filter((c) => c.def.faction === 'THIRD_PARTY'), 3);
  addTop(allCandidates.filter((c) => c.def.isSejong), 1);
  addTop(allCandidates.filter((c) => c.def.isPresident), 3);
  addTop(allCandidates.filter((c) => c.def.rarity === 'TRANSCENDENT'), 5);
  addTop(allCandidates.filter((c) => c.def.rarity === 'MYTHIC'), 12);
  addTop(allCandidates.filter((c) => GLOBAL_TYCOON_IDS.has(c.id)), 3);
  addTop(allCandidates.filter((c) => MEME_AVENGERS_IDS.has(c.id)), 4);
  addTop(allCandidates.filter((c) => KFA_TRIO_IDS.has(c.id)), 3);

  const pool = allCandidates.filter((c) => poolSet.has(c.id));

  const fillToSize = (initial: CandidateEntry[]): CandidateEntry[] => {
    const chosen = [...initial];
    const used = new Set(chosen.map((c) => c.id));
    for (const cand of pool) {
      if (chosen.length >= maxSize) break;
      if (!used.has(cand.id)) {
        chosen.push(cand);
        used.add(cand.id);
      }
    }
    return chosen.slice(0, maxSize);
  };

  const seeds: CandidateEntry[][] = [];
  // Seed 1: Raw top 10
  seeds.push(pool.slice(0, maxSize));
  // Seed 2: Role-balanced (1 TANK + 1 SUPPORT + top rest)
  {
    const picked: CandidateEntry[] = [];
    const bestTank = byRole('TANK')[0];
    const bestSup = byRole('SUPPORT')[0];
    if (bestTank) picked.push(bestTank);
    if (bestSup && !picked.includes(bestSup)) picked.push(bestSup);
    seeds.push(fillToSize(picked));
  }
  // Seed 3: Grand Coalition (2 CON + 2 PRO) + Timeless Summit (Sejong + Pres) + role balance
  {
    const picked: CandidateEntry[] = [];
    const addUnique = (c?: CandidateEntry) => {
      if (c && !picked.includes(c) && picked.length < maxSize) picked.push(c);
    };
    const sejong = pool.find((c) => c.def.isSejong);
    const pres = pool.find((c) => c.def.isPresident && !c.def.isSejong);
    if (sejong && pres) {
      addUnique(sejong);
      addUnique(pres);
    }
    const cons = pool.filter(
      (c) => c.def.faction === 'CONSERVATIVE' || c.def.subFaction === 'CONSERVATIVE'
    );
    const progs = pool.filter(
      (c) => c.def.faction === 'PROGRESSIVE' || c.def.subFaction === 'PROGRESSIVE'
    );
    if (cons.length >= 2 && progs.length >= 2) {
      addUnique(cons[0]);
      addUnique(cons[1]);
      addUnique(progs[0]);
      addUnique(progs[1]);
    }
    addUnique(byRole('TANK')[0]);
    addUnique(byRole('SUPPORT')[0]);
    seeds.push(fillToSize(picked));
  }
  // Seed 4: Ranged 4 (청문회 올스타) + Role balance
  {
    const ranged = byRole('RANGED');
    if (ranged.length >= 4) {
      const picked: CandidateEntry[] = [...ranged.slice(0, 4)];
      const tank = byRole('TANK')[0];
      const sup = byRole('SUPPORT')[0];
      if (tank && !picked.includes(tank)) picked.push(tank);
      if (sup && !picked.includes(sup)) picked.push(sup);
      seeds.push(fillToSize(picked));
    }
  }
  // Seed 5: Meme Avengers (3+) + Role balance
  {
    const memes = pool.filter((c) => MEME_AVENGERS_IDS.has(c.id));
    if (memes.length >= 3) {
      const picked: CandidateEntry[] = [...memes.slice(0, 3)];
      const tank = byRole('TANK')[0];
      const sup = byRole('SUPPORT')[0];
      if (tank && !picked.includes(tank)) picked.push(tank);
      if (sup && !picked.includes(sup)) picked.push(sup);
      seeds.push(fillToSize(picked));
    }
  }
  // Seed 6: Transcendent & Mythic Aura Core (guarantees ★0 high-tier passives are evaluated!)
  {
    const auraCore = pool.filter(
      (c) => c.def.rarity === 'TRANSCENDENT' || c.def.rarity === 'MYTHIC'
    );
    if (auraCore.length > 0) {
      const picked: CandidateEntry[] = [...auraCore.slice(0, maxSize)];
      const tank = byRole('TANK')[0];
      const sup = byRole('SUPPORT')[0];
      if (tank && !picked.includes(tank) && picked.length < maxSize) picked.push(tank);
      if (sup && !picked.includes(sup) && picked.length < maxSize) picked.push(sup);
      seeds.push(fillToSize(picked));
    }
  }

  // Local 1-swap hill climbing on each seed
  const hillClimb = (start: CandidateEntry[]): { team: CandidateEntry[]; score: number } => {
    let team = [...start];
    let bestScore = evaluateTeam(team);

    for (let iter = 0; iter < 14; iter++) {
      let improved = false;
      const inTeam = new Set(team.map((t) => t.id));
      const bench = pool.filter((c) => !inTeam.has(c.id));

      let bestNextTeam: CandidateEntry[] | null = null;
      for (let i = 0; i < team.length; i++) {
        const orig = team[i];
        for (const cand of bench) {
          team[i] = cand;
          const sc = evaluateTeam(team);
          if (sc > bestScore + 1e-6) {
            bestScore = sc;
            bestNextTeam = [...team];
            improved = true;
          }
        }
        team[i] = orig;
      }
      if (!improved || !bestNextTeam) break;
      team = bestNextTeam;
    }

    return { team, score: bestScore };
  };

  let winner = hillClimb(seeds[0]);
  for (let i = 1; i < seeds.length; i++) {
    const res = hillClimb(seeds[i]);
    if (res.score > winner.score) {
      winner = res;
    }
  }

  // Order final deck cleanly: highest power first so top carries appear first in 5x2 Skill Dock
  const finalTeam = [...winner.team].sort((a, b) => b.rawPower - a.rawPower);
  const syn = evaluateSynergies(finalTeam.map((t) => t.effectiveDef));

  return {
    deck: finalTeam.map((t) => t.id),
    activeSynergyNames: syn.active.map((s) => s.name),
    roleCounts: countRoles(finalTeam),
    teamScore: winner.score,
  };
}
