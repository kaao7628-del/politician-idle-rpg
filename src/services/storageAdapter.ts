import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CHARACTER_MAP } from '../data/characters';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import { getStageEnemyStats } from '../data/monsters';
import { localTodayKey, makeEmptyDaily, makeEmptyLifetimeStats } from '../systems/daily';
import { computeOfflineDishOverlap } from '../systems/dishes';
import { getDispatchedHeroIds, makeEmptyExpeditions } from '../systems/expedition';
import { buildOptimalFormation, normalizeFormation } from '../systems/formation';
import { createStarterGearKit, normalizeGearInventory } from '../systems/gear';
import { normalizePotential } from '../systems/potential';
import { normalizePartyCoop } from '../systems/partyRaid';
import { PVP_DAILY_TICKETS } from '../systems/pvp';
import { normalizeSeasonPass } from '../systems/seasonPass';
import { normalizeTownState } from '../systems/town';
import { computeTraitBonuses } from '../systems/traits';
import { WORLD_BOSS_DAILY_ATTEMPTS } from '../systems/worldBoss';
import { GameState, OfflineRewardSummary, RankingEntry } from '../types/game';

export { localTodayKey };

export const SAVE_VERSION = 5;

const SAVE_KEY = 'politician_idle_save_v1';
const LOCAL_RANKING_KEY = 'politician_idle_mock_ranking_v1';
const CLOUD_ID_STORAGE_KEY = 'politician_idle_cloud_id_v1';

export const DEFAULT_CLOUD_SERVER_URL =
  'https://script.google.com/macros/s/AKfycbzJLs5vipv1sXc6er2QZJQlRv8rcMP2oShP5kd_5shHMfxRdUDq-TDexCkYnMnIdg06/exec';

const ENV = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const CLOUD_SERVER_URL = ENV.VITE_GAME_SERVER_URL || DEFAULT_CLOUD_SERVER_URL;

const SUPABASE_URL = ENV.VITE_SUPABASE_URL;
const SUPABASE_KEY = ENV.VITE_SUPABASE_ANON_KEY;

let supabaseClient: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
}

let recentCloudRankingsCache: {
  roomCode: string;
  ts: number;
  rankings: RankingEntry[];
} | null = null;

export function isSupabaseConnected(): boolean {
  return Boolean(supabaseClient || CLOUD_SERVER_URL);
}

export function getMultiplayerBackendLabel(): string {
  if (supabaseClient) return 'Supabase 24/7 실시간 멀티 서버 연동됨';
  if (CLOUD_SERVER_URL) return 'Google Cloud 24/7 실시간 멀티 서버 연동됨';
  return '로컬 자동저장 + 내장 5인 라이벌';
}

export function getSavedCloudId(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(CLOUD_ID_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedCloudId(cloudId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CLOUD_ID_STORAGE_KEY, cloudId.trim());
  } catch {
    // ignore
  }
}

export function loadLocalGameState(): Partial<GameState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<GameState>;
  } catch {
    return null;
  }
}

export function saveLocalGameState(state: GameState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        ...state,
        saveVersion: SAVE_VERSION,
        lastSavedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalGameState() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SAVE_KEY);
}

