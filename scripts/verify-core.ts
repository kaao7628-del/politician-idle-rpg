import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { BOND_STORIES, computeBondBonuses, isBondUnlocked } from '../src/data/bonds';
import { CHARACTERS, CHARACTER_MAP } from '../src/data/characters';
import {
  CASH_PACKAGES,
  CASH_PACKAGE_MAP,
  checkPackageUnlock,
  DAILY_CASH_STIPEND_WON,
  getSalvageableShardCount,
  MIN_SALVAGE_STARS,
  SHARD_SHOP_ITEMS,
} from '../src/data/cashPackages';
import { DUAL_FORM_COMBAT, resolveHeroCombatForm } from '../src/data/dualFormCombat';
import {
  computeTeamPassiveBonuses,
  getPassiveStarScale,
  HERO_PASSIVES,
  resolveHeroPassive,
} from '../src/data/heroPassives';
import { getEffectLabel } from '../src/data/effectLabels';
import { GEAR_SETS, GEAR_SLOTS } from '../src/data/gear';
import { getStageEnemyStats } from '../src/data/monsters';
import {
  getCampaignChapterInfo,
  getStagePoliticianBoss,
  getTowerPoliticianBoss,
  POLITICIAN_BOSS_ROSTER,
} from '../src/data/politicianBosses';
import { getGuideQuest, getPoliticalRank } from '../src/systems/guideQuests';
import {
  calculateSummonLevel,
  getRequiredPullsForLevel,
  SUMMON_LEVELS,
} from '../src/data/summonRates';
import { evaluateSynergies } from '../src/data/synergies';
import {
  decodeSaveCode,
  encodeSaveCode,
  migrateSave,
  SAVE_VERSION,
} from '../src/services/storageAdapter';
import { buildSmartBestDeck } from '../src/systems/autoDeck';
import { makeEmptyDaily, makeEmptyLifetimeStats, rolloverDaily } from '../src/systems/daily';
import {
  computeDungeonBaseRewards,
  computeDungeonClearRewards,
  DUNGEON_EXTRA_DAILY_LIMIT,
  DUNGEON_EXTRA_DIA_COST,
  DUNGEON_META,
} from '../src/systems/dungeonRewards';
import { makeEmptyExpeditions } from '../src/systems/expedition';
import {
  buildOptimalFormation,
  getArenaCoordForFormation,
  getFormationColumnBonus,
  moveHeroToFormationSlot,
  normalizeFormation,
} from '../src/systems/formation';
import {
  computeHeroGearBonuses,
  createStarterGearKit,
  getBulkGearEnhanceCost,
  getGearDismantleGold,
  getGearEffectiveStats,
  getGearEnhanceCost,
  MAX_GEAR_LEVEL,
  planAutoEquipGear,
  rollGearItem,
} from '../src/systems/gear';
import { buildAttendanceReward, getAttendancePreviewBundle } from '../src/systems/missions';
import { canLockLine, unlockedLineCount } from '../src/systems/potential';
import { computeBuildingPendingHarvest, makeDefaultTownState } from '../src/systems/town';
import {
  buildPvPRivalSquad,
  computeHeroCombatPower,
  computePvPArenaMaxHp,
  computePvPMitigation,
  PVP_ARENA_DMG_PACING,
  PVP_DAILY_TICKETS,
  PVP_REFILL_DAILY_LIMIT,
  PVP_SKILL_DMG_MULT,
  PVP_WIN_DIA_REWARD,
} from '../src/systems/pvp';
import {
  applyRewardBundle,
  computeResonanceLevel,
  getBulkHeroLevelUpCost,
  getBulkUpgradeCost,
  getEffectiveHeroLevel,
  getHeroLevelMultiplier,
  getHeroLevelUpCost,
  getNextMilestoneLevel,
  getUpgradeAtkMultiplier,
  getUpgradeCost,
  getUpgradeHpMultiplier,
  getUpgradeTier,
  HERO_BREAK_START,
  HERO_BREAK_STEP,
  HERO_LEVEL_TIER_MULT,
  RARITY_COMBAT_MULT,
  UPGRADE_ATK_TIER_MULT,
  UPGRADE_HP_TIER_MULT,
  UPGRADE_TIER_START,
  UPGRADE_TIER_STEP,
} from '../src/systems/rewards';
import { evaluateTowerHeroModifiers, getTowerFloorRule } from '../src/systems/tower';
import {
  countClaimableSeasonPassRewards,
  getSeasonPassTier,
  makeDefaultSeasonPass,
  SEASON_PASS_MAX_TIER,
  SEASON_PASS_TIERS,
  SEASON_XP_PER_TIER,
} from '../src/systems/seasonPass';
import { evaluatePartyCoop, makeDefaultPartyCoop } from '../src/systems/partyRaid';
import {
  getWeeklyPickupBanner,
  PICKUP_PITY_MAX,
  resolvePickupPityHero,
} from '../src/systems/weeklyEvents';
import { formatMult, formatNum } from '../src/utils/format';
import { getRenderDpr, SD_HERO_CANVAS_SIZE, setEcoRenderMode } from '../src/utils/sdRenderer';
import { sound } from '../src/utils/sound';
import { CharacterDef, GameState, GearItem, HeroVariant, OwnedHero, RankingEntry } from '../src/types/game';

function makeDefaultState(): GameState {
  return {
    saveVersion: SAVE_VERSION,
    playerId: 'test_player',
    nickname: '테스트의원',
    roomCode: 'yeouido777',
    accessGranted: true,
    gold: 0,
    diamonds: 3000,
    exp: 0,
    cashWon: DAILY_CASH_STIPEND_WON,
    soulStones: 0,
    pollDice: 10,
    dicePity: 0,
    stage: 1,
    maxStage: 1,
    towerFloor: 1,
    arenaScore: 1000,
    arenaWins: 0,
    arenaLosses: 0,
    autoBoss: true,
    autoSkill: true,
    satireMode: 'ANTI',
    heroVariants: {},
    gameSpeed: 1,
    vipPassActive: false,
    sfxEnabled: true,
    bgmEnabled: true,
    screenShakeEnabled: true,
    ecoMode: false,
    ownedPackages: {},
    monthlyPassDaysLeft: 0,
    summonLevel: 1,
    summonExp: 0,
    totalSummons: 0,
    relicSummons: 0,
    specialFundClicks: 0,
    upgrades: { atk: 1, hp: 1, critRate: 0, critDmg: 0, aspd: 0, goldGain: 0 },
    ownedHeroes: {
      rookie_mp: { id: 'rookie_mp', level: 1, stars: 0, copies: 0 },
    },
    heroPotentials: {},
    deck: ['rookie_mp'],
    formation: { rookie_mp: { col: 1, row: 0 } },
    gearInventory: createStarterGearKit(),
    ownedRelics: {},
    dungeonTickets: { gold: 3, exp: 3, raid: 3, lastResetDate: '2026-12-01' },
    dungeonClears: { gold: 0, exp: 0, raid: 0 },
    pvpTickets: { left: PVP_DAILY_TICKETS, refillsUsed: 0, lastResetDate: '2026-12-01' },
    towerAutoClimb: false,
    claimedBonds: [],
    partyPointsEarned: 0,
    traits: {},
    traitResetsUsed: 0,
    expeditions: makeEmptyExpeditions(),
    ingredients: { soju: 0, pork: 0, kimbap: 0, hanwoo: 0 },
    activeBuffs: [],
    worldBoss: {
      date: '2026-12-01',
      attemptsLeft: 2,
      extraBought: 0,
      bestDamage: 0,
      bestTier: 0,
      lastDamage: 0,
    },
    daily: makeEmptyDaily('2026-12-01', true),
    stats: makeEmptyLifetimeStats(),
    attendance: { cycle: 1, day: 0, lastClaimDate: '' },
    achievements: {},
    equippedTitle: null,
    unlockedMilestones: [],
    questStep: 0,
    lastSavedAt: Date.now(),
  };
}

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error(err);
  }
}

console.log('=== Politician Idle RPG v1.5.0 Core Verification Suite ===');

// ---------------------------------------------------------------------------
// 1. Pillar 1: Exponential Balance & Overflow Safety
// ---------------------------------------------------------------------------
test('P1: Upgrade & hero level multipliers handle boundary & monotonic jumps', () => {
  assert.equal(getUpgradeAtkMultiplier(0), 1);
  assert.equal(getUpgradeAtkMultiplier(1), 1);
  assert.equal(getUpgradeHpMultiplier(0), 1);
  assert.equal(getUpgradeHpMultiplier(1), 1);
  assert.equal(getHeroLevelMultiplier(0), 1);
  assert.equal(getHeroLevelMultiplier(1), 1);

  assert.equal(getUpgradeTier(1), 0);
  assert.equal(getUpgradeTier(99), 0);
  assert.equal(getUpgradeTier(100), 1);
  assert.equal(getUpgradeTier(125), 2);

  assert.equal(getNextMilestoneLevel(1, UPGRADE_TIER_STEP, UPGRADE_TIER_START), 100);
  assert.equal(getNextMilestoneLevel(100, UPGRADE_TIER_STEP, UPGRADE_TIER_START), 125);
  assert.equal(getNextMilestoneLevel(124, UPGRADE_TIER_STEP, UPGRADE_TIER_START), 125);
  assert.equal(getNextMilestoneLevel(125, UPGRADE_TIER_STEP, UPGRADE_TIER_START), 150);
  assert.equal(getNextMilestoneLevel(1, HERO_BREAK_STEP, HERO_BREAK_START), 60);
  assert.equal(getNextMilestoneLevel(60, HERO_BREAK_STEP, HERO_BREAK_START), 70);

  // Strict monotonicity across levels 1..500
  let prevAtk = getUpgradeAtkMultiplier(1);
  let prevHp = getUpgradeHpMultiplier(1);
  let prevHero = getHeroLevelMultiplier(1);
  for (let lv = 2; lv <= 500; lv++) {
    const curAtk = getUpgradeAtkMultiplier(lv);
    const curHp = getUpgradeHpMultiplier(lv);
    const curHero = getHeroLevelMultiplier(lv);
    assert.ok(curAtk > prevAtk, `ATK mult must increase at lv ${lv}`);
    assert.ok(curHp > prevHp, `HP mult must increase at lv ${lv}`);
    assert.ok(curHero > prevHero, `Hero mult must increase at lv ${lv}`);
    prevAtk = curAtk;
    prevHp = curHp;
    prevHero = curHero;
  }

  // Verify exact tier multiplier ratio across full tier periods (100 -> 125, 60 -> 70)
  const atkTierRatio = getUpgradeAtkMultiplier(125) / getUpgradeAtkMultiplier(100);
  assert.ok(Math.abs(atkTierRatio - UPGRADE_ATK_TIER_MULT) < 1e-6);
  const hpTierRatio = getUpgradeHpMultiplier(125) / getUpgradeHpMultiplier(100);
  assert.ok(Math.abs(hpTierRatio - UPGRADE_HP_TIER_MULT) < 1e-6);
  const heroTierRatio = getHeroLevelMultiplier(70) / getHeroLevelMultiplier(60);
  assert.ok(Math.abs(heroTierRatio - HERO_LEVEL_TIER_MULT) < 1e-6);
});

test('P1: Stage 1 -> 1,500 realistic cumulative simulation maintains balanced TTK', () => {
  function maxLevelForBudget(baseCost: number, growth: number, budget: number): number {
    let lv = 1;
    let spent = 0;
    while (lv < 5000) {
      const c = Math.floor(baseCost * Math.pow(growth, lv - 1));
      if (!Number.isFinite(c) || spent + c > budget) break;
      spent += c;
      lv++;
    }
    return lv;
  }

  const checkpoints = [1, 10, 20, 40, 60, 88, 120, 200, 350, 500, 750, 1000, 1500];
  for (const st of checkpoints) {
    const enemy = getStageEnemyStats(st);
    assert.ok(Number.isFinite(enemy.hp) && enemy.hp > 0, `Enemy HP finite at St.${st}`);
    assert.ok(Number.isFinite(enemy.atk) && enemy.atk > 0, `Enemy ATK finite at St.${st}`);

    const bossHp = enemy.hp * 9.5;
    const goldBonus = 1 + Math.min(6, st * 0.05);
    const expBonus = 1 + Math.min(5, st * 0.04);
    const goldBudget = enemy.goldReward * 25 * goldBonus;
    const expBudget = enemy.expReward * 25 * expBonus;

    const atkLv = maxLevelForBudget(40, 1.13, goldBudget * 0.45);
    const hpLv = maxLevelForBudget(35, 1.12, goldBudget * 0.35);
    const heroLv = maxLevelForBudget(45, 1.16, expBudget * 0.10);

    const uA = getUpgradeAtkMultiplier(atkLv);
    const uH = getUpgradeHpMultiplier(hpLv);
    const hM = getHeroLevelMultiplier(heroLv);
    assert.ok(Number.isFinite(uA) && Number.isFinite(uH) && Number.isFinite(hM));

    const deckCount = st < 5 ? 4 : st < 15 ? 7 : 10;
    const avgAtk = st < 10 ? 90 : st < 30 ? 160 : st < 70 ? 240 : 310;
    const metaAtk =
      st <= 5 ? 1.2 : st <= 15 ? 3 : st <= 40 ? 12 : st <= 88 ? 80 : st <= 200 ? 500 : st <= 500 ? 3000 : 12000;
    const teamDps = deckCount * avgAtk * uA * hM * metaAtk;
    const bossTtk = bossHp / teamDps;
    const tankHp = 2400 * 2.2 * uH * hM * Math.pow(metaAtk, 0.45);
    const tankSurvHits = tankHp / (enemy.atk * 2.2);

    assert.ok(
      bossTtk >= 0.3 && bossTtk <= 30,
      `St.${st}: bossTTK ${bossTtk.toFixed(2)}s out of [0.3s, 30s] balanced band`
    );
    assert.ok(
      tankSurvHits >= 20 && tankSurvHits <= 5000,
      `St.${st}: tankSurv ${tankSurvHits.toFixed(1)} hits out of healthy band`
    );
  }
});

