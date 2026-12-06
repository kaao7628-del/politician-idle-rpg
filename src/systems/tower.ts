import { CharacterDef, Faction, Role } from '../types/game';

export type TowerRuleId =
  | 'BOOST_CONSERVATIVE'
  | 'BOOST_PROGRESSIVE'
  | 'BOOST_THIRD_PARTY'
  | 'BOOST_HISTORICAL'
  | 'HEAL_HALVED'
  | 'CDR_SURGE'
  | 'MELEE_BRAWL';

export interface TowerFloorRule {
  id: TowerRuleId;
  name: string;
  shortBadge: string;
  desc: string;
  badgeClass: string;
  factionBoost?: Faction;
  factionAtkPct?: number;
  factionHpPct?: number;
  factionCritDmgPct?: number;
  factionAspdPct?: number;
  factionSkillDmgPct?: number;
  healMult?: number; // e.g., 0.5 for 50% healing reduction
  allFinalDmgPct?: number;
  cdrBonusPct?: number; // e.g., 25 for -25% cooldown
  meleeFinalDmgPct?: number;
  meleeDmgReducePct?: number;
}

const TOWER_RULES: TowerFloorRule[] = [
  {
    id: 'BOOST_CONSERVATIVE',
    name: '보수 강화층',
    shortBadge: '보수 강화',
    desc: '보수 진영 아군 공격력 +35% · 치명 피해 +30%',
    badgeClass: 'bg-red-900/80 border-red-400/70 text-red-200',
    factionBoost: 'CONSERVATIVE',
    factionAtkPct: 35,
    factionCritDmgPct: 30,
  },
  {
    id: 'BOOST_PROGRESSIVE',
    name: '진보 강화층',
    shortBadge: '진보 강화',
    desc: '진보 진영 아군 공격력 +35% · 최대 체력 +25%',
    badgeClass: 'bg-blue-900/80 border-blue-400/70 text-blue-200',
    factionBoost: 'PROGRESSIVE',
    factionAtkPct: 35,
    factionHpPct: 25,
  },
  {
    id: 'BOOST_THIRD_PARTY',
    name: '제3지대 강화층',
    shortBadge: '제3 강화',
    desc: '제3지대 아군 공격력 +40% · 공격 속도 +20%',
    badgeClass: 'bg-amber-900/80 border-amber-400/70 text-amber-200',
    factionBoost: 'THIRD_PARTY',
    factionAtkPct: 40,
    factionAspdPct: 20,
  },
  {
    id: 'BOOST_HISTORICAL',
    name: '역사 강화층',
    shortBadge: '역사 강화',
    desc: '역사/전설 아군 공격력 +35% · 궁극기 피해 +30%',
    badgeClass: 'bg-yellow-900/80 border-yellow-400/70 text-yellow-200',
    factionBoost: 'HISTORICAL',
    factionAtkPct: 35,
    factionSkillDmgPct: 30,
  },
  {
    id: 'HEAL_HALVED',
    name: '회복 50% 반감 청문회층',
    shortBadge: '회복 반감',
    desc: '전투 중 모든 회복량 50% 반감 · 대신 아군 최종 피해 +15%',
    badgeClass: 'bg-purple-900/80 border-purple-400/70 text-purple-200',
    healMult: 0.5,
    allFinalDmgPct: 15,
  },
  {
    id: 'CDR_SURGE',
    name: '궁극기 쿨타임 -25% 폭주층',
    shortBadge: '쿨감 -25%',
    desc: '모든 아군 영웅 궁극기 쿨타임 25% 단축 (폭주 본회의)',
    badgeClass: 'bg-cyan-900/80 border-cyan-400/70 text-cyan-200',
    cdrBonusPct: 25,
  },
  {
    id: 'MELEE_BRAWL',
    name: '근접 강타층',
    shortBadge: '근접 강타',
    desc: '탱커·근딜 최종 피해 +45% · 받는 피해 -15%',
    badgeClass: 'bg-orange-900/80 border-orange-400/70 text-orange-200',
    meleeFinalDmgPct: 45,
    meleeDmgReducePct: 15,
  },
];

/**
 * Returns the active Parliamentary Rule for a given Infinite Tower floor (rotates every 5 floors).
 */
export function getTowerFloorRule(floor: number): TowerFloorRule {
  const safeFloor = Math.max(1, Math.floor(floor || 1));
  const blockIdx = Math.floor((safeFloor - 1) / 5) % TOWER_RULES.length;
  return TOWER_RULES[blockIdx];
}