export function migrateSave(raw: Partial<GameState>, def: GameState): GameState {
  const s: GameState = {
    ...def,
    ...raw,
    satireMode: raw.satireMode || def.satireMode || 'ANTI',
    heroVariants: raw.heroVariants ? { ...raw.heroVariants } : {},
    upgrades: { ...def.upgrades, ...(raw.upgrades || {}) },
    ownedHeroes:
      raw.ownedHeroes && Object.keys(raw.ownedHeroes).length > 0
        ? { ...raw.ownedHeroes }
        : { ...def.ownedHeroes },
    deck:
      Array.isArray(raw.deck) && raw.deck.length > 0 ? [...raw.deck] : [...def.deck],
    ownedRelics: raw.ownedRelics ? { ...raw.ownedRelics } : {},
    dungeonTickets: raw.dungeonTickets
      ? { ...def.dungeonTickets, ...raw.dungeonTickets }
      : { ...def.dungeonTickets },
  };

  // Legacy astral_speaker -> park_gh migration
  if (s.ownedHeroes.astral_speaker) {
    s.ownedHeroes.park_gh = {
      ...s.ownedHeroes.astral_speaker,
      id: 'park_gh',
    };
    delete s.ownedHeroes.astral_speaker;
  }
  s.deck = s.deck
    .map((id) => (id === 'astral_speaker' ? 'park_gh' : id))
    .filter((id, idx, arr) => Boolean(CHARACTER_MAP[id]) && arr.indexOf(id) === idx);
  if (s.deck.length === 0) s.deck = [...def.deck];

  if (!raw.saveVersion || raw.saveVersion < 2) {
    s.pollDice = 10; // v1.0 launch gift
    s.dicePity = 0;
    s.partyPointsEarned = Math.max(0, (s.maxStage - 1) + (s.towerFloor - 1));
    s.traits = {};
    s.traitResetsUsed = 0;
    s.expeditions = makeEmptyExpeditions();
    s.ingredients = { soju: 3, pork: 3, kimbap: 3, hanwoo: 0 };
    s.activeBuffs = [];
    s.worldBoss = {
      date: '',
      attemptsLeft: WORLD_BOSS_DAILY_ATTEMPTS,
      extraBought: 0,
      bestDamage: 0,
      bestTier: 0,
      lastDamage: 0,
    };
    s.daily = makeEmptyDaily(''); // rolloverDaily immediately initializes today
    s.stats = {
      ...makeEmptyLifetimeStats(),
      summons: s.totalSummons || 0,
      pvpBattles: (s.arenaWins || 0) + (s.arenaLosses || 0),
    };
    s.attendance = { cycle: 1, day: 0, lastClaimDate: '' };
    s.achievements = {};
    s.equippedTitle = null;
    s.heroPotentials = {};

    const passed: string[] = [];
    if (s.maxStage >= 10) passed.push('stage_10');
    if (s.maxStage >= 12) passed.push('stage_12');
    if (s.maxStage >= 15) passed.push('stage_15');
    if (s.maxStage >= 20) passed.push('stage_20');
    if (s.towerFloor >= 10) passed.push('tower_10');
    s.unlockedMilestones = passed;
  } else {
    s.pollDice = typeof raw.pollDice === 'number' ? raw.pollDice : def.pollDice;
    s.dicePity = typeof raw.dicePity === 'number' ? raw.dicePity : 0;
    s.partyPointsEarned =
      typeof raw.partyPointsEarned === 'number'
        ? raw.partyPointsEarned
        : Math.max(0, (s.maxStage - 1) + (s.towerFloor - 1));
    s.traits = raw.traits ? { ...raw.traits } : {};
    s.traitResetsUsed = typeof raw.traitResetsUsed === 'number' ? raw.traitResetsUsed : 0;
    s.expeditions =
      Array.isArray(raw.expeditions) && raw.expeditions.length === 3
        ? raw.expeditions.map((slot, i) => ({
            index: i as 0 | 1 | 2,
            regionId: slot?.regionId ?? null,
            heroIds: Array.isArray(slot?.heroIds) ? [...slot.heroIds] : [],
            startedAt: slot?.startedAt || 0,
            endsAt: slot?.endsAt || 0,
            rewardSnapshot: slot?.rewardSnapshot,
          }))
        : makeEmptyExpeditions();
    s.ingredients = {
      soju: 0,
      pork: 0,
      kimbap: 0,
      hanwoo: 0,
      ...(raw.ingredients || {}),
    };
    s.activeBuffs = Array.isArray(raw.activeBuffs) ? [...raw.activeBuffs] : [];
    s.worldBoss = {
      date: '',
      attemptsLeft: WORLD_BOSS_DAILY_ATTEMPTS,
      extraBought: 0,
      bestDamage: 0,
      bestTier: 0,
      lastDamage: 0,
      ...(raw.worldBoss || {}),
    };
    s.daily = raw.daily
      ? {
          ...makeEmptyDaily(raw.daily.date || ''),
          ...raw.daily,
          counters: {
            ...makeEmptyDaily('').counters,
            ...(raw.daily.counters || {}),
          },
          claimed: Array.isArray(raw.daily.claimed) ? [...raw.daily.claimed] : [],
        }
      : makeEmptyDaily('');
    s.stats = {
      ...makeEmptyLifetimeStats(),
      ...(raw.stats || {}),
    };
    s.attendance = {
      cycle: 1,
      day: 0,
      lastClaimDate: '',
      ...(raw.attendance || {}),
    };
    s.achievements = raw.achievements ? { ...raw.achievements } : {};
    s.equippedTitle = raw.equippedTitle ?? null;
    s.heroPotentials = raw.heroPotentials ? { ...raw.heroPotentials } : {};
    s.unlockedMilestones = Array.isArray(raw.unlockedMilestones)
      ? [...raw.unlockedMilestones]
      : [];
  }

  // v1.1 Cash Package Shop, SoulStones & BGM fields migration
  s.cashWon = typeof raw.cashWon === 'number' ? raw.cashWon : 0;
  s.soulStones = typeof raw.soulStones === 'number' ? raw.soulStones : 0;
  s.bgmEnabled = typeof raw.bgmEnabled === 'boolean' ? raw.bgmEnabled : true;
  s.screenShakeEnabled =
    typeof raw.screenShakeEnabled === 'boolean' ? raw.screenShakeEnabled : true;
  s.ecoMode = typeof raw.ecoMode === 'boolean' ? raw.ecoMode : false;
  s.ownedPackages = raw.ownedPackages ? { ...raw.ownedPackages } : {};
  if (s.vipPassActive && !s.ownedPackages.pkg_ad_remove_vip) {
    s.ownedPackages.pkg_ad_remove_vip = 1;
  }
  if (s.ownedPackages.pkg_ad_remove_vip) {
    s.vipPassActive = true;
  }
  s.monthlyPassDaysLeft =
    typeof raw.monthlyPassDaysLeft === 'number' ? raw.monthlyPassDaysLeft : 0;

  // Synchronize ownedHeroes[id].potential <-> heroPotentials[id]
  const syncedPotentials: Record<string, ReturnType<typeof normalizePotential>> = {};
  for (const [id, oh] of Object.entries(s.ownedHeroes)) {
    const pot = oh.potential ?? s.heroPotentials[id];
    if (pot) {
      const normalized = normalizePotential(pot);
      s.ownedHeroes[id] = { ...oh, potential: normalized };
      syncedPotentials[id] = normalized;
    }
  }
  s.heroPotentials = syncedPotentials;

  // Ensure dispatched heroes are never simultaneously in the active deck
  const dispatched = getDispatchedHeroIds(s.expeditions);
  if (dispatched.size > 0) {
    const filteredDeck = s.deck.filter((id) => !dispatched.has(id));
    if (filteredDeck.length > 0) {
      s.deck = filteredDeck;
    }
  }

  // v1.4 Dungeon clear tracking for 1-second sweep unlock (100% backward compatible)
  const prevClears = raw.dungeonClears;
  const veteranClearStage =
    (s.stats.dungeonClears || 0) > 0 || s.maxStage >= 25 ? Math.max(1, s.maxStage) : 0;
  s.dungeonClears = {
    gold: typeof prevClears?.gold === 'number' ? prevClears.gold : veteranClearStage,
    exp: typeof prevClears?.exp === 'number' ? prevClears.exp : veteranClearStage,
    raid: typeof prevClears?.raid === 'number' ? prevClears.raid : veteranClearStage,
  };

  // v1.5 Tactical 3x3 Formation, Satire Gear/Toppings, PvP Ticket Cap, Tower Auto-Climb & Bonds
  const resolveRole = (heroId: string) => {
    const def = CHARACTER_MAP[heroId];
    if (!def) return 'MELEE' as const;
    const variant = s.heroVariants[heroId] || s.satireMode || 'ANTI';
    return resolveHeroCombatForm(def, variant).role;
  };
  s.formation =
    raw.formation && Object.keys(raw.formation).length > 0
      ? normalizeFormation(s.deck, raw.formation, resolveRole)
      : buildOptimalFormation(s.deck, resolveRole);

  if (Array.isArray(raw.gearInventory)) {
    const cleaned = normalizeGearInventory(raw.gearInventory);
    // Clear equippedHeroId if hero is no longer owned
    s.gearInventory = cleaned.map((g) =>
      g.equippedHeroId && !s.ownedHeroes[g.equippedHeroId]
        ? { ...g, equippedHeroId: null }
        : g
    );
  } else {
    s.gearInventory = createStarterGearKit();
  }

  s.pvpTickets = raw.pvpTickets
    ? {
        left: Math.max(0, Math.floor(raw.pvpTickets.left ?? PVP_DAILY_TICKETS)),
        refillsUsed: Math.max(0, Math.floor(raw.pvpTickets.refillsUsed ?? 0)),
        lastResetDate: typeof raw.pvpTickets.lastResetDate === 'string' ? raw.pvpTickets.lastResetDate : '',
      }
    : {
        left: PVP_DAILY_TICKETS,
        refillsUsed: 0,
        lastResetDate: '',
      };

  s.towerAutoClimb = Boolean(raw.towerAutoClimb);
  s.claimedBonds = Array.isArray(raw.claimedBonds)
    ? Array.from(new Set(raw.claimedBonds.filter((x): x is string => typeof x === 'string')))
    : [];
  s.daily = {
    ...s.daily,
    dungeonExtraUsed: {
      gold: Math.max(0, Math.floor(raw.daily?.dungeonExtraUsed?.gold || 0)),
      exp: Math.max(0, Math.floor(raw.daily?.dungeonExtraUsed?.exp || 0)),
      raid: Math.max(0, Math.floor(raw.daily?.dungeonExtraUsed?.raid || 0)),
    },
    townTaps: typeof raw.daily?.townTaps === 'number' ? Math.max(0, Math.floor(raw.daily.townTaps)) : 0,
  };

  // v1.6 Yeouido Plaza Town Management & FTUE Progressive Disclosure
  s.town = normalizeTownState(raw.town, Date.now());
  // Clear workerHeroId if hero is no longer owned
  for (const bKey of Object.keys(s.town.buildings) as Array<keyof typeof s.town.buildings>) {
    const wid = s.town.buildings[bKey].workerHeroId;
    if (wid && !s.ownedHeroes[wid]) {
      s.town.buildings[bKey] = { ...s.town.buildings[bKey], workerHeroId: null };
    }
  }
  s.ftueSkipped = Boolean(raw.ftueSkipped);
  s.ftueCompleted = Boolean(raw.ftueCompleted || s.maxStage >= 5);

  // v1.7 30-Day Monthly Season Pass, Weekly Pickup Pity & Friend Party Co-op Raid
  s.pickupPity = typeof raw.pickupPity === 'number' ? Math.max(0, Math.floor(raw.pickupPity)) : 0;
  s.seasonPass = normalizeSeasonPass(raw.seasonPass);
  s.partyCoop = normalizePartyCoop(raw.partyCoop);
  s.voiceMode =
    raw.voiceMode === 'HIGHLIGHT' || raw.voiceMode === 'IMPORTANT' || raw.voiceMode === 'OFF'
      ? raw.voiceMode
      : 'HIGHLIGHT';

  s.saveVersion = SAVE_VERSION;
  return s;
}