test('P1: Upgrade/LevelUp cost overflow & number formatting edge cases', () => {
  assert.ok(Number.isFinite(getUpgradeCost('atk', 100, 0)) && getUpgradeCost('atk', 100, 0) > 0);
  assert.ok(Number.isFinite(getHeroLevelUpCost(100)) && getHeroLevelUpCost(100) > 0);
  // Extreme level overflow safely returns Infinity (never NaN) and bulk cost refuses purchase
  assert.equal(getUpgradeCost('atk', 10000, 0), Infinity);
  assert.equal(getHeroLevelUpCost(10000), Infinity);
  assert.equal(getBulkUpgradeCost('atk', 10000, 10, 1e300).levels, 0);
  assert.equal(getBulkHeroLevelUpCost(10000, 10, 1e300).levels, 0);

  assert.equal(formatNum(0), '0');
  assert.equal(formatNum(NaN), '0');
  assert.equal(formatNum(Infinity), 'MAX');
  assert.equal(formatNum(-100), '-100');
  assert.ok(formatNum(1e15).length > 0 && !formatNum(1e15).includes('NaN'));
  assert.ok(formatNum(1e120).length > 0 && !formatNum(1e120).includes('NaN'));
  assert.equal(formatMult(1), '1.00');
  assert.equal(formatMult(125.4), '125.4');
  assert.equal(formatMult(0), '0.00');
  assert.equal(formatMult(NaN), '1.00');
  assert.equal(formatMult(Infinity), 'MAX');
  assert.ok(formatMult(25000).endsWith('K'));
});

// ---------------------------------------------------------------------------
// 2. Pillar 2: Economy (₩150,000), Package Locks & Summon Rates
// ---------------------------------------------------------------------------
test('P2: Daily cash stipend restored to ₩150,000 & progression locks enforced', () => {
  assert.equal(DAILY_CASH_STIPEND_WON, 150_000);
  assert.equal(CASH_PACKAGES.length, 10);

  // Day-1 progression: summonLevel 1, maxStage 1
  const day1 = { summonLevel: 1, maxStage: 1 };
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_ad_remove_vip, day1).unlocked, true);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_auto_hunt_master, day1).unlocked, true);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_monthly_pass, day1).unlocked, true);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_dia_pouch, day1).unlocked, true);

  // Progression-gated packages MUST be locked on Day 1
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_dmg_12x, { summonLevel: 1, maxStage: 4 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_dmg_12x, { summonLevel: 1, maxStage: 5 }).unlocked, true);

  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_dmg_20x, { summonLevel: 1, maxStage: 19 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_dmg_20x, { summonLevel: 1, maxStage: 20 }).unlocked, true);

  // Mythic starter requires Summon Lv.8 & Stage 15
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_mythic_starter, { summonLevel: 7, maxStage: 15 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_mythic_starter, { summonLevel: 8, maxStage: 14 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_mythic_starter, { summonLevel: 8, maxStage: 15 }).unlocked, true);

  // Transcendent emperor requires Summon Lv.12 & Stage 35
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_transcendent_emperor, { summonLevel: 11, maxStage: 35 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_transcendent_emperor, { summonLevel: 12, maxStage: 34 }).unlocked, false);
  assert.equal(checkPackageUnlock(CASH_PACKAGE_MAP.pkg_transcendent_emperor, { summonLevel: 12, maxStage: 35 }).unlocked, true);
});

test('P2: Summon level thresholds & probability sums match 100%', () => {
  assert.equal(SUMMON_LEVELS.length, 30);
  for (const tier of SUMMON_LEVELS) {
    const sum = Object.values(tier.rates).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 100) < 0.02, `Tier Lv.${tier.level} rates sum to ${sum}`);
  }

  assert.equal(getRequiredPullsForLevel(5), 200);
  assert.equal(getRequiredPullsForLevel(8), 600);
  assert.equal(getRequiredPullsForLevel(12), 1200);
  assert.equal(getRequiredPullsForLevel(30), 25000);

  assert.equal(calculateSummonLevel(0).level, 1);
  assert.equal(calculateSummonLevel(-10).level, 1);
  assert.equal(calculateSummonLevel(199).level, 4);
  assert.equal(calculateSummonLevel(200).level, 5);
  assert.equal(calculateSummonLevel(599).level, 7);
  assert.equal(calculateSummonLevel(600).level, 8);
  assert.equal(calculateSummonLevel(1199).level, 11);
  assert.equal(calculateSummonLevel(1200).level, 12);
  assert.equal(calculateSummonLevel(24999).level, 29);
  assert.equal(calculateSummonLevel(25000).level, 30);
  assert.equal(calculateSummonLevel(9999999).level, 30);

  // Rarity unlock verification
  assert.equal(SUMMON_LEVELS[3].rates.LEGEND, 0);
  assert.ok(SUMMON_LEVELS[4].rates.LEGEND > 0);
  assert.equal(SUMMON_LEVELS[6].rates.MYTHIC, 0);
  assert.ok(SUMMON_LEVELS[7].rates.MYTHIC > 0);
  assert.equal(SUMMON_LEVELS[10].rates.TRANSCENDENT, 0);
  assert.ok(SUMMON_LEVELS[11].rates.TRANSCENDENT > 0);
});

// ---------------------------------------------------------------------------
// 3. Pillar 3: 52/52 Dual Form Combat Swap & Smart Auto-Deck
// ---------------------------------------------------------------------------
test('P3: All 52 dual-form heroes have distinct PRO vs ANTI real combat forms', () => {
  const dualHeroes = CHARACTERS.filter((c) => Boolean(c.dualForm));
  assert.equal(dualHeroes.length, 52, `Expected 52 dual-form heroes, got ${dualHeroes.length}`);

  const combatIds = Object.keys(DUAL_FORM_COMBAT);
  assert.equal(combatIds.length, 52, `Expected 52 DUAL_FORM_COMBAT entries, got ${combatIds.length}`);

  for (const id of combatIds) {
    assert.ok(CHARACTER_MAP[id], `Orphan DUAL_FORM_COMBAT key: ${id}`);
  }

  const battleSceneSrc = fs.readFileSync(path.resolve('src/game/scenes/BattleScene.ts'), 'utf8');
  let roleShiftCount = 0;
  for (const hero of dualHeroes) {
    assert.ok(DUAL_FORM_COMBAT[hero.id], `Missing DUAL_FORM_COMBAT entry for ${hero.id}`);
    const pro = resolveHeroCombatForm(hero, 'PRO');
    const anti = resolveHeroCombatForm(hero, 'ANTI');

    assert.ok(pro.baseAtk > 0 && anti.baseAtk > 0);
    assert.ok(pro.baseHp > 0 && anti.baseHp > 0);
    assert.ok(pro.baseDef > 0 && anti.baseDef > 0);
    assert.ok(pro.attackRange > 0 && anti.attackRange > 0);
    assert.ok(pro.attackSpeed > 0 && anti.attackSpeed > 0);
    assert.ok(pro.skill.cooldownSec > 0 && anti.skill.cooldownSec > 0);
    assert.ok(pro.skill.damageMultiplier > 0 && anti.skill.damageMultiplier > 0);

    // Every effectType must have a Korean label and every VFX must be handled in BattleScene.ts
    for (const form of [pro, anti]) {
      const lbl = getEffectLabel(form.skill.effectType);
      assert.ok(lbl && lbl !== form.skill.effectType, `Unmapped effectType ${form.skill.effectType} on ${hero.id}`);
      assert.ok(
        battleSceneSrc.includes(`'${form.skill.vfx}'`),
        `VFX ${form.skill.vfx} on ${hero.id} not referenced in BattleScene.ts`
      );
    }

    const hasMechanicalDiff =
      pro.skill.effectType !== anti.skill.effectType ||
      pro.skill.vfx !== anti.skill.vfx ||
      pro.skill.damageMultiplier !== anti.skill.damageMultiplier ||
      pro.skill.cooldownSec !== anti.skill.cooldownSec ||
      pro.role !== anti.role ||
      pro.baseAtk !== anti.baseAtk;
    assert.ok(hasMechanicalDiff, `${hero.id} PRO and ANTI must differ mechanically`);
    if (pro.role !== anti.role) roleShiftCount++;
  }
  assert.ok(roleShiftCount >= 5, `Expected role-shifting dual forms, got ${roleShiftCount}`);

  // Spot-check iconic swaps
  const kimGuPro = resolveHeroCombatForm(CHARACTER_MAP.kim_gu, 'PRO');
  const kimGuAnti = resolveHeroCombatForm(CHARACTER_MAP.kim_gu, 'ANTI');
  assert.equal(kimGuPro.role, 'SUPPORT');
  assert.equal(kimGuPro.skill.effectType, 'TEAM_HEAL_SHIELD');
  assert.equal(kimGuAnti.role, 'RANGED');
  assert.equal(kimGuAnti.roleChanged, true);
  assert.equal(kimGuAnti.skill.vfx, 'DUAL_PISTOL_BOMB');
  assert.equal(kimGuAnti.skill.effectType, 'MULTI_TARGET_DEF_IGNORE');
  assert.ok(kimGuAnti.baseAtk > kimGuPro.baseAtk, 'Killgu ANTI must have higher ATK than PRO');

  const sejongAnti = resolveHeroCombatForm(CHARACTER_MAP.sejong, 'ANTI');
  assert.equal(sejongAnti.skill.vfx, 'OVERTIME_METEOR');

  const yiPro = resolveHeroCombatForm(CHARACTER_MAP.yi_ss, 'PRO');
  const yiAnti = resolveHeroCombatForm(CHARACTER_MAP.yi_ss, 'ANTI');
  assert.equal(yiPro.role, 'TANK');
  assert.equal(yiPro.skill.vfx, 'TURTLE_SHIP_VOLLEY');
  assert.equal(yiAnti.role, 'MELEE');

  // Regression check: Gwanggaeto ANTI promises enemy buff dispel -> must map to AOE_DISPEL_DEF_BUFF
  const gwangAnti = resolveHeroCombatForm(CHARACTER_MAP.gwanggaeto, 'ANTI');
  assert.equal(gwangAnti.skill.effectType, 'AOE_DISPEL_DEF_BUFF');

  // Non-dual hero safe fallback
  const nonDual = CHARACTERS.find((c) => !c.dualForm)!;
  const ndPro = resolveHeroCombatForm(nonDual, 'PRO');
  const ndAnti = resolveHeroCombatForm(nonDual, 'ANTI');
  assert.equal(ndPro.role, nonDual.role);
  assert.equal(ndAnti.role, nonDual.role);
  assert.equal(ndPro.roleChanged, false);
});

test('P3: Smart Auto-Deck optimizes synergies, respects dispatches & edge cases', () => {
  const heroVariants: Record<string, HeroVariant> = { kim_gu: 'ANTI' };
  const getVariant = (id: string): HeroVariant => heroVariants[id] || 'PRO';

  // Edge case 1: empty owned roster
  assert.deepEqual(
    buildSmartBestDeck({
      ownedHeroes: {},
      dispatchedIds: new Set(),
      satireMode: 'PRO',
      heroVariants,
    }).deck,
    []
  );

  // Edge case 2: all owned heroes dispatched
  const tinyOwned: Record<string, OwnedHero> = {
    sejong: { id: 'sejong', level: 10, stars: 1, copies: 0 },
    yi_ss: { id: 'yi_ss', level: 10, stars: 1, copies: 0 },
  };
  assert.deepEqual(
    buildSmartBestDeck({
      ownedHeroes: tinyOwned,
      dispatchedIds: new Set(['sejong', 'yi_ss']),
      satireMode: 'PRO',
      heroVariants,
    }).deck,
    []
  );

  // Edge case 3: < 10 owned heroes
  const smallDeck = buildSmartBestDeck({
    ownedHeroes: tinyOwned,
    dispatchedIds: new Set(),
    satireMode: 'PRO',
    heroVariants,
  }).deck;
  assert.equal(smallDeck.length, 2);

  // Full 43+ hero pool with 2 dispatched heroes
  const ownedAll: Record<string, OwnedHero> = {};
  for (const c of CHARACTERS.slice(0, 50)) {
    ownedAll[c.id] = { id: c.id, level: 60, stars: 5, copies: 0 };
  }
  const dispatched = new Set(['park_jh', 'min_hj']);
  const smartRes = buildSmartBestDeck({
    ownedHeroes: ownedAll,
    dispatchedIds: dispatched,
    satireMode: 'PRO',
    heroVariants,
  });
  const smartDeck = smartRes.deck;
  assert.equal(smartDeck.length, 10);
  assert.equal(new Set(smartDeck).size, 10, 'Smart deck must have 10 unique heroes');
  for (const id of smartDeck) {
    assert.ok(!dispatched.has(id), `Dispatched hero ${id} must not be drafted`);
  }

  const effectiveDefs = smartDeck.map((id) => {
    const base = CHARACTER_MAP[id];
    const form = resolveHeroCombatForm(base, getVariant(id));
    return { ...base, role: form.role };
  });
  const activeSynergies = evaluateSynergies(effectiveDefs).active;
  assert.ok(activeSynergies.length >= 3, `Expected >=3 synergies, got ${activeSynergies.length}`);
  assert.equal(smartRes.activeSynergyNames.length, activeSynergies.length);
  assert.ok(
    effectiveDefs.some((d) => d.role === 'TANK'),
    'Smart deck should include at least 1 TANK'
  );
  assert.ok(
    effectiveDefs.some((d) => d.role === 'SUPPORT'),
    'Smart deck should include at least 1 SUPPORT'
  );
  assert.ok(smartRes.teamScore > 0, 'Smart deck teamScore must be positive');
});