export function getTowerBracketLabel(floor: number): string {
  const safeFloor = Math.max(1, Math.floor(floor || 1));
  const start = Math.floor((safeFloor - 1) / 5) * 5 + 1;
  return `${start}~${start + 4}층`;
}

/**
 * Computes the effective enemy stage level and boss stat multipliers for Infinite Tower (`본회의장`).
 * v2.1.0 Hardcore Gauntlet Scaling:
 * - Previously `floor + 2` with `0.72x` HP made Tower 1~50F trivial 0.2s stomps for mid-stage players.
 * - Now each Tower floor scales ~1.7~2.15 stage-tiers (`~1.44x` compound power per floor),
 *   starting around Stage 9 at 1F, Stage 26 at 10F, Stage 48 at 20F, Stage 115 at 50F,
 *   with every 5th floor (`5F, 10F, 15F...`) acting as a fierce Gatekeeper Showdown!
 */
export function getTowerDifficultySpec(floor: number): {
  effectiveStage: number;
  bossHpMult: number;
  bossAtkMult: number;
  guardHpMult: number;
  guardAtkMult: number;
  isGatekeeper: boolean;
} {
  const f = Math.max(1, Math.floor(floor || 1));
  const isGatekeeper = f % 5 === 0;
  const effectiveStage = Math.round(7 + f * 1.75 + Math.max(0, f - 10) * 0.4);
  const rampHp = 1.35 + Math.min(1.65, (f - 1) * 0.045);
  const rampAtk = 1.2 + Math.min(0.95, (f - 1) * 0.024);
  return {
    effectiveStage,
    bossHpMult: Number((rampHp * (isGatekeeper ? 1.42 : 1.0)).toFixed(2)),
    bossAtkMult: Number((rampAtk * (isGatekeeper ? 1.22 : 1.0)).toFixed(2)),
    guardHpMult: isGatekeeper ? 3.6 : 2.2,
    guardAtkMult: isGatekeeper ? 1.45 : 1.2,
    isGatekeeper,
  };
}

export interface TowerHeroModifiers {
  atkMult: number;
  hpMult: number;
  critDmgAdd: number;
  aspdMult: number;
  skillDmgMult: number;
  finalDmgMult: number;
  dmgTakenMult: number;
  cooldownMult: number;
  healMult: number;
  ruleApplied: boolean;
}

export function evaluateTowerHeroModifiers(
  rule: TowerFloorRule,
  def: Pick<CharacterDef, 'faction' | 'subFaction'>,
  activeRole: Role
): TowerHeroModifiers {
  const out: TowerHeroModifiers = {
    atkMult: 1,
    hpMult: 1,
    critDmgAdd: 0,
    aspdMult: 1,
    skillDmgMult: 1,
    finalDmgMult: 1,
    dmgTakenMult: 1,
    cooldownMult: 1,
    healMult: rule.healMult ?? 1,
    ruleApplied: false,
  };

  if (
    rule.factionBoost &&
    (def.faction === rule.factionBoost || def.subFaction === rule.factionBoost)
  ) {
    if (rule.factionAtkPct) out.atkMult *= 1 + rule.factionAtkPct / 100;
    if (rule.factionHpPct) out.hpMult *= 1 + rule.factionHpPct / 100;
    if (rule.factionCritDmgPct) out.critDmgAdd += rule.factionCritDmgPct;
    if (rule.factionAspdPct) out.aspdMult *= 1 + rule.factionAspdPct / 100;
    if (rule.factionSkillDmgPct) out.skillDmgMult *= 1 + rule.factionSkillDmgPct / 100;
    out.ruleApplied = true;
  }

  if (rule.allFinalDmgPct) {
    out.finalDmgMult *= 1 + rule.allFinalDmgPct / 100;
    out.ruleApplied = true;
  }

  if (rule.cdrBonusPct) {
    out.cooldownMult *= Math.max(0.5, 1 - rule.cdrBonusPct / 100);
    out.ruleApplied = true;
  }

  if (activeRole === 'TANK' || activeRole === 'MELEE') {
    if (rule.meleeFinalDmgPct) {
      out.finalDmgMult *= 1 + rule.meleeFinalDmgPct / 100;
      out.ruleApplied = true;
    }
    if (rule.meleeDmgReducePct) {
      out.dmgTakenMult *= Math.max(0.2, 1 - rule.meleeDmgReducePct / 100);
      out.ruleApplied = true;
    }
  }

  return out;
}