function computeChecksum6(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const combined = ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).toUpperCase();
  return combined.padStart(6, '0').slice(0, 6);
}

export function encodeSaveCode(state: GameState): string {
  const json = JSON.stringify({
    ...state,
    saveVersion: SAVE_VERSION,
    lastSavedAt: Date.now(),
  });
  const payload = btoa(encodeURIComponent(json));
  const checksum = computeChecksum6(payload);
  return `${checksum}${payload}`;
}

export function decodeSaveCode(
  rawCode: string,
  def: GameState
): { ok: true; state: GameState } | { ok: false; error: string } {
  const clean = rawCode.replace(/\s+/g, '');
  if (clean.length < 16) {
    return { ok: false, error: '세이브 코드가 너무 짧습니다.' };
  }
  const checksum = clean.slice(0, 6).toUpperCase();
  const payload = clean[6] === '.' || clean[6] === '-' ? clean.slice(7) : clean.slice(6);
  if (computeChecksum6(payload) !== checksum) {
    return { ok: false, error: '체크섬이 일치하지 않습니다. 코드가 손상되었는지 확인하세요.' };
  }
  try {
    const json = decodeURIComponent(atob(payload));
    const parsed = JSON.parse(json) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.ownedHeroes) {
      return { ok: false, error: '올바른 정치인 키우기 세이브 데이터가 아닙니다.' };
    }
    const migrated = migrateSave(parsed, def);
    migrated.accessGranted = true;
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, error: '세이브 코드 해석에 실패했습니다.' };
  }
}