// ---------------------------------------------------------------------------
// 4. Pillar 4: Dungeon Reward Parity & Save Compatibility (v1~v4)
// ---------------------------------------------------------------------------
test('P4: Daily dungeon sweep matches live clear rewards with 100% parity', () => {
  for (const kind of ['gold', 'exp', 'raid'] as const) {
    assert.ok(DUNGEON_META[kind].gimmickBadge.length > 0);
    const base = computeDungeonBaseRewards(kind, 88, 120, 80);
    const single = computeDungeonClearRewards(kind, 88, 120, 80, 50, 1);
    const triple = computeDungeonClearRewards(kind, 88, 120, 80, 50, 3);

    assert.equal(single.gold || 0, Math.floor(base.goldReward * 1.5));
    assert.equal(single.exp || 0, Math.floor(base.expReward * 1.5));
    assert.equal(single.dia || 0, Math.floor(base.diaReward * 1.5));

    assert.equal(triple.gold || 0, (single.gold || 0) * 3);
    assert.equal(triple.exp || 0, (single.exp || 0) * 3);
    assert.equal(triple.dia || 0, (single.dia || 0) * 3);
  }

  // Clamp invalid inputs safely
  const safe = computeDungeonClearRewards('gold', 0, 0, 0, -10, 0);
  assert.ok((safe.gold || 0) > 0 && (safe.dia || 0) > 0);
});

test('P4: Save migration v3/v4 -> v5 & encode/decode checksum integrity', () => {
  assert.equal(SAVE_VERSION, 5);
  const def = makeDefaultState();

  // Veteran v3 save -> auto-unlocks sweep & receives v5 formation + starter gear kit
  const vet = migrateSave(
    {
      saveVersion: 3,
      stage: 88,
      maxStage: 88,
      stats: { ...def.stats, dungeonClears: 12 },
    },
    def
  );
  assert.equal(vet.saveVersion, 5);
  assert.deepEqual(vet.dungeonClears, { gold: 88, exp: 88, raid: 88 });
  assert.equal(vet.gearInventory?.length, 4, 'Migrated v3/v4 save must receive starter 4-piece gear kit');
  assert.ok(vet.formation && Object.keys(vet.formation).length === vet.deck.length);
  assert.equal(vet.pvpTickets?.left, PVP_DAILY_TICKETS);

  // Fresh v3 save -> keeps sweep locked until cleared
  const fresh = migrateSave(
    {
      saveVersion: 3,
      stage: 5,
      maxStage: 5,
      stats: { ...def.stats, dungeonClears: 0 },
    },
    def
  );
  assert.equal(fresh.saveVersion, 5);
  assert.deepEqual(fresh.dungeonClears, { gold: 0, exp: 0, raid: 0 });

  // Partial v4 save -> preserves explicit dungeonClears
  const partial = migrateSave(
    {
      saveVersion: 4,
      stage: 30,
      maxStage: 30,
      dungeonClears: { gold: 25, exp: 0, raid: 12 },
    },
    def
  );
  assert.deepEqual(partial.dungeonClears, { gold: 25, exp: 0, raid: 12 });

  // Round-trip save code preserving v5 formation, gear, bonds, towerAutoClimb & pvpTickets
  const init = makeDefaultState();
  init.stage = 42;
  init.maxStage = 42;
  init.dungeonClears = { gold: 42, exp: 0, raid: 10 };
  init.formation = { rookie_mp: { col: 2, row: 1 } };
  init.gearInventory = init.gearInventory!.map((g, i) =>
    i === 0 ? { ...g, level: 9, equippedHeroId: 'rookie_mp' } : g
  );
  init.towerAutoClimb = true;
  init.claimedBonds = ['yeouido_newbie_bootcamp'];
  init.pvpTickets = { left: 2, refillsUsed: 1, lastResetDate: '2026-12-01' };

  const code = encodeSaveCode(init);
  const decoded = decodeSaveCode(code, def);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.state.stage, 42);
    assert.deepEqual(decoded.state.dungeonClears, { gold: 42, exp: 0, raid: 10 });
    assert.deepEqual(decoded.state.formation?.rookie_mp, { col: 2, row: 1 });
    assert.equal(decoded.state.gearInventory?.[0].level, 9);
    assert.equal(decoded.state.gearInventory?.[0].equippedHeroId, 'rookie_mp');
    assert.equal(decoded.state.towerAutoClimb, true);
    assert.deepEqual(decoded.state.claimedBonds, ['yeouido_newbie_bootcamp']);
    assert.equal(decoded.state.pvpTickets?.left, 2);
  }

  // Tamper checksum -> must reject cleanly
  const tampered = 'XXXXXX' + code.slice(6);
  assert.equal(decodeSaveCode(tampered, def).ok, false);
  assert.equal(decodeSaveCode('', def).ok, false);
  assert.equal(decodeSaveCode('short', def).ok, false);

  // Decode actual OPUS_DIAGNOSIS_KIT.md save code and verify backward compatibility
  const kitPath = path.resolve('docs/OPUS_DIAGNOSIS_KIT.md');
  const kitText = fs.readFileSync(kitPath, 'utf8');
  const codeMatch = kitText.match(/```text\r?\n([A-Z0-9]{6}[A-Za-z0-9+/=]+)\r?\n```/);
  assert.ok(codeMatch && codeMatch[1], 'Must find offline save code in docs/OPUS_DIAGNOSIS_KIT.md');
  const kitDecoded = decodeSaveCode(codeMatch[1], def);
  assert.equal(kitDecoded.ok, true, 'OPUS_DIAGNOSIS_KIT save code must decode cleanly');
  if (kitDecoded.ok) {
    assert.equal(kitDecoded.state.stage, 88);
    assert.equal(kitDecoded.state.saveVersion, 5);
    assert.ok((kitDecoded.state.dungeonClears?.gold ?? 0) >= 88);
    assert.ok((kitDecoded.state.gearInventory?.length ?? 0) >= 4);
  }
});

// ---------------------------------------------------------------------------
// 5. Pillar 5: Web Audio Master Compressor & Voice Limiter
// ---------------------------------------------------------------------------
test('P5: Web Audio creates master compressor/lowpass & enforces polyphony cap', () => {
  const endedCallbacks: Array<() => void> = [];
  let createdCompressor = false;
  let createdFilter = false;
  let oscCreated = 0;

  class MockAudioParam {
    value = 0;
    setValueAtTime(v: number) { this.value = v; }
    exponentialRampToValueAtTime(v: number) { this.value = v; }
    linearRampToValueAtTime(v: number) { this.value = v; }
  }
  class MockNode {
    connect() { return this; }
    disconnect() {}
  }
  class MockGainNode extends MockNode {
    gain = new MockAudioParam();
  }
  class MockCompressorNode extends MockNode {
    threshold = new MockAudioParam();
    knee = new MockAudioParam();
    ratio = new MockAudioParam();
    attack = new MockAudioParam();
    release = new MockAudioParam();
  }
  class MockFilterNode extends MockNode {
    type = 'lowpass';
    frequency = new MockAudioParam();
    Q = new MockAudioParam();
  }
  class MockOscNode extends MockNode {
    type = 'sine';
    frequency = new MockAudioParam();
    onended: (() => void) | null = null;
    start() {}
    stop() {}
  }
  class MockAudioContext {
    state = 'running';
    currentTime = 1.0;
    destination = new MockNode();
    resume() { return Promise.resolve(); }
    createGain() { return new MockGainNode(); }
    createDynamicsCompressor() {
      createdCompressor = true;
      return new MockCompressorNode();
    }
    createBiquadFilter() {
      createdFilter = true;
      return new MockFilterNode();
    }
    createOscillator() {
      oscCreated++;
      const osc = new MockOscNode();
      endedCallbacks.push(() => osc.onended?.());
      return osc;
    }
  }

  (globalThis as unknown as Record<string, unknown>).window = {
    AudioContext: MockAudioContext,
  };

  sound.setEnabled(true);
  // Hammer with 3x-speed 10v10 spam
  for (let i = 0; i < 60; i++) {
    sound.playHit(i % 2 === 0);
    sound.playCoin();
    sound.playSkill();
    sound.playUpgrade();
    sound.playClick();
  }

  assert.equal(createdCompressor, true, 'Must wire DynamicsCompressorNode');
  assert.equal(createdFilter, true, 'Must wire BiquadFilterNode lowpass');
  const midStats = sound.getAudioLimiterStats();
  assert.equal(midStats.hasCompressor, true);
  assert.equal(midStats.hasSfxLowpass, true);
  assert.ok(
    midStats.activeVoices <= midStats.voiceCaps.HIGH,
    `Active voices ${midStats.activeVoices} exceeded cap ${midStats.voiceCaps.HIGH}`
  );
  assert.ok(oscCreated <= midStats.voiceCaps.HIGH, `Expected throttled/capped oscillators <= ${midStats.voiceCaps.HIGH}, got ${oscCreated}`);

  // Simulate all oscillators finishing -> zero voice leak
  for (const cb of endedCallbacks) cb();
  const afterStats = sound.getAudioLimiterStats();
  assert.equal(afterStats.activeVoices, 0, 'All voices must clean up onended');
});

test('P2: rolloverDaily grants ₩150,000 once per day, resets tickets & pays monthly pass', () => {
  const base = makeDefaultState();
  base.cashWon = 10_000;
  base.monthlyPassDaysLeft = 5;
  base.dungeonTickets = { gold: 0, exp: 0, raid: 0, lastResetDate: '2026-12-01' };

  // Same-day call must be idempotent (no double-grant)
  const sameDay = rolloverDaily(base, '2026-12-01');
  assert.equal(sameDay.cashWon, 10_000);
  assert.equal(sameDay.dungeonTickets.gold, 0);

  // Next-day rollover grants +₩150,000, resets tickets to 3+, pays monthly pass (+1,500 dia / +3 dice in v1.7.0)
  const nextDay = rolloverDaily(base, '2026-12-02');
  assert.equal(nextDay.cashWon, 10_000 + DAILY_CASH_STIPEND_WON);
  assert.equal(nextDay.diamonds, base.diamonds + 1_500);
  assert.equal(nextDay.pollDice, base.pollDice + 3);
  assert.equal(nextDay.monthlyPassDaysLeft, 4);
  assert.equal(nextDay.dungeonTickets.gold, 3);
  assert.equal(nextDay.dungeonTickets.exp, 3);
  assert.equal(nextDay.dungeonTickets.raid, 3);
  assert.equal(nextDay.daily.cashGrantClaimed, true);

  // Second call on same new day must NOT double-grant
  const again = rolloverDaily(nextDay, '2026-12-02');
  assert.equal(again.cashWon, nextDay.cashWon);
  assert.equal(again.diamonds, nextDay.diamonds);
});

