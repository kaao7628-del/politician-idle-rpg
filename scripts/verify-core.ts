import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { CHARACTERS, CHARACTER_MAP } from '../src/data/characters';
import {
  CASH_PACKAGES,
  CASH_PACKAGE_MAP,
  checkPackageUnlock,
  DAILY_CASH_STIPEND_WON,
} from '../src/data/cashPackages';
import { DUAL_FORM_COMBAT, resolveHeroCombatForm } from '../src/data/dualFormCombat';
import { getEffectLabel } from '../src/data/effectLabels';
import { getStageEnemyStats } from '../src/data/monsters';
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
  DUNGEON_META,
} from '../src/systems/dungeonRewards';
import { makeEmptyExpeditions } from '../src/systems/expedition';
import {
  getBulkHeroLevelUpCost,
  getBulkUpgradeCost,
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
  UPGRADE_ATK_TIER_MULT,
  UPGRADE_HP_TIER_MULT,
  UPGRADE_TIER_START,
  UPGRADE_TIER_STEP,
} from '../src/systems/rewards';
import { formatMult, formatNum } from '../src/utils/format';
import { sound } from '../src/utils/sound';
import { CharacterDef, GameState, HeroVariant, OwnedHero } from '../src/types/game';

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
    ownedPackages: {},
    monthlyPassDaysLeft: 0,
    summonLevel: 1,
    summonExp: 0,
    totalSummons: 0,
    relicSummons: 0,
    specialFundClicks: 0,
    upgrades: { atk: 1, hp: 1, critRate: 0, critDmg: 0, aspd: 0, goldGain: 0 },
    ownedHeroes: {
      beginner_intern: { id: 'beginner_intern', level: 1, stars: 0, copies: 0 },
    },
    heroPotentials: {},
    deck: ['beginner_intern'],
    ownedRelics: {},
    dungeonTickets: { gold: 3, exp: 3, raid: 3, lastResetDate: '2026-12-01' },
    dungeonClears: { gold: 0, exp: 0, raid: 0 },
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

console.log('=== Politician Idle RPG v1.4.0 Core Verification Suite ===');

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
  assert.equal(CASH_PACKAGES.length, 8);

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

  assert.equal(getRequiredPullsForLevel(5), 360);
  assert.equal(getRequiredPullsForLevel(8), 1400);
  assert.equal(getRequiredPullsForLevel(12), 5000);
  assert.equal(getRequiredPullsForLevel(30), 147000);

  assert.equal(calculateSummonLevel(0).level, 1);
  assert.equal(calculateSummonLevel(-10).level, 1);
  assert.equal(calculateSummonLevel(359).level, 4);
  assert.equal(calculateSummonLevel(360).level, 5);
  assert.equal(calculateSummonLevel(1399).level, 7);
  assert.equal(calculateSummonLevel(1400).level, 8);
  assert.equal(calculateSummonLevel(4999).level, 11);
  assert.equal(calculateSummonLevel(5000).level, 12);
  assert.equal(calculateSummonLevel(146999).level, 29);
  assert.equal(calculateSummonLevel(147000).level, 30);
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
// 3. Pillar 3: 43/43 Dual Form Combat Swap & Smart Auto-Deck
// ---------------------------------------------------------------------------
test('P3: All 43 dual-form heroes have distinct PRO vs ANTI real combat forms', () => {
  const dualHeroes = CHARACTERS.filter((c) => Boolean(c.dualForm));
  assert.equal(dualHeroes.length, 43, `Expected 43 dual-form heroes, got ${dualHeroes.length}`);

  const combatIds = Object.keys(DUAL_FORM_COMBAT);
  assert.equal(combatIds.length, 43, `Expected 43 DUAL_FORM_COMBAT entries, got ${combatIds.length}`);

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

test('P4: Save migration v3 -> v4 & encode/decode checksum integrity', () => {
  assert.equal(SAVE_VERSION, 4);
  const def = makeDefaultState();

  // Veteran v3 save -> auto-unlocks sweep
  const vet = migrateSave(
    {
      saveVersion: 3,
      stage: 88,
      maxStage: 88,
      stats: { ...def.stats, dungeonClears: 12 },
    },
    def
  );
  assert.equal(vet.saveVersion, 4);
  assert.deepEqual(vet.dungeonClears, { gold: 88, exp: 88, raid: 88 });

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
  assert.equal(fresh.saveVersion, 4);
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

  // Round-trip save code & corrupted checksum rejection
  const init = makeDefaultState();
  init.stage = 42;
  init.maxStage = 42;
  init.dungeonClears = { gold: 42, exp: 0, raid: 10 };
  const code = encodeSaveCode(init);
  const decoded = decodeSaveCode(code, def);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.state.stage, 42);
    assert.deepEqual(decoded.state.dungeonClears, { gold: 42, exp: 0, raid: 10 });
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
    assert.equal(kitDecoded.state.saveVersion, 4);
    assert.ok((kitDecoded.state.dungeonClears?.gold ?? 0) >= 88);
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

  // Next-day rollover grants +₩150,000, resets tickets to 3+, pays monthly pass (+6,000 dia / +5 dice)
  const nextDay = rolloverDaily(base, '2026-12-02');
  assert.equal(nextDay.cashWon, 10_000 + DAILY_CASH_STIPEND_WON);
  assert.equal(nextDay.diamonds, base.diamonds + 6_000);
  assert.equal(nextDay.pollDice, base.pollDice + 5);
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

console.log(`\nResult: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