export function calculateOfflineRewards(
  state: GameState,
  baseGoldBonusPct: number,
  baseExpBonusPct: number,
  capHours?: number
): OfflineRewardSummary | null {
  const now = Date.now();
  const lastSavedAt = state.lastSavedAt || now;
  const elapsedSec = Math.floor((now - lastSavedAt) / 1000);
  if (elapsedSec < 45) return null; // Only show modal after 45+ seconds away

  const traitBonuses = computeTraitBonuses(state.traits || {});
  const hasAutoHunt = Boolean(state.ownedPackages?.pkg_auto_hunt_master);
  const autoHuntCapBonus = hasAutoHunt ? 12 : 0;
  const effectiveCapHours = capHours ?? 12 + traitBonuses.offlineCapBonusH + autoHuntCapBonus;
  const cappedSec = Math.min(elapsedSec, effectiveCapHours * 3600);

  const killsPerSec = 0.75 * (state.vipPassActive ? 1.5 : 1);
  const killsEstimated = Math.max(1, Math.floor(cappedSec * killsPerSec));
  const stageStats = getStageEnemyStats(state.stage);

  // Proportional dish overlap during offline window (§2.4.2)
  // Note: baseGoldBonusPct & baseExpBonusPct from gameStore already include pkg_auto_hunt_master ×1.5
  const dishOverlap = computeOfflineDishOverlap(state.activeBuffs || [], lastSavedAt, cappedSec);

  const goldEarned = Math.floor(
    stageStats.goldReward *
      killsEstimated *
      (1 + baseGoldBonusPct / 100) *
      dishOverlap.goldMult
  );
  const expEarned = Math.floor(
    stageStats.expReward *
      killsEstimated *
      (1 + baseExpBonusPct / 100) *
      dishOverlap.expMult
  );

  return {
    elapsedSec: cappedSec,
    goldEarned,
    expEarned,
    killsEstimated,
  };
}