test('P5: SoundEngine ignores suspended auto-battle SFX & preserves fanfare headroom', () => {
  const endedCallbacks: Array<() => void> = [];
  let oscCreated = 0;

  // Reuse active ctx by forcing state='suspended' on the singleton's AudioContext
  const rawCtx = (sound as unknown as { ctx?: { state: string; createOscillator: () => unknown } }).ctx;
  assert.ok(rawCtx, 'SoundEngine ctx should be initialized from prior test');
  const origCreateOsc = rawCtx.createOscillator.bind(rawCtx);
  rawCtx.createOscillator = () => {
    oscCreated++;
    const osc = origCreateOsc() as { onended: (() => void) | null };
    endedCallbacks.push(() => osc.onended?.());
    return osc;
  };

  // While suspended (before first user tap), auto-battle SFX must NOT allocate or leak voices
  rawCtx.state = 'suspended';
  for (let i = 0; i < 20; i++) {
    sound.playHit(true);
    sound.playSkill('HEAVY');
    sound.playCoin();
    sound.playBossSiren();
  }
  assert.equal(oscCreated, 0, 'Suspended AudioContext must not allocate auto-battle SFX oscillators');
  assert.equal(sound.getAudioLimiterStats().activeVoices, 0);

  // Once running, combat SFX (LOW/NORMAL) cap at voiceCaps.NORMAL (9),
  // preserving guaranteed headroom for HIGH priority fanfare up to voiceCaps.HIGH (14)
  rawCtx.state = 'running';
  const engineInternals = sound as unknown as {
    lastHitAt: number;
    lastSkillAt: number;
    lastCoinAt: number;
  };
  for (let i = 0; i < 15; i++) {
    engineInternals.lastHitAt = 0;
    engineInternals.lastSkillAt = 0;
    engineInternals.lastCoinAt = 0;
    sound.playHit(true);
    sound.playSkill('ROYAL');
    sound.playCoin();
  }
  const beforeFanfare = sound.getAudioLimiterStats();
  assert.equal(beforeFanfare.activeVoices, beforeFanfare.voiceCaps.NORMAL, 'Combat SFX should cap cleanly at NORMAL (9)');
  const oscBeforeFanfare = oscCreated;
  sound.playSummonFanfare(true, true);
  assert.equal(
    oscCreated - oscBeforeFanfare,
    beforeFanfare.voiceCaps.HIGH - beforeFanfare.voiceCaps.NORMAL,
    'HIGH fanfare must use full 5-voice reserved headroom (9 -> 14)'
  );
  assert.equal(sound.getAudioLimiterStats().activeVoices, beforeFanfare.voiceCaps.HIGH);

  for (const cb of endedCallbacks) cb();
  assert.equal(sound.getAudioLimiterStats().activeVoices, 0);
});

