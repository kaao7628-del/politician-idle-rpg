import { countClaimableBonds } from '../data/bonds';
import {
  getBreakthroughCopyCost,
  MAX_HERO_BREAKTHROUGH,
  MAX_HERO_STARS,
} from '../data/cashPackages';
import { DISH_MAX_ACTIVE, DISH_UNLOCK_STAGE } from '../data/dishes';
import { TRAIT_UNLOCK_STAGE } from '../data/traits';
import { GameState, StatUpgrades } from '../types/game';
import { localTodayKey } from './daily';
import { hasAnyCookableDish, pruneExpiredBuffs } from './dishes';
import { getDispatchedHeroIds, isExpeditionComplete } from './expedition';
import {
  canClaimAttendanceToday,
  countClaimableAchievements,
  countClaimableDailyMissions,
} from './missions';
import { getHeroAscendRequirement, getUpgradeCost, getUpgradeMaxLevel } from './rewards';
import { availablePartyPoints, computeTraitBonuses, hasAnyLevelableTrait } from './traits';
import { WORLD_BOSS_UNLOCK_STAGE } from './worldBoss';

export interface BadgeSummary {
  nav: Record<'GROW' | 'HEROES' | 'DECK' | 'ADVENTURE' | 'SUMMON', number | 'dot' | null>;
  rail: {
    missions: number;
    attendance: number;
    dispatch: number;
    dish: 'dot' | null;
  };
}

const UPGRADE_KEYS: Array<keyof StatUpgrades> = [
  'atk',
  'hp',
  'critRate',
  'critDmg',
  'aspd',
  'goldGain',
];

export function selectBadges(s: GameState, now: number = Date.now()): BadgeSummary {
  const traitBonuses = computeTraitBonuses(s.traits);

  // GROW: available party points (if unlocked & spendable) -> count, else affordable stat upgrade -> dot
  let growBadge: number | 'dot' | null = null;
  if (s.maxStage >= TRAIT_UNLOCK_STAGE && hasAnyLevelableTrait(s)) {
    const avail = availablePartyPoints(s.partyPointsEarned, s.traits);
    if (avail > 0) growBadge = avail;
  }
  if (growBadge === null) {
    const canUpgrade = UPGRADE_KEYS.some((k) => {
      const lv = s.upgrades[k];
      if (lv >= getUpgradeMaxLevel(k)) return false;
      const cost = getUpgradeCost(k, lv, traitBonuses.upgradeDiscountPct);
      return s.gold >= cost;
    });
    if (canUpgrade) growBadge = 'dot';
  }

  // HEROES: ascendable or breakthrough-ready hero count
  let ascendable = 0;
  for (const oh of Object.values(s.ownedHeroes)) {
    if (oh.stars < MAX_HERO_STARS && oh.copies >= getHeroAscendRequirement(oh.stars)) {
      ascendable += 1;
    } else if (
      oh.stars >= MAX_HERO_STARS &&
      (oh.breakthrough || 0) < MAX_HERO_BREAKTHROUGH &&
      oh.copies >= getBreakthroughCopyCost(oh.breakthrough || 0)
    ) {
      ascendable += 1;
    }
  }
  const claimableBonds = countClaimableBonds(s.ownedHeroes, s.claimedBonds || []);
  const heroesTotal = ascendable + claimableBonds;
  const heroesBadge: number | null = heroesTotal > 0 ? heroesTotal : null;

  // DECK: empty slot & available bench hero (not dispatched)
  const dispatched = getDispatchedHeroIds(s.expeditions);
  const hasBenchHero = Object.keys(s.ownedHeroes).some(
    (id) => !s.deck.includes(id) && !dispatched.has(id)
  );
  const deckBadge: 'dot' | null = s.deck.length < 10 && hasBenchHero ? 'dot' : null;

  // ADVENTURE: remaining free dungeon tickets + world boss attempts + completed expeditions
  const completedExpeditions = s.expeditions.filter((slot) =>
    isExpeditionComplete(slot, now)
  ).length;
  const freeTickets =
    Math.max(0, s.dungeonTickets.gold) +
    Math.max(0, s.dungeonTickets.exp) +
    Math.max(0, s.dungeonTickets.raid);
  const wbAttempts =
    s.maxStage >= WORLD_BOSS_UNLOCK_STAGE ? Math.max(0, s.worldBoss.attemptsLeft) : 0;
  const advTotal = freeTickets + wbAttempts + completedExpeditions;
  const adventureBadge: number | null = advTotal > 0 ? advTotal : null;

  // SUMMON: never badge on diamond balance (§1.1 U20, §2.8)
  const summonBadge = null;

  // RAIL badges
  const missionsCount = countClaimableDailyMissions(s) + countClaimableAchievements(s);
  const attendanceCount = canClaimAttendanceToday(s, localTodayKey(now)) ? 1 : 0;
  const activeBuffsCount = pruneExpiredBuffs(s.activeBuffs, now).length;
  const dishBadge: 'dot' | null =
    s.maxStage >= DISH_UNLOCK_STAGE &&
    activeBuffsCount < DISH_MAX_ACTIVE &&
    hasAnyCookableDish(s.ingredients)
      ? 'dot'
      : null;

  return {
    nav: {
      GROW: growBadge,
      HEROES: heroesBadge,
      DECK: deckBadge,
      ADVENTURE: adventureBadge,
      SUMMON: summonBadge,
    },
    rail: {
      missions: missionsCount,
      attendance: attendanceCount,
      dispatch: completedExpeditions,
      dish: dishBadge,
    },
  };
}