/**
 * Default 4 fun local friend-rival decks so 5-player Ranking & 10v10 Async PvP Arena
 * work IMMEDIATELY out of the box even before connecting Supabase!
 */
function buildDefaultRivals(roomCode: string): RankingEntry[] {
  const now = new Date().toISOString();
  return [
    {
      player_id: 'bot_friend_1',
      nickname: '여의도 원내대표(지인1)',
      room_code: roomCode,
      max_stage: 28,
      tower_floor: 22,
      combat_power: 425000,
      arena_score: 1480,
      wins: 18,
      losses: 4,
      world_boss_best: 15800000,
      equipped_title: '여의도 터줏대감',
      updated_at: now,
      isMock: true,
      deck_snapshot: [
        { id: 'sejong', level: 45, stars: 3 },
        { id: 'park_jh', level: 42, stars: 3 },
        { id: 'roh_mh', level: 42, stars: 3 },
        { id: 'yi_ss', level: 40, stars: 3 },
        { id: 'min_hj', level: 38, stars: 3 },
        { id: 'moon_ji', level: 38, stars: 3 },
        { id: 'lee_mb', level: 38, stars: 3 },
        { id: 'bulletproof_leader', level: 36, stars: 3 },
        { id: 'prosecutor_boss', level: 36, stars: 3 },
        { id: 'faker_goat', level: 34, stars: 4 },
      ],
    },
    {
      player_id: 'bot_friend_2',
      nickname: '특활비 사냥꾼(지인2)',
      room_code: roomCode,
      max_stage: 19,
      tower_floor: 15,
      combat_power: 168000,
      arena_score: 1290,
      wins: 12,
      losses: 7,
      world_boss_best: 4200000,
      updated_at: now,
      isMock: true,
      deck_snapshot: [
        { id: 'park_jh', level: 30, stars: 2 },
        { id: 'roh_mh', level: 28, stars: 2 },
        { id: 'prosecutor_boss', level: 28, stars: 3 },
        { id: 'bulletproof_leader', level: 26, stars: 2 },
        { id: 'min_hj', level: 26, stars: 2 },
        { id: 'gwajeup_sy', level: 25, stars: 3 },
        { id: 'lucky_vicky', level: 25, stars: 3 },
        { id: 'faker_goat', level: 24, stars: 3 },
        { id: 'hong_jp', level: 24, stars: 3 },
        { id: 'kang_kg', level: 23, stars: 3 },
      ],
    },
    {
      player_id: 'bot_friend_3',
      nickname: '청문회 스타(지인3)',
      room_code: roomCode,
      max_stage: 12,
      tower_floor: 9,
      combat_power: 62000,
      arena_score: 1120,
      wins: 7,
      losses: 8,
      world_boss_best: 850000,
      updated_at: now,
      isMock: true,
      deck_snapshot: [
        { id: 'moon_ji', level: 18, stars: 2 },
        { id: 'yong_hi', level: 18, stars: 2 },
        { id: 'hong_mb', level: 18, stars: 2 },
        { id: 'klinsmann', level: 16, stars: 2 },
        { id: 'chung_mg', level: 16, stars: 2 },
        { id: 'oh_ey', level: 16, stars: 2 },
        { id: 'assembly_guard', level: 15, stars: 3 },
        { id: 'scoop_reporter', level: 15, stars: 2 },
        { id: 'stenographer_ace', level: 14, stars: 3 },
        { id: 'cafeteria_auntie', level: 14, stars: 3 },
      ],
    },
    {
      player_id: 'bot_friend_4',
      nickname: '초선 비례대표(지인4)',
      room_code: roomCode,
      max_stage: 6,
      tower_floor: 4,
      combat_power: 16500,
      arena_score: 960,
      wins: 3,
      losses: 9,
      world_boss_best: 140000,
      updated_at: now,
      isMock: true,
      deck_snapshot: [
        { id: 'assembly_guard', level: 8, stars: 1 },
        { id: 'mimiminu', level: 8, stars: 1 },
        { id: 'carnival_driver', level: 7, stars: 2 },
        { id: 'intern_secretary', level: 7, stars: 2 },
        { id: 'yeouido_cat', level: 6, stars: 2 },
        { id: 'shredder_bot', level: 6, stars: 2 },
        { id: 'bungeoppang_vendor', level: 6, stars: 2 },
      ],
    },
  ];
}