test('Regression: BattleScene critical invariants & docs/patchNotes accuracy', () => {
  const bs = fs.readFileSync(path.resolve('src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bs.includes('cancelPendingModeReset'), 'BattleScene must cancel pending modeResetTimer on retry/switch');
  assert.ok(bs.includes('!boss.shieldBrokenSec || boss.shieldBrokenSec <= 0'), 'DUNGEON_EXP phase 2 shield must wait for shield break window');
  assert.ok(bs.includes("def.id === 'han_dh' && cfg.variant === 'ANTI'"), 'han_dh ANTI evasion buff must be wired');
  assert.ok(bs.includes("def.id === 'baek_jw' && cfg.variant === 'ANTI'"), 'baek_jw ANTI sugar stun must be wired');
  assert.ok(bs.includes('const snapX = bombTarget.container.x'), 'DUAL_PISTOL_BOMB must snapshot target coords');
  assert.ok(!/spawnDamageNumber[\s\S]{0,600}Black Han Sans/.test(bs), 'spawnDamageNumber must not use Black Han Sans (<15px)');

  const patchNotes = fs.readFileSync(path.resolve('src/data/patchNotes.ts'), 'utf8');
  assert.ok(!patchNotes.includes('데미지 12배'), 'patchNotes must not say 데미지 12배 (actual ×1.2배)');
  assert.ok(patchNotes.includes('×1.2배') && patchNotes.includes('×2.0배'));

  const kit = fs.readFileSync(path.resolve('docs/OPUS_DIAGNOSIS_KIT.md'), 'utf8');
  assert.ok(kit.includes('ATK ×1.45'), 'OPUS_DIAGNOSIS_KIT must match actual raid enrage ATK ×1.45');
  assert.ok(kit.includes('특활비 60,000 + 주사위 60'), 'OPUS_DIAGNOSIS_KIT must match actual transcendent package rewards');
});

// ---------------------------------------------------------------------------
// 6. v1.5.0 Core Features Verification (PvP, Attendance, 3x3 Formation, Gear, Tower, Bonds)
// ---------------------------------------------------------------------------
test('v1.5 PvP: Daily ticket cap, fair win reward & real uncapped 4T rival scaling', () => {
  assert.equal(PVP_DAILY_TICKETS, 5);
  assert.equal(PVP_REFILL_DAILY_LIMIT, 1);
  assert.equal(PVP_WIN_DIA_REWARD, 600, 'PvP win reward must be rebalanced 600 dia for 30-day pacing');

  const bs = fs.readFileSync(path.resolve('src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(!bs.includes('Math.min(2.6,'), 'BattleScene must NOT cap PvP rival powerScale at 2.6!');

  // Test daily rollover resets PvP tickets
  const base = makeDefaultState();
  base.pvpTickets = { left: 0, refillsUsed: 1, lastResetDate: '2026-12-01' };
  const sameDay = rolloverDaily(base, '2026-12-01');
  assert.equal(sameDay.pvpTickets?.left, 0);
  const nextDay = rolloverDaily(base, '2026-12-02');
  assert.equal(nextDay.pvpTickets?.left, PVP_DAILY_TICKETS);
  assert.equal(nextDay.pvpTickets?.refillsUsed, 0);

  // Test 4T (4e12) rival scaling
  const rival4T: RankingEntry = {
    player_id: 'whale_4t',
    nickname: '4조 원내대표',
    room_code: 'yeouido777',
    max_stage: 120,
    tower_floor: 90,
    combat_power: 4e12,
    arena_score: 2400,
    wins: 80,
    losses: 5,
    updated_at: '2026-12-01T00:00:00Z',
    deck_snapshot: [
      { id: 'sejong', level: 110, stars: 10 },
      { id: 'park_jh', level: 110, stars: 10 },
      { id: 'roh_mh', level: 110, stars: 10 },
      { id: 'yi_ss', level: 110, stars: 10 },
      { id: 'kim_gu', level: 105, stars: 8 },
      { id: 'gwanggaeto', level: 105, stars: 8 },
      { id: 'min_hj', level: 100, stars: 8 },
      { id: 'bulletproof_leader', level: 100, stars: 8 },
      { id: 'prosecutor_boss', level: 100, stars: 8 },
      { id: 'faker_goat', level: 100, stars: 8 },
    ],
  };
  const squad = buildPvPRivalSquad(rival4T, rival4T.deck_snapshot);
  assert.equal(squad.entries.length, 10);
  assert.ok(squad.appliedScale > 10, `4T rival scale must exceed old 2.6 cap (got ${squad.appliedScale})`);
  const cpRatio = squad.totalCombatPower / rival4T.combat_power;
  assert.ok(
    cpRatio >= 0.75 && cpRatio <= 1.35,
    `4T rival scaled CP ${squad.totalCombatPower} must accurately match target ${rival4T.combat_power} (ratio ${cpRatio.toFixed(2)})`
  );
  // Ensure PvP scale-invariant mitigation & CP-symmetric HP produce realistic ~14-26s equal-CP battles
  const avgDef = squad.entries.reduce((s, e) => s + e.config.defStat, 0) / squad.entries.length;
  const avgAtk = squad.entries.reduce((s, e) => s + e.config.atk, 0) / squad.entries.length;
  const avgCritFactor =
    squad.entries.reduce(
      (s, e) => s + (1 + (e.config.critRate / 100) * ((e.config.critDmg - 100) / 100)),
      0
    ) / squad.entries.length;
  const avgFinalDmg =
    squad.entries.reduce((s, e) => s + e.config.finalDmgMult, 0) / squad.entries.length;
  const avgPvpHp =
    squad.entries.reduce((s, e) => s + computePvPArenaMaxHp(e.config), 0) / squad.entries.length;
  const mitigation = computePvPMitigation(avgDef, avgAtk);
  const hitDmg = avgAtk * avgCritFactor * avgFinalDmg * mitigation * PVP_ARENA_DMG_PACING;
  const hitsToKill = avgPvpHp / Math.max(1, hitDmg);
  assert.ok(mitigation >= 0.4 && mitigation <= 0.9, `PvP mitigation ${mitigation.toFixed(2)} must stay healthy`);
  assert.ok(
    hitsToKill >= 25 && hitsToKill <= 95,
    `Equal-CP 4T PvP basic hits-to-kill (${hitsToKill.toFixed(1)}) must avoid both 0.1s wipes and 60s timeouts`
  );
  assert.ok(hitDmg > 1e8, '4T rival must deal real late-game damage');
});

test('v1.5 Attendance: 100% single source of truth between UI preview and actual grant', () => {
  for (const cycle of [1, 2, 3, 4]) {
    for (const day of [1, 2, 3, 4, 5, 6, 7] as const) {
      const preview = getAttendancePreviewBundle(cycle, day, 50);
      const actual = buildAttendanceReward(cycle, day, 50, () => 0);
      assert.deepEqual(preview, actual, `Cycle ${cycle} Day ${day} preview must match actual reward 100%`);
    }
  }
  const sheetSrc = fs.readFileSync(path.resolve('src/components/systems/AttendanceSheet.tsx'), 'utf8');
  assert.ok(!sheetSrc.includes('>10,000<'), 'AttendanceSheet must not hardcode bait-and-switch 10,000');
  assert.ok(!sheetSrc.includes('· 30K'), 'AttendanceSheet must not hardcode bait-and-switch 30K');
  assert.ok(sheetSrc.includes('getAttendancePreviewBundle'), 'AttendanceSheet must derive rewards from single source of truth');
});

test('v1.5 3x3 Tactical Formation: Front(3)/Mid(4)/Back(3) placement, swap & arena coords', () => {
  const sampleDeck = ['yi_ss', 'bulletproof_leader', 'park_jh', 'roh_mh', 'sejong', 'kim_gu'];
  const getRole = (id: string) => CHARACTER_MAP[id]?.role || 'MELEE';
  const opt = buildOptimalFormation(sampleDeck, getRole);

  // Every hero gets a unique valid slot
  assert.equal(Object.keys(opt).length, sampleDeck.length);
  const slotKeys = new Set(Object.values(opt).map((p) => `${p.col}:${p.row}`));
  assert.equal(slotKeys.size, sampleDeck.length, 'No two heroes may share a formation cell');

  // Tanks go Front (col 2), Supports/Ranged go Back (col 0)
  assert.equal(opt.yi_ss.col, 2, 'TANK yi_ss should auto-place in Front (col 2)');
  assert.equal(opt.bulletproof_leader.col, 2, 'TANK bulletproof_leader should auto-place in Front (col 2)');
  assert.equal(opt.sejong.col, 0, 'RANGED sejong should auto-place in Back (col 0)');

  // Swap sejong (Back) and yi_ss (Front)
  const sejongBefore = opt.sejong;
  const yiBefore = opt.yi_ss;
  const swapped = moveHeroToFormationSlot(opt, sampleDeck, 'sejong', yiBefore, getRole);
  assert.deepEqual(swapped.sejong, yiBefore);
  assert.deepEqual(swapped.yi_ss, sejongBefore);

  // Move sejong into an empty Mid slot
  const emptyMid = { col: 1 as const, row: 3 as const };
  const moved = moveHeroToFormationSlot(swapped, sampleDeck, 'sejong', emptyMid, getRole);
  assert.deepEqual(moved.sejong, emptyMid);
  assert.equal(Object.keys(normalizeFormation(sampleDeck, moved, getRole)).length, sampleDeck.length);

  // Verify column bonuses & monotonic arena X coordinates (Back < Mid < Front)
  assert.equal(getFormationColumnBonus(2).defPct, 15);
  assert.equal(getFormationColumnBonus(1).atkPct, 10);
  assert.equal(getFormationColumnBonus(0).critRatePct, 8);
  const bounds = { minX: 68, maxX: 392, minY: 106, maxY: 360 };
  const pBack = getArenaCoordForFormation(0, 1, bounds);
  const pMid = getArenaCoordForFormation(1, 1, bounds);
  const pFront = getArenaCoordForFormation(2, 1, bounds);
  assert.ok(pBack.x < pMid.x && pMid.x < pFront.x, 'Arena X must progress Back < Mid < Front');
});

test('v1.5 Satire Gear / Toppings: 5 sets, 2/4-set bonuses, +0~+12 enhance & auto-equip', () => {
  assert.equal(GEAR_SETS.length, 5);
  assert.equal(GEAR_SLOTS.length, 4);

  const starter = createStarterGearKit();
  assert.equal(starter.length, 4);
  assert.equal(new Set(starter.map((g) => g.slot)).size, 4, 'Starter kit covers all 4 slots');

  // Auto-equip all 4 starter pieces onto sejong -> activates 2-set 황금 의사봉 + 2-set 5겹 방탄조끼!
  const picks = planAutoEquipGear('sejong', 'RANGED', starter);
  assert.equal(picks.length, 4);
  const equippedInv = starter.map((g) => ({ ...g, equippedHeroId: 'sejong' }));
  const b22 = computeHeroGearBonuses('sejong', equippedInv);
  assert.equal(b22.activeSets.length, 2, '2x gavel + 2x vest must activate two 2-set bonuses');
  assert.ok(b22.atkPct >= 20 && b22.hpPct >= 18 && b22.dmgReducePct >= 6);

  // 4-set bonus check (4x 황금 의사봉)
  const fourSetInv: GearItem[] = GEAR_SLOTS.map((slot) => ({
    ...rollGearItem({ stage: 50, setPool: ['golden_gavel'], slot, rarity: 'LEGEND', rng: () => 0.5 }),
    equippedHeroId: 'sejong',
  }));
  const b4 = computeHeroGearBonuses('sejong', fourSetInv);
  assert.equal(b4.activeSets.length, 1);
  assert.equal(b4.activeSets[0].tier, 4);
  assert.ok(b4.finalDmgPct >= 16 && b4.atkPct >= 48);

  // +0 -> +12 enhancement monotonicity & milestone scaling
  const sample = starter[0];
  let prevMain = getGearEffectiveStats(sample).mainValue;
  for (let lv = 1; lv <= MAX_GEAR_LEVEL; lv++) {
    const cost = getGearEnhanceCost({ ...sample, level: lv - 1 });
    assert.ok(cost > 0 && Number.isFinite(cost));
    const curMain = getGearEffectiveStats({ ...sample, level: lv }).mainValue;
    assert.ok(curMain > prevMain, `Gear main stat must strictly rise at +${lv}`);
    prevMain = curMain;
  }
  assert.equal(getGearEnhanceCost({ ...sample, level: MAX_GEAR_LEVEL }), 0);

  // Reward bundle applies gear drops cleanly
  const st = makeDefaultState();
  const dropped = rollGearItem({ stage: 20, rng: () => 0.4 });
  const { nextState } = applyRewardBundle(st, { gearItems: [dropped] });
  assert.ok(nextState.gearInventory?.some((g) => g.uid === dropped.uid));
});

test('v1.5 Infinite Tower: 5-floor rotating Parliamentary Rules & combat modifiers', () => {
  const seenRuleIds = new Set<string>();
  for (let block = 0; block < 7; block++) {
    const floorStart = block * 5 + 1;
    const ruleA = getTowerFloorRule(floorStart);
    const ruleB = getTowerFloorRule(floorStart + 4);
    assert.equal(ruleA.id, ruleB.id, `Floors ${floorStart}..${floorStart + 4} must share same 5-floor rule`);
    seenRuleIds.add(ruleA.id);
  }
  assert.equal(seenRuleIds.size, 7, 'Must cycle across all 7 distinct Parliamentary Rules');

  // Verify specific rules enforce real combat math
  const conRule = getTowerFloorRule(1); // Conservative boost (1~5F)
  const conMod = evaluateTowerHeroModifiers(conRule, CHARACTER_MAP.park_jh, 'MELEE');
  assert.ok(conMod.atkMult > 1.3 && conMod.critDmgAdd >= 30);

  const healRule = getTowerFloorRule(21); // Heal halved (21~25F)
  assert.equal(healRule.id, 'HEAL_HALVED');
  const healMod = evaluateTowerHeroModifiers(healRule, CHARACTER_MAP.sejong, 'RANGED');
  assert.equal(healMod.healMult, 0.5);
  assert.ok(healMod.finalDmgMult > 1.1);

  const cdrRule = getTowerFloorRule(26); // CDR -25% surge (26~30F)
  assert.equal(cdrRule.id, 'CDR_SURGE');
  assert.equal(evaluateTowerHeroModifiers(cdrRule, CHARACTER_MAP.sejong, 'RANGED').cooldownMult, 0.75);

  const meleeRule = getTowerFloorRule(31); // Melee brawl (31~35F)
  assert.equal(meleeRule.id, 'MELEE_BRAWL');
  const tankMod = evaluateTowerHeroModifiers(meleeRule, CHARACTER_MAP.yi_ss, 'TANK');
  const rangedMod = evaluateTowerHeroModifiers(meleeRule, CHARACTER_MAP.sejong, 'RANGED');
  assert.ok(tankMod.finalDmgMult >= 1.45 && tankMod.dmgTakenMult <= 0.85);
  assert.equal(rangedMod.finalDmgMult, 1);
});

test('v1.5 Political Satire Bonds: All 14 bond hero IDs valid & bonus computation accurate', () => {
  assert.ok(BOND_STORIES.length >= 14, `Expected >=14 bond stories, got ${BOND_STORIES.length}`);
  for (const bond of BOND_STORIES) {
    assert.ok(bond.heroIds.length >= 2);
    assert.equal(bond.skit.length, 4, `Bond ${bond.id} must have 4 comic skit lines`);
    for (const id of bond.heroIds) {
      assert.ok(CHARACTER_MAP[id], `Bond ${bond.id} references unknown heroId ${id}`);
    }
    for (const line of bond.skit) {
      assert.ok(CHARACTER_MAP[line.speakerId], `Bond ${bond.id} skit references unknown speaker ${line.speakerId}`);
    }
  }
  const starterOwned: Record<string, OwnedHero> = {
    rookie_mp: { id: 'rookie_mp', level: 1, stars: 0, copies: 0 },
    special_fund_clerk: { id: 'special_fund_clerk', level: 1, stars: 0, copies: 0 },
    chief_spokesperson: { id: 'chief_spokesperson', level: 1, stars: 0, copies: 0 },
    youtube_pundit: { id: 'youtube_pundit', level: 1, stars: 0, copies: 0 },
  };
  assert.equal(isBondUnlocked(BOND_STORIES[0], starterOwned), true);
  const bOnce = computeBondBonuses(['yeouido_newbie_bootcamp']);
  const bDup = computeBondBonuses(['yeouido_newbie_bootcamp', 'yeouido_newbie_bootcamp']);
  assert.deepEqual(bOnce, bDup, 'Duplicate claimed bond IDs must not stack twice');
  assert.equal(bOnce.atkPct, 10);
});

test('v1.5 Round 2 P0-1: Dungeon paid extra cap eliminates infinite diamond farming loop', () => {
  assert.equal(DUNGEON_EXTRA_DAILY_LIMIT.raid, 0, 'Raid dungeon must allow 0 paid diamond extras');
  assert.equal(DUNGEON_EXTRA_DAILY_LIMIT.gold, 1, 'Gold dungeon extra must be strictly capped at 1/day');
  assert.equal(DUNGEON_EXTRA_DAILY_LIMIT.exp, 1, 'Exp dungeon extra must be strictly capped at 1/day');

  // Max trait dungeonRewardPct is +30%; clear diamond reward for gold/exp is 3,000 * 1.3 = 3,900
  const maxGoldReward = computeDungeonClearRewards('gold', 100, 30);
  const maxExpReward = computeDungeonClearRewards('exp', 100, 30);
  assert.ok(
    DUNGEON_EXTRA_DIA_COST.gold > (maxGoldReward.dia || 0),
    `Gold extra cost (${DUNGEON_EXTRA_DIA_COST.gold}) must exceed max possible dia reward (${maxGoldReward.dia})`
  );
  assert.ok(
    DUNGEON_EXTRA_DIA_COST.exp > (maxExpReward.dia || 0),
    `Exp extra cost (${DUNGEON_EXTRA_DIA_COST.exp}) must exceed max possible dia reward (${maxExpReward.dia})`
  );

  // Daily rollover resets dungeonExtraUsed
  const st = makeDefaultState();
  st.daily.dungeonExtraUsed = { gold: 1, exp: 1, raid: 0 };
  const next = rolloverDaily(st, '2026-12-09');
  assert.deepEqual(next.daily.dungeonExtraUsed, { gold: 0, exp: 0, raid: 0 });

  // UI guards
  const advSrc = fs.readFileSync(path.resolve('src/components/tabs/AdventureTab.tsx'), 'utf8');
  assert.ok(!advSrc.includes('<DiaIcon size={13} /> 1K'), 'AdventureTab must not offer 1K infinite dungeon entry');
  const modalSrc = fs.readFileSync(path.resolve('src/components/ResultModal.tsx'), 'utf8');
  assert.ok(
    modalSrc.includes('state.dungeonTickets[kind]'),
    'ResultModal must gate dungeon retry strictly on remaining free tickets'
  );
});

test('v1.5 Round 2 P0-2 & P1-1: Mid-battle formation lock & special-mode stat/range preservation', () => {
  const bs = fs.readFileSync(path.resolve('src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(
    /if\s*\(this\.mode\s*===\s*'IDLE_STAGE'\)\s*\{[\s\S]{0,220}this\.rebuildAllies\(\)[\s\S]{0,220}\}\s*else\s*\{[\s\S]{0,260}this\.refreshAllyStatsInPlace\(\)/.test(
      bs
    ),
    'SYNC_STATE_TO_PHASER must only rebuildAllies in IDLE_STAGE and refresh in-place during special modes'
  );
  assert.ok(
    bs.includes("this.mode === 'PVP_ARENA' ? computePvPArenaMaxHp(next)"),
    'refreshAllyStatsInPlace must preserve PvP Arena MaxHP normalization'
  );
  assert.ok(
    bs.includes('cfg.formationRangeBonus || 0'),
    'BattleScene must apply formationRangeBonus AFTER getRoleCombatRange clamp'
  );
  assert.ok(
    bs.includes('evaluateTowerHeroModifiers(this.activeTowerRule'),
    'refreshAllyStatsInPlace must re-apply active Tower 5-floor rule modifiers'
  );

  const storeSrc = fs.readFileSync(path.resolve('src/state/gameStore.tsx'), 'utf8');
  assert.ok(
    storeSrc.includes("if (battleModeRef.current !== 'IDLE_STAGE')"),
    'gameStore must block deck & formation edits during non-IDLE special modes'
  );
});

test('v1.5 Round 2 P0-3: CP-symmetric PvP Arena HP & PvP exploit guards (no fever/tap-gavel)', () => {
  assert.ok(PVP_SKILL_DMG_MULT >= 0.35 && PVP_SKILL_DMG_MULT <= 0.65);

  // Two heroes with identical CP (one raw-ATK, one high CritDmg/FinalDmg late-game build) must get identical Arena HP
  const rawHero = {
    id: 'sejong',
    level: 100,
    stars: 5,
    atk: 1e9,
    maxHp: 5e9,
    defStat: 1e7,
    critRate: 10,
    critDmg: 150,
    aspdMult: 1.0,
    cooldownMult: 1.0,
    skillDmgMult: 1.0,
    finalDmgMult: 1.0,
    dmgTakenMult: 1.0,
    activeRole: 'RANGED' as const,
  };
  const rawCp = computeHeroCombatPower(rawHero);
  // Late-game whale hero with much higher critDmg + finalDmgMult + aspdMult, scaled proportionally so total CP matches rawHero
  const lateGameProbe = {
    ...rawHero,
    critRate: 70,
    critDmg: 650,
    skillDmgMult: 2.2,
    finalDmgMult: 3.0,
    aspdMult: 1.4,
  };
  const ratio = rawCp / computeHeroCombatPower(lateGameProbe);
  const equalCpLateHero = {
    ...lateGameProbe,
    atk: lateGameProbe.atk * ratio,
    maxHp: lateGameProbe.maxHp * ratio,
    defStat: lateGameProbe.defStat * ratio,
  };
  const lateCp = computeHeroCombatPower(equalCpLateHero);
  assert.ok(Math.abs(lateCp / rawCp - 1) < 0.001, 'Test fixture heroes must have equal CP');

  const hpA = computePvPArenaMaxHp(rawHero);
  const hpB = computePvPArenaMaxHp(equalCpLateHero);
  assert.ok(
    Math.abs(hpA / hpB - 1) < 0.001,
    `Equal-CP heroes must receive identical PvP Arena HP (${hpA} vs ${hpB})`
  );

  // BattleScene must disable tap-gavel & fever in PVP_ARENA and apply dmgTakenMult to both PvP teams
  const bs = fs.readFileSync(path.resolve('src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(
    bs.includes("if (this.mode === 'PVP_ARENA') return;"),
    'BattleScene must guard PVP_ARENA against Fever/Tap Gavel exploits'
  );
  assert.ok(
    /if\s*\(target\.isHero\)\s*\{\s*dmg\s*\*=\s*target\.dmgTakenMult;/.test(bs),
    'BattleScene applyDamage must apply dmgTakenMult symmetrically to all PvP heroes'
  );
});

test('v1.5 Round 2 P0-4, P1-2 & P1-4: Gear dismantle/bulk-cost & optimal formation protects Ranged', () => {
  // Optimal formation: 3 Frontliners (2 TANK + 1 MELEE) + 7 RANGED/SUPPORT -> 0 RANGED in Front (col 2)!
  const mixedDeck = [
    'sejong',
    'kim_gu',
    'faker_goat',
    'min_hj',
    'rookie_mp',
    'chief_spokesperson',
    'youtube_pundit',
    'yi_ss',
    'bulletproof_leader',
    'park_jh',
  ];
  const getRole = (id: string) => CHARACTER_MAP[id]?.role || 'MELEE';
  const opt = buildOptimalFormation(mixedDeck, getRole);
  for (const heroId of mixedDeck) {
    if (opt[heroId].col === 2) {
      const role = getRole(heroId);
      assert.ok(
        role === 'TANK' || role === 'MELEE',
        `Frontline (col 2) must not put ${role} (${heroId}) ahead of Tanks/Melee!`
      );
    }
  }

  // Bulk gear enhance exact cost calculation
  const starter = createStarterGearKit()[0];
  const c0 = getGearEnhanceCost({ ...starter, level: 0 });
  const c1 = getGearEnhanceCost({ ...starter, level: 1 });
  const c2 = getGearEnhanceCost({ ...starter, level: 2 });
  const bulk3 = getBulkGearEnhanceCost(starter, 3, c0 + c1 + c2 + 100);
  assert.equal(bulk3.steps, 3);
  assert.equal(bulk3.cost, c0 + c1 + c2);

  const bulkPartial = getBulkGearEnhanceCost(starter, 3, c0 + c1);
  assert.equal(bulkPartial.steps, 2);
  assert.equal(bulkPartial.cost, c0 + c1);

  const bulkBroke = getBulkGearEnhanceCost(starter, 3, 0);
  assert.equal(bulkBroke.steps, 0);
  assert.equal(bulkBroke.cost, c0 + c1 + c2, 'Broke bulk preview must still show exact 3-step total cost');

  // Individual & Epic(+0) dismantle yield > 0 and wired in HeroesTab + gameStore
  assert.ok(getGearDismantleGold({ ...starter, rarity: 'MYTHIC', level: 6 }) > getGearDismantleGold(starter));
  const heroesSrc = fs.readFileSync(path.resolve('src/components/tabs/HeroesTab.tsx'), 'utf8');
  assert.ok(heroesSrc.includes("dismantleBulkGear('EPIC_ZERO')"), 'HeroesTab must offer Epic(+0) bulk dismantle');
  assert.ok(heroesSrc.includes('dismantleGear(uid)'), 'HeroesTab must offer individual gear dismantle');
});

test('v1.5 Round 2 Visual Guard: Zero invalid Tailwind v3 opacity suffixes (/98,/92,/88,/18) across src/', () => {
  const invalidOpacityRe =
    /(bg|border|from|via|to|text|ring|shadow)-[a-z0-9\[\]#-]+\/(?!0\b|5\b|10\b|15\b|20\b|25\b|30\b|35\b|40\b|45\b|50\b|55\b|60\b|65\b|70\b|75\b|80\b|85\b|90\b|95\b|100\b)[0-9]+\b/g;
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full, out);
      else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts')) out.push(full);
    }
    return out;
  };
  const offenders: string[] = [];
  for (const file of walk(path.resolve('src'))) {
    const src = fs.readFileSync(file, 'utf8');
    const hits = src.match(invalidOpacityRe);
    if (hits && hits.length > 0) {
      offenders.push(`${path.relative(process.cwd(), file)}: ${hits.join(', ')}`);
    }
  }
  assert.deepEqual(offenders, [], `Found invalid Tailwind v3 opacity utilities: ${offenders.join(' | ')}`);
});

// ---------------------------------------------------------------------------
// 7. v1.7.0 30-Day Economy Pacing, Weekly Pickup, Season Pass & Friend Co-op
// ---------------------------------------------------------------------------
test('v1.7 Economy Guard: 30-day anti-inflation diamond pacing & daily pouch cap', () => {
  const pouch = CASH_PACKAGE_MAP.pkg_dia_pouch;
  assert.equal(pouch.limitType, 'DAILY', 'Dia pouch must be capped daily (no unlimited ₩150k dump)');
  assert.equal(pouch.maxPurchases, 1);

  const gDia = computeDungeonBaseRewards('gold', 20, 0, 0).diaReward * 3;
  const eDia = computeDungeonBaseRewards('exp', 20, 0, 0).diaReward * 3;
  const rDia = computeDungeonBaseRewards('raid', 20, 0, 0).diaReward * 3;
  const pvpDia = PVP_WIN_DIA_REWARD * PVP_DAILY_TICKETS;
  const steadyDailyDia = gDia + eDia + rDia + pvpDia + (pouch.grantDia || 0) + 3500 + 1500;
  // Target 15k~28k dia/day (~170~300 pulls/day -> Mythic Day 5~7, Transcendent Day 18~24!)
  assert.ok(
    steadyDailyDia >= 15000 && steadyDailyDia <= 28000,
    `Steady daily dia (${steadyDailyDia}) must sit inside 30-day target window [15,000..28,000]`
  );
});

test('v1.7 Weekly Pickup Banner, Agenda Buff & 150-Pull Pity Ceiling Guard', () => {
  const b1 = getWeeklyPickupBanner(new Date('2026-12-01T12:00:00Z'));
  const b2 = getWeeklyPickupBanner(new Date('2026-12-01T23:00:00Z'));
  const bNext = getWeeklyPickupBanner(new Date('2026-12-08T12:00:00Z'));

  assert.equal(b1.weekKey, b2.weekKey, 'Same week must produce identical deterministic banner');
  assert.notEqual(b1.weekKey, bNext.weekKey, 'Next Monday must rotate weekly banner');
  assert.equal(b1.mythicIds.length, 2);
  assert.equal(b1.legendIds.length, 3);
  assert.ok(CHARACTER_MAP[b1.transcendentId]?.rarity === 'TRANSCENDENT');
  assert.equal(PICKUP_PITY_MAX, 150);

  // Pity must respect Summon Level ceilings (Lv.1~7 Legend, Lv.8~11 Mythic, Lv.12+ Transcendent)
  assert.equal(resolvePickupPityHero(5, b1).rarity, 'LEGEND');
  assert.equal(resolvePickupPityHero(8, b1).rarity, 'MYTHIC');
  assert.equal(resolvePickupPityHero(12, b1).rarity, 'TRANSCENDENT');
});

test('v1.7 30-Day Monthly Season Pass & Friend-Room Weekly Co-op Raid', () => {
  assert.equal(SEASON_PASS_TIERS.length, SEASON_PASS_MAX_TIER);
  assert.equal(SEASON_PASS_MAX_TIER, 30);
  const sp = makeDefaultSeasonPass(new Date('2026-12-01T12:00:00Z'));
  sp.xp = SEASON_XP_PER_TIER * 5 + 50;
  assert.equal(getSeasonPassTier(sp.xp), 5);
  assert.equal(countClaimableSeasonPassRewards(sp), 5);
  sp.goldenUnlocked = true;
  assert.equal(countClaimableSeasonPassRewards(sp), 10);

  const coopState = makeDefaultPartyCoop(new Date('2026-12-01T12:00:00Z'));
  const fakeFriends: RankingEntry[] = [
    {
      player_id: 'f1',
      nickname: '민수',
      room_code: 'yeouido777',
      max_stage: 35,
      tower_floor: 15,
      combat_power: 250000,
      arena_score: 1120,
      wins: 5,
      losses: 1,
      world_boss_best: 3_000_000,
      deck_snapshot: [],
      updated_at: '2026-12-01T12:00:00Z',
    },
    {
      player_id: 'f2',
      nickname: '지영',
      room_code: 'yeouido777',
      max_stage: 22,
      tower_floor: 10,
      combat_power: 180000,
      arena_score: 1050,
      wins: 3,
      losses: 2,
      world_boss_best: 2_500_000,
      deck_snapshot: [],
      updated_at: '2026-12-01T12:00:00Z',
    },
  ];
  const coop = evaluatePartyCoop(
    fakeFriends,
    { nickname: '나', maxStage: 10, combatPower: 50000, wbBest: 0 },
    coopState,
    new Date('2026-12-01T12:00:00Z')
  );
  assert.equal(coop.combinedStages, 57);
  assert.equal(coop.combinedWbDamage, 5_500_000);
  assert.equal(coop.mvpStageName, '민수');
  assert.equal(coop.claimableCount, 2, 'Combined St.57 & 5.5M WB should unlock Tiers 1 & 2');
});

test('v1.7.2 Screen Shake Prevention: BattleScene guarded helpers & save persistence', () => {
  const battleSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'),
    'utf8'
  );
  // Every camera shake/flash call must go through shakeCamera() / flashCamera() helpers
  const rawShakeCalls = battleSrc.match(/this\.cameras\.main\.shake\(/g) || [];
  const rawFlashCalls = battleSrc.match(/this\.cameras\.main\.flash\(/g) || [];
  assert.equal(rawShakeCalls.length, 0, 'BattleScene must route all shakes through shakeCamera()');
  assert.equal(rawFlashCalls.length, 0, 'BattleScene must route all flashes through flashCamera()');
  assert.ok(battleSrc.includes('private shakeCamera('), 'shakeCamera() helper missing');
  assert.ok(battleSrc.includes('private flashCamera('), 'flashCamera() helper missing');
  assert.ok(battleSrc.includes('this.cameras?.main?.shakeEffect?.reset()'), 'Mid-shake reset missing');

  // Legacy save defaults to true; explicit false persists across migrateSave & save-code roundtrip
  const def = makeDefaultState();
  const legacyRaw: Partial<GameState> = { ...def };
  delete legacyRaw.screenShakeEnabled;
  assert.equal(migrateSave(legacyRaw, def).screenShakeEnabled, true);

  const disabled: GameState = { ...makeDefaultState(), screenShakeEnabled: false };
  assert.equal(migrateSave(disabled, def).screenShakeEnabled, false);
  const code = encodeSaveCode(disabled);
  const decoded = decodeSaveCode(code, def);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.state.screenShakeEnabled, false);
  }
});

test('v1.8.0 Roster(117), Mythic/Transcendent Passives(26), Resonance & Auto-Deck Guarantee', () => {
  assert.equal(CHARACTERS.length, 117, `Expected 117 total heroes, got ${CHARACTERS.length}`);
  assert.ok(CHARACTER_MAP.shin_cs?.rarity === 'TRANSCENDENT', '신창섭 must be TRANSCENDENT');
  assert.ok(CHARACTER_MAP.ahn_sj?.rarity === 'MYTHIC', '안성재 셰프 must be MYTHIC');
  assert.ok(CHARACTER_MAP.trump?.rarity === 'MYTHIC', '도널드 트럼프 must be MYTHIC');
  assert.ok(CHARACTER_MAP.elon_musk?.rarity === 'MYTHIC', '일론 머스크 must be MYTHIC');
  assert.ok(CHARACTER_MAP.lee_jy?.rarity === 'MYTHIC', '이재용 회장 must be MYTHIC');
  assert.ok(CHARACTER_MAP.kim_sg?.rarity === 'MYTHIC', '김성근 감독 must be MYTHIC');
  assert.ok(CHARACTER_MAP.shuka_world?.rarity === 'LEGEND', '슈카월드 must be LEGEND');
  assert.ok(CHARACTER_MAP.moon_sh?.rarity === 'LEGEND', '문상훈 must be LEGEND');
  assert.ok(CHARACTER_MAP.jeon_hg?.rarity === 'LEGEND', '전한길 must be LEGEND');

  // Every single MYTHIC and TRANSCENDENT hero MUST have a unique team passive aura
  const topTier = CHARACTERS.filter(
    (c) => c.rarity === 'MYTHIC' || c.rarity === 'TRANSCENDENT'
  );
  assert.equal(topTier.length, 26, `Expected 26 MYTHIC+TRANSCENDENT heroes, got ${topTier.length}`);
  for (const h of topTier) {
    assert.ok(HERO_PASSIVES[h.id], `Missing team passive aura for ${h.id} (${h.name})`);
    const p0 = resolveHeroPassive(h.id, 0)!;
    const p15 = resolveHeroPassive(h.id, 15)!;
    assert.ok(p0.effectText.length > 0, `Empty passive effectText for ${h.id}`);
    assert.ok(getPassiveStarScale(15) > getPassiveStarScale(0), 'Passive must scale with stars');
    assert.ok(p15.starScale >= 2.0, `Expected max star scale >= 2.0 for ${h.id}`);
  }

  // Live-Player Bug Regression Guard:
  // A player with 12 leveled ★4 Lv.35 Epics/Rares/Normals pulls a fresh ★0 Lv.1 Mythic & ★0 Lv.1 Transcendent.
  // Resonance + Rarity Combat Mult + Team Passive Aura MUST put BOTH into the Smart Auto-Deck top 10!
  const midGameOwned: Record<string, OwnedHero> = {
    shin_cs: { id: 'shin_cs', level: 1, stars: 0, copies: 0 },
    ahn_sj: { id: 'ahn_sj', level: 1, stars: 0, copies: 0 },
    trump: { id: 'trump', level: 1, stars: 0, copies: 0 },
  };
  const midPool = CHARACTERS.filter(
    (c) => c.rarity === 'EPIC' || c.rarity === 'RARE' || c.rarity === 'NORMAL'
  ).slice(0, 14);
  for (const c of midPool) {
    midGameOwned[c.id] = { id: c.id, level: 35, stars: 4, copies: 0 };
  }

  const resLv = computeResonanceLevel(midGameOwned);
  assert.equal(resLv, 35, `Resonance level should be 35 (4th highest), got ${resLv}`);
  assert.equal(getEffectiveHeroLevel(1, resLv), 35);
  assert.ok(RARITY_COMBAT_MULT.TRANSCENDENT > RARITY_COMBAT_MULT.MYTHIC);
  assert.ok(RARITY_COMBAT_MULT.MYTHIC > RARITY_COMBAT_MULT.LEGEND);

  const smart = buildSmartBestDeck({
    ownedHeroes: midGameOwned,
    dispatchedIds: new Set(),
    satireMode: 'ANTI',
    heroVariants: {},
  });
  assert.ok(
    smart.deck.includes('shin_cs'),
    `Fresh ★0 Lv.1 TRANSCENDENT 신창섭 MUST be selected by autoDeck! Got: ${smart.deck.join(',')}`
  );
  assert.ok(
    smart.deck.includes('ahn_sj'),
    `Fresh ★0 Lv.1 MYTHIC 안성재 MUST be selected by autoDeck! Got: ${smart.deck.join(',')}`
  );
  assert.ok(
    smart.deck.includes('trump'),
    `Fresh ★0 Lv.1 MYTHIC 트럼프 MUST be selected by autoDeck! Got: ${smart.deck.join(',')}`
  );

  const passives = computeTeamPassiveBonuses(smart.deck, midGameOwned);
  assert.ok(passives.active.length >= 3, 'At least 3 Mythic/Transcendent passives must activate');
  assert.ok(passives.finalDmgPct >= 30, `Combined finalDmgPct should be >= 30, got ${passives.finalDmgPct}`);

  // Honest Marketing Copy Guard: Zero inflated "195인" / "195종" claims in user-facing source files
  for (const rel of ['src/systems/ftue.ts', 'src/data/patchNotes.ts', 'src/portal/LandingPage.tsx', 'src/portal/WikiPage.tsx']) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(!src.includes('195인') && !src.includes('195종'), `Inflated 195 count found in ${rel}`);
  }

  // Asset Completeness Guard: Every single one of the 117 heroes (+ all 52 PRO/ANTI dual forms) must exist on disk
  for (const h of CHARACTERS) {
    if (h.dualForm) {
      const proFile = path.resolve(process.cwd(), 'public', h.dualForm.proAsset.replace(/^\//, ''));
      const antiFile = path.resolve(process.cwd(), 'public', h.dualForm.antiAsset.replace(/^\//, ''));
      assert.ok(fs.existsSync(proFile), `Missing PRO asset: ${proFile}`);
      assert.ok(fs.existsSync(antiFile), `Missing ANTI asset: ${antiFile}`);
    } else {
      const baseFile = path.resolve(process.cwd(), 'public', 'assets', 'heroes', `${h.id}.webp`);
      assert.ok(fs.existsSync(baseFile), `Missing hero asset: ${baseFile}`);
    }
  }
});

test('v1.8.1 Opus Audit Fixes: Speed-synced timers, Gear autoDeck, Ranged priority, ★10 salvage & ★0 Mythic potential', () => {
  // 1. BattleScene speed-synced simDt, subSteps, attack overflow carryover & PvP HP-ratio timeout
  const battleSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'),
    'utf8'
  );
  assert.ok(battleSrc.includes('const subSteps = qaActive ? 4 : Math.max(1, Math.ceil(speed))'));
  assert.ok(battleSrc.includes('this.handleModeLifecycle(dt, simDt);'));
  assert.ok(battleSrc.includes('this.feverActiveSec = Math.max(0, this.feverActiveSec - simDt);'));
  assert.ok(battleSrc.includes('u.attackTimer = Math.max(0.05, u.attackTimer + 1.0);'));
  assert.ok(battleSrc.includes('this.finishSpecialMode(allyRatio >= enemyRatio);'));

  // 2. autoDeck reflects equipped +12 Mythic gear on a hero vs identical unequipped peers
  const legends = CHARACTERS.filter((c) => c.rarity === 'LEGEND').slice(0, 12);
  const eqOwned: Record<string, OwnedHero> = {};
  for (const c of legends) {
    eqOwned[c.id] = { id: c.id, level: 30, stars: 2, copies: 0 };
  }
  const targetLegend = legends[legends.length - 1];
  const maxedGear: GearItem[] = (['HEAD', 'WEAPON', 'OUTFIT', 'ACCESSORY'] as const).map(
    (slot, i) => ({
      uid: `g_test_${i}`,
      setId: 'golden_gavel',
      slot,
      rarity: 'MYTHIC',
      level: 12,
      mainStat: slot === 'WEAPON' ? 'ATK_PCT' : slot === 'OUTFIT' ? 'HP_PCT' : 'CRIT_DMG',
      mainVal: 18,
      subStat: 'ATK_PCT',
      subVal: 12,
      equippedBy: targetLegend.id,
    })
  );
  const smartWithGear = buildSmartBestDeck({
    ownedHeroes: eqOwned,
    gearInventory: maxedGear,
    dispatchedIds: new Set(),
    satireMode: 'ANTI',
    heroVariants: {},
  });
  assert.ok(
    smartWithGear.deck.includes(targetLegend.id),
    `+12 4-set geared Legend ${targetLegend.id} must be picked by gear-aware autoDeck!`
  );

  // 3. RANGED carries claim Back row (col 0) ahead of SUPPORT in buildOptimalFormation
  const rangedSupports = ['yi_ss', 'sejong', 'trump', 'elon_musk', 'yong_hi', 'moon_sh', 'shuka_world'];
  const optForm = buildOptimalFormation(rangedSupports, (id) => CHARACTER_MAP[id]?.role || 'MELEE');
  assert.equal(optForm.sejong.col, 0, 'RANGED carry sejong must claim Back row (col 0) ahead of Supports');
  assert.equal(optForm.trump.col, 0, 'RANGED carry trump must claim Back row (col 0) ahead of Supports');
  assert.equal(optForm.elon_musk.col, 0, 'RANGED carry elon_musk must claim Back row (col 0) ahead of Supports');

  // 4. ★10 SoulStone salvage unlocked & bulk-safe protection for high-tier Moon awakening shards (v1.8.2)
  assert.equal(MIN_SALVAGE_STARS, 10);
  assert.equal(getSalvageableShardCount(9, 0, 50), 0);
  assert.equal(getSalvageableShardCount(10, 0, 12), 12);
  // Bulk salvage frees ★10+ NORMAL/RARE/EPIC, protects ★10~★14 LEGEND/MYTHIC/TRANSCENDENT, frees 🌙5 (15★)
  assert.equal(getSalvageableShardCount(10, 0, 20, { rarity: 'EPIC', bulkSafe: true }), 20);
  assert.equal(getSalvageableShardCount(10, 0, 39, { rarity: 'MYTHIC', bulkSafe: true }), 0);
  assert.equal(getSalvageableShardCount(14, 0, 39, { rarity: 'TRANSCENDENT', bulkSafe: true }), 0);
  assert.equal(getSalvageableShardCount(15, 0, 39, { rarity: 'TRANSCENDENT', bulkSafe: true }), 39);
  assert.ok(SHARD_SHOP_ITEMS[0].desc.includes('초월 5인방') && SHARD_SHOP_ITEMS[0].desc.includes('신창섭'));
  assert.ok(SHARD_SHOP_ITEMS[1].desc.includes('신화 21인'));
  assert.ok(SHARD_SHOP_ITEMS[2].desc.includes('전설 26인'));
  assert.ok(CASH_PACKAGE_MAP.pkg_daily_lucky_treasury && CASH_PACKAGE_MAP.pkg_daily_growth_supply);

  // 5. ★0 Mythic opens 1 potential line, ★0 Transcendent opens 2 potential lines
  assert.equal(unlockedLineCount(0, 'EPIC'), 0);
  assert.equal(unlockedLineCount(0, 'LEGEND'), 0);
  assert.equal(unlockedLineCount(0, 'MYTHIC'), 1);
  assert.equal(unlockedLineCount(0, 'TRANSCENDENT'), 2);
  assert.equal(
    canLockLine([{ stat: 'ATK_PCT', grade: 'S', value: 12, locked: false }, null, null], 0, 0, 'TRANSCENDENT'),
    true
  );

  // 6. Town red_carpet (+25% speed) speeds up ready & boosts yield while fillRatio hits 100% strictly at 12h cap
  const now = Date.now();
  const town = makeDefaultTownState(now);
  town.buildings.pocha.lastHarvestAt = now - 0.85 * 60000;
  const beforeCarpet = computeBuildingPendingHarvest(town, 'pocha', 5, {}, now);
  town.ownedDecos.push('red_carpet');
  town.placedDecos.push('red_carpet');
  const afterCarpet = computeBuildingPendingHarvest(town, 'pocha', 5, {}, now);
  assert.equal(beforeCarpet.ready, false);
  assert.equal(afterCarpet.ready, true, 'red_carpet (+25% speed) must make 0.85min building harvestable!');
  town.buildings.pocha.lastHarvestAt = now - 8 * 3600 * 1000; // 8h (< 12h cap)
  const at8h = computeBuildingPendingHarvest(town, 'pocha', 5, {}, now);
  assert.ok(at8h.fillRatio < 0.75, `8h gauge must not prematurely hit 100% (got ${at8h.fillRatio})`);
  town.buildings.pocha.lastHarvestAt = now - 12 * 3600 * 1000; // 12h cap
  const at12h = computeBuildingPendingHarvest(town, 'pocha', 5, {}, now);
  assert.equal(at12h.fillRatio, 1, '12h gauge must hit exact 100% cap');
  assert.ok((at12h.reward.gold || 0) > (at8h.reward.gold || 0), '12h reward must exceed 8h reward');

  // 7. fund_cap daily ticket bonus anti-reset-exploit guard & HeroesTab rarity-aware unlock hint
  const storeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/state/gameStore.tsx'), 'utf8');
  assert.ok(
    storeSrc.includes("nodeId === 'fund_cap' && prev.dungeonTickets.fundCapBonusDate !== today"),
    'levelTrait must guard fund_cap ticket bonus with fundCapBonusDate !== today'
  );
  const rolledWithFundCap = rolloverDaily(
    {
      ...makeDefaultState(),
      traits: { fund_cap: 1 },
      dungeonTickets: { gold: 0, exp: 0, raid: 0, lastResetDate: '2026-11-30' },
    },
    '2026-12-02'
  );
  assert.equal(rolledWithFundCap.dungeonTickets.gold, 4);
  assert.equal(rolledWithFundCap.dungeonTickets.fundCapBonusDate, '2026-12-02');

  const heroesTabSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/tabs/HeroesTab.tsx'),
    'utf8'
  );
  assert.ok(
    heroesTabSrc.includes('unlockedLineCount(selectedOwned.stars, selectedDef.rarity)'),
    'HeroesTab unlockHint must compare unlockedLineCount(stars, rarity)'
  );
});

test('v1.9.0 Performance & Thermal Overhaul: WebGL DPR cap, VFX pools, Context split, zero blur/convolver, ecoMode save', () => {
  // 1. SD texture size & DPR caps (v2.1.0: 512px crisp Retina 2.75x in normal mode, 1.2x in Eco mode)
  assert.equal(SD_HERO_CANVAS_SIZE, 512, 'SD hero canvas texture must be 512x512 POT for crisp Retina clarity');
  setEcoRenderMode(false);
  const normalDpr = getRenderDpr();
  assert.ok(normalDpr >= 1 && normalDpr <= 2.75, `Normal DPR cap must be <=2.75 (got ${normalDpr})`);
  setEcoRenderMode(true);
  const ecoDpr = getRenderDpr();
  assert.ok(ecoDpr >= 1 && ecoDpr <= 1.2, `Eco DPR cap must be <=1.2 (got ${ecoDpr})`);
  setEcoRenderMode(false);

  // 2. PhaserGame low-power, MSAA off, background sleep/wake, live eco FPS/DPR switch
  const phaserSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/PhaserGame.tsx'), 'utf8');
  assert.ok(phaserSrc.includes('antialiasGL: false'), 'PhaserGame must disable WebGL MSAA');
  assert.ok(phaserSrc.includes("powerPreference: 'low-power'"), 'PhaserGame must request low-power GPU');
  assert.ok(phaserSrc.includes('g.loop.sleep()') && phaserSrc.includes('g.loop.wake()'), 'PhaserGame must sleep/wake on visibilitychange');
  assert.ok(phaserSrc.includes('EVT.PERFORMANCE_MODE_CHANGED'), 'PhaserGame must handle live ecoMode changes');

  // 3. BattleScene zero-allocation pooled VFX + BitmapFont (zero this.add.text in damage/heal hot paths)
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bsSrc.includes('RetroFont.Parse') && bsSrc.includes("'dmg_font'"), 'BattleScene must bake dmg_font BitmapFont');
  assert.ok(
    bsSrc.includes('dmgPool') && bsSrc.includes('sparkPool') && bsSrc.includes('ringPool') && bsSrc.includes('coinPool') && bsSrc.includes('hitFxPool'),
    'BattleScene must initialize all 5 zero-allocation VFX pools'
  );
  const dmgFnMatch = bsSrc.match(/private spawnDamageNumber[\s\S]*?private spawnStatusTag/);
  assert.ok(dmgFnMatch && !dmgFnMatch[0].includes('this.add.text('), 'spawnDamageNumber must not allocate Phaser.Text');
  const healFnMatch = bsSrc.match(/private healUnit[\s\S]*?private spawnCoinFountain/);
  assert.ok(healFnMatch && !healFnMatch[0].includes('this.add.text('), 'healUnit must not allocate Phaser.Text');

  // 4. React Context split + HeroAvatar React.memo isolation
  const storeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/state/gameStore.tsx'), 'utf8');
  assert.ok(
    storeSrc.includes('BattleHudProvider') &&
      storeSrc.includes('export function useBattleHud') &&
      storeSrc.includes('export function useBattleMode') &&
      storeSrc.includes('export function useHeroVisual'),
    'gameStore must expose isolated BattleHud, BattleMode, and HeroVisual contexts'
  );
  assert.ok(storeSrc.includes('lastSavedStateRef.current === stateRef.current'), 'Autosave must be dirty-checked');

  const avatarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/HeroAvatar.tsx'), 'utf8');
  assert.ok(avatarSrc.includes('useHeroVisual') && avatarSrc.includes('React.memo'), 'HeroAvatar must use React.memo + useHeroVisual');
  assert.ok(!avatarSrc.includes('useGame('), 'HeroAvatar must not subscribe to monolithic useGame()');

  // 5. Zero backdrop-blur over live 60FPS WebGL arena
  for (const rel of [
    'src/components/SkillDock.tsx',
    'src/components/BattleOverlays.tsx',
    'src/components/CpDeltaTicker.tsx',
  ]) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(!src.includes('backdrop-blur'), `${rel} must not use backdrop-blur over live WebGL`);
  }

  // 6. Lightweight audio reverb (zero FFT ConvolverNode) & visibility suspend
  const soundSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/sound.ts'), 'utf8');
  assert.ok(!soundSrc.includes('createConvolver'), 'sound.ts must not run heavy FFT ConvolverNode');
  assert.ok(soundSrc.includes('visibilitychange') && soundSrc.includes('ctx.suspend()'), 'sound.ts must suspend audio in background');

  // 7. ecoMode persistence across migrateSave & save-code roundtrip
  const def = makeDefaultState();
  const legacyMigrated = migrateSave({ stage: 5 }, def);
  assert.equal(legacyMigrated.ecoMode, false, 'Legacy saves default ecoMode to false');
  const ecoState: GameState = { ...def, ecoMode: true };
  const code = encodeSaveCode(ecoState);
  const decoded = decodeSaveCode(code, def);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.state.ecoMode, true, 'Save code roundtrip must preserve ecoMode=true');
  }
});

test('v2.0.0 Director Battle Overhaul: 20 Politician Bosses, Siren Anti-Spam, Signature VFX & Lane Spacing', () => {
  // 1. All 20 Politician Bosses map cleanly to real CHARACTER_MAP heroes
  assert.equal(POLITICIAN_BOSS_ROSTER.length, 20, 'Must define 20 milestone Politician Bosses');
  for (const spec of POLITICIAN_BOSS_ROSTER) {
    assert.ok(CHARACTER_MAP[spec.heroId], `Politician boss heroId ${spec.heroId} must exist in CHARACTER_MAP`);
    assert.ok(spec.bossTitle.length >= 4 && spec.warningText.length >= 4 && spec.introLine.length >= 4);
    assert.ok(spec.hpMult >= 15 && spec.atkMult >= 2.0);
  }
  assert.equal(getStagePoliticianBoss(1), null, 'Regular stage 1 must not trigger milestone politician boss');
  assert.equal(getStagePoliticianBoss(4), null, 'Regular stage 4 must not trigger milestone politician boss');
  assert.equal(getStagePoliticianBoss(5)?.heroId, 'ahn_cs', 'Stage 5 must feature 안철수 boss');
  assert.equal(getStagePoliticianBoss(10)?.heroId, 'bulletproof_leader', 'Stage 10 must feature 이재명 boss');
  assert.equal(getStagePoliticianBoss(15)?.heroId, 'moon_ji', 'Stage 15 must feature 문재인 boss');
  assert.equal(getStagePoliticianBoss(20)?.heroId, 'prosecutor_boss', 'Stage 20 must feature 윤석열 boss');
  assert.equal(getStagePoliticianBoss(100)?.heroId, 'sejong', 'Stage 100 must feature 세종대왕 boss');
  assert.equal(getTowerPoliticianBoss(1).heroId, 'ahn_cs', 'Tower 1F must feature 안철수 boss');
  assert.equal(getTowerPoliticianBoss(2).heroId, 'bulletproof_leader', 'Tower 2F must feature 이재명 boss');
  assert.equal(getTowerPoliticianBoss(3).heroId, 'moon_ji', 'Tower 3F must feature 문재인 boss');

  // 2. BattleScene structural guards (Politician Boss spawn, reward fix, skill stagger, signature textures, anti-spam)
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bsSrc.includes('spawnPoliticianBossUnit'), 'BattleScene must spawn real Politician Bosses');
  assert.ok(bsSrc.includes('(!u.isHero || u.isPoliticianBoss)'), 'killUnit must grant rewards for Politician Bosses');
  assert.ok(bsSrc.includes('allySkillStaggerSec'), 'BattleScene must stagger ally auto-skills');
  for (const tex of ['vfx_gavel', 'vfx_warrant', 'vfx_shield_hex', 'vfx_mic_wave', 'vfx_bill_note', 'vfx_cross_slash']) {
    assert.ok(bsSrc.includes(`'${tex}'`), `BattleScene must bake signature texture ${tex}`);
  }
  const triggerMatch = bsSrc.match(/private triggerStageBoss\(\)[\s\S]*?private attachHitShieldToUnit/);
  assert.ok(triggerMatch, 'triggerStageBoss must exist');
  const elsePart = triggerMatch[0].split('} else {')[1] || '';
  assert.ok(
    !elsePart.includes('EVT.BOSS_WARNING') && !elsePart.includes('playBossSiren'),
    'Non-milestone regular stages must NOT emit full-screen BOSS_WARNING or playBossSiren'
  );

  // 3. BossWarning portrait overlay support
  const overlaySrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/BattleOverlays.tsx'), 'utf8');
  assert.ok(overlaySrc.includes('bossWarning.bossHeroId'), 'BattleOverlays must display Politician Boss portrait');
});

test('v2.1.0 Follow-up Overhaul: Real Archival Voices + Anti-Fatigue, Tier-5 Infinite Traits, Hardcore Tower, Relic Auto-Summon & Boss Fixes', () => {
  // 1. Politician Boss PRO/ANTI alignment & Multi-Term Prestige past Stage 100 / Tower 20
  const ohBoss = getStagePoliticianBoss(45);
  const mbBoss = getStagePoliticianBoss(50);
  assert.equal(ohBoss?.heroId, 'oh_sh');
  assert.equal(ohBoss?.variant, 'ANTI', '45F 오세훈 must use ANTI variant (물폭탄) matching his introLine');
  assert.equal(mbBoss?.heroId, 'lee_mb');
  assert.equal(mbBoss?.variant, 'PRO', '50F 이명박 must use PRO variant (불도저) matching his introLine');
  const stage105 = getStagePoliticianBoss(105);
  assert.ok(stage105?.bossTitle.startsWith('[재선] '), `Stage 105 must carry [재선] title (got ${stage105?.bossTitle})`);
  assert.ok((stage105?.hpMult ?? 0) > (getStagePoliticianBoss(5)?.hpMult ?? 0), 'Re-elected cycle boss must scale hpMult');

  // 2. Real archival audio files exist & Voice Director eliminates generic auto-ult TTS spam
  for (const clip of [
    'real_roh_good.mp3',
    'real_roh_mak.mp3',
    'real_roh_shame.mp3',
    'real_ahn_mb.mp3',
    'real_moon_debate.mp3',
    'real_mb_lie.mp3',
  ]) {
    const p = path.resolve(process.cwd(), 'public/assets/audio/voices', clip);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 8000, `Real archival voice ${clip} must exist and be non-empty`);
  }
  const voiceSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/voice.ts'), 'utf8');
  assert.ok(
    voiceSrc.includes('AUTO_ULT_VOICE_COOLDOWN_MS') && voiceSrc.includes("if (this.mode === 'IMPORTANT' || !realClip) return;"),
    'Auto-battle ult voice must strictly block generic AI-TTS spam and throttle real clips'
  );

  // 3. Tier 5 Infinite Party Trait Mastery (solves 150P cap surplus)
  const traitSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/data/traits.ts'), 'utf8');
  assert.ok(
    traitSrc.includes('hard_mastery') && traitSrc.includes('tank_mastery') && traitSrc.includes('fund_mastery'),
    'Tier 5 infinite mastery nodes must exist in all 3 trait branches'
  );

  // 4. Relic Auto-Summon & Non-truncated Boss Speech Bubbles + Sejong Team-Aware Meteor
  const summonModalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SummonModal.tsx'), 'utf8');
  assert.ok(summonModalSrc.includes("if (mode === 'RELIC')") && summonModalSrc.includes('summonRelicsRef.current(10)'), 'SummonModal must support Relic auto-summon loop');
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bsSrc.includes('const isAllyCaster = caster.team === \'ALLY\';'), 'HANGUL_METEOR must target left/right based on caster.team');
  assert.ok(bsSrc.includes('const maxChars = isBossShout || isSkill ? 96 : 48;'), 'Boss speech bubbles must not truncate at 25 chars');
});

