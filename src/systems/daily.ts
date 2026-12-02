import { DAILY_CASH_STIPEND_WON } from '../data/cashPackages';
import { DailyCounters, DailyState, GameState, LifetimeStats } from '../types/game';
import { PVP_DAILY_TICKETS } from './pvp';
import { computeTraitBonuses } from './traits';
import { WORLD_BOSS_DAILY_ATTEMPTS } from './worldBoss';

/**
 * Local-timezone calendar date key (YYYY-MM-DD), resetting at local midnight (e.g., KST 00:00).
 */
export function localTodayKey(now: Date | number = new Date()): string {
  const d = now instanceof Date ? now : new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function makeEmptyDailyCounters(): DailyCounters {
  return {
    kills: 0,
    upgrades: 0,
    summons: 0,
    dungeonClears: 0,
    towerAttempts: 0,
    worldBoss: 0,
    expeditionClaims: 0,
    dishes: 0,
    rerolls: 0,
  };
}

export function makeEmptyDaily(date: string, cashGrantClaimed = false): DailyState {
  return {
    date,
    counters: makeEmptyDailyCounters(),
    claimed: [],
    allClearClaimed: false,
    diceBought: 0,
    instantExpeditions: 0,
    cashGrantClaimed,
    specialFundClaimedCount: 0,
    packageDailyPurchases: {},
    dungeonExtraUsed: { gold: 0, exp: 0, raid: 0 },
    townTaps: 0,
  };
}

export function makeEmptyLifetimeStats(): LifetimeStats {
  return {
    ...makeEmptyDailyCounters(),
    pvpBattles: 0,
  };
}

export function rolloverDaily(
  state: GameState,
  today: string = localTodayKey()
): GameState {
  const needTickets = state.dungeonTickets.lastResetDate !== today;
  const needPvpTickets = !state.pvpTickets || state.pvpTickets.lastResetDate !== today;
  const needDaily = state.daily.date !== today;
  const needWorldBoss = state.worldBoss.date !== today;
  const needTodayCash = !needDaily && !state.daily.cashGrantClaimed;

  if (!needTickets && !needPvpTickets && !needDaily && !needWorldBoss && !needTodayCash) {
    return state;
  }

  const traitBonuses = computeTraitBonuses(state.traits);
  const ticketBase = 3 + traitBonuses.dungeonTicketBonus;

  const grantDailyCash = needDaily || needTodayCash;
  const hasMonthlyPass = needDaily && (state.monthlyPassDaysLeft || 0) > 0;

  return {
    ...state,
    cashWon: (state.cashWon ?? 0) + (grantDailyCash ? DAILY_CASH_STIPEND_WON : 0),
    diamonds: state.diamonds + (hasMonthlyPass ? 1_500 : 0),
    pollDice: state.pollDice + (hasMonthlyPass ? 3 : 0),
    monthlyPassDaysLeft: hasMonthlyPass
      ? Math.max(0, (state.monthlyPassDaysLeft || 0) - 1)
      : state.monthlyPassDaysLeft || 0,
    dungeonTickets: needTickets
      ? {
          gold: ticketBase,
          exp: ticketBase,
          raid: ticketBase,
          lastResetDate: today,
          ...(traitBonuses.dungeonTicketBonus > 0 ? { fundCapBonusDate: today } : {}),
        }
      : state.dungeonTickets,
    pvpTickets: needPvpTickets
      ? {
          left: PVP_DAILY_TICKETS,
          refillsUsed: 0,
          lastResetDate: today,
        }
      : state.pvpTickets,
    daily: needDaily
      ? makeEmptyDaily(today, true)
      : { ...state.daily, cashGrantClaimed: true },
    worldBoss: needWorldBoss
      ? {
          ...state.worldBoss,
          date: today,
          attemptsLeft: WORLD_BOSS_DAILY_ATTEMPTS,
          extraBought: 0,
        }
      : state.worldBoss,
  };
}