function mergeCloudAndRivals(
  cloudList: RankingEntry[],
  roomCode: string,
  selfEntry: RankingEntry
): RankingEntry[] {
  const byId = new Map<string, RankingEntry>();
  for (const r of cloudList) {
    if (!r || !r.player_id) continue;
    byId.set(r.player_id, { ...r, isMock: Boolean(r.isMock) });
  }
  const existingSelf = byId.get(selfEntry.player_id);
  byId.set(selfEntry.player_id, {
    ...selfEntry,
    world_boss_best: Math.max(existingSelf?.world_boss_best || 0, selfEntry.world_boss_best || 0),
    equipped_title: selfEntry.equipped_title ?? existingSelf?.equipped_title,
    isMock: false,
  });

  if (byId.size < 5) {
    for (const bot of buildDefaultRivals(roomCode)) {
      if (byId.size >= 5) break;
      if (!byId.has(bot.player_id)) {
        byId.set(bot.player_id, bot);
      }
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => b.max_stage - a.max_stage || b.combat_power - a.combat_power
  );
}

export async function syncPlayerRanking(entry: RankingEntry): Promise<void> {
  if (supabaseClient) {
    const baseRow = {
      player_id: entry.player_id,
      nickname: entry.nickname,
      room_code: entry.room_code,
      max_stage: entry.max_stage,
      tower_floor: entry.tower_floor,
      combat_power: Math.floor(entry.combat_power),
      arena_score: entry.arena_score,
      wins: entry.wins,
      losses: entry.losses,
      deck_snapshot: entry.deck_snapshot,
      updated_at: new Date().toISOString(),
    };
    try {
      const { error } = await supabaseClient
        .from('politician_rankings')
        .upsert(
          {
            ...baseRow,
            world_boss_best: Math.floor(entry.world_boss_best || 0),
          },
          { onConflict: 'player_id' }
        );
      if (error) {
        // Retry without optional world_boss_best column if Supabase schema doesn't have it yet
        await supabaseClient
          .from('politician_rankings')
          .upsert(baseRow, { onConflict: 'player_id' });
      }
      return;
    } catch {
      // Fallback to Cloud Server / local
    }
  }

  if (CLOUD_SERVER_URL) {
    try {
      const res = await fetch(CLOUD_SERVER_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'sync_ranking',
          entry: {
            ...entry,
            combat_power: Math.floor(entry.combat_power),
            world_boss_best: Math.floor(entry.world_boss_best || 0),
          },
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; rankings?: RankingEntry[] };
        if (json?.ok && Array.isArray(json.rankings)) {
          recentCloudRankingsCache = {
            roomCode: entry.room_code,
            ts: Date.now(),
            rankings: json.rankings,
          };
          return;
        }
      }
    } catch {
      // Fallback gracefully to local mode
    }
  }

  // Local mode persistence
  const existing = await fetchRoomRankings(entry.room_code, entry);
  localStorage.setItem(LOCAL_RANKING_KEY, JSON.stringify(existing));
}