test('v1.1.0 Principal Game Designer Overhaul: Infinite Guide, 1st-Hour Hook, Boss Break, DPS Meter, Defeat Diagnosis & 1-Tap QoL', () => {
  // 1. Infinite Guide Quest & Political Career Rank never terminates
  for (const step of [0, 5, 12, 13, 25, 60, 120, 250]) {
    const q = getGuideQuest(step);
    assert.ok(q && q.title.length >= 4 && q.target > 0, `Guide quest #${step} must be valid`);
    assert.ok(q.rewardDia > 0 && q.rewardGold > 0, `Guide quest #${step} must grant rewards`);
  }
  assert.equal(getPoliticalRank(0).title, '초선 의원');
  assert.equal(getPoliticalRank(200).title, '여의도 황제');

  // 2. Campaign Chapter Horizon & 5/10/15F recruitment flag
  const ch1 = getCampaignChapterInfo(1);
  assert.equal(ch1.chapterNum, 1);
  assert.equal(ch1.nextBossStage, 5);
  assert.equal(ch1.stagesLeft, 4);
  assert.equal(ch1.recruitsOnClear, true);
  const ch10 = getCampaignChapterInfo(10);
  assert.equal(ch10.nextBossStage, 10);
  assert.equal(ch10.stagesLeft, 0);
  assert.equal(ch10.recruitsOnClear, true);
  const ch21 = getCampaignChapterInfo(21);
  assert.equal(ch21.nextBossStage, 25);
  assert.equal(ch21.recruitsOnClear, false);

  // 3. BattleScene Boss Break, DPS Meter & BossDefeat hooks
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bsSrc.includes('applyBossBreakProgress'), 'BattleScene must implement Boss Break progress');
  assert.ok(bsSrc.includes('updatePoliticianBossBreak'), 'BattleScene must tick Politician Boss Break');
  assert.ok(bsSrc.includes('getTopContributors'), 'BattleScene must compute Top-5 DPS breakdown');
  assert.ok(bsSrc.includes('EVT.BOSS_DEFEAT'), 'BattleScene must emit EVT.BOSS_DEFEAT on stage boss wipe/timeout');

  // 4. gameStore First-Pull Legend, 5/10/15F Direct Recruitment, BossDefeat auto-farm & 1-Tap QoL
  const gsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/state/gameStore.tsx'), 'utf8');
  assert.ok(gsSrc.includes('isFirstEverPull'), 'gameStore must guarantee headliner LEGEND on first-ever pull');
  assert.ok(gsSrc.includes('isDirectRecruitStage'), 'gameStore must recruit 5/10/15F politician bosses on first clear');
  assert.ok(gsSrc.includes('smartUpgradeAllStats'), 'gameStore must expose smartUpgradeAllStats');
  assert.ok(gsSrc.includes('levelUpDeckEvenly'), 'gameStore must expose levelUpDeckEvenly');
  assert.ok(gsSrc.includes('EVT.BOSS_DEFEAT'), 'gameStore must subscribe to EVT.BOSS_DEFEAT');

  // 5. UI components: ResultModal DPS meter, TopHud Break gauge, BattleOverlays zero backdrop-blur
  const rmSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf8');
  assert.ok(rmSrc.includes('damageBreakdown'), 'ResultModal must render Top-5 DPS breakdown');
  const hudSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/TopHud.tsx'), 'utf8');
  assert.ok(hudSrc.includes('bossBreakCharging') && hudSrc.includes('getCampaignChapterInfo'), 'TopHud must render Campaign Chapter & Break Gauge');
  const boSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/BattleOverlays.tsx'), 'utf8');
  assert.ok(boSrc.includes('bossDefeatNotice'), 'BattleOverlays must render Boss Defeat Diagnosis card');
  assert.ok(!boSrc.includes('backdrop-blur'), 'BattleOverlays must NEVER use backdrop-blur over WebGL');
});