export async function fetchRoomRankings(
  roomCode: string,
  selfEntry: RankingEntry
): Promise<RankingEntry[]> {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('politician_rankings')
        .select('*')
        .eq('room_code', roomCode)
        .order('max_stage', { ascending: false })
        .limit(20);

      if (!error && data && data.length > 0) {
        return mergeCloudAndRivals(data as RankingEntry[], roomCode, selfEntry);
      }
    } catch {
      // Fallback gracefully
    }
  }

  if (CLOUD_SERVER_URL) {
    if (
      recentCloudRankingsCache &&
      recentCloudRankingsCache.roomCode === roomCode &&
      Date.now() - recentCloudRankingsCache.ts < 4000
    ) {
      return mergeCloudAndRivals(recentCloudRankingsCache.rankings, roomCode, selfEntry);
    }

    try {
      const url = `${CLOUD_SERVER_URL}?action=rankings&room_code=${encodeURIComponent(roomCode)}`;
      const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; rankings?: RankingEntry[] };
        if (json?.ok && Array.isArray(json.rankings)) {
          recentCloudRankingsCache = {
            roomCode,
            ts: Date.now(),
            rankings: json.rankings,
          };
          return mergeCloudAndRivals(json.rankings, roomCode, selfEntry);
        }
      }
    } catch {
      // Fallback gracefully
    }
  }

  let rivals = buildDefaultRivals(roomCode);
  try {
    const cached = localStorage.getItem(LOCAL_RANKING_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as RankingEntry[];
      const onlyBots = parsed.filter((p) => p.player_id !== selfEntry.player_id);
      if (onlyBots.length >= 3) rivals = onlyBots;
    }
  } catch {
    // ignore
  }

  return [selfEntry, ...rivals].sort(
    (a, b) => b.max_stage - a.max_stage || b.combat_power - a.combat_power
  );
}

export async function recordPvPResult(
  roomCode: string,
  attacker: RankingEntry,
  defender: RankingEntry,
  attackerWon: boolean,
  scoreDelta: number
) {
  if (supabaseClient) {
    try {
      await supabaseClient.from('politician_pvp_logs').insert({
        room_code: roomCode,
        attacker_id: attacker.player_id,
        attacker_name: attacker.nickname,
        defender_id: defender.player_id,
        defender_name: defender.nickname,
        attacker_won: attackerWon,
        score_delta: scoreDelta,
      });
      return;
    } catch {
      // Fallback to Cloud Server
    }
  }

  if (CLOUD_SERVER_URL) {
    try {
      await fetch(CLOUD_SERVER_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'record_pvp',
          room_code: roomCode,
          attacker_id: attacker.player_id,
          attacker_name: attacker.nickname,
          defender_id: defender.player_id,
          defender_name: defender.nickname,
          attacker_won: attackerWon,
          score_delta: scoreDelta,
        }),
      });
    } catch {
      // Non-fatal
    }
  }
}

export async function saveToCloudServer(
  cloudId: string,
  saveCode: string,
  nickname: string,
  maxStage: number
): Promise<{ ok: boolean; savedAt?: string; error?: string }> {
  const cleanId = cloudId.trim();
  if (cleanId.length < 2) {
    return { ok: false, error: '클라우드 ID를 2자 이상 입력해 주세요.' };
  }
  if (!CLOUD_SERVER_URL) {
    return { ok: false, error: '클라우드 서버 주소가 설정되지 않았습니다.' };
  }
  try {
    const res = await fetch(CLOUD_SERVER_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'cloud_save',
        cloud_id: cleanId,
        save_code: saveCode,
        nickname,
        max_stage: maxStage,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; saved_at?: string; error?: string };
    if (json?.ok) {
      setSavedCloudId(cleanId);
      return { ok: true, savedAt: json.saved_at };
    }
    return { ok: false, error: json?.error || '클라우드 저장에 실패했습니다.' };
  } catch {
    return { ok: false, error: '네트워크 오류로 클라우드 서버에 연결하지 못했습니다.' };
  }
}

export async function loadFromCloudServer(
  cloudId: string
): Promise<{
  ok: boolean;
  saveCode?: string;
  nickname?: string;
  maxStage?: number;
  savedAt?: string;
  error?: string;
}> {
  const cleanId = cloudId.trim();
  if (cleanId.length < 2) {
    return { ok: false, error: '클라우드 ID를 2자 이상 입력해 주세요.' };
  }
  if (!CLOUD_SERVER_URL) {
    return { ok: false, error: '클라우드 서버 주소가 설정되지 않았습니다.' };
  }
  try {
    const url = `${CLOUD_SERVER_URL}?action=cloud_load&cloud_id=${encodeURIComponent(cleanId)}`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
    const json = (await res.json()) as {
      ok?: boolean;
      save_code?: string;
      nickname?: string;
      max_stage?: number;
      saved_at?: string;
      error?: string;
    };
    if (json?.ok && json.save_code) {
      setSavedCloudId(cleanId);
      return {
        ok: true,
        saveCode: json.save_code,
        nickname: json.nickname,
        maxStage: json.max_stage,
        savedAt: json.saved_at,
      };
    }
    return { ok: false, error: json?.error || '해당 클라우드 ID로 저장된 데이터가 없습니다.' };
  } catch {
    return { ok: false, error: '네트워크 오류로 클라우드 서버에 연결하지 못했습니다.' };
  }
}