test('v1.1.1 Auto-Skill Fair FIFO & Speed-Synced Stagger: zero starvation for slots #5~#10 & backline supports', () => {
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/scenes/BattleScene.ts'), 'utf8');
  assert.ok(bsSrc.includes('dispatchAutoAllySkills'), 'BattleScene must use dedicated dispatchAutoAllySkills FIFO dispatcher');
  assert.ok(bsSrc.includes('skillReadyWaitSec'), 'BattleScene must track skillReadyWaitSec for fair FIFO cast ordering');
  assert.ok(
    bsSrc.includes('this.allySkillStaggerSec - simDtPerStep') &&
      !bsSrc.includes('this.allySkillStaggerSec - rawDt'),
    'allySkillStaggerSec must tick on speed-synced simDtPerStep (never rawDt) so 2x/3x speed never starves ultimates'
  );
  const dispatchMatch = bsSrc.match(/private dispatchAutoAllySkills[\s\S]*?private castHeroSkill/);
  assert.ok(dispatchMatch, 'dispatchAutoAllySkills method body must exist');
  assert.ok(
    !dispatchMatch[0].includes('Math.max(u.range + 100, 220)'),
    'dispatchAutoAllySkills must NOT gate ally auto-cast on 220px distance'
  );
});

console.log(`\nResult: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
