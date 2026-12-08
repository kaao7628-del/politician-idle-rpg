import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CHARACTERS, CHARACTER_MAP, getCharacterDialogues } from '../data/characters';
import {
  BOND_STORY_MAP,
  BondStatBonus,
  computeBondBonuses,
  isBondUnlocked,
  TOWN_TAP_DAILY_CAP,
} from '../data/bonds';
import {
  CASH_PACKAGE_MAP,
  checkPackageUnlock,
  DAILY_CASH_STIPEND_WON,
  DAILY_SPECIAL_FUND_LIMIT,
  getBreakthroughCopyCost,
  getDailySpecialFundAmount,
  getSalvageableShardCount,
  MAX_HERO_BREAKTHROUGH,
  MAX_HERO_STARS,
  MAX_RELIC_LEVEL,
  SHARD_SHOP_ITEMS,
  SHARD_SOULSTONE_YIELD,
} from '../data/cashPackages';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import {
  AggregatedTeamPassives,
  computeTeamPassiveBonuses,
} from '../data/heroPassives';
import { DISH_RECIPE_MAP, DISH_UNLOCK_STAGE } from '../data/dishes';
import {
  EXPEDITION_INSTANT_DAILY_LIMIT,
  EXPEDITION_REGION_MAP,
} from '../data/expeditions';
import {
  ACHIEVEMENT_MAP,
  DAILY_ALL_CLEAR_REWARD,
  DAILY_MISSIONS,
} from '../data/missions';
import { getStageEnemyStats } from '../data/monsters';
import { getStagePoliticianBoss } from '../data/politicianBosses';
import {
  DICE_DAILY_BUY_LIMIT,
  DICE_DIA_PRICE,
  POTENTIAL_UNLOCK_STAGE,
} from '../data/potentials';
import { RELICS, RELIC_MAP } from '../data/relics';
import { calculateSummonLevel, rollRarity } from '../data/summonRates';
import { AggregatedSynergyBonuses, evaluateSynergies } from '../data/synergies';
import { TRAIT_NODE_MAP, TRAIT_RESET_DIA_COST } from '../data/traits';
import {
  BattleHudUpdate,
  BattleModeCompleteEvent,
  BattleSyncPayload,
  BossDefeatEvent,
  BossWarningEvent,
  CombatHeroConfig,
  CutInEvent,
  EventBus,
  EVT,
  RewardGainedEvent,
} from '../game/EventBus';
import {
  CORE_GUIDE_QUESTS,
  getGuideQuest,
  getPoliticalRank,
  GuideQuestDef,
} from '../systems/guideQuests';
import { skinService } from '../services/skinService';
import {
  calculateOfflineRewards,
  clearLocalGameState,
  decodeSaveCode,
  encodeSaveCode,
  fetchRoomRankings,
  loadLocalGameState,
  localTodayKey,
  migrateSave,
  recordPvPResult,
  SAVE_VERSION,
  saveLocalGameState,
  syncPlayerRanking,
} from '../services/storageAdapter';
import { buildSmartBestDeck } from '../systems/autoDeck';
import { BadgeSummary, selectBadges } from '../systems/badges';
import {
  makeEmptyDaily,
  makeEmptyLifetimeStats,
  rolloverDaily,
} from '../systems/daily';
import {
  computeDungeonClearRewards,
  DUNGEON_EXTRA_DAILY_LIMIT,
  DUNGEON_EXTRA_DIA_COST,
  DUNGEON_META,
  DungeonKind,
  rollDungeonGearDrops,
} from '../systems/dungeonRewards';
import {
  canAffordDish,
  computeCookResult,
  computeDishBonuses,
  deductDishIngredients,
  DishBonuses,
  pruneExpiredBuffs,
} from '../systems/dishes';
import {
  computeExpeditionSnapshot,
  getDispatchedHeroIds,
  getInstantExpeditionCost,
  isExpeditionComplete,
  isExpeditionSlotUnlocked,
  makeEmptyExpeditions,
  resolveExpeditionClaimReward,
} from '../systems/expedition';
import {
  buildOptimalFormation,
  getFormationColumnBonus,
  moveHeroToFormationSlot,
  normalizeFormation,
} from '../systems/formation';
import {
  computeDeckGearGoldPct,
  computeHeroGearBonuses,
  createStarterGearKit,
  GEAR_CRAFT_FIVE_DIA,
  GEAR_CRAFT_SINGLE_DIA,
  getGearDismantleGold,
  getGearEnhanceCost,
  getGearItemName,
  MAX_GEAR_INVENTORY,
  MAX_GEAR_LEVEL,
  planAutoEquipGear,
  rollGearItem,
} from '../systems/gear';
import {
  buildAttendanceReward,
  canClaimAttendanceToday,
  canClaimDailyAllClear,
  getActiveDailyMissions,
  getNextAttendanceSlot,
  getUnlockedTitles,
  isAchievementClaimable,
  isDailyMissionClaimable,
} from '../systems/missions';
import {
  canLockLine,
  computePotentialBonuses,
  normalizePotential,
  rerollCost,
  rollPotential,
  unlockedLineCount,
} from '../systems/potential';
import {
  computeHeroCombatPower,
  PVP_DAILY_TICKETS,
  PVP_LOSS_DIA_REWARD,
  PVP_REFILL_DAILY_LIMIT,
  PVP_REFILL_DIA_COST,
  PVP_REFILL_TICKETS,
} from '../systems/pvp';
import {
  applyRewardBundle,
  computeResonanceLevel,
  formatHeroStarText,
  formatRewardSummary,
  getBulkHeroLevelUpCost,
  getBulkUpgradeCost,
  getEffectiveHeroLevel,
  getHeroAscendRequirement,
  getHeroLevelMultiplier,
  getHeroLevelUpCost,
  getHeroStarMultiplier,
  getNextMilestoneLevel,
  getRelicUpgradeRequirement,
  getUpgradeAtkMultiplier,
  getUpgradeCost,
  getUpgradeHpMultiplier,
  getUpgradeMaxLevel,
  mergeRewardBundles,
  RARITY_COMBAT_MULT,
} from '../systems/rewards';
import {
  computeBuildingPendingHarvest,
  computeTownBonuses,
  getTownBuildingUpgradeCost,
  makeDefaultTownState,
  normalizeTownState,
  TOWN_BUILDING_MAP,
  TOWN_BUILDING_MAX_LEVEL,
  TOWN_BUILDINGS,
  TOWN_DECO_MAP,
  TownAccountBonuses,
} from '../systems/town';
import {
  evaluatePartyCoop,
  makeDefaultPartyCoop,
  normalizePartyCoop,
  PARTY_COOP_MILESTONES,
} from '../systems/partyRaid';
import {
  getSeasonPassTier,
  makeDefaultSeasonPass,
  normalizeSeasonPass,
  SEASON_PASS_GOLDEN_PRICE_WON,
  SEASON_PASS_TIERS,
} from '../systems/seasonPass';
import {
  getWeeklyPickupBanner,
  PICKUP_PITY_MAX,
  pickHeroForPickupBanner,
  resolvePickupPityHero,
  WeeklyAgendaBuff,
} from '../systems/weeklyEvents';
import { getFtueUnlockNoticeForStage } from '../systems/ftue';
import {
  availablePartyPoints,
  canLevelTrait,
  computeTraitBonuses,
  TraitBonuses,
  traitSpent,
} from '../systems/traits';
import {
  computeWorldBossRewards,
  WORLD_BOSS_DAILY_ATTEMPTS,
  WORLD_BOSS_EXTRA_DAILY_LIMIT,
  WORLD_BOSS_EXTRA_DIA_COST,
  WORLD_BOSS_UNLOCK_STAGE,
} from '../systems/worldBoss';
import {
  BattleMode,
  CharacterDef,
  FormationCoord,
  GameState,
  GearItem,
  HeroPotential,
  HeroVariant,
  OfflineRewardSummary,
  OwnedHero,
  RARITY_META,
  RankingEntry,
  ResultModalData,
  RewardBundle,
  StatUpgrades,
  SummonPullResult,
  TownBuildingId,
  TownDecoId,
  UnlockBannerNotice,
  VoiceMode,
} from '../types/game';
import { isQaMode, publishQaGameState } from '../utils/qaMode';
import { setEcoRenderMode } from '../utils/sdRenderer';
import { sound } from '../utils/sound';
import { voice } from '../utils/voice';

export {
  formatHeroStarText,
  getBulkHeroLevelUpCost,
  getBulkUpgradeCost,
  getHeroAscendRequirement,
  getHeroLevelMultiplier,
  getHeroLevelUpCost,
  getHeroStarMultiplier,
  getNextMilestoneLevel,
  getRelicUpgradeRequirement,
  getUpgradeAtkMultiplier,
  getUpgradeCost,
  getUpgradeHpMultiplier,
  getUpgradeMaxLevel,
};

export const ACCESS_CODE =
  (import.meta.env.VITE_ACCESS_CODE as string | undefined) || 'yeouido777';

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported environments
    }
  }
}

function makeDefaultState(): GameState {
  const playerId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? `p_${crypto.randomUUID().slice(0, 8)}`
      : `p_${Math.random().toString(36).slice(2, 10)}`;
  const today = localTodayKey();

  return {
    saveVersion: SAVE_VERSION,
    playerId,
    nickname: '초선 당대표',
    roomCode: ACCESS_CODE,
    accessGranted: false,
    gold: 1500,
    diamonds: 1500,
    exp: 600,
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
    voiceMode: 'HIGHLIGHT',
    screenShakeEnabled: true,
    ecoMode: false,
    ownedPackages: {},
    monthlyPassDaysLeft: 0,
    summonLevel: 1,
    summonExp: 0,
    totalSummons: 0,
    relicSummons: 0,
    specialFundClicks: 0,
    upgrades: {
      atk: 1,
      hp: 1,
      critRate: 1,
      critDmg: 1,
      aspd: 1,
      goldGain: 1,
    },
    ownedHeroes: {
      rookie_mp: { id: 'rookie_mp', level: 1, stars: 0, copies: 0 },
      special_fund_clerk: { id: 'special_fund_clerk', level: 1, stars: 0, copies: 0 },
      chief_spokesperson: { id: 'chief_spokesperson', level: 1, stars: 0, copies: 0 },
      youtube_pundit: { id: 'youtube_pundit', level: 1, stars: 0, copies: 0 },
    },
    heroPotentials: {},
    deck: ['rookie_mp', 'special_fund_clerk', 'chief_spokesperson', 'youtube_pundit'],
    formation: buildOptimalFormation(
      ['rookie_mp', 'special_fund_clerk', 'chief_spokesperson', 'youtube_pundit'],
      (id) => CHARACTER_MAP[id]?.role || 'MELEE'
    ),
    gearInventory: createStarterGearKit(),
    ownedRelics: {},
    dungeonTickets: {
      gold: 3,
      exp: 3,
      raid: 3,
      lastResetDate: today,
    },
    dungeonClears: {
      gold: 0,
      exp: 0,
      raid: 0,
    },
    pvpTickets: {
      left: PVP_DAILY_TICKETS,
      refillsUsed: 0,
      lastResetDate: today,
    },
    towerAutoClimb: false,
    claimedBonds: [],
    partyPointsEarned: 0,
    traits: {},
    traitResetsUsed: 0,
    expeditions: makeEmptyExpeditions(),
    ingredients: { soju: 0, pork: 0, kimbap: 0, hanwoo: 0 },
    activeBuffs: [],
    worldBoss: {
      date: today,
      attemptsLeft: WORLD_BOSS_DAILY_ATTEMPTS,
      extraBought: 0,
      bestDamage: 0,
      bestTier: 0,
      lastDamage: 0,
    },
    daily: makeEmptyDaily(today, true),
    stats: makeEmptyLifetimeStats(),
    attendance: { cycle: 1, day: 0, lastClaimDate: '' },
    achievements: {},
    equippedTitle: null,
    unlockedMilestones: [],
    town: makeDefaultTownState(),
    pickupPity: 0,
    seasonPass: makeDefaultSeasonPass(),
    partyCoop: makeDefaultPartyCoop(),
    ftueSkipped: false,
    ftueCompleted: false,
    questStep: 0,
    lastSavedAt: Date.now(),
  };
}

export type GuideQuest = GuideQuestDef;
export const GUIDE_QUESTS: GuideQuest[] = CORE_GUIDE_QUESTS;
export { getGuideQuest, getPoliticalRank };

export interface ComputedBonuses {
  synergies: AggregatedSynergyBonuses;
  teamPassives: AggregatedTeamPassives;
  resonanceLevel: number;
  traitBonuses: TraitBonuses;
  dishBonuses: DishBonuses;
  bondBonuses: Required<BondStatBonus>;
  townBonuses: TownAccountBonuses;
  weeklyAgenda: WeeklyAgendaBuff;
  formationMap: Record<string, FormationCoord>;
  deckGearGoldPct: number;
  codexAtkPct: number;
  codexHpPct: number;
  relicAtkPct: number;
  relicHpPct: number;
  relicCritRate: number;
  relicCritDmg: number;
  relicGoldPct: number;
  relicExpPct: number;
  relicSkillDmgPct: number;
  relicAspdPct: number;
  baseGoldBonusPct: number;
  baseExpBonusPct: number;
  totalGoldBonusPct: number;
  totalExpBonusPct: number;
  combatPower: number;
  deckConfigs: CombatHeroConfig[];
  heroStatsMap: Record<string, CombatHeroConfig>;
}

export interface GameContextValue {
  state: GameState;
  bonuses: ComputedBonuses;
  badges: BadgeSummary;
  offlineReward: OfflineRewardSummary | null;
  lastResultModal: ResultModalData | null;
  dismissResultModal: () => void;
  bossDefeatNotice: BossDefeatEvent | null;
  dismissBossDefeatNotice: () => void;
  unlockBanner: UnlockBannerNotice | null;
  dismissUnlockBanner: () => void;
  rankings: RankingEntry[];
  skinVersion: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  saveNow: () => void;

  // Core / Existing actions
  unlockAccess: (code: string, nickname: string) => boolean;
  updateNickname: (name: string) => void;
  upgradeStat: (stat: keyof StatUpgrades, count: 1 | 10 | 100 | 'MAX') => number;
  smartUpgradeAllStats: () => number;
  getBulkUpgradeCost: (
    stat: keyof StatUpgrades,
    count: number | 'MAX'
  ) => { levels: number; cost: number };
  levelUpHero: (heroId: string, times: 1 | 10) => boolean;
  levelUpDeckEvenly: () => number;
  ascendHero: (heroId: string) => boolean;
  ascendAllHeroes: () => number;
  toggleDeckHero: (heroId: string) => void;
  autoBuildBestDeck: () => void;
  summonHeroes: (count: 10 | 30, useWeeklyPickup?: boolean) => SummonPullResult[] | null;
  summonRelics: (count: 10) => SummonPullResult[] | null;
  claimSpecialActivityFund: () => void;
  toggleVipPass: () => void;
  toggleAutoBoss: () => void;
  toggleAutoSkill: () => void;
  getHeroVariant: (heroId: string) => HeroVariant;
  toggleGlobalSatireMode: (targetMode?: HeroVariant) => void;
  setHeroVariant: (heroId: string, variant: HeroVariant) => void;
  triggerFever: () => void;
  triggerHeroSkill: (heroId: string) => void;
  cycleGameSpeed: () => void;
  toggleSfx: () => void;
  toggleBgm: () => void;
  cycleVoiceMode: () => void;
  toggleScreenShake: () => void;
  toggleEcoMode: () => void;
  buyCashPackage: (pkgId: string) => SummonPullResult[] | null;
  breakthroughHero: (heroId: string) => boolean;
  salvageOverflowShards: (heroId?: string) => number;
  buyShardShopItem: (itemId: string) => SummonPullResult[] | null;
  claimGuideQuest: () => void;
  claimOfflineReward: () => void;
  challengeBossNow: () => void;
  enterDungeon: (kind: 'gold' | 'exp' | 'raid', buyExtra?: boolean) => boolean;
  sweepDungeon: (kind: DungeonKind, count?: 1 | 'ALL') => RewardBundle | null;
  sweepAllDungeons: () => RewardBundle | null;
  enterTower: () => void;
  toggleTowerAutoClimb: (force?: boolean) => void;
  towerAutoClimbPending: boolean;
  cancelTowerAutoClimbPending: () => void;
  startPvP: (rival: RankingEntry) => boolean;
  refillPvpTickets: () => boolean;
  moveFormationHero: (heroId: string, target: FormationCoord) => void;
  autoArrangeFormation: () => void;
  equipGear: (heroId: string, gearUid: string) => boolean;
  unequipGear: (gearUid: string) => void;
  autoEquipHeroGear: (heroId: string) => number;
  enhanceGear: (gearUid: string, times?: 1 | 3) => number;
  craftGear: (count: 1 | 5) => GearItem[] | null;
  dismantleGear: (gearUid: string) => number;
  dismantleBulkGear: (tier: 'RARE' | 'EPIC_ZERO') => { count: number; gold: number };
  dismantleRareGear: () => { count: number; gold: number };
  claimBond: (bondId: string) => RewardBundle | null;
  tapTownHero: (heroId: string) => {
    ok: boolean;
    gold: number;
    exp: number;
    remaining: number;
    capped: boolean;
  };
  harvestTownBuilding: (buildingId: TownBuildingId) => RewardBundle | null;
  harvestAllTown: () => RewardBundle | null;
  upgradeTownBuilding: (buildingId: TownBuildingId) => boolean;
  assignTownWorker: (buildingId: TownBuildingId, heroId: string | null) => void;
  buyTownDeco: (decoId: TownDecoId) => boolean;
  togglePlaceTownDeco: (decoId: TownDecoId) => void;
  unlockGoldenSeasonPass: () => boolean;
  claimSeasonPassTier: (tier: number, track: 'FREE' | 'GOLDEN') => RewardBundle | null;
  claimAllSeasonPass: () => RewardBundle | null;
  claimPartyCoopMilestone: (tier: number) => RewardBundle | null;
  skipFtue: () => void;
  abandonBattle: () => void;
  refreshRankings: () => Promise<void>;
  resetSaveData: () => void;
  bumpSkinVersion: () => void;

  // v1.0 Reward & Systems actions
  grantRewards: (bundle: RewardBundle, sourceLabel?: string) => void;
  rerollPotential: (heroId: string) => {
    ok: boolean;
    hitSss?: boolean;
    hitSOrAbove?: boolean;
    error?: string;
  };
  confirmPotential: (heroId: string, accept: boolean) => void;
  togglePotentialLock: (heroId: string, lineIdx: 0 | 1 | 2) => boolean;
  buyDiceWithDia: (count: number) => boolean;
  levelTrait: (nodeId: string, count?: number) => boolean;
  resetTraits: () => boolean;
  startExpedition: (slotIndex: 0 | 1 | 2, regionId: string, heroIds: string[]) => boolean;
  claimExpedition: (slotIndex: 0 | 1 | 2) => RewardBundle | null;
  claimAllExpeditions: () => RewardBundle | null;
  instantExpedition: (slotIndex: 0 | 1 | 2) => boolean;
  cookDish: (
    recipeId: string,
    replaceOldest?: boolean
  ) => {
    ok: boolean;
    needsConfirmReplace?: boolean;
    replacedRecipeId?: string;
    error?: string;
  };
  enterWorldBoss: (buyExtra?: boolean) => boolean;
  claimMission: (missionId: string) => RewardBundle | null;
  claimAllMissions: () => RewardBundle | null;
  claimAttendance: () => RewardBundle | null;
  claimAchievement: (achId: string) => RewardBundle | null;
  equipTitle: (title: string | null) => void;
  exportSaveCode: () => string;
  importSaveCode: (rawCode: string) => { ok: boolean; error?: string };
  exportSave: () => string;
  importSave: (rawCode: string) => { ok: boolean; error?: string };
}

export interface BattleHudContextValue {
  hud: BattleHudUpdate;
  bossWarning: BossWarningEvent | null;
  cutIn: CutInEvent | null;
}

export interface HeroVisualContextValue {
  skinVersion: number;
  getHeroVariant: (heroId: string) => HeroVariant;
}

const GameContext = createContext<GameContextValue | null>(null);
const BattleHudContext = createContext<BattleHudContextValue | null>(null);
const BattleModeContext = createContext<BattleMode>('IDLE_STAGE');
const HeroVisualContext = createContext<HeroVisualContextValue | null>(null);

/**
 * Isolated 4Hz battle telemetry provider (v1.9.0):
 * Keeps HUD ticks, boss warnings, and ult cut-ins strictly decoupled from GameProvider
 * so 95%+ of the React tree (Tabs, Modals, 117 HeroAvatars) never re-renders on battle ticks.
 */
const BattleHudProvider: React.FC<{ initialStage: number; children: React.ReactNode }> = ({
  initialStage,
  children,
}) => {
  const [hud, setHud] = useState<BattleHudUpdate>(() => ({
    mode: 'IDLE_STAGE',
    stageNumber: initialStage,
    waveKills: 0,
    waveRequired: 8,
    isBossActive: false,
    comboCount: 0,
    feverPct: 0,
    feverActiveSec: 0,
    truckActive: false,
    skillSlots: [],
  }));
  const [bossWarning, setBossWarning] = useState<BossWarningEvent | null>(null);
  const [cutIn, setCutIn] = useState<CutInEvent | null>(null);

  useEffect(() => {
    const unsubs = [
      EventBus.on<BattleHudUpdate>(EVT.HUD_UPDATE, (update) => {
        setHud(update);
      }),
      EventBus.on<BossWarningEvent>(EVT.BOSS_WARNING, (ev) => {
        setBossWarning(ev);
        voice.playBossWarning(ev.bossHeroId);
        window.setTimeout(() => setBossWarning((cur) => (cur === ev ? null : cur)), 2250);
      }),
      EventBus.on<CutInEvent>(EVT.ULT_CUTIN, (ev) => {
        setCutIn(ev);
        const def = CHARACTER_MAP[ev.heroId];
        if (def) {
          voice.playHeroUlt(ev.heroId, def.role, ev.rarity, Boolean(ev.isManual));
        }
        window.setTimeout(() => setCutIn((cur) => (cur === ev ? null : cur)), 1550);
      }),
    ];
    return () => unsubs.forEach((fn) => fn());
  }, []);

  const hudValue = useMemo<BattleHudContextValue>(
    () => ({ hud, bossWarning, cutIn }),
    [hud, bossWarning, cutIn]
  );

  return (
    <BattleModeContext.Provider value={hud.mode}>
      <BattleHudContext.Provider value={hudValue}>{children}</BattleHudContext.Provider>
    </BattleModeContext.Provider>
  );
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => {
    const def = makeDefaultState();
    const saved = loadLocalGameState();
    if (!saved) return def;
    const migrated = migrateSave(saved, def);
    setEcoRenderMode(Boolean(migrated.ecoMode));
    return rolloverDaily(migrated, localTodayKey());
  });

  const [offlineReward, setOfflineReward] = useState<OfflineRewardSummary | null>(null);
  const [lastResultModal, setLastResultModal] = useState<ResultModalData | null>(null);
  const [bossDefeatNotice, setBossDefeatNotice] = useState<BossDefeatEvent | null>(null);
  const [unlockQueue, setUnlockQueue] = useState<UnlockBannerNotice[]>([]);
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [skinVersion, setSkinVersion] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // dishTick ONLY bumps when an active dish buff expires, keeping bonuses & Phaser sync zero-noise
  const [nowMinuteTick, setNowMinuteTick] = useState(0);
  // badgeTick bumps periodically for real-time expedition completion badge updates
  const [badgeTick, setBadgeTick] = useState(0);
  const [towerAutoClimbPending, setTowerAutoClimbPending] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const bossDefeatTimerRef = useRef<number | null>(null);
  const towerAutoTimerRef = useRef<number | null>(null);
  const lastDungeonKindRef = useRef<'gold' | 'exp' | 'raid'>('gold');
  const stateRef = useRef(state);
  stateRef.current = state;
  const battleModeRef = useRef<BattleMode>('IDLE_STAGE');
  const lastSavedStateRef = useRef<GameState | null>(null);

  const cancelTowerAutoClimbPending = useCallback(() => {
    if (towerAutoTimerRef.current) {
      window.clearTimeout(towerAutoTimerRef.current);
      towerAutoTimerRef.current = null;
    }
    setTowerAutoClimbPending(false);
  }, []);

  const unlockBanner = unlockQueue.length > 0 ? unlockQueue[0] : null;
  const dismissUnlockBanner = useCallback(() => {
    setUnlockQueue((q) => q.slice(1));
  }, []);

  // Auto-advance non-blocking milestone unlock celebration banner after 3.2s
  useEffect(() => {
    if (!unlockBanner) return;
    const id = window.setTimeout(() => {
      setUnlockQueue((q) => q.slice(1));
    }, 3200);
    return () => window.clearTimeout(id);
  }, [unlockBanner]);
  const dismissResultModal = useCallback(() => {
    cancelTowerAutoClimbPending();
    setLastResultModal(null);
  }, [cancelTowerAutoClimbPending]);

  const dismissBossDefeatNotice = useCallback(() => {
    if (bossDefeatTimerRef.current) {
      window.clearTimeout(bossDefeatTimerRef.current);
      bossDefeatTimerRef.current = null;
    }
    setBossDefeatNotice(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const saveNow = useCallback(() => {
    saveLocalGameState(stateRef.current);
    lastSavedStateRef.current = stateRef.current;
  }, []);

  // Q1 PERFORMANCE FIX (§1.2, §1.6, §2.0.1):
  // Narrow dependency list so gold/exp/diamond/kill ticks NEVER recompute bonuses or re-emit SYNC_STATE_TO_PHASER!
  const bonuses = useMemo<ComputedBonuses>(() => {
    const now = Date.now();
    const deckDefs = state.deck
      .map((id) => CHARACTER_MAP[id])
      .filter((c): c is CharacterDef => Boolean(c));
    const effectiveDeckDefs = deckDefs.map((def) => {
      const variant: HeroVariant = state.heroVariants[def.id] || state.satireMode || 'ANTI';
      const form = resolveHeroCombatForm(def, variant);
      return form.roleChanged ? { ...def, role: form.role } : def;
    });
    const synergies = evaluateSynergies(effectiveDeckDefs);
    const teamPassives = computeTeamPassiveBonuses(state.deck, state.ownedHeroes);
    const resonanceLevel = computeResonanceLevel(state.ownedHeroes);
    const traitBonuses = computeTraitBonuses(state.traits);
    const dishBonuses = computeDishBonuses(state.activeBuffs, now);
    const bondBonuses = computeBondBonuses(state.claimedBonds ?? []);
    const resolveHeroRole = (heroId: string) => {
      const def = CHARACTER_MAP[heroId];
      if (!def) return 'MELEE' as const;
      const variant: HeroVariant = state.heroVariants[heroId] || state.satireMode || 'ANTI';
      return resolveHeroCombatForm(def, variant).role;
    };
    const formationMap = normalizeFormation(state.deck, state.formation, resolveHeroRole);
    const deckGearGoldPct = computeDeckGearGoldPct(state.deck, state.gearInventory);
    const townBonuses = computeTownBonuses(state.town);
    const weeklyAgenda = getWeeklyPickupBanner().agenda;

    // 정계 인맥 도감 (Collection Codex permanent stats from ALL owned heroes)
    let codexAtkPct = 0;
    let codexHpPct = 0;
    Object.values(state.ownedHeroes).forEach((oh) => {
      const def = CHARACTER_MAP[oh.id];
      if (!def) return;
      const tierVal = RARITY_META[def.rarity].powerMult;
      const bt = oh.breakthrough || 0;
      codexAtkPct += Math.round(tierVal * 4 + (oh.stars + bt * 1.5) * tierVal * 3);
      codexHpPct += Math.round(tierVal * 5 + (oh.stars + bt * 1.5) * tierVal * 3.5);
    });

    // Relics aggregate
    let relicAtkPct = 0;
    let relicHpPct = 0;
    let relicCritRate = 0;
    let relicCritDmg = 0;
    let relicGoldPct = 0;
    let relicExpPct = 0;
    let relicSkillDmgPct = 0;
    let relicAspdPct = 0;

    Object.values(state.ownedRelics).forEach((or) => {
      const def = RELIC_MAP[or.id];
      if (!def) return;
      const val = def.baseBonus + (or.level - 1) * def.perLevelBonus;
      switch (def.statType) {
        case 'ATK_PCT':
          relicAtkPct += val;
          break;
        case 'HP_PCT':
          relicHpPct += val;
          break;
        case 'CRIT_RATE':
          relicCritRate += val;
          break;
        case 'CRIT_DMG':
          relicCritDmg += val;
          break;
        case 'GOLD_PCT':
          relicGoldPct += val;
          break;
        case 'EXP_PCT':
          relicExpPct += val;
          break;
        case 'SKILL_DMG':
          relicSkillDmgPct += val;
          break;
        case 'ASPD_PCT':
          relicAspdPct += val;
          break;
      }
    });

    // Economy (A * T * D * Package buckets, §2.0.1)
    const pkgs = state.ownedPackages || {};
    const hasAutoHuntPkg = Boolean(pkgs.pkg_auto_hunt_master);
    const hasDmg12xPkg = Boolean(pkgs.pkg_dmg_12x);
    const hasDmg20xPkg = Boolean(pkgs.pkg_dmg_20x);

    const rawGoldBonusPct =
      (state.upgrades.goldGain - 1) * 12 +
      synergies.goldPct +
      teamPassives.goldPct +
      relicGoldPct +
      bondBonuses.goldPct +
      townBonuses.goldPct +
      weeklyAgenda.goldPct +
      deckGearGoldPct +
      (state.vipPassActive ? 50 : 0);
    const rawExpBonusPct =
      teamPassives.expPct +
      relicExpPct +
      bondBonuses.expPct +
      townBonuses.expPct +
      weeklyAgenda.expPct +
      (state.vipPassActive ? 50 : 0);

    const autoHuntEconMult = hasAutoHuntPkg ? 1.5 : 1;
    const baseGoldMult =
      (1 + rawGoldBonusPct / 100) * (1 + traitBonuses.goldPct / 100) * autoHuntEconMult;
    const baseExpMult =
      (1 + rawExpBonusPct / 100) * (1 + traitBonuses.expPct / 100) * autoHuntEconMult;
    const baseGoldBonusPct = (baseGoldMult - 1) * 100;
    const baseExpBonusPct = (baseExpMult - 1) * 100;

    const totalGoldBonusPct = (baseGoldMult * dishBonuses.goldMult - 1) * 100;
    const totalExpBonusPct = (baseExpMult * dishBonuses.expMult - 1) * 100;

    // Combat multipliers (separate multiplicative buckets: Upgrade * A * T * D * P * Gear * Formation * Packages)
    // v1.4.0: Exponential tier jump every 25 levels from Lv.100+ (atk x4.55, hp x1.90) keeps pace past Stage 1,500+
    const upgAtkMult = getUpgradeAtkMultiplier(state.upgrades.atk);
    const upgHpMult = getUpgradeHpMultiplier(state.upgrades.hp);
    const addAtkPct =
      codexAtkPct +
      relicAtkPct +
      synergies.atkPct +
      teamPassives.atkPct +
      bondBonuses.atkPct +
      townBonuses.atkPct +
      weeklyAgenda.atkPct;
    const addHpPct =
      codexHpPct +
      relicHpPct +
      synergies.hpPct +
      teamPassives.hpPct +
      bondBonuses.hpPct +
      townBonuses.hpPct +
      weeklyAgenda.hpPct;

    const globalAtkMult =
      upgAtkMult *
      (1 + addAtkPct / 100) *
      (1 + traitBonuses.atkPct / 100) *
      dishBonuses.atkMult;
    const globalHpMult =
      upgHpMult *
      (1 + addHpPct / 100) *
      (1 + traitBonuses.hpPct / 100) *
      dishBonuses.hpMult;
    const globalDefMult =
      (1 + (synergies.defPct + teamPassives.defPct) / 100) *
      (1 + traitBonuses.defPct / 100);

    const bossDmgMult =
      1 +
      (traitBonuses.bossDmgPct + teamPassives.bossDmgPct + (hasDmg20xPkg ? 35 : 0)) / 100;
    const pkgFinalMult = (hasDmg12xPkg ? 1.2 : 1) * (hasDmg20xPkg ? 2.0 : 1);
    const pkgAspdPct = hasDmg12xPkg ? 15 : 0;
    const pkgCdrPct = hasAutoHuntPkg ? 10 : 0;

    const buildHeroConfig = (def: CharacterDef, owned: OwnedHero): CombatHeroConfig => {
      const variant: HeroVariant = state.heroVariants[def.id] || state.satireMode || 'ANTI';
      const form = resolveHeroCombatForm(def, variant);
      const pot = owned.potential ?? state.heroPotentials[def.id];
      const P = computePotentialBonuses(pot);
      const G = computeHeroGearBonuses(def.id, state.gearInventory);
      const formPos = formationMap[def.id];
      const F = formPos ? getFormationColumnBonus(formPos.col) : null;

      // v1.8.0: True Rarity Tier Multiplier + Assembly Resonance (국회 공명) level floor
      const effLevel = getEffectiveHeroLevel(owned.level, resonanceLevel);
      const levelMult = getHeroLevelMultiplier(effLevel);
      const starMult = getHeroStarMultiplier(owned.stars) * (1 + (owned.breakthrough || 0) * 0.3);
      const rarityMult = RARITY_COMBAT_MULT[def.rarity];

      const atk = Math.floor(
        form.baseAtk *
          rarityMult *
          levelMult *
          starMult *
          globalAtkMult *
          (1 + (P.atkPct + G.atkPct + (F?.atkPct || 0)) / 100)
      );
      const maxHp = Math.floor(
        form.baseHp *
          rarityMult *
          levelMult *
          starMult *
          globalHpMult *
          2.2 *
          (1 + (P.hpPct + G.hpPct + (F?.hpPct || 0)) / 100)
      );
      const defStat = Math.floor(
        form.baseDef *
          rarityMult *
          levelMult *
          starMult *
          globalDefMult *
          (1 + (G.defPct + (F?.defPct || 0)) / 100)
      );

      const critRate = Math.min(
        95,
        12 +
          (state.upgrades.critRate - 1) * 0.5 +
          synergies.critRatePct +
          teamPassives.critRatePct +
          relicCritRate +
          bondBonuses.critRatePct +
          P.critRatePct +
          G.critRatePct +
          (F?.critRatePct || 0)
      );
      const critDmg =
        160 +
        (state.upgrades.critDmg - 1) * 8 +
        synergies.critDmgPct +
        teamPassives.critDmgPct +
        relicCritDmg +
        bondBonuses.critDmgPct +
        townBonuses.critDmgPct +
        weeklyAgenda.critDmgPct +
        traitBonuses.critDmgPct +
        dishBonuses.critDmgPct +
        P.critDmgPct +
        G.critDmgPct;
      const aspdMult =
        (1 +
          ((state.upgrades.aspd - 1) * 1 +
            synergies.aspdPct +
            teamPassives.aspdPct +
            relicAspdPct +
            bondBonuses.aspdPct +
            pkgAspdPct +
            P.aspdPct +
            G.aspdPct) /
            100) *
        dishBonuses.aspdMult;
      const skillDmgMult =
        (1 +
          (synergies.skillDmgPct +
            teamPassives.skillDmgPct +
            relicSkillDmgPct +
            bondBonuses.skillDmgPct +
            weeklyAgenda.skillDmgPct +
            P.skillDmgPct +
            G.skillDmgPct +
            (F?.skillDmgPct || 0)) /
            100) *
        (1 + traitBonuses.skillDmgPct / 100);
      const finalDmgMult =
        (1 + synergies.finalDmgPct / 100) *
        (1 + teamPassives.finalDmgPct / 100) *
        (1 + (P.finalDmgPct + G.finalDmgPct) / 100) *
        dishBonuses.finalMult *
        pkgFinalMult;
      const cdrPct = Math.min(
        60,
        synergies.cdrPct + teamPassives.cdrPct + pkgCdrPct + P.cdrPct + G.cdrPct
      );
      const heroDmgTakenMult = Math.max(
        0.15,
        1 -
          (traitBonuses.dmgReducePct +
            teamPassives.dmgReducePct +
            G.dmgReducePct +
            (F?.dmgReducePct || 0)) /
            100
      );

      return {
        def,
        variant,
        activeRole: form.role,
        activeSkill: form.skill,
        activeAttackRange: form.attackRange,
        activeAttackSpeed: form.attackSpeed,
        formBiasLabel: form.statBiasLabel || undefined,
        formationCol: formPos?.col,
        formationRow: formPos?.row,
        formationRangeBonus: F?.rangeBonus || 0,
        level: effLevel,
        stars: owned.stars,
        atk,
        maxHp,
        defStat,
        critRate,
        critDmg,
        aspdMult,
        cdrPct,
        skillDmgMult,
        finalDmgMult,
        evasionPct: Math.min(60, synergies.evasionPct + teamPassives.evasionPct),
        bossDmgMult,
        dmgTakenMult: heroDmgTakenMult,
      };
    };

    const heroStatsMap: Record<string, CombatHeroConfig> = {};
    for (const oh of Object.values(state.ownedHeroes)) {
      const def = CHARACTER_MAP[oh.id];
      if (!def) continue;
      heroStatsMap[oh.id] = buildHeroConfig(def, oh);
    }

    const deckConfigs: CombatHeroConfig[] = deckDefs.map((def) => {
      if (heroStatsMap[def.id]) return heroStatsMap[def.id];
      const fallback: OwnedHero = { id: def.id, level: 1, stars: 0, copies: 0 };
      return buildHeroConfig(def, fallback);
    });

    const combatPower = deckConfigs.reduce(
      (sum, h) => sum + computeHeroCombatPower(h),
      0
    );

    return {
      synergies,
      teamPassives,
      resonanceLevel,
      traitBonuses,
      dishBonuses,
      bondBonuses,
      townBonuses,
      weeklyAgenda,
      formationMap,
      deckGearGoldPct,
      codexAtkPct,
      codexHpPct,
      relicAtkPct,
      relicHpPct,
      relicCritRate,
      relicCritDmg,
      relicGoldPct,
      relicExpPct,
      relicSkillDmgPct,
      relicAspdPct,
      baseGoldBonusPct,
      baseExpBonusPct,
      totalGoldBonusPct,
      totalExpBonusPct,
      combatPower,
      deckConfigs,
      heroStatsMap,
    };
  }, [
    state.deck,
    state.formation,
    state.gearInventory,
    state.claimedBonds,
    state.town,
    state.ownedHeroes,
    state.heroPotentials,
    state.ownedRelics,
    state.upgrades,
    state.vipPassActive,
    state.ownedPackages,
    state.heroVariants,
    state.satireMode,
    state.traits,
    state.activeBuffs,
    nowMinuteTick,
  ]);

  const bonusesRef = useRef(bonuses);
  bonusesRef.current = bonuses;

  // Cheap 6-stat affordability boolean so gold ticks never trigger full 117-hero selectBadges() scans!
  const canAffordAnyStatUpgrade = (
    ['atk', 'hp', 'critRate', 'critDmg', 'aspd', 'goldGain'] as const
  ).some((k) => {
    const lv = state.upgrades[k];
    if (lv >= getUpgradeMaxLevel(k)) return false;
    return state.gold >= getUpgradeCost(k, lv, bonuses.traitBonuses.upgradeDiscountPct);
  });

  // Bucket kill milestones to coarse 50-kill steps so per-second kill counters don't spam badge scans
  const killBadgeBucket = Math.floor((state.daily.counters.kills || 0) / 50);

  const badges = useMemo<BadgeSummary>(() => {
    void badgeTick;
    void canAffordAnyStatUpgrade;
    void killBadgeBucket;
    return selectBadges(stateRef.current, Date.now());
  }, [
    canAffordAnyStatUpgrade,
    killBadgeBucket,
    state.ownedHeroes,
    state.claimedBonds,
    state.deck,
    state.expeditions,
    state.dungeonTickets,
    state.worldBoss.attemptsLeft,
    state.maxStage,
    state.partyPointsEarned,
    state.traits,
    state.upgrades,
    state.daily.claimed,
    state.daily.allClearClaimed,
    state.daily.counters.summons,
    state.daily.counters.upgrades,
    state.daily.counters.dungeonClears,
    state.daily.counters.worldBoss,
    state.achievements,
    state.attendance,
    state.activeBuffs,
    state.ingredients,
    badgeTick,
  ]);

  // Periodic midnight rollover (Q3), dish expiry watch (§2.4.3), and expedition badge tick
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const today = localTodayKey(now);
      let buffExpired = false;

      setState((prev) => {
        let next = rolloverDaily(prev, today);
        const pruned = pruneExpiredBuffs(next.activeBuffs, now);
        if (pruned.length !== next.activeBuffs.length) {
          buffExpired = true;
          next = { ...next, activeBuffs: pruned };
        }
        return next;
      });

      if (buffExpired) {
        setNowMinuteTick((t) => t + 1);
      }
      setBadgeTick((t) => t + 1);
    };

    const intervalId = window.setInterval(tick, 15000);
    const onFocus = () => tick();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Probe public/characters/{id}.png on startup + subscribe to skin uploads
  useEffect(() => {
    skinService.probePublicFolderSkins(CHARACTERS.map((c) => c.id));
    return skinService.subscribe((heroId) => {
      setSkinVersion((v) => v + 1);
      EventBus.emit(EVT.RELOAD_HERO_TEXTURE, { heroId });
    });
  }, []);

  // Sound, BGM, Voice Director & Eco thermal mode sync
  useEffect(() => {
    sound.setEnabled(state.sfxEnabled);
    voice.setEnabled(state.sfxEnabled);
    voice.setMode(state.voiceMode || 'HIGHLIGHT');
    sound.setBgmEnabled(state.bgmEnabled ?? true);
  }, [state.sfxEnabled, state.bgmEnabled, state.voiceMode]);

  useEffect(() => {
    const eco = Boolean(state.ecoMode);
    setEcoRenderMode(eco);
    EventBus.emit(EVT.PERFORMANCE_MODE_CHANGED, { ecoMode: eco });
  }, [state.ecoMode]);

  // Check offline rewards once access is granted
  const checkedOfflineRef = useRef(false);
  useEffect(() => {
    if (!state.accessGranted || checkedOfflineRef.current) return;
    checkedOfflineRef.current = true;
    const b = bonusesRef.current;
    const autoHuntCap = stateRef.current.ownedPackages?.pkg_auto_hunt_master ? 12 : 0;
    const summary = calculateOfflineRewards(
      stateRef.current,
      b.baseGoldBonusPct,
      b.baseExpBonusPct,
      12 + b.traitBonuses.offlineCapBonusH + autoHuntCap
    );
    if (summary) setOfflineReward(summary);
  }, [state.accessGranted]);

  // Dirty-checked auto-save to localStorage every 8s + immediate flush on background/unload (v1.9.0)
  useEffect(() => {
    const flushIfDirty = () => {
      if (lastSavedStateRef.current === stateRef.current) return;
      saveLocalGameState(stateRef.current);
      lastSavedStateRef.current = stateRef.current;
    };
    const id = window.setInterval(flushIfDirty, 8000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushIfDirty();
    };
    const onBeforeUnload = () => {
      flushIfDirty();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
      flushIfDirty();
    };
  }, []);

  const buildSyncPayload = useCallback((): BattleSyncPayload => {
    const s = stateRef.current;
    const b = bonusesRef.current;
    const T = b.traitBonuses;
    return {
      stage: s.stage,
      towerFloor: s.towerFloor,
      gameSpeed: s.gameSpeed,
      autoBoss: s.autoBoss,
      autoSkill: s.autoSkill ?? true,
      screenShakeEnabled: s.screenShakeEnabled ?? true,
      ecoMode: Boolean(s.ecoMode),
      vipPassActive: s.vipPassActive,
      goldBonusPct: b.totalGoldBonusPct,
      expBonusPct: b.totalExpBonusPct,
      heroes: b.deckConfigs,
      bossTimerBonusSec: T.bossTimerBonusSec,
      feverBonusSec: T.feverBonusSec,
      feverFinalDmgPct: T.feverFinalDmgPct,
      reviveOnce: T.reviveOnce,
    };
  }, []);

  // Push combat state to Phaser ONLY when combat-relevant state changes
  useEffect(() => {
    if (!state.accessGranted) return;
    EventBus.emit<BattleSyncPayload>(EVT.SYNC_STATE_TO_PHASER, buildSyncPayload());
  }, [
    state.accessGranted,
    state.stage,
    state.towerFloor,
    state.gameSpeed,
    state.autoBoss,
    state.autoSkill,
    state.screenShakeEnabled,
    state.ecoMode,
    state.vipPassActive,
    bonuses,
    buildSyncPayload,
  ]);

  const buildSelfRankingEntry = useCallback((): RankingEntry => {
    const s = stateRef.current;
    return {
      player_id: s.playerId,
      nickname: s.nickname,
      room_code: s.roomCode,
      max_stage: s.maxStage,
      tower_floor: s.towerFloor,
      combat_power: bonusesRef.current.combatPower,
      arena_score: s.arenaScore,
      wins: s.arenaWins,
      losses: s.arenaLosses,
      world_boss_best: s.worldBoss.bestDamage,
      equipped_title: s.equippedTitle,
      deck_snapshot: s.deck.map((id) => ({
        id,
        level: s.ownedHeroes[id]?.level || 1,
        stars: s.ownedHeroes[id]?.stars || 0,
      })),
      updated_at: new Date().toISOString(),
    };
  }, []);

  const refreshRankings = useCallback(async () => {
    const selfEntry = buildSelfRankingEntry();
    await syncPlayerRanking(selfEntry);
    const list = await fetchRoomRankings(stateRef.current.roomCode, selfEntry);
    setRankings(list);
  }, [buildSelfRankingEntry]);

  // Listen to Phaser events
  useEffect(() => {
    const unsubs = [
      EventBus.on<void>(EVT.REQUEST_INITIAL_SYNC, () => {
        if (stateRef.current.accessGranted) {
          EventBus.emit<BattleSyncPayload>(EVT.SYNC_STATE_TO_PHASER, buildSyncPayload());
        }
      }),
      EventBus.on<RewardGainedEvent>(EVT.REWARD_GAINED, ({ gold, exp, dia, kills }) => {
        const killAdd = kills && kills > 0 ? kills : 0;
        setState((prev) => ({
          ...prev,
          gold: prev.gold + gold,
          exp: prev.exp + exp,
          diamonds: prev.diamonds + (dia || 0),
          daily:
            killAdd > 0
              ? {
                  ...prev.daily,
                  counters: {
                    ...prev.daily.counters,
                    kills: prev.daily.counters.kills + killAdd,
                  },
                }
              : prev.daily,
          stats:
            killAdd > 0
              ? {
                  ...prev.stats,
                  kills: prev.stats.kills + killAdd,
                }
              : prev.stats,
        }));
      }),
      EventBus.on<BattleHudUpdate>(EVT.HUD_UPDATE, (u) => {
        battleModeRef.current = u.mode;
      }),
      EventBus.on<{ clearedStage: number }>(EVT.STAGE_CLEARED, ({ clearedStage }) => {
        const newlyUnlocked: UnlockBannerNotice[] = [];
        let milestoneToast: string | null = null;

        setState((prev) => {
          if (clearedStage !== prev.stage) return prev;
          const nextStage = clearedStage + 1;
          const prevMax = prev.maxStage;
          const nextMax = Math.max(prevMax, nextStage);

          let bonusPartyPoints = 0;
          let bonusDice = 0;
          let bonusSoulStones = 0;
          let polBossBonusDia = 0;
          let nextOwnedHeroes = prev.ownedHeroes;
          let nextDeck = prev.deck;
          let nextFormation = prev.formation;
          let nextIngredients = prev.ingredients;
          const milestones = new Set(prev.unlockedMilestones || []);

          if (nextMax > prevMax) {
            bonusPartyPoints = nextMax - prevMax;
            for (let s = prevMax + 1; s <= nextMax; s++) {
              if (s % 3 === 0) bonusDice += 1;
            }

            // v1.1.0 Milestone Politician Boss First-Clear Jackpot + 5/10/15F Direct Recruitment!
            const polBoss = getStagePoliticianBoss(clearedStage);
            const bossKey = `pol_boss_${clearedStage}`;
            if (polBoss && !milestones.has(bossKey)) {
              milestones.add(bossKey);
              polBossBonusDia = 900 + Math.min(2600, clearedStage * 25);
              bonusDice += clearedStage % 25 === 0 ? 4 : 2;
              bonusSoulStones = 10 + Math.min(35, Math.floor(clearedStage / 2));
              bonusPartyPoints += 2;
              const existingBossHero = prev.ownedHeroes[polBoss.heroId];
              const bossCharName = CHARACTER_MAP[polBoss.heroId]?.name || polBoss.bossTitle;
              const isDirectRecruitStage = clearedStage <= 15;

              if (isDirectRecruitStage) {
                if (!existingBossHero) {
                  nextOwnedHeroes = {
                    ...prev.ownedHeroes,
                    [polBoss.heroId]: { id: polBoss.heroId, level: 1, stars: 0, copies: 0 },
                  };
                  const dispatched = getDispatchedHeroIds(prev.expeditions);
                  if (
                    nextDeck.length < 10 &&
                    !dispatched.has(polBoss.heroId) &&
                    !nextDeck.includes(polBoss.heroId)
                  ) {
                    nextDeck = [...nextDeck, polBoss.heroId];
                    nextFormation = normalizeFormation(
                      nextDeck,
                      prev.formation,
                      (id) => CHARACTER_MAP[id]?.role || 'MELEE'
                    );
                  }
                  milestoneToast = `🎉 ${clearedStage}층 [${bossCharName}] 영입 완료! 특활비 +${polBossBonusDia.toLocaleString()} · 인장 +${bonusSoulStones}`;
                } else {
                  nextOwnedHeroes = {
                    ...prev.ownedHeroes,
                    [polBoss.heroId]: {
                      ...existingBossHero,
                      copies: existingBossHero.copies + 2,
                    },
                  };
                  milestoneToast = `🏆 ${clearedStage}층 [${bossCharName}] 격파! 조각 +2 · 특활비 +${polBossBonusDia.toLocaleString()} · 인장 +${bonusSoulStones}`;
                }
              } else {
                if (existingBossHero) {
                  nextOwnedHeroes = {
                    ...prev.ownedHeroes,
                    [polBoss.heroId]: {
                      ...existingBossHero,
                      copies: existingBossHero.copies + 1,
                    },
                  };
                } else {
                  bonusSoulStones += 25;
                }
                milestoneToast = `🏆 ${clearedStage}층 [${bossCharName}] 초회 격파! 특활비 +${polBossBonusDia.toLocaleString()} · 인장 +${bonusSoulStones} · 당원P +2${existingBossHero ? ` · ${bossCharName} 조각 +1` : ''}`;
              }
            }

            // v1.6 FTUE Stage 2~5 progressive unlock notices & completion reward
            const ftueNotice = !prev.ftueSkipped
              ? getFtueUnlockNoticeForStage(prevMax, nextMax)
              : null;
            if (ftueNotice && !milestones.has(`ftue_${ftueNotice.stage}`)) {
              milestones.add(`ftue_${ftueNotice.stage}`);
              if (ftueNotice.stage === 5) {
                bonusDice += 3;
              }
              newlyUnlocked.push({
                id: `ftue_${ftueNotice.stage}`,
                title: ftueNotice.title,
                subtitle: ftueNotice.subtitle,
                rewardText: ftueNotice.stage === 5 ? '특활비 +1,500 · 주사위 +3' : undefined,
              });
            }

            if (nextMax >= 10 && !milestones.has('stage_10')) {
              milestones.add('stage_10');
              newlyUnlocked.push({
                id: 'stage_10',
                title: '여론조사 잠재력 해금',
                subtitle: '영웅 상세 › 잠재력에서 주사위로 옵션을 리롤하세요.',
              });
            }
            if (nextMax >= 12 && !milestones.has('stage_12')) {
              milestones.add('stage_12');
              newlyUnlocked.push({
                id: 'stage_12',
                title: '당헌·당규 특성 해금',
                subtitle: '성장 › 당헌에서 강경파·방탄파·특활비파 노선을 선택하세요.',
              });
            }
            if (nextMax >= 15 && !milestones.has('stage_15')) {
              milestones.add('stage_15');
              nextIngredients = {
                ...prev.ingredients,
                soju: (prev.ingredients.soju || 0) + 3,
                pork: (prev.ingredients.pork || 0) + 3,
                kimbap: (prev.ingredients.kimbap || 0) + 3,
              };
              newlyUnlocked.push({
                id: 'stage_15',
                title: '파견 2슬롯 · 여의도 회식 해금',
                subtitle: '회식 재료 세트(소주·삼겹살·김밥 각 3개)가 지급되었습니다.',
                rewardText: '소주·삼겹살·김밥 +3',
              });
            }
            if (nextMax >= 20 && !milestones.has('stage_20')) {
              milestones.add('stage_20');
              bonusDice += 5;
              newlyUnlocked.push({
                id: 'stage_20',
                title: '월드보스 해금',
                subtitle: '거대 언론 카르텔 메카 60초 누적딜에 도전하세요.',
                rewardText: '주사위 +5',
              });
            }
          }

          const ftueFinishDia =
            !prev.ftueSkipped && prevMax < 5 && nextMax >= 5 ? 1500 : 0;
          const stageClearDia =
            120 +
            Math.min(380, clearedStage * 12) +
            (nextMax > prevMax ? 200 + Math.min(600, clearedStage * 20) : 0) +
            ftueFinishDia;
          const prevSp = normalizeSeasonPass(prev.seasonPass);
          const spXpGain = nextMax > prevMax ? 25 : 10;

          return {
            ...prev,
            stage: nextStage,
            maxStage: nextMax,
            ftueCompleted: Boolean(prev.ftueCompleted || nextMax >= 5),
            diamonds: prev.diamonds + stageClearDia + polBossBonusDia,
            soulStones: (prev.soulStones || 0) + bonusSoulStones,
            pollDice: prev.pollDice + bonusDice,
            partyPointsEarned: prev.partyPointsEarned + bonusPartyPoints,
            ownedHeroes: nextOwnedHeroes,
            deck: nextDeck,
            formation: nextFormation,
            ingredients: nextIngredients,
            unlockedMilestones: Array.from(milestones),
            seasonPass: { ...prevSp, xp: prevSp.xp + spXpGain },
          };
        });

        if (milestoneToast) {
          showToast(milestoneToast);
        }
        if (newlyUnlocked.length > 0) {
          voice.playUnlock();
          setUnlockQueue((q) => [...q, ...newlyUnlocked]);
        } else if (clearedStage % 5 === 0) {
          voice.playVictory();
        }
      }),
      EventBus.on<BattleModeCompleteEvent>(EVT.MODE_COMPLETE, (ev) => {
        const cur = stateRef.current;
        const T = bonusesRef.current.traitBonuses;
        const newlyUnlocked: UnlockBannerNotice[] = [];

        if (ev.mode === 'WORLD_BOSS') {
          const damage = Math.max(0, Math.floor(ev.damageDealt || 0));
          const G = getStageEnemyStats(cur.maxStage).goldReward;
          const wbRes = computeWorldBossRewards(damage, G, cur.worldBoss.bestTier);

          setState((prev) => {
            const { nextState } = applyRewardBundle(prev, wbRes.rewards);
            return {
              ...nextState,
              worldBoss: {
                ...nextState.worldBoss,
                lastDamage: damage,
                bestDamage: Math.max(nextState.worldBoss.bestDamage, damage),
                bestTier: Math.max(nextState.worldBoss.bestTier, wbRes.tier),
              },
              daily: {
                ...nextState.daily,
                counters: {
                  ...nextState.daily.counters,
                  worldBoss: nextState.daily.counters.worldBoss + 1,
                },
              },
              stats: {
                ...nextState.stats,
                worldBoss: nextState.stats.worldBoss + 1,
              },
            };
          });

          setLastResultModal({
            mode: 'WORLD_BOSS',
            victory: true,
            title: '거대 언론 카르텔 메카',
            subtitle: `티어 ${wbRes.tier} · 등급 ${wbRes.grade}`,
            rewards: wbRes.rewards,
            damageDealt: damage,
            wbTier: wbRes.tier,
            wbGrade: wbRes.grade,
            isNewRecord: wbRes.isNewRecord,
            damageBreakdown: ev.damageBreakdown,
            canRetry:
              cur.worldBoss.attemptsLeft > 0 ||
              cur.worldBoss.extraBought < WORLD_BOSS_EXTRA_DAILY_LIMIT,
          });
          sound.playSummonFanfare(wbRes.tier >= 7, wbRes.isNewRecord);
          if (wbRes.isNewRecord) vibrate([30, 40, 60]);
          // Refresh rankings after state update
          window.setTimeout(() => {
            refreshRankings();
          }, 150);
          return;
        }

        const isDungeon =
          ev.mode === 'DUNGEON_GOLD' ||
          ev.mode === 'DUNGEON_EXP' ||
          ev.mode === 'DUNGEON_RAID';
        const dungeonMult = isDungeon ? 1 + T.dungeonRewardPct / 100 : 1;
        const finalGold = Math.floor(ev.goldReward * dungeonMult);
        const finalExp = Math.floor(ev.expReward * dungeonMult);
        const finalDia =
          ev.mode === 'PVP_ARENA' && !ev.victory
            ? PVP_LOSS_DIA_REWARD
            : Math.floor(ev.diaReward * dungeonMult);

        const towerBonusDice =
          ev.mode === 'TOWER' && ev.victory && ev.stageOrFloor % 5 === 0 ? 4 : 0;
        const towerBonusPartyPts =
          ev.mode === 'TOWER' && ev.victory ? (ev.stageOrFloor % 5 === 0 ? 3 : 1) : 0;

        // Roll satire gear drops for Dungeon / Tower / PvP victories
        const droppedGear: GearItem[] = [];
        if (ev.victory) {
          if (isDungeon) {
            const kind: DungeonKind =
              ev.mode === 'DUNGEON_GOLD'
                ? 'gold'
                : ev.mode === 'DUNGEON_EXP'
                  ? 'exp'
                  : 'raid';
            droppedGear.push(...rollDungeonGearDrops(kind, Math.max(1, ev.stageOrFloor), 1));
          } else if (ev.mode === 'TOWER') {
            droppedGear.push(
              rollGearItem({
                stage: Math.max(1, ev.stageOrFloor),
                minRarity:
                  ev.stageOrFloor % 10 === 0
                    ? 'LEGEND'
                    : ev.stageOrFloor % 5 === 0
                      ? 'EPIC'
                      : undefined,
              })
            );
          } else if (ev.mode === 'PVP_ARENA') {
            droppedGear.push(
              rollGearItem({
                stage: Math.max(1, cur.maxStage),
              })
            );
          }
        }

        const rewardsBundle: RewardBundle = {
          ...(finalGold > 0 ? { gold: finalGold } : {}),
          ...(finalExp > 0 ? { exp: finalExp } : {}),
          ...(finalDia > 0 ? { dia: finalDia } : {}),
          ...(towerBonusDice > 0 ? { dice: towerBonusDice } : {}),
          ...(towerBonusPartyPts > 0 ? { partyPoints: towerBonusPartyPts } : {}),
          ...(droppedGear.length > 0 ? { gearItems: droppedGear } : {}),
        };

        const nextTowerFloorPreview =
          ev.mode === 'TOWER' && ev.victory ? cur.towerFloor + 1 : cur.towerFloor;

        setState((prev) => {
          const milestones = new Set(prev.unlockedMilestones || []);
          const nextTowerFloor =
            ev.mode === 'TOWER' && ev.victory ? prev.towerFloor + 1 : prev.towerFloor;

          if (ev.mode === 'TOWER' && ev.victory && nextTowerFloor >= 10 && !milestones.has('tower_10')) {
            milestones.add('tower_10');
            newlyUnlocked.push({
              id: 'tower_10',
              title: '지역구 파견 3슬롯 해금',
              subtitle: '이제 최대 3개 지역에 동시에 벤치 영웅을 파견할 수 있습니다.',
            });
          }

          const nextCounters = { ...prev.daily.counters };
          const nextStats = { ...prev.stats };
          const nextDungeonClears = {
            gold: prev.dungeonClears?.gold || 0,
            exp: prev.dungeonClears?.exp || 0,
            raid: prev.dungeonClears?.raid || 0,
          };

          if (isDungeon && ev.victory) {
            nextCounters.dungeonClears += 1;
            nextStats.dungeonClears += 1;
            const kind: DungeonKind =
              ev.mode === 'DUNGEON_GOLD'
                ? 'gold'
                : ev.mode === 'DUNGEON_EXP'
                  ? 'exp'
                  : 'raid';
            nextDungeonClears[kind] = Math.max(
              nextDungeonClears[kind],
              Math.max(1, ev.stageOrFloor)
            );
          }
          if (ev.mode === 'TOWER') {
            nextCounters.towerAttempts = (nextCounters.towerAttempts || 0) + 1;
            nextStats.towerAttempts = (nextStats.towerAttempts || 0) + 1;
          }
          if (ev.mode === 'PVP_ARENA') {
            nextStats.pvpBattles += 1;
          }

          const { nextState: rewarded } = applyRewardBundle(prev, rewardsBundle);
          const next: GameState = {
            ...rewarded,
            towerFloor: nextTowerFloor,
            dungeonClears: nextDungeonClears,
            daily: { ...rewarded.daily, counters: nextCounters },
            stats: nextStats,
            unlockedMilestones: Array.from(milestones),
          };

          if (ev.mode === 'PVP_ARENA') {
            if (ev.victory) {
              next.arenaScore = prev.arenaScore + 35;
              next.arenaWins = prev.arenaWins + 1;
            } else {
              next.arenaScore = Math.max(800, prev.arenaScore - 15);
              next.arenaLosses = prev.arenaLosses + 1;
            }
          }
          return next;
        });

        if (newlyUnlocked.length > 0) {
          setUnlockQueue((q) => [...q, ...newlyUnlocked]);
        }

        const modeTitleMap: Record<string, string> = {
          DUNGEON_GOLD: '세비 금고',
          DUNGEON_EXP: '지지율 유세',
          DUNGEON_RAID: '국정감사 레이드',
          TOWER: `본회의장 ${ev.stageOrFloor}층`,
          PVP_ARENA: ev.rival ? `결투장 · vs ${ev.rival.nickname}` : '10v10 결투장',
        };
        const dungeonKindMap: Record<string, 'gold' | 'exp' | 'raid'> = {
          DUNGEON_GOLD: 'gold',
          DUNGEON_EXP: 'exp',
          DUNGEON_RAID: 'raid',
        };

        const dungeonKind = isDungeon
          ? dungeonKindMap[ev.mode] || lastDungeonKindRef.current
          : undefined;
        const dungeonTicketsRemaining = dungeonKind ? cur.dungeonTickets[dungeonKind] || 0 : 0;
        const pvpTicketsLeft = cur.pvpTickets?.left ?? 0;

        setLastResultModal({
          mode: ev.mode,
          victory: ev.victory,
          title: modeTitleMap[ev.mode] || '전투 결과',
          subtitle:
            ev.mode === 'PVP_ARENA'
              ? ev.victory
                ? `서열 점수 +35 · 남은 티켓 ${pvpTicketsLeft}장`
                : `서열 점수 -15 · 참가 보상 +${PVP_LOSS_DIA_REWARD} · 남은 티켓 ${pvpTicketsLeft}장`
              : ev.mode === 'TOWER' && ev.victory && cur.towerAutoClimb
                ? `자동 연속 등반 활성 · ${nextTowerFloorPreview}층 자동 진입 준비`
                : undefined,
          rewards: rewardsBundle,
          dungeonKind,
          rival: ev.rival,
          damageBreakdown: ev.damageBreakdown,
          canRetry:
            ev.mode === 'PVP_ARENA'
              ? Boolean(ev.rival) && pvpTicketsLeft > 0
              : isDungeon
                ? dungeonTicketsRemaining > 0
                : true,
        });

        // Infinite Tower Auto-Climb: smoothly launch next floor after short reward preview!
        if (ev.mode === 'TOWER') {
          cancelTowerAutoClimbPending();
          if (ev.victory && cur.towerAutoClimb) {
            setTowerAutoClimbPending(true);
            towerAutoTimerRef.current = window.setTimeout(() => {
              towerAutoTimerRef.current = null;
              setTowerAutoClimbPending(false);
              if (!stateRef.current.towerAutoClimb) return;
              setLastResultModal(null);
              EventBus.emit(EVT.START_TOWER, { floor: nextTowerFloorPreview });
            }, 1050);
          }
        }

        if (ev.mode === 'PVP_ARENA' && ev.rival) {
          // Pass post-match arenaScore/wins/losses explicitly instead of stale pre-commit stateRef (P1-4 fix)
          const updatedSelf: RankingEntry = {
            ...buildSelfRankingEntry(),
            arena_score: ev.victory
              ? cur.arenaScore + 35
              : Math.max(800, cur.arenaScore - 15),
            wins: cur.arenaWins + (ev.victory ? 1 : 0),
            losses: cur.arenaLosses + (ev.victory ? 0 : 1),
          };
          recordPvPResult(
            cur.roomCode,
            updatedSelf,
            ev.rival,
            ev.victory,
            ev.victory ? 35 : -15
          ).then(() => {
            window.setTimeout(() => {
              refreshRankings();
            }, 80);
          });
        }
      }),
      EventBus.on<BossDefeatEvent>(EVT.BOSS_DEFEAT, (ev) => {
        setBossDefeatNotice(ev);
        if (bossDefeatTimerRef.current) {
          window.clearTimeout(bossDefeatTimerRef.current);
        }
        bossDefeatTimerRef.current = window.setTimeout(() => {
          bossDefeatTimerRef.current = null;
          setBossDefeatNotice(null);
        }, 9000);
        // Prevent infinite silent wipe loop by switching to safe mob farming (except QA auto-climb)
        if (!isQaMode() && stateRef.current.autoBoss) {
          setState((prev) => (prev.autoBoss ? { ...prev, autoBoss: false } : prev));
        }
      }),
    ];
    return () => {
      cancelTowerAutoClimbPending();
      if (bossDefeatTimerRef.current) {
        window.clearTimeout(bossDefeatTimerRef.current);
        bossDefeatTimerRef.current = null;
      }
      unsubs.forEach((fn) => fn());
    };
  }, [buildSyncPayload, buildSelfRankingEntry, refreshRankings, cancelTowerAutoClimbPending]);

  // Initial rankings load once unlocked
  useEffect(() => {
    if (state.accessGranted) {
      refreshRankings();
    }
  }, [state.accessGranted, refreshRankings]);

  // ==================== Core Actions ====================
  const grantRewards = useCallback(
    (bundle: RewardBundle, sourceLabel?: string) => {
      setState((prev) => applyRewardBundle(prev, bundle).nextState);
      const summary = formatRewardSummary(bundle);
      if (summary) {
        showToast(sourceLabel ? `${sourceLabel}: ${summary}` : summary);
      }
    },
    [showToast]
  );

  const unlockAccess = useCallback((code: string, nickname: string): boolean => {
    if (code.trim().toLowerCase() !== ACCESS_CODE.toLowerCase()) return false;
    sound.playSummonFanfare(true, false);
    setState((prev) => {
      const next = {
        ...prev,
        accessGranted: true,
        nickname: nickname.trim() || prev.nickname,
        roomCode: ACCESS_CODE,
        lastSavedAt: Date.now(),
      };
      saveLocalGameState(next);
      return next;
    });
    return true;
  }, []);

  const updateNickname = useCallback(
    (name: string) => {
      const clean = name.trim().slice(0, 14);
      if (!clean) return;
      setState((prev) => ({ ...prev, nickname: clean }));
      showToast(`닉네임이 "${clean}"(으)로 변경되었습니다.`);
    },
    [showToast]
  );

  const getBulkUpgradeCostBound = useCallback(
    (stat: keyof StatUpgrades, count: number | 'MAX') => {
      const s = stateRef.current;
      const discountPct = bonusesRef.current.traitBonuses.upgradeDiscountPct;
      return getBulkUpgradeCost(stat, s.upgrades[stat], count, s.gold, discountPct);
    },
    []
  );

  const upgradeStat = useCallback(
    (stat: keyof StatUpgrades, count: 1 | 10 | 100 | 'MAX'): number => {
      const cur = stateRef.current;
      const discountPct = bonusesRef.current.traitBonuses.upgradeDiscountPct;
      const preview = getBulkUpgradeCost(
        stat,
        cur.upgrades[stat],
        count,
        cur.gold,
        discountPct
      );
      if (preview.levels <= 0 || cur.gold < preview.cost) return 0;

      setState((prev) => {
        const disc = computeTraitBonuses(prev.traits).upgradeDiscountPct;
        const res = getBulkUpgradeCost(stat, prev.upgrades[stat], count, prev.gold, disc);
        if (res.levels <= 0 || prev.gold < res.cost) return prev;
        return {
          ...prev,
          gold: prev.gold - res.cost,
          upgrades: { ...prev.upgrades, [stat]: prev.upgrades[stat] + res.levels },
          daily: {
            ...prev.daily,
            counters: {
              ...prev.daily.counters,
              upgrades: prev.daily.counters.upgrades + res.levels,
            },
          },
          stats: {
            ...prev.stats,
            upgrades: prev.stats.upgrades + res.levels,
          },
        };
      });
      sound.playUpgrade();
      return preview.levels;
    },
    []
  );

  // v1.1.0 1-tap Smart Balanced Stat Upgrade (prioritizes ATK/HP with 0.74x cost weight)
  const smartUpgradeAllStats = useCallback((): number => {
    const cur = stateRef.current;
    const discountPct = computeTraitBonuses(cur.traits).upgradeDiscountPct;
    const statsOrder: (keyof StatUpgrades)[] = [
      'atk',
      'hp',
      'critRate',
      'critDmg',
      'aspd',
      'goldGain',
    ];
    const nextUp = { ...cur.upgrades };
    let gold = cur.gold;
    let totalLevels = 0;

    for (let step = 0; step < 60; step++) {
      let bestStat: keyof StatUpgrades | null = null;
      let bestScore = Infinity;
      let bestCost = 0;

      for (const st of statsOrder) {
        const maxLv = getUpgradeMaxLevel(st);
        if (nextUp[st] >= maxLv) continue;
        const cost = getUpgradeCost(st, nextUp[st], discountPct);
        if (cost > gold) continue;
        const weight = st === 'atk' || st === 'hp' ? 0.74 : 1.0;
        const score = cost * weight;
        if (score < bestScore) {
          bestScore = score;
          bestStat = st;
          bestCost = cost;
        }
      }
      if (!bestStat) break;
      gold -= bestCost;
      nextUp[bestStat] += 1;
      totalLevels += 1;
    }

    if (totalLevels <= 0) {
      showToast('추천 강화에 필요한 골드가 부족합니다.');
      return 0;
    }

    setState((prev) => {
      const disc = computeTraitBonuses(prev.traits).upgradeDiscountPct;
      const up = { ...prev.upgrades };
      let g = prev.gold;
      let gained = 0;
      for (let step = 0; step < 60; step++) {
        let bestStat: keyof StatUpgrades | null = null;
        let bestScore = Infinity;
        let bestCost = 0;
        for (const st of statsOrder) {
          const maxLv = getUpgradeMaxLevel(st);
          if (up[st] >= maxLv) continue;
          const cost = getUpgradeCost(st, up[st], disc);
          if (cost > g) continue;
          const weight = st === 'atk' || st === 'hp' ? 0.74 : 1.0;
          const score = cost * weight;
          if (score < bestScore) {
            bestScore = score;
            bestStat = st;
            bestCost = cost;
          }
        }
        if (!bestStat) break;
        g -= bestCost;
        up[bestStat] += 1;
        gained += 1;
      }
      if (gained <= 0) return prev;
      return {
        ...prev,
        gold: g,
        upgrades: up,
        daily: {
          ...prev.daily,
          counters: {
            ...prev.daily.counters,
            upgrades: prev.daily.counters.upgrades + gained,
          },
        },
        stats: {
          ...prev.stats,
          upgrades: prev.stats.upgrades + gained,
        },
      };
    });
    sound.playUpgrade();
    showToast(`추천 일괄 강화 완료! 총 +${totalLevels} Lv`);
    return totalLevels;
  }, [showToast]);

  const levelUpHero = useCallback((heroId: string, times: 1 | 10): boolean => {
    const cur = stateRef.current;
    const hero = cur.ownedHeroes[heroId];
    if (!hero) return false;
    const preview = getBulkHeroLevelUpCost(hero.level, times, cur.exp);
    if (preview.levels <= 0 || cur.exp < preview.cost) return false;

    setState((prev) => {
      const h = prev.ownedHeroes[heroId];
      if (!h) return prev;
      const res = getBulkHeroLevelUpCost(h.level, times, prev.exp);
      if (res.levels <= 0 || prev.exp < res.cost) return prev;
      return {
        ...prev,
        exp: prev.exp - res.cost,
        ownedHeroes: {
          ...prev.ownedHeroes,
          [heroId]: { ...h, level: h.level + res.levels },
        },
      };
    });
    sound.playUpgrade();
    return true;
  }, []);

  // v1.1.0 1-tap Even Deck Level-Up (maximizes Resonance Floor with available EXP)
  const levelUpDeckEvenly = useCallback((): number => {
    const cur = stateRef.current;
    const deckIds = cur.deck.filter((id) => Boolean(cur.ownedHeroes[id]));
    if (deckIds.length === 0) return 0;

    const tempLevels: Record<string, number> = {};
    for (const id of deckIds) tempLevels[id] = cur.ownedHeroes[id].level;
    let exp = cur.exp;
    let totalUps = 0;

    for (let step = 0; step < 50; step++) {
      let lowestId: string | null = null;
      let lowestLv = Infinity;
      let lowestCost = Infinity;
      for (const id of deckIds) {
        const lv = tempLevels[id];
        if (lv >= 999) continue;
        const cost = getHeroLevelUpCost(lv);
        if (cost <= exp && lv < lowestLv) {
          lowestLv = lv;
          lowestId = id;
          lowestCost = cost;
        }
      }
      if (!lowestId) break;
      exp -= lowestCost;
      tempLevels[lowestId] += 1;
      totalUps += 1;
    }

    if (totalUps <= 0) {
      showToast('출전 덱 일괄 강화에 필요한 의정 경험치가 부족합니다.');
      return 0;
    }

    let nextResonance = 1;
    setState((prev) => {
      const nextOwned = { ...prev.ownedHeroes };
      const ids = prev.deck.filter((id) => Boolean(nextOwned[id]));
      let e = prev.exp;
      let ups = 0;
      for (let step = 0; step < 50; step++) {
        let lowestId: string | null = null;
        let lowestLv = Infinity;
        let lowestCost = Infinity;
        for (const id of ids) {
          const lv = nextOwned[id].level;
          if (lv >= 999) continue;
          const cost = getHeroLevelUpCost(lv);
          if (cost <= e && lv < lowestLv) {
            lowestLv = lv;
            lowestId = id;
            lowestCost = cost;
          }
        }
        if (!lowestId) break;
        e -= lowestCost;
        nextOwned[lowestId] = { ...nextOwned[lowestId], level: nextOwned[lowestId].level + 1 };
        ups += 1;
      }
      if (ups <= 0) return prev;
      nextResonance = computeResonanceLevel(nextOwned);
      return {
        ...prev,
        exp: e,
        ownedHeroes: nextOwned,
      };
    });
    sound.playUpgrade();
    showToast(`출전 덱 일괄 강화 +${totalUps} Lv! (공명 Lv.${nextResonance})`);
    return totalUps;
  }, [showToast]);

  const ascendHero = useCallback((heroId: string): boolean => {
    const cur = stateRef.current;
    const hero = cur.ownedHeroes[heroId];
    if (!hero || hero.stars >= MAX_HERO_STARS) return false;
    const req = getHeroAscendRequirement(hero.stars);
    if (hero.copies < req) return false;

    setState((prev) => {
      const h = prev.ownedHeroes[heroId];
      if (!h || h.stars >= MAX_HERO_STARS) return prev;
      const r = getHeroAscendRequirement(h.stars);
      if (h.copies < r) return prev;
      return {
        ...prev,
        ownedHeroes: {
          ...prev.ownedHeroes,
          [heroId]: { ...h, stars: h.stars + 1, copies: h.copies - r },
        },
      };
    });
    sound.playSummonFanfare(true, hero.stars + 1 > 10);
    vibrate([30, 40, 60]);
    return true;
  }, []);

  const ascendAllHeroes = useCallback((): number => {
    const cur = stateRef.current;
    let totalAscends = 0;
    for (const oh of Object.values(cur.ownedHeroes)) {
      let stars = oh.stars;
      let copies = oh.copies;
      while (stars < MAX_HERO_STARS) {
        const req = getHeroAscendRequirement(stars);
        if (copies < req) break;
        copies -= req;
        stars += 1;
        totalAscends += 1;
      }
    }
    if (totalAscends === 0) return 0;

    setState((prev) => {
      const nextOwned = { ...prev.ownedHeroes };
      let changed = 0;
      for (const id of Object.keys(nextOwned)) {
        const h = { ...nextOwned[id] };
        while (h.stars < MAX_HERO_STARS) {
          const req = getHeroAscendRequirement(h.stars);
          if (h.copies < req) break;
          h.copies -= req;
          h.stars += 1;
          changed += 1;
        }
        nextOwned[id] = h;
      }
      if (changed === 0) return prev;
      return { ...prev, ownedHeroes: nextOwned };
    });

    sound.playSummonFanfare(true, true);
    vibrate([30, 40, 60]);
    showToast(`일괄 승급 ${totalAscends}회 완료`);
    return totalAscends;
  }, [showToast]);

  const toggleDeckHero = useCallback(
    (heroId: string) => {
      if (battleModeRef.current !== 'IDLE_STAGE') {
        vibrate([12, 30, 12]);
        showToast('특수 전투 종료 후 출전 덱을 변경할 수 있습니다.');
        return;
      }
      const cur = stateRef.current;
      if (!cur.ownedHeroes[heroId]) return;
      if (!cur.deck.includes(heroId)) {
        const dispatched = getDispatchedHeroIds(cur.expeditions);
        if (dispatched.has(heroId)) {
          vibrate([12, 30, 12]);
          showToast('파견 중인 영웅은 편성할 수 없습니다.');
          return;
        }
        if (cur.deck.length >= 10) {
          vibrate([12, 30, 12]);
          showToast('출전 덱은 최대 10명까지 편성 가능합니다.');
          return;
        }
      }
      sound.playClick();
      setState((prev) => {
        if (!prev.ownedHeroes[heroId]) return prev;
        const resolveRole = (id: string) => {
          const d = CHARACTER_MAP[id];
          if (!d) return 'MELEE' as const;
          return resolveHeroCombatForm(d, prev.heroVariants[id] || prev.satireMode || 'ANTI').role;
        };
        if (prev.deck.includes(heroId)) {
          if (prev.deck.length <= 1) return prev;
          const nextDeck = prev.deck.filter((id) => id !== heroId);
          return {
            ...prev,
            deck: nextDeck,
            formation: normalizeFormation(nextDeck, prev.formation, resolveRole),
          };
        }
        const dispatched = getDispatchedHeroIds(prev.expeditions);
        if (dispatched.has(heroId) || prev.deck.length >= 10) return prev;
        const nextDeck = [...prev.deck, heroId];
        return {
          ...prev,
          deck: nextDeck,
          formation: normalizeFormation(nextDeck, prev.formation, resolveRole),
        };
      });
    },
    [showToast]
  );

  const autoBuildBestDeck = useCallback(() => {
    if (battleModeRef.current !== 'IDLE_STAGE') {
      vibrate([12, 30, 12]);
      showToast('특수 전투 종료 후 자동편성을 사용할 수 있습니다.');
      return;
    }
    const cur = stateRef.current;
    const b = bonusesRef.current;
    const dispatched = getDispatchedHeroIds(cur.expeditions);
    const result = buildSmartBestDeck({
      ownedHeroes: cur.ownedHeroes,
      heroPotentials: cur.heroPotentials,
      gearInventory: cur.gearInventory,
      dispatchedIds: dispatched,
      satireMode: cur.satireMode,
      heroVariants: cur.heroVariants,
      baseAtkPct: b.codexAtkPct + b.relicAtkPct,
      baseCritRate: 12 + (cur.upgrades.critRate - 1) * 0.5 + b.relicCritRate,
      baseCritDmg: 160 + (cur.upgrades.critDmg - 1) * 8 + b.relicCritDmg + b.traitBonuses.critDmgPct,
      baseAspdPct: (cur.upgrades.aspd - 1) + b.relicAspdPct,
      maxSize: 10,
    });
    if (result.deck.length === 0) return;

    sound.playUpgrade();
    setState((prev) => {
      const resolveRole = (id: string) => {
        const d = CHARACTER_MAP[id];
        if (!d) return 'MELEE' as const;
        return resolveHeroCombatForm(d, prev.heroVariants[id] || prev.satireMode || 'ANTI').role;
      };
      return {
        ...prev,
        deck: result.deck,
        formation: buildOptimalFormation(result.deck, resolveRole),
      };
    });

    const rc = result.roleCounts;
    showToast(
      `스마트 자동편성 완료! (시너지 ${result.activeSynergyNames.length}종 · 탱${rc.TANK} 근${rc.MELEE} 원${rc.RANGED} 서${rc.SUPPORT})`
    );
  }, [showToast]);

  const moveFormationHero = useCallback(
    (heroId: string, target: FormationCoord) => {
      if (battleModeRef.current !== 'IDLE_STAGE') {
        vibrate([12, 30, 12]);
        showToast('특수 전투 종료 후 진형을 변경할 수 있습니다.');
        return;
      }
      sound.playClick();
      setState((prev) => {
        if (!prev.deck.includes(heroId)) return prev;
        const resolveRole = (id: string) => {
          const d = CHARACTER_MAP[id];
          if (!d) return 'MELEE' as const;
          return resolveHeroCombatForm(d, prev.heroVariants[id] || prev.satireMode || 'ANTI').role;
        };
        const nextForm = moveHeroToFormationSlot(
          prev.formation,
          prev.deck,
          heroId,
          target,
          resolveRole
        );
        return { ...prev, formation: nextForm };
      });
    },
    [showToast]
  );

  const autoArrangeFormation = useCallback(() => {
    if (battleModeRef.current !== 'IDLE_STAGE') {
      vibrate([12, 30, 12]);
      showToast('특수 전투 종료 후 진형을 정렬할 수 있습니다.');
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const resolveRole = (id: string) => {
        const d = CHARACTER_MAP[id];
        if (!d) return 'MELEE' as const;
        return resolveHeroCombatForm(d, prev.heroVariants[id] || prev.satireMode || 'ANTI').role;
      };
      return {
        ...prev,
        formation: buildOptimalFormation(prev.deck, resolveRole),
      };
    });
    showToast('전열·중열·후열 진형을 역할군에 맞춰 자동 정렬했습니다.');
  }, [showToast]);

  const summonHeroes = useCallback(
    (count: 10 | 30, useWeeklyPickup = false): SummonPullResult[] | null => {
      const cost = count === 10 ? 1000 : 2700;
      const cur = stateRef.current;
      if (cur.diamonds < cost) {
        showToast('특활비가 부족합니다. 일일 던전이나 추경으로 보충하세요.');
        return null;
      }

      const weeklyBanner = useWeeklyPickup ? getWeeklyPickupBanner() : null;
      const results: SummonPullResult[] = [];
      const byRarity = new Map<string, typeof CHARACTERS>();
      for (const c of CHARACTERS) {
        const list = byRarity.get(c.rarity) || [];
        list.push(c);
        byRarity.set(c.rarity, list);
      }

      const dispatched = getDispatchedHeroIds(cur.expeditions);
      const nextOwned = { ...cur.ownedHeroes };
      const nextDeck = [...cur.deck];
      const isFirstEverPull = cur.totalSummons === 0;
      let tempTotal = cur.totalSummons;
      let tempPity = cur.pickupPity || 0;

      for (let i = 0; i < count; i++) {
        const { level: curLv } = calculateSummonLevel(tempTotal);
        let picked: CharacterDef;
        if (
          isFirstEverPull &&
          i === count - 1 &&
          !results.some(
            (r) =>
              r.rarity === 'LEGEND' ||
              r.rarity === 'MYTHIC' ||
              r.rarity === 'TRANSCENDENT'
          )
        ) {
          // v1.1.0 First-ever summon guarantees 1 headliner LEGEND politician
          const starterLegends = ['hong_jp', 'ahn_cs', 'yong_hi', 'heo_ky', 'kim_ms']
            .map((id) => CHARACTER_MAP[id])
            .filter(Boolean);
          picked =
            starterLegends[Math.floor(Math.random() * starterLegends.length)] ||
            CHARACTERS[0];
        } else if (weeklyBanner) {
          tempPity += 1;
          if (tempPity >= PICKUP_PITY_MAX) {
            tempPity = 0;
            picked = resolvePickupPityHero(curLv, weeklyBanner);
          } else {
            const rarity = rollRarity(curLv);
            picked = pickHeroForPickupBanner(rarity, weeklyBanner);
          }
        } else {
          let rarity = rollRarity(curLv);
          let pool = byRarity.get(rarity);
          if (!pool || pool.length === 0) {
            pool = CHARACTERS;
            rarity = 'NORMAL';
          }
          picked = pool[Math.floor(Math.random() * pool.length)];
        }
        const existed = Boolean(nextOwned[picked.id]);
        if (!existed) {
          nextOwned[picked.id] = { id: picked.id, level: 1, stars: 0, copies: 0 };
          if (
            nextDeck.length < 10 &&
            !dispatched.has(picked.id) &&
            !nextDeck.includes(picked.id)
          ) {
            nextDeck.push(picked.id);
          }
        } else {
          nextOwned[picked.id] = {
            ...nextOwned[picked.id],
            copies: nextOwned[picked.id].copies + 1,
          };
        }
        tempTotal += 1;
        results.push({
          kind: 'HERO',
          id: picked.id,
          name: picked.name,
          rarity: picked.rarity,
          isNew: !existed,
          quote: getCharacterDialogues(picked.id).summonLine,
        });
      }

      const prog = calculateSummonLevel(tempTotal);
      const hasUltra = results.some(
        (r) => r.rarity === 'MYTHIC' || r.rarity === 'TRANSCENDENT'
      );
      const hasHigh = results.some(
        (r) =>
          r.rarity === 'LEGEND' || r.rarity === 'MYTHIC' || r.rarity === 'TRANSCENDENT'
      );
      sound.playSummonFanfare(hasHigh, hasUltra);
      if (hasHigh) {
        vibrate(hasUltra ? [30, 40, 60] : 25);
        const topPull =
          results.find((r) => r.rarity === 'TRANSCENDENT') ||
          results.find((r) => r.rarity === 'MYTHIC') ||
          results.find((r) => r.rarity === 'LEGEND');
        if (topPull) {
          voice.playSummonReveal(topPull.rarity, topPull.id);
        }
      }

      setState((prev) => {
        const sp = normalizeSeasonPass(prev.seasonPass);
        return {
          ...prev,
          diamonds: prev.diamonds - cost,
          totalSummons: tempTotal,
          pickupPity: useWeeklyPickup ? tempPity : prev.pickupPity || 0,
          summonLevel: prog.level,
          summonExp: prog.currentExp,
          ownedHeroes: nextOwned,
          deck: nextDeck,
          seasonPass: { ...sp, xp: sp.xp + (count === 30 ? 35 : 15) },
          daily: {
            ...prev.daily,
            counters: {
              ...prev.daily.counters,
              summons: prev.daily.counters.summons + count,
            },
          },
          stats: {
            ...prev.stats,
            summons: prev.stats.summons + count,
          },
        };
      });

      return results;
    },
    [showToast]
  );

  const summonRelics = useCallback(
    (count: 10): SummonPullResult[] | null => {
      const cost = 1500;
      const cur = stateRef.current;
      if (cur.diamonds < cost) {
        showToast('특활비가 부족합니다. 긴급 추경으로 보충하세요.');
        return null;
      }

      const results: SummonPullResult[] = [];
      const nextRelics = { ...cur.ownedRelics };
      const lvForRelic = Math.max(5, cur.summonLevel);

      for (let i = 0; i < count; i++) {
        const rarity = rollRarity(lvForRelic);
        const pool = RELICS.filter((r) => r.rarity === rarity);
        const picked = (pool.length > 0 ? pool : RELICS)[
          Math.floor(Math.random() * (pool.length > 0 ? pool.length : RELICS.length))
        ];
        const existed = Boolean(nextRelics[picked.id]);
        if (!existed) {
          nextRelics[picked.id] = { id: picked.id, level: 1, copies: 0 };
        } else {
          const curR = nextRelics[picked.id];
          let lv = curR.level;
          let copies = curR.copies + 1;
          while (lv < MAX_RELIC_LEVEL) {
            const req = getRelicUpgradeRequirement(lv);
            if (copies < req) break;
            copies -= req;
            lv += 1;
          }
          nextRelics[picked.id] = { id: picked.id, level: lv, copies };
        }
        results.push({
          kind: 'RELIC',
          id: picked.id,
          name: picked.name,
          rarity: picked.rarity,
          isNew: !existed,
          quote: picked.flavorText,
        });
      }

      const hasUltra = results.some(
        (r) => r.rarity === 'MYTHIC' || r.rarity === 'TRANSCENDENT'
      );
      const hasHigh = results.some((r) => r.rarity === 'LEGEND' || hasUltra);
      sound.playSummonFanfare(hasHigh, hasUltra);

      setState((prev) => ({
        ...prev,
        diamonds: prev.diamonds - cost,
        relicSummons: prev.relicSummons + count,
        ownedRelics: nextRelics,
      }));

      return results;
    },
    [showToast]
  );

  const claimSpecialActivityFund = useCallback(() => {
    const cur = stateRef.current;
    const usedToday = cur.daily.specialFundClaimedCount || 0;
    if (usedToday >= DAILY_SPECIAL_FUND_LIMIT) {
      vibrate([12, 30, 12]);
      showToast(`오늘 무료 추경 보급(${DAILY_SPECIAL_FUND_LIMIT}회)을 모두 받았습니다. 자정에 충전됩니다.`);
      return;
    }
    const grantDia = getDailySpecialFundAmount(cur.maxStage);
    sound.playCoin();
    vibrate(15);
    setState((prev) => {
      const used = prev.daily.specialFundClaimedCount || 0;
      if (used >= DAILY_SPECIAL_FUND_LIMIT) return prev;
      const amt = getDailySpecialFundAmount(prev.maxStage);
      return {
        ...prev,
        diamonds: prev.diamonds + amt,
        specialFundClicks: prev.specialFundClicks + 1,
        daily: {
          ...prev.daily,
          specialFundClaimedCount: used + 1,
        },
      };
    });
    showToast(
      `일일 추경 보급 (${usedToday + 1}/${DAILY_SPECIAL_FUND_LIMIT}): 특활비 +${grantDia.toLocaleString()}`
    );
  }, [showToast]);

  const buyCashPackage = useCallback(
    (pkgId: string): SummonPullResult[] | null => {
      const pkg = CASH_PACKAGE_MAP[pkgId];
      if (!pkg) return null;
      const cur = stateRef.current;
      const ownedCount = cur.ownedPackages?.[pkgId] || 0;
      const dailyCount = cur.daily.packageDailyPurchases?.[pkgId] || 0;

      const unlock = checkPackageUnlock(pkg, {
        summonLevel: cur.summonLevel,
        maxStage: cur.maxStage,
      });
      if (!unlock.unlocked) {
        vibrate([12, 30, 12]);
        showToast(unlock.reason || '아직 해금되지 않은 패키지입니다.');
        return null;
      }
      if (
        (pkg.limitType === 'PERMANENT' || pkg.limitType === 'ACCOUNT') &&
        pkg.maxPurchases &&
        ownedCount >= pkg.maxPurchases
      ) {
        showToast('이미 최대 구매 한도에 도달한 패키지입니다.');
        return null;
      }
      if (pkg.limitType === 'DAILY' && pkg.maxPurchases && dailyCount >= pkg.maxPurchases) {
        showToast('오늘 구매 한도에 도달한 패키지입니다.');
        return null;
      }
      if ((cur.cashWon || 0) < pkg.priceWon) {
        vibrate([12, 30, 12]);
        showToast(
          `정치 후원금이 부족합니다. (매일 첫 접속 시 +₩${DAILY_CASH_STIPEND_WON.toLocaleString()} 지급)`
        );
        return null;
      }

      let guaranteedPull: SummonPullResult | null = null;
      let pickedHeroId: string | null = null;
      let pickedIsNew = false;

      if (pkg.guaranteedRarity) {
        const pool = CHARACTERS.filter((c) => c.rarity === pkg.guaranteedRarity);
        const unownedPool = pool.filter((c) => !cur.ownedHeroes[c.id]);
        const finalPool = unownedPool.length > 0 ? unownedPool : pool;
        const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
        if (picked) {
          pickedHeroId = picked.id;
          pickedIsNew = !cur.ownedHeroes[picked.id];
          guaranteedPull = {
            kind: 'HERO',
            id: picked.id,
            name: picked.name,
            rarity: picked.rarity,
            isNew: pickedIsNew,
            quote: getCharacterDialogues(picked.id).summonLine,
          };
        }
      }

      const hitJackpot = Boolean(
        pkg.luckyJackpotChance && Math.random() < pkg.luckyJackpotChance
      );
      const rewardMult = hitJackpot ? 1.5 : 1;

      sound.playSummonFanfare(true, Boolean(pkg.guaranteedRarity) || hitJackpot || pkg.priceWon >= 50000);
      vibrate([25, 35, 55]);

      setState((prev) => {
        if ((prev.cashWon || 0) < pkg.priceWon) return prev;
        if (!checkPackageUnlock(pkg, { summonLevel: prev.summonLevel, maxStage: prev.maxStage }).unlocked) {
          return prev;
        }
        const prevOwned = prev.ownedPackages?.[pkgId] || 0;
        const prevDaily = prev.daily.packageDailyPurchases?.[pkgId] || 0;
        if (
          (pkg.limitType === 'PERMANENT' || pkg.limitType === 'ACCOUNT') &&
          pkg.maxPurchases &&
          prevOwned >= pkg.maxPurchases
        ) {
          return prev;
        }
        if (pkg.limitType === 'DAILY' && pkg.maxPurchases && prevDaily >= pkg.maxPurchases) {
          return prev;
        }
        const scaledIngredients = pkg.grantIngredients
          ? Object.fromEntries(
              Object.entries(pkg.grantIngredients).map(([k, v]) => [
                k,
                Math.max(1, Math.round((v || 0) * rewardMult)),
              ])
            )
          : undefined;
        const bundle: RewardBundle = {
          ...(pkg.grantDia ? { dia: Math.round(pkg.grantDia * rewardMult) } : {}),
          ...(pkg.grantDice ? { dice: Math.round(pkg.grantDice * rewardMult) } : {}),
          ...(pkg.grantPartyPoints
            ? { partyPoints: Math.round(pkg.grantPartyPoints * rewardMult) }
            : {}),
          ...(scaledIngredients ? { ingredients: scaledIngredients } : {}),
          ...(pickedHeroId ? { heroCopies: [{ heroId: pickedHeroId, n: 1 }] } : {}),
        };
        const { nextState } = applyRewardBundle(prev, bundle);
        const soulBonus = pkg.grantSoulStones
          ? Math.round(pkg.grantSoulStones * rewardMult)
          : 0;
        const isAdRemove = pkgId === 'pkg_ad_remove_vip';
        const isMonthly = pkgId === 'pkg_monthly_pass';

        return {
          ...nextState,
          cashWon: (nextState.cashWon || 0) - pkg.priceWon,
          soulStones: (nextState.soulStones || 0) + soulBonus,
          vipPassActive: isAdRemove ? true : nextState.vipPassActive,
          gameSpeed: isAdRemove ? 3 : nextState.gameSpeed,
          monthlyPassDaysLeft: isMonthly
            ? (nextState.monthlyPassDaysLeft || 0) + 30
            : nextState.monthlyPassDaysLeft || 0,
          ownedPackages: {
            ...(nextState.ownedPackages || {}),
            [pkgId]: (nextState.ownedPackages?.[pkgId] || 0) + 1,
          },
          daily: {
            ...nextState.daily,
            packageDailyPurchases: {
              ...(nextState.daily.packageDailyPurchases || {}),
              [pkgId]: (nextState.daily.packageDailyPurchases?.[pkgId] || 0) + 1,
            },
          },
        };
      });

      showToast(
        hitJackpot
          ? `🎰 국고 대박 ×1.5배! [${pkg.name}] 초대박 당첨!`
          : `🎉 [${pkg.name}] 구매 완료!`
      );
      return guaranteedPull ? [guaranteedPull] : null;
    },
    [showToast]
  );

  const breakthroughHero = useCallback(
    (heroId: string): boolean => {
      const cur = stateRef.current;
      const hero = cur.ownedHeroes[heroId];
      if (!hero || hero.stars < MAX_HERO_STARS) return false;
      const curBt = hero.breakthrough || 0;
      if (curBt >= MAX_HERO_BREAKTHROUGH) return false;
      const req = getBreakthroughCopyCost(curBt);
      if (hero.copies < req) return false;

      setState((prev) => {
        const h = prev.ownedHeroes[heroId];
        if (!h || h.stars < MAX_HERO_STARS) return prev;
        const bt = h.breakthrough || 0;
        if (bt >= MAX_HERO_BREAKTHROUGH) return prev;
        const r = getBreakthroughCopyCost(bt);
        if (h.copies < r) return prev;
        return {
          ...prev,
          ownedHeroes: {
            ...prev.ownedHeroes,
            [heroId]: { ...h, breakthrough: bt + 1, copies: h.copies - r },
          },
        };
      });
      sound.playSummonFanfare(true, true);
      vibrate([30, 40, 60]);
      showToast(`${CHARACTER_MAP[heroId]?.name || heroId} 초월 돌파 +${curBt + 1} 달성!`);
      return true;
    },
    [showToast]
  );

  const salvageOverflowShards = useCallback(
    (targetHeroId?: string): number => {
      const cur = stateRef.current;
      const isBulk = !targetHeroId;
      let totalGained = 0;
      for (const oh of Object.values(cur.ownedHeroes)) {
        if (targetHeroId && oh.id !== targetHeroId) continue;
        const def = CHARACTER_MAP[oh.id];
        if (!def) continue;
        const salvageable = getSalvageableShardCount(oh.stars, oh.breakthrough, oh.copies, {
          rarity: def.rarity,
          bulkSafe: isBulk,
        });
        if (salvageable <= 0) continue;
        totalGained += salvageable * SHARD_SOULSTONE_YIELD[def.rarity];
      }
      if (totalGained <= 0) {
        showToast(
          isBulk
            ? '정산 가능한 잉여 조각이 없습니다. (노말~에픽 ★10+ / 전설~초월 🌙5 달성 시 일괄 정산)'
            : '정산 가능한 ★10+ 초과 조각이 없습니다.'
        );
        return 0;
      }

      setState((prev) => {
        const nextOwned = { ...prev.ownedHeroes };
        let gained = 0;
        for (const id of Object.keys(nextOwned)) {
          if (targetHeroId && id !== targetHeroId) continue;
          const h = nextOwned[id];
          const def = CHARACTER_MAP[id];
          if (!def) continue;
          const salvageable = getSalvageableShardCount(h.stars, h.breakthrough, h.copies, {
            rarity: def.rarity,
            bulkSafe: isBulk,
          });
          if (salvageable <= 0) continue;
          gained += salvageable * SHARD_SOULSTONE_YIELD[def.rarity];
          nextOwned[id] = { ...h, copies: h.copies - salvageable };
        }
        if (gained <= 0) return prev;
        return {
          ...prev,
          soulStones: (prev.soulStones || 0) + gained,
          ownedHeroes: nextOwned,
        };
      });

      sound.playCoin();
      vibrate(20);
      showToast(`잉여 조각 정산 완료: 공천 인장 +${totalGained.toLocaleString()}`);
      return totalGained;
    },
    [showToast]
  );

  const buyShardShopItem = useCallback(
    (itemId: string): SummonPullResult[] | null => {
      const item = SHARD_SHOP_ITEMS.find((x) => x.id === itemId);
      if (!item) return null;
      const cur = stateRef.current;
      if ((cur.soulStones || 0) < item.costSoulStones) {
        vibrate([12, 30, 12]);
        showToast('공천 인장이 부족합니다.');
        return null;
      }

      let guaranteedPull: SummonPullResult | null = null;
      let pickedHeroId: string | null = null;

      if (item.guaranteedRarity) {
        const pool = CHARACTERS.filter((c) => c.rarity === item.guaranteedRarity);
        const unownedPool = pool.filter((c) => !cur.ownedHeroes[c.id]);
        const finalPool = unownedPool.length > 0 ? unownedPool : pool;
        const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
        if (picked) {
          pickedHeroId = picked.id;
          guaranteedPull = {
            kind: 'HERO',
            id: picked.id,
            name: picked.name,
            rarity: picked.rarity,
            isNew: !cur.ownedHeroes[picked.id],
            quote: getCharacterDialogues(picked.id).summonLine,
          };
        }
      }

      sound.playSummonFanfare(true, item.guaranteedRarity === 'TRANSCENDENT');
      vibrate(25);

      setState((prev) => {
        if ((prev.soulStones || 0) < item.costSoulStones) return prev;
        const bundle: RewardBundle = {
          ...(item.grantDia ? { dia: item.grantDia } : {}),
          ...(item.grantDice ? { dice: item.grantDice } : {}),
          ...(item.grantIngredients ? { ingredients: item.grantIngredients } : {}),
          ...(pickedHeroId ? { heroCopies: [{ heroId: pickedHeroId, n: 1 }] } : {}),
        };
        const { nextState } = applyRewardBundle(prev, bundle);
        return {
          ...nextState,
          soulStones: (nextState.soulStones || 0) - item.costSoulStones,
        };
      });

      showToast(`[${item.name}] 교환 완료!`);
      return guaranteedPull ? [guaranteedPull] : null;
    },
    [showToast]
  );

  const toggleVipPass = useCallback(() => {
    if (stateRef.current.vipPassActive || stateRef.current.ownedPackages?.pkg_ad_remove_vip) {
      showToast('광고제거 · 3배속 영구 패스가 영구 적용 중입니다.');
      return;
    }
    const vipPrice = CASH_PACKAGE_MAP.pkg_ad_remove_vip?.priceWon ?? 19_000;
    showToast(
      `패키지 상점에서 무료 후원금(₩${vipPrice.toLocaleString()})으로 해금할 수 있습니다.`
    );
  }, [showToast]);

  const toggleAutoBoss = useCallback(() => {
    sound.playClick();
    dismissBossDefeatNotice();
    setState((prev) => ({ ...prev, autoBoss: !prev.autoBoss }));
  }, [dismissBossDefeatNotice]);

  const toggleAutoSkill = useCallback(() => {
    sound.playClick();
    setState((prev) => ({ ...prev, autoSkill: !(prev.autoSkill ?? true) }));
  }, []);

  const getHeroVariant = useCallback(
    (heroId: string): HeroVariant => {
      return state.heroVariants[heroId] || state.satireMode || 'ANTI';
    },
    [state.heroVariants, state.satireMode]
  );

  const toggleGlobalSatireMode = useCallback(
    (targetMode?: HeroVariant) => {
      sound.playSummonFanfare(true, false);
      const resolvedNext: HeroVariant =
        targetMode ?? (stateRef.current.satireMode === 'ANTI' ? 'PRO' : 'ANTI');
      setState((prev) => {
        const nextMode: HeroVariant =
          targetMode ?? (prev.satireMode === 'ANTI' ? 'PRO' : 'ANTI');
        return { ...prev, satireMode: nextMode, heroVariants: {} };
      });
      showToast(
        resolvedNext === 'PRO'
          ? '지지자 모드로 전환되었습니다.'
          : '풍자 모드로 전환되었습니다.'
      );
    },
    [showToast]
  );

  const setHeroVariant = useCallback((heroId: string, variant: HeroVariant) => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      heroVariants: { ...prev.heroVariants, [heroId]: variant },
    }));
  }, []);

  const triggerFever = useCallback(() => {
    voice.playFever();
    EventBus.emit(EVT.TRIGGER_FEVER, undefined);
  }, []);

  const triggerHeroSkill = useCallback((heroId: string) => {
    sound.playClick();
    EventBus.emit(EVT.TRIGGER_HERO_SKILL, { heroId });
  }, []);

  const cycleGameSpeed = useCallback(() => {
    sound.playClick();
    setState((prev) => {
      const maxSpeed = prev.vipPassActive ? 3 : 2;
      const nextSpeed = prev.gameSpeed >= maxSpeed ? 1 : ((prev.gameSpeed + 1) as 1 | 2 | 3);
      return { ...prev, gameSpeed: nextSpeed };
    });
  }, []);

  const toggleSfx = useCallback(() => {
    setState((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
  }, []);

  const toggleBgm = useCallback(() => {
    setState((prev) => ({ ...prev, bgmEnabled: !(prev.bgmEnabled ?? true) }));
  }, []);

  const cycleVoiceMode = useCallback(() => {
    sound.playClick();
    const order: VoiceMode[] = ['HIGHLIGHT', 'IMPORTANT', 'OFF'];
    const curMode: VoiceMode = stateRef.current.voiceMode || 'HIGHLIGHT';
    const nextMode = order[(order.indexOf(curMode) + 1) % order.length];
    setState((prev) => ({ ...prev, voiceMode: nextMode }));
    showToast(
      nextMode === 'HIGHLIGHT'
        ? '보이스: 하이라이트 모드 (보스·수동스킬 + 35초 쿨타임 실제 육성)'
        : nextMode === 'IMPORTANT'
          ? '보이스: 핵심만 재생 (보스 등장 · 가챠 · 수동 스킬만)'
          : '보이스: 음성 대사 OFF (타격·스킬 효과음만 유지)'
    );
  }, [showToast]);

  const toggleScreenShake = useCallback(() => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      screenShakeEnabled: !(prev.screenShakeEnabled ?? true),
    }));
  }, []);

  const toggleEcoMode = useCallback(() => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      ecoMode: !prev.ecoMode,
    }));
  }, []);

  const claimGuideQuest = useCallback(() => {
    const cur = stateRef.current;
    const quest = getGuideQuest(cur.questStep);
    if (!quest || quest.progress(cur) < quest.target) return;
    sound.playCoin();
    setState((prev) => {
      const prevSp = normalizeSeasonPass(prev.seasonPass);
      return {
        ...prev,
        diamonds: prev.diamonds + quest.rewardDia,
        gold: prev.gold + quest.rewardGold,
        pollDice: prev.pollDice + (quest.rewardDice || 0),
        soulStones: (prev.soulStones || 0) + (quest.rewardSoulStones || 0),
        seasonPass: { ...prevSp, xp: prevSp.xp + 20 },
        questStep: prev.questStep + 1,
      };
    });
    const bundle: RewardBundle = {
      dia: quest.rewardDia,
      gold: quest.rewardGold,
      ...(quest.rewardDice ? { dice: quest.rewardDice } : {}),
      ...(quest.rewardSoulStones ? { soulStones: quest.rewardSoulStones } : {}),
    };
    showToast(`의정 가이드 #${cur.questStep + 1} 완료: ${formatRewardSummary(bundle)}`);
  }, [showToast]);

  const claimOfflineReward = useCallback(() => {
    if (!offlineReward) return;
    sound.playCoin();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + offlineReward.goldEarned,
      exp: prev.exp + offlineReward.expEarned,
    }));
    setOfflineReward(null);
  }, [offlineReward]);

  const challengeBossNow = useCallback(() => {
    sound.playClick();
    dismissBossDefeatNotice();
    EventBus.emit(EVT.CHALLENGE_BOSS, undefined);
  }, [dismissBossDefeatNotice]);

  const enterDungeon = useCallback(
    (kind: 'gold' | 'exp' | 'raid', buyExtra = false): boolean => {
      const cur = stateRef.current;
      const freeTickets = cur.dungeonTickets[kind] || 0;
      if (freeTickets <= 0) {
        const limit = DUNGEON_EXTRA_DAILY_LIMIT[kind];
        const cost = DUNGEON_EXTRA_DIA_COST[kind];
        const usedExtra = cur.daily.dungeonExtraUsed?.[kind] || 0;
        if (!buyExtra || limit <= 0) {
          vibrate([12, 30, 12]);
          showToast(
            limit > 0
              ? `무료 입장권 소진: 추가 입장(특활비 ${cost.toLocaleString()} · 일 ${limit}회)만 가능합니다.`
              : '오늘 무료 입장권을 모두 사용했습니다. 자정에 충전됩니다.'
          );
          return false;
        }
        if (usedExtra >= limit) {
          vibrate([12, 30, 12]);
          showToast(`오늘 추가 입장 한도(${limit}회)를 모두 사용했습니다. 자정에 충전됩니다.`);
          return false;
        }
        if (cur.diamonds < cost) {
          vibrate([12, 30, 12]);
          showToast(`특활비 ${cost.toLocaleString()}이 부족합니다.`);
          return false;
        }
        setState((prev) => {
          const prevUsed = prev.daily.dungeonExtraUsed?.[kind] || 0;
          if (prevUsed >= limit || prev.diamonds < cost) return prev;
          return {
            ...prev,
            diamonds: prev.diamonds - cost,
            daily: {
              ...prev.daily,
              dungeonExtraUsed: {
                gold: prev.daily.dungeonExtraUsed?.gold || 0,
                exp: prev.daily.dungeonExtraUsed?.exp || 0,
                raid: prev.daily.dungeonExtraUsed?.raid || 0,
                [kind]: prevUsed + 1,
              },
            },
          };
        });
      } else {
        setState((prev) => {
          const avail = prev.dungeonTickets[kind] || 0;
          if (avail <= 0) return prev;
          return {
            ...prev,
            dungeonTickets: {
              ...prev.dungeonTickets,
              [kind]: avail - 1,
            },
          };
        });
      }
      lastDungeonKindRef.current = kind;
      const map = {
        gold: 'DUNGEON_GOLD',
        exp: 'DUNGEON_EXP',
        raid: 'DUNGEON_RAID',
      } as const;
      EventBus.emit(EVT.START_DUNGEON, { mode: map[kind] });
      return true;
    },
    [showToast]
  );

  const sweepDungeon = useCallback(
    (kind: DungeonKind, count: 1 | 'ALL' = 1): RewardBundle | null => {
      const cur = stateRef.current;
      const clearedStage = cur.dungeonClears?.[kind] || 0;
      if (clearedStage <= 0) {
        vibrate([12, 30, 12]);
        showToast('먼저 해당 던전을 1회 직접 클리어해야 즉시 소탕이 해금됩니다.');
        return null;
      }
      const tickets = cur.dungeonTickets[kind] || 0;
      if (tickets <= 0) {
        vibrate([12, 30, 12]);
        showToast('무료 입장권이 모두 소진되었습니다. (자정 충전)');
        return null;
      }

      const runs = count === 'ALL' ? tickets : Math.min(1, tickets);
      const b = bonusesRef.current;
      const reward = computeDungeonClearRewards(
        kind,
        Math.max(cur.stage, clearedStage),
        b.totalGoldBonusPct,
        b.totalExpBonusPct,
        b.traitBonuses.dungeonRewardPct,
        runs
      );

      setState((prev) => {
        const avail = prev.dungeonTickets[kind] || 0;
        if (avail < runs || (prev.dungeonClears?.[kind] || 0) <= 0) return prev;
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          dungeonTickets: {
            ...nextState.dungeonTickets,
            [kind]: avail - runs,
          },
          daily: {
            ...nextState.daily,
            counters: {
              ...nextState.daily.counters,
              dungeonClears: nextState.daily.counters.dungeonClears + runs,
            },
          },
          stats: {
            ...nextState.stats,
            dungeonClears: nextState.stats.dungeonClears + runs,
          },
        };
      });

      const meta = DUNGEON_META[kind];
      sound.playSummonFanfare(true, runs >= 3);
      vibrate([15, 25, 35]);
      setLastResultModal({
        mode: meta.mode,
        victory: true,
        title: `${meta.title} 즉시 소탕`,
        subtitle: `입장권 ${runs}장 1초 완료 · 당헌 보너스 반영`,
        rewards: reward,
        dungeonKind: kind,
        canRetry: false,
      });
      return reward;
    },
    [showToast]
  );

  const sweepAllDungeons = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const b = bonusesRef.current;
    const kinds: DungeonKind[] = ['gold', 'exp', 'raid'];
    const plan: Array<{ kind: DungeonKind; runs: number; reward: RewardBundle }> = [];

    for (const kind of kinds) {
      const clearedStage = cur.dungeonClears?.[kind] || 0;
      const tickets = cur.dungeonTickets[kind] || 0;
      if (clearedStage > 0 && tickets > 0) {
        const reward = computeDungeonClearRewards(
          kind,
          Math.max(cur.stage, clearedStage),
          b.totalGoldBonusPct,
          b.totalExpBonusPct,
          b.traitBonuses.dungeonRewardPct,
          tickets
        );
        plan.push({ kind, runs: tickets, reward });
      }
    }

    if (plan.length === 0) {
      vibrate([12, 30, 12]);
      showToast('소탕 가능한 클리어 던전 입장권이 없습니다.');
      return null;
    }

    const totalRuns = plan.reduce((s, p) => s + p.runs, 0);
    const merged = mergeRewardBundles(plan.map((p) => p.reward));

    setState((prev) => {
      const nextTickets = { ...prev.dungeonTickets };
      const granted: RewardBundle[] = [];
      let actualRuns = 0;
      for (const item of plan) {
        const avail = nextTickets[item.kind] || 0;
        if (avail >= item.runs && (prev.dungeonClears?.[item.kind] || 0) > 0) {
          nextTickets[item.kind] = avail - item.runs;
          actualRuns += item.runs;
          granted.push(item.reward);
        }
      }
      if (actualRuns <= 0) return prev;
      const { nextState } = applyRewardBundle(prev, mergeRewardBundles(granted));
      return {
        ...nextState,
        dungeonTickets: nextTickets,
        daily: {
          ...nextState.daily,
          counters: {
            ...nextState.daily.counters,
            dungeonClears: nextState.daily.counters.dungeonClears + actualRuns,
          },
        },
        stats: {
          ...nextState.stats,
          dungeonClears: nextState.stats.dungeonClears + actualRuns,
        },
      };
    });

    sound.playSummonFanfare(true, true);
    vibrate([20, 30, 45]);
    setLastResultModal({
      mode: 'DUNGEON_RAID',
      victory: true,
      title: `일일 던전 일괄 소탕 (${totalRuns}회)`,
      subtitle: plan.map((p) => `${DUNGEON_META[p.kind].title} ×${p.runs}`).join(' · '),
      rewards: merged,
      canRetry: false,
    });
    return merged;
  }, [showToast]);

  const enterTower = useCallback(() => {
    cancelTowerAutoClimbPending();
    sound.playClick();
    EventBus.emit(EVT.START_TOWER, { floor: stateRef.current.towerFloor });
  }, [cancelTowerAutoClimbPending]);

  const toggleTowerAutoClimb = useCallback(
    (force?: boolean) => {
      sound.playClick();
      const nextVal = force !== undefined ? force : !stateRef.current.towerAutoClimb;
      if (!nextVal) {
        cancelTowerAutoClimbPending();
      }
      setState((prev) => ({ ...prev, towerAutoClimb: nextVal }));
      showToast(
        nextVal
          ? '무한의 탑 연속 자동 등반 ON (승리 시 다음 층 자동 진입)'
          : '무한의 탑 연속 자동 등반 OFF'
      );
    },
    [cancelTowerAutoClimbPending, showToast]
  );

  const startPvP = useCallback(
    (rival: RankingEntry): boolean => {
      const cur = stateRef.current;
      const ticketsLeft = cur.pvpTickets?.left ?? 0;
      if (ticketsLeft <= 0) {
        vibrate([12, 30, 12]);
        showToast(
          `오늘 결투장 입장권을 모두 사용했습니다. (자정 ${PVP_DAILY_TICKETS}장 충전 · 1회 추가 충전 가능)`
        );
        return false;
      }
      sound.playClick();
      setState((prev) => {
        const prevLeft = prev.pvpTickets?.left ?? 0;
        if (prevLeft <= 0) return prev;
        return {
          ...prev,
          pvpTickets: {
            left: prevLeft - 1,
            refillsUsed: prev.pvpTickets?.refillsUsed ?? 0,
            lastResetDate: prev.pvpTickets?.lastResetDate || localTodayKey(),
          },
        };
      });
      EventBus.emit(EVT.START_PVP, { rival, rivalDeck: rival.deck_snapshot });
      return true;
    },
    [showToast]
  );

  const refillPvpTickets = useCallback((): boolean => {
    const cur = stateRef.current;
    const refillsUsed = cur.pvpTickets?.refillsUsed ?? 0;
    if (refillsUsed >= PVP_REFILL_DAILY_LIMIT) {
      vibrate([12, 30, 12]);
      showToast('오늘 결투장 입장권 추가 충전 횟수(1회)를 모두 사용했습니다.');
      return false;
    }
    if (cur.diamonds < PVP_REFILL_DIA_COST) {
      vibrate([12, 30, 12]);
      showToast(`특활비 ${PVP_REFILL_DIA_COST.toLocaleString()}이 부족합니다.`);
      return false;
    }
    sound.playCoin();
    vibrate(15);
    setState((prev) => {
      const used = prev.pvpTickets?.refillsUsed ?? 0;
      if (used >= PVP_REFILL_DAILY_LIMIT || prev.diamonds < PVP_REFILL_DIA_COST) return prev;
      return {
        ...prev,
        diamonds: prev.diamonds - PVP_REFILL_DIA_COST,
        pvpTickets: {
          left: (prev.pvpTickets?.left ?? 0) + PVP_REFILL_TICKETS,
          refillsUsed: used + 1,
          lastResetDate: prev.pvpTickets?.lastResetDate || localTodayKey(),
        },
      };
    });
    showToast(`결투장 입장권 +${PVP_REFILL_TICKETS} 충전 완료!`);
    return true;
  }, [showToast]);

  const abandonBattle = useCallback(() => {
    cancelTowerAutoClimbPending();
    sound.playClick();
    EventBus.emit(EVT.RETURN_IDLE, undefined);
  }, [cancelTowerAutoClimbPending]);

  // ==================== v1.5 Satire Gear / Toppings Actions ====================
  const equipGear = useCallback(
    (heroId: string, gearUid: string): boolean => {
      const cur = stateRef.current;
      if (!cur.ownedHeroes[heroId]) return false;
      const target = (cur.gearInventory || []).find((g) => g.uid === gearUid);
      if (!target) return false;
      sound.playUpgrade();
      setState((prev) => {
        const inv = prev.gearInventory || [];
        const found = inv.find((g) => g.uid === gearUid);
        if (!found) return prev;
        const nextInv = inv.map((g) => {
          if (g.uid === gearUid) {
            return { ...g, equippedHeroId: heroId };
          }
          if (g.equippedHeroId === heroId && g.slot === found.slot) {
            return { ...g, equippedHeroId: null };
          }
          return g;
        });
        return { ...prev, gearInventory: nextInv };
      });
      showToast(`${getGearItemName(target)} 장착 완료`);
      return true;
    },
    [showToast]
  );

  const unequipGear = useCallback((gearUid: string) => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      gearInventory: (prev.gearInventory || []).map((g) =>
        g.uid === gearUid ? { ...g, equippedHeroId: null } : g
      ),
    }));
  }, []);

  const autoEquipHeroGear = useCallback(
    (heroId: string): number => {
      const cur = stateRef.current;
      const def = CHARACTER_MAP[heroId];
      if (!def || !cur.ownedHeroes[heroId]) return 0;
      const variant: HeroVariant = cur.heroVariants[heroId] || cur.satireMode || 'ANTI';
      const role = resolveHeroCombatForm(def, variant).role;
      const picks = planAutoEquipGear(heroId, role, cur.gearInventory || []);
      if (picks.length === 0) {
        showToast('장착 가능한 여의도 장착품이 없습니다.');
        return 0;
      }
      const pickUids = new Set(picks.map((p) => p.uid));
      sound.playSummonFanfare(true, false);
      vibrate(15);
      setState((prev) => ({
        ...prev,
        gearInventory: (prev.gearInventory || []).map((g) => {
          if (pickUids.has(g.uid)) return { ...g, equippedHeroId: heroId };
          if (g.equippedHeroId === heroId) return { ...g, equippedHeroId: null };
          return g;
        }),
      }));
      showToast(`최적 장착품 ${picks.length}부위 일괄 장착 완료!`);
      return picks.length;
    },
    [showToast]
  );

  const enhanceGear = useCallback(
    (gearUid: string, times: 1 | 3 = 1): number => {
      const cur = stateRef.current;
      const item = (cur.gearInventory || []).find((g) => g.uid === gearUid);
      if (!item || item.level >= MAX_GEAR_LEVEL) return 0;

      let simLv = item.level;
      let totalCost = 0;
      let ups = 0;
      for (let i = 0; i < times && simLv < MAX_GEAR_LEVEL; i++) {
        const c = getGearEnhanceCost({ ...item, level: simLv });
        if (cur.gold < totalCost + c) break;
        totalCost += c;
        simLv += 1;
        ups += 1;
      }
      if (ups <= 0) {
        vibrate([12, 30, 12]);
        showToast('장착품 강화 세비가 부족합니다.');
        return 0;
      }

      sound.playUpgrade();
      if (simLv === 6 || simLv === 9 || simLv === 12) {
        vibrate([20, 30, 40]);
      } else {
        vibrate(10);
      }

      setState((prev) => {
        const inv = prev.gearInventory || [];
        const found = inv.find((g) => g.uid === gearUid);
        if (!found || found.level >= MAX_GEAR_LEVEL) return prev;
        let lv = found.level;
        let cost = 0;
        let count = 0;
        for (let i = 0; i < times && lv < MAX_GEAR_LEVEL; i++) {
          const c = getGearEnhanceCost({ ...found, level: lv });
          if (prev.gold < cost + c) break;
          cost += c;
          lv += 1;
          count += 1;
        }
        if (count <= 0) return prev;
        return {
          ...prev,
          gold: prev.gold - cost,
          gearInventory: inv.map((g) => (g.uid === gearUid ? { ...g, level: lv } : g)),
        };
      });
      return ups;
    },
    [showToast]
  );

  const craftGear = useCallback(
    (count: 1 | 5): GearItem[] | null => {
      const cur = stateRef.current;
      const cost = count === 5 ? GEAR_CRAFT_FIVE_DIA : GEAR_CRAFT_SINGLE_DIA;
      if (cur.diamonds < cost) {
        vibrate([12, 30, 12]);
        showToast(`특활비 ${cost.toLocaleString()}이 부족합니다.`);
        return null;
      }
      if ((cur.gearInventory || []).length + count > MAX_GEAR_INVENTORY) {
        showToast('장착품 보관함이 가득 찼습니다. 미착용 레어 장비를 분해해 주세요.');
        return null;
      }

      const crafted: GearItem[] = [];
      for (let i = 0; i < count; i++) {
        crafted.push(
          rollGearItem({
            stage: Math.max(1, cur.maxStage),
            minRarity: count === 5 && i === 0 ? 'EPIC' : undefined,
          })
        );
      }

      const hasHigh = crafted.some((g) => g.rarity === 'LEGEND' || g.rarity === 'MYTHIC');
      sound.playSummonFanfare(hasHigh, crafted.some((g) => g.rarity === 'MYTHIC'));
      vibrate(hasHigh ? [25, 35, 50] : 15);

      setState((prev) => {
        if (prev.diamonds < cost) return prev;
        const { nextState } = applyRewardBundle(prev, { gearItems: crafted });
        return {
          ...nextState,
          diamonds: nextState.diamonds - cost,
        };
      });

      showToast(
        count === 5
          ? `여의도 장착품 5종 제작 완료! (${crafted.filter((g) => g.rarity === 'LEGEND' || g.rarity === 'MYTHIC').length > 0 ? '전설+ 대박!' : '에픽+ 보장'})`
          : `[${getGearItemName(crafted[0])}] 제작 완료!`
      );
      return crafted;
    },
    [showToast]
  );

  const dismantleGear = useCallback(
    (gearUid: string): number => {
      const cur = stateRef.current;
      const target = (cur.gearInventory || []).find((g) => g.uid === gearUid);
      if (!target) return 0;
      if (target.equippedHeroId) {
        vibrate([12, 30, 12]);
        showToast('착용 중인 장착품은 해제 후 분해할 수 있습니다.');
        return 0;
      }
      const goldGain = getGearDismantleGold(target);
      sound.playCoin();
      setState((prev) => {
        const found = (prev.gearInventory || []).find((g) => g.uid === gearUid);
        if (!found || found.equippedHeroId) return prev;
        return {
          ...prev,
          gold: prev.gold + getGearDismantleGold(found),
          gearInventory: (prev.gearInventory || []).filter((g) => g.uid !== gearUid),
        };
      });
      showToast(`[${getGearItemName(target)}] 분해 완료 · 세비 +${goldGain.toLocaleString()}`);
      return goldGain;
    },
    [showToast]
  );

  const dismantleBulkGear = useCallback(
    (tier: 'RARE' | 'EPIC_ZERO'): { count: number; gold: number } => {
      const cur = stateRef.current;
      const targets = (cur.gearInventory || []).filter((g) => {
        if (g.equippedHeroId) return false;
        if (tier === 'RARE') return g.rarity === 'RARE';
        return g.rarity === 'RARE' || (g.rarity === 'EPIC' && (g.level || 0) === 0);
      });
      if (targets.length === 0) {
        showToast(
          tier === 'RARE'
            ? '분해 가능한 미착용 레어 장착품이 없습니다.'
            : '분해 가능한 미착용 레어·에픽(+0) 장착품이 없습니다.'
        );
        return { count: 0, gold: 0 };
      }
      const goldGain = targets.reduce((sum, g) => sum + getGearDismantleGold(g), 0);
      const uidSet = new Set(targets.map((g) => g.uid));
      sound.playCoin();
      setState((prev) => ({
        ...prev,
        gold: prev.gold + goldGain,
        gearInventory: (prev.gearInventory || []).filter((g) => !uidSet.has(g.uid)),
      }));
      showToast(
        `${tier === 'RARE' ? '미착용 레어' : '미착용 레어·에픽(+0)'} ${targets.length}개 분해 · 세비 +${goldGain.toLocaleString()}`
      );
      return { count: targets.length, gold: goldGain };
    },
    [showToast]
  );

  const dismantleRareGear = useCallback(
    (): { count: number; gold: number } => dismantleBulkGear('RARE'),
    [dismantleBulkGear]
  );

  // ==================== v1.5 Bonds & Living Plaza Actions (@town-ui contract) ====================
  const claimBond = useCallback(
    (bondId: string): RewardBundle | null => {
      const cur = stateRef.current;
      const bond = BOND_STORY_MAP[bondId];
      if (!bond) return null;
      if ((cur.claimedBonds || []).includes(bondId)) return null;
      if (!isBondUnlocked(bond, cur.ownedHeroes)) {
        showToast('필요한 정치인을 모두 수집하면 인연 스토리가 해금됩니다.');
        return null;
      }
      const reward: RewardBundle = {
        ...(bond.reward.dia ? { dia: bond.reward.dia } : {}),
        ...(bond.reward.dice ? { dice: bond.reward.dice } : {}),
      };
      setState((prev) => {
        if ((prev.claimedBonds || []).includes(bondId)) return prev;
        if (!isBondUnlocked(bond, prev.ownedHeroes)) return prev;
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          claimedBonds: [...(nextState.claimedBonds || []), bondId],
        };
      });
      sound.playSummonFanfare(true, false);
      vibrate([20, 30, 45]);
      showToast(`인연 「${bond.title}」 달성! ${formatRewardSummary(reward)}`);
      return reward;
    },
    [showToast]
  );

  const tapTownHero = useCallback((heroId: string) => {
    const cur = stateRef.current;
    const used = cur.daily.townTaps || 0;
    if (used >= TOWN_TAP_DAILY_CAP) {
      sound.playClick();
      return { ok: false, gold: 0, exp: 0, remaining: 0, capped: true };
    }
    if (!cur.ownedHeroes[heroId] && !CHARACTER_MAP[heroId]) {
      return {
        ok: false,
        gold: 0,
        exp: 0,
        remaining: Math.max(0, TOWN_TAP_DAILY_CAP - used),
        capped: false,
      };
    }
    const stageStats = getStageEnemyStats(Math.max(1, cur.maxStage));
    const goldGain = Math.max(50, Math.floor(stageStats.goldReward * 3.5));
    const expGain = Math.max(30, Math.floor(stageStats.expReward * 3.5));
    const nextUsed = used + 1;
    sound.playCoin();
    voice.playPlazaGreeting(heroId);
    vibrate(8);
    setState((prev) => {
      const prevUsed = prev.daily.townTaps || 0;
      if (prevUsed >= TOWN_TAP_DAILY_CAP) return prev;
      return {
        ...prev,
        gold: prev.gold + goldGain,
        exp: prev.exp + expGain,
        daily: {
          ...prev.daily,
          townTaps: prevUsed + 1,
        },
      };
    });
    return {
      ok: true,
      gold: goldGain,
      exp: expGain,
      remaining: Math.max(0, TOWN_TAP_DAILY_CAP - nextUsed),
      capped: nextUsed >= TOWN_TAP_DAILY_CAP,
    };
  }, []);

  // ==================== v1.6 Yeouido Plaza Town Management & FTUE Actions ====================
  const harvestTownBuilding = useCallback(
    (buildingId: TownBuildingId): RewardBundle | null => {
      const cur = stateRef.current;
      const now = Date.now();
      const town = normalizeTownState(cur.town, now);
      const pending = computeBuildingPendingHarvest(
        town,
        buildingId,
        cur.maxStage,
        cur.ownedHeroes,
        now,
        true
      );
      if (!pending.ready) {
        showToast(`${TOWN_BUILDING_MAP[buildingId].shortName}: 아직 생산 중입니다.`);
        return null;
      }
      setState((prev) => {
        const t = normalizeTownState(prev.town, now);
        const sp = normalizeSeasonPass(prev.seasonPass);
        const { nextState } = applyRewardBundle(prev, pending.reward);
        return {
          ...nextState,
          seasonPass: { ...sp, xp: sp.xp + 15 },
          town: {
            ...t,
            buildings: {
              ...t.buildings,
              [buildingId]: {
                ...t.buildings[buildingId],
                lastHarvestAt: now,
              },
            },
          },
        };
      });
      sound.playCoin();
      voice.playHarvest();
      vibrate(14);
      showToast(`${TOWN_BUILDING_MAP[buildingId].shortName} 수확: ${formatRewardSummary(pending.reward)}`);
      return pending.reward;
    },
    [showToast]
  );

  const harvestAllTown = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const now = Date.now();
    const town = normalizeTownState(cur.town, now);
    const bundles: RewardBundle[] = [];
    const harvestedIds: TownBuildingId[] = [];
    for (const def of TOWN_BUILDINGS) {
      const p = computeBuildingPendingHarvest(town, def.id, cur.maxStage, cur.ownedHeroes, now, true);
      if (p.ready) {
        bundles.push(p.reward);
        harvestedIds.push(def.id);
      }
    }
    if (bundles.length === 0) {
      showToast('수확할 수 있는 건물이 아직 없습니다.');
      return null;
    }
    const merged = mergeRewardBundles(bundles);
    setState((prev) => {
      const t = normalizeTownState(prev.town, now);
      const sp = normalizeSeasonPass(prev.seasonPass);
      const nextBuildings = { ...t.buildings };
      for (const bid of harvestedIds) {
        nextBuildings[bid] = { ...nextBuildings[bid], lastHarvestAt: now };
      }
      const { nextState } = applyRewardBundle(prev, merged);
      return {
        ...nextState,
        seasonPass: { ...sp, xp: sp.xp + 25 },
        town: { ...t, buildings: nextBuildings },
      };
    });
    sound.playSummonFanfare(true, false);
    voice.playHarvest();
    vibrate([15, 25, 35]);
    showToast(`여의도 광장 ${harvestedIds.length}개 건물 일괄 수확! ${formatRewardSummary(merged)}`);
    return merged;
  }, [showToast]);

  const upgradeTownBuilding = useCallback(
    (buildingId: TownBuildingId): boolean => {
      const cur = stateRef.current;
      const now = Date.now();
      const town = normalizeTownState(cur.town, now);
      const st = town.buildings[buildingId];
      if (st.level >= TOWN_BUILDING_MAX_LEVEL) {
        showToast('이미 최대 레벨(Lv.10)입니다.');
        return false;
      }
      const cost = getTownBuildingUpgradeCost(buildingId, st.level);
      if (cur.gold < cost) {
        showToast(`세비가 부족합니다. (필요: ${cost.toLocaleString()})`);
        return false;
      }
      setState((prev) => {
        const t = normalizeTownState(prev.town, now);
        const curLv = t.buildings[buildingId].level;
        const c = getTownBuildingUpgradeCost(buildingId, curLv);
        if (curLv >= TOWN_BUILDING_MAX_LEVEL || prev.gold < c) return prev;
        return {
          ...prev,
          gold: prev.gold - c,
          town: {
            ...t,
            buildings: {
              ...t.buildings,
              [buildingId]: {
                ...t.buildings[buildingId],
                level: curLv + 1,
              },
            },
          },
        };
      });
      sound.playUpgrade();
      vibrate(12);
      showToast(`${TOWN_BUILDING_MAP[buildingId].shortName} Lv.${st.level + 1} 증축 완료!`);
      return true;
    },
    [showToast]
  );

  const assignTownWorker = useCallback(
    (buildingId: TownBuildingId, heroId: string | null) => {
      const now = Date.now();
      setState((prev) => {
        const t = normalizeTownState(prev.town, now);
        const nextBuildings = { ...t.buildings };
        // Ensure a hero is assigned to at most one building at a time
        if (heroId) {
          for (const def of TOWN_BUILDINGS) {
            if (nextBuildings[def.id].workerHeroId === heroId) {
              nextBuildings[def.id] = { ...nextBuildings[def.id], workerHeroId: null };
            }
          }
        }
        nextBuildings[buildingId] = {
          ...nextBuildings[buildingId],
          workerHeroId: heroId && prev.ownedHeroes[heroId] ? heroId : null,
        };
        return {
          ...prev,
          town: { ...t, buildings: nextBuildings },
        };
      });
      sound.playClick();
      if (heroId) {
        voice.playPlazaGreeting(heroId);
        const name = CHARACTER_MAP[heroId]?.name || heroId;
        showToast(`${name} → ${TOWN_BUILDING_MAP[buildingId].shortName} 배치 완료!`);
      } else {
        showToast(`${TOWN_BUILDING_MAP[buildingId].shortName} 담당 영웅 해제`);
      }
    },
    [showToast]
  );

  const buyTownDeco = useCallback(
    (decoId: TownDecoId): boolean => {
      const cur = stateRef.current;
      const def = TOWN_DECO_MAP[decoId];
      if (!def) return false;
      const now = Date.now();
      const town = normalizeTownState(cur.town, now);
      if (town.ownedDecos.includes(decoId)) {
        showToast('이미 보유 중인 광장 꾸미기입니다.');
        return false;
      }
      if (cur.diamonds < def.costDia) {
        showToast(`특활비가 부족합니다. (필요: ${def.costDia.toLocaleString()})`);
        return false;
      }
      setState((prev) => {
        const t = normalizeTownState(prev.town, now);
        if (t.ownedDecos.includes(decoId) || prev.diamonds < def.costDia) return prev;
        return {
          ...prev,
          diamonds: prev.diamonds - def.costDia,
          town: {
            ...t,
            ownedDecos: [...t.ownedDecos, decoId],
            placedDecos: [...t.placedDecos, decoId],
          },
        };
      });
      sound.playSummonFanfare(true, false);
      voice.playUnlock();
      vibrate([15, 30, 40]);
      showToast(`「${def.name}」 설치 완료! (${def.bonusLabel})`);
      return true;
    },
    [showToast]
  );

  const togglePlaceTownDeco = useCallback((decoId: TownDecoId) => {
    const now = Date.now();
    setState((prev) => {
      const t = normalizeTownState(prev.town, now);
      if (!t.ownedDecos.includes(decoId)) return prev;
      const isPlaced = t.placedDecos.includes(decoId);
      return {
        ...prev,
        town: {
          ...t,
          placedDecos: isPlaced
            ? t.placedDecos.filter((id) => id !== decoId)
            : [...t.placedDecos, decoId],
        },
      };
    });
    sound.playClick();
  }, []);

  const skipFtue = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ftueSkipped: true,
      ftueCompleted: true,
    }));
    sound.playClick();
    showToast('튜토리얼을 건너뛰고 모든 메뉴를 즉시 개방했습니다.');
  }, [showToast]);

  // ==================== v1.7 30-Day Monthly Season Pass & Friend Party Co-op Actions ====================
  const unlockGoldenSeasonPass = useCallback((): boolean => {
    const cur = stateRef.current;
    const sp = normalizeSeasonPass(cur.seasonPass);
    if (sp.goldenUnlocked) {
      showToast('이미 이번 달 골든 본회의 패스를 보유 중입니다.');
      return false;
    }
    if ((cur.cashWon || 0) < SEASON_PASS_GOLDEN_PRICE_WON) {
      showToast(`후원금 캐시가 부족합니다. (필요: ₩${SEASON_PASS_GOLDEN_PRICE_WON.toLocaleString()})`);
      return false;
    }
    setState((prev) => {
      const nextSp = normalizeSeasonPass(prev.seasonPass);
      if (nextSp.goldenUnlocked || (prev.cashWon || 0) < SEASON_PASS_GOLDEN_PRICE_WON) return prev;
      return {
        ...prev,
        cashWon: (prev.cashWon || 0) - SEASON_PASS_GOLDEN_PRICE_WON,
        seasonPass: { ...nextSp, goldenUnlocked: true, xp: nextSp.xp + 200 },
      };
    });
    sound.playSummonFanfare(true, true);
    voice.playUnlock();
    vibrate([25, 35, 50]);
    showToast('골든 본회의 시즌 패스 해금! (+1티어 보너스 XP 지급)');
    return true;
  }, [showToast]);

  const claimSeasonPassTier = useCallback(
    (tier: number, track: 'FREE' | 'GOLDEN'): RewardBundle | null => {
      const cur = stateRef.current;
      const sp = normalizeSeasonPass(cur.seasonPass);
      const unlockedTier = getSeasonPassTier(sp.xp);
      if (tier < 1 || tier > unlockedTier) return null;
      if (track === 'GOLDEN' && !sp.goldenUnlocked) {
        showToast('골든 본회의 패스를 먼저 해금하세요.');
        return null;
      }
      const already =
        track === 'FREE' ? sp.claimedFree.includes(tier) : sp.claimedGolden.includes(tier);
      if (already) return null;

      const def = SEASON_PASS_TIERS[tier - 1];
      if (!def) return null;
      const reward =
        track === 'FREE' ? def.buildFreeReward(cur.maxStage) : def.buildGoldenReward(cur.maxStage);

      setState((prev) => {
        const curSp = normalizeSeasonPass(prev.seasonPass);
        const list = track === 'FREE' ? curSp.claimedFree : curSp.claimedGolden;
        if (list.includes(tier)) return prev;
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          seasonPass: {
            ...curSp,
            claimedFree: track === 'FREE' ? [...curSp.claimedFree, tier] : curSp.claimedFree,
            claimedGolden: track === 'GOLDEN' ? [...curSp.claimedGolden, tier] : curSp.claimedGolden,
          },
        };
      });

      sound.playSummonFanfare(Boolean(def.isMilestone), tier === 30);
      vibrate(def.isMilestone ? [20, 30, 45] : 12);
      showToast(`시즌 패스 ${tier}티어(${track === 'FREE' ? '일반' : '골든'}) 수령: ${formatRewardSummary(reward)}`);
      return reward;
    },
    [showToast]
  );

  const claimAllSeasonPass = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const sp = normalizeSeasonPass(cur.seasonPass);
    const unlockedTier = getSeasonPassTier(sp.xp);
    const bundles: RewardBundle[] = [];
    const addFree: number[] = [];
    const addGolden: number[] = [];

    for (let t = 1; t <= unlockedTier; t++) {
      const def = SEASON_PASS_TIERS[t - 1];
      if (!def) continue;
      if (!sp.claimedFree.includes(t)) {
        bundles.push(def.buildFreeReward(cur.maxStage));
        addFree.push(t);
      }
      if (sp.goldenUnlocked && !sp.claimedGolden.includes(t)) {
        bundles.push(def.buildGoldenReward(cur.maxStage));
        addGolden.push(t);
      }
    }
    if (bundles.length === 0) {
      showToast('수령할 수 있는 시즌 패스 보상이 없습니다.');
      return null;
    }
    const merged = mergeRewardBundles(bundles);
    setState((prev) => {
      const curSp = normalizeSeasonPass(prev.seasonPass);
      const { nextState } = applyRewardBundle(prev, merged);
      return {
        ...nextState,
        seasonPass: {
          ...curSp,
          claimedFree: Array.from(new Set([...curSp.claimedFree, ...addFree])),
          claimedGolden: Array.from(new Set([...curSp.claimedGolden, ...addGolden])),
        },
      };
    });
    sound.playSummonFanfare(true, addFree.includes(30) || addGolden.includes(30));
    voice.playHarvest();
    vibrate([20, 30, 45]);
    showToast(`시즌 패스 ${bundles.length}개 일괄 수령: ${formatRewardSummary(merged)}`);
    return merged;
  }, [showToast]);

  const claimPartyCoopMilestone = useCallback(
    (tier: number): RewardBundle | null => {
      const cur = stateRef.current;
      const coop = normalizePartyCoop(cur.partyCoop);
      const evalRes = evaluatePartyCoop(
        rankings,
        {
          nickname: cur.nickname,
          maxStage: cur.maxStage,
          combatPower: bonusesRef.current.combatPower,
          wbBest: cur.worldBoss.bestDamage,
        },
        coop
      );
      const entry = evalRes.tiers.find((t) => t.def.tier === tier);
      if (!entry || !entry.unlocked || entry.claimed) return null;

      const def = PARTY_COOP_MILESTONES.find((m) => m.tier === tier);
      if (!def) return null;
      const reward = def.buildReward(cur.maxStage);

      setState((prev) => {
        const c = normalizePartyCoop(prev.partyCoop);
        if (c.claimedTiers.includes(tier)) return prev;
        const sp = normalizeSeasonPass(prev.seasonPass);
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          partyCoop: { ...c, claimedTiers: [...c.claimedTiers, tier] },
          seasonPass: { ...sp, xp: sp.xp + 60 },
        };
      });

      sound.playSummonFanfare(true, tier >= 4);
      voice.playVictory();
      vibrate([20, 30, 50]);
      showToast(`친구 정당 협동 ${tier}단계 보상 수령! ${formatRewardSummary(reward)}`);
      return reward;
    },
    [rankings, showToast]
  );

  // ==================== v1.0 Potential Actions (§2.1) ====================
  const rerollPotential = useCallback(
    (heroId: string) => {
      const cur = stateRef.current;
      if (cur.maxStage < POTENTIAL_UNLOCK_STAGE) {
        return { ok: false, error: `스테이지 ${POTENTIAL_UNLOCK_STAGE} 돌파 시 해금됩니다.` };
      }
      const hero = cur.ownedHeroes[heroId];
      const heroRarity = CHARACTER_MAP[heroId]?.rarity;
      if (!hero) return { ok: false, error: '미보유 영웅입니다.' };
      if (unlockedLineCount(hero.stars, heroRarity) === 0) {
        return { ok: false, error: '★1 승급 후 잠재력을 열 수 있습니다.' };
      }
      const curPot = normalizePotential(hero.potential ?? cur.heroPotentials[heroId]);
      if (curPot.pending) {
        return { ok: false, error: '먼저 이전 리롤 결과를 유지 또는 변경하세요.' };
      }
      const cost = rerollCost(curPot.lines);
      if (cur.pollDice < cost) {
        vibrate([12, 30, 12]);
        showToast('여론조사 주사위가 부족합니다.');
        return { ok: false, error: '주사위 부족' };
      }

      const rolled = rollPotential(curPot, hero.stars, cur.dicePity, Math.random, heroRarity);
      const nextPot: HeroPotential = {
        lines: curPot.lines,
        pending: rolled.pending,
      };

      setState((prev) => {
        const h = prev.ownedHeroes[heroId];
        if (!h || prev.pollDice < cost) return prev;
        return {
          ...prev,
          pollDice: prev.pollDice - cost,
          dicePity: rolled.nextPity,
          ownedHeroes: {
            ...prev.ownedHeroes,
            [heroId]: { ...h, potential: nextPot },
          },
          heroPotentials: {
            ...prev.heroPotentials,
            [heroId]: nextPot,
          },
          daily: {
            ...prev.daily,
            counters: {
              ...prev.daily.counters,
              rerolls: prev.daily.counters.rerolls + 1,
            },
          },
          stats: {
            ...prev.stats,
            rerolls: prev.stats.rerolls + 1,
          },
        };
      });

      if (rolled.hitSss) {
        sound.playSummonFanfare(true, true);
        vibrate([30, 40, 60]);
      } else if (rolled.hitSOrAbove) {
        sound.playSummonFanfare(true, false);
        vibrate(20);
      } else {
        sound.playClick();
        vibrate(8);
      }

      return {
        ok: true,
        hitSss: rolled.hitSss,
        hitSOrAbove: rolled.hitSOrAbove,
      };
    },
    [showToast]
  );

  const confirmPotential = useCallback((heroId: string, accept: boolean) => {
    sound.playClick();
    setState((prev) => {
      const hero = prev.ownedHeroes[heroId];
      if (!hero) return prev;
      const curPot = normalizePotential(hero.potential ?? prev.heroPotentials[heroId]);
      if (!curPot.pending) return prev;
      const nextPot: HeroPotential = {
        lines: accept ? curPot.pending : curPot.lines,
      };
      return {
        ...prev,
        ownedHeroes: {
          ...prev.ownedHeroes,
          [heroId]: { ...hero, potential: nextPot },
        },
        heroPotentials: {
          ...prev.heroPotentials,
          [heroId]: nextPot,
        },
      };
    });
  }, []);

  const togglePotentialLock = useCallback(
    (heroId: string, lineIdx: 0 | 1 | 2): boolean => {
      const cur = stateRef.current;
      const hero = cur.ownedHeroes[heroId];
      const heroRarity = CHARACTER_MAP[heroId]?.rarity;
      if (!hero) return false;
      const curPot = normalizePotential(hero.potential ?? cur.heroPotentials[heroId]);
      if (curPot.pending) {
        showToast('결과 선택을 먼저 완료하세요.');
        return false;
      }
      if (!canLockLine(curPot.lines, lineIdx, hero.stars, heroRarity)) {
        vibrate([12, 30, 12]);
        showToast('최소 1줄은 잠금 해제 상태여야 합니다.');
        return false;
      }

      sound.playClick();
      setState((prev) => {
        const h = prev.ownedHeroes[heroId];
        if (!h) return prev;
        const p = normalizePotential(h.potential ?? prev.heroPotentials[heroId]);
        if (p.pending || !canLockLine(p.lines, lineIdx, h.stars, heroRarity)) return prev;
        const nextLines = p.lines.map((line, i) =>
          i === lineIdx && line ? { ...line, locked: !line.locked } : line
        );
        const nextPot: HeroPotential = { lines: nextLines };
        return {
          ...prev,
          ownedHeroes: {
            ...prev.ownedHeroes,
            [heroId]: { ...h, potential: nextPot },
          },
          heroPotentials: {
            ...prev.heroPotentials,
            [heroId]: nextPot,
          },
        };
      });
      return true;
    },
    [showToast]
  );

  const buyDiceWithDia = useCallback(
    (count: number): boolean => {
      const cur = stateRef.current;
      const remaining = Math.max(0, DICE_DAILY_BUY_LIMIT - cur.daily.diceBought);
      const buyN = Math.min(Math.max(1, Math.floor(count)), remaining);
      if (buyN <= 0) {
        vibrate([12, 30, 12]);
        showToast(`오늘 주사위 환전 한도(${DICE_DAILY_BUY_LIMIT}개)에 도달했습니다.`);
        return false;
      }
      const cost = buyN * DICE_DIA_PRICE;
      if (cur.diamonds < cost) {
        vibrate([12, 30, 12]);
        showToast('특활비가 부족합니다.');
        return false;
      }
      sound.playCoin();
      setState((prev) => {
        const rem = Math.max(0, DICE_DAILY_BUY_LIMIT - prev.daily.diceBought);
        const n = Math.min(buyN, rem);
        const c = n * DICE_DIA_PRICE;
        if (n <= 0 || prev.diamonds < c) return prev;
        return {
          ...prev,
          diamonds: prev.diamonds - c,
          pollDice: prev.pollDice + n,
          daily: {
            ...prev.daily,
            diceBought: prev.daily.diceBought + n,
          },
        };
      });
      showToast(`여론조사 주사위 +${buyN} 환전 완료`);
      return true;
    },
    [showToast]
  );

  // ==================== v1.0 / v2.1 Trait Actions (§2.2, Bulk +10/MAX) ====================
  const levelTrait = useCallback((nodeId: string, count = 1): boolean => {
    const cur = stateRef.current;
    const check = canLevelTrait(cur, nodeId);
    if (!check.ok) return false;

    const reqCount = Math.max(1, Math.floor(count));
    setState((prev) => {
      if (!canLevelTrait(prev, nodeId).ok) return prev;
      const node = TRAIT_NODE_MAP[nodeId];
      if (!node) return prev;
      const curLv = prev.traits[nodeId] || 0;
      const avail = availablePartyPoints(prev.partyPointsEarned, prev.traits);
      const buyLv = Math.max(
        0,
        Math.min(reqCount, node.maxLv - curLv, Math.floor(avail / node.costPerLv))
      );
      if (buyLv <= 0) return prev;

      const today = localTodayKey();
      const grantTicketNow =
        nodeId === 'fund_cap' && prev.dungeonTickets.fundCapBonusDate !== today;
      return {
        ...prev,
        traits: {
          ...prev.traits,
          [nodeId]: curLv + buyLv,
        },
        ...(grantTicketNow
          ? {
              dungeonTickets: {
                ...prev.dungeonTickets,
                gold: (prev.dungeonTickets.gold || 0) + 1,
                exp: (prev.dungeonTickets.exp || 0) + 1,
                raid: (prev.dungeonTickets.raid || 0) + 1,
                fundCapBonusDate: today,
              },
            }
          : {}),
      };
    });
    sound.playUpgrade();
    vibrate(8);
    return true;
  }, []);

  const resetTraits = useCallback((): boolean => {
    const cur = stateRef.current;
    if (traitSpent(cur.traits) === 0) return false;
    const isFree = cur.traitResetsUsed === 0;
    if (!isFree && cur.diamonds < TRAIT_RESET_DIA_COST) {
      vibrate([12, 30, 12]);
      showToast(`초기화 비용(특활비 ${TRAIT_RESET_DIA_COST.toLocaleString()})이 부족합니다.`);
      return false;
    }

    setState((prev) => {
      if (traitSpent(prev.traits) === 0) return prev;
      const free = prev.traitResetsUsed === 0;
      if (!free && prev.diamonds < TRAIT_RESET_DIA_COST) return prev;
      return {
        ...prev,
        diamonds: free ? prev.diamonds : prev.diamonds - TRAIT_RESET_DIA_COST,
        traits: {},
        traitResetsUsed: prev.traitResetsUsed + 1,
      };
    });
    sound.playClick();
    showToast('당헌·당규 특성이 초기화되었습니다.');
    return true;
  }, [showToast]);

  // ==================== v1.0 Expedition Actions (§2.3) ====================
  const startExpedition = useCallback(
    (slotIndex: 0 | 1 | 2, regionId: string, heroIds: string[]): boolean => {
      const cur = stateRef.current;
      if (!isExpeditionSlotUnlocked(slotIndex, cur)) {
        showToast('아직 해금되지 않은 파견 슬롯입니다.');
        return false;
      }
      const slot = cur.expeditions[slotIndex];
      if (!slot || slot.regionId !== null) {
        showToast('이미 파견이 진행 중인 슬롯입니다.');
        return false;
      }
      const region = EXPEDITION_REGION_MAP[regionId];
      if (!region) return false;

      const uniqueIds = Array.from(new Set(heroIds));
      if (uniqueIds.length < region.minHeroes || uniqueIds.length > 3) {
        showToast(`최소 ${region.minHeroes}명 ~ 최대 3명을 선택하세요.`);
        return false;
      }

      const dispatched = getDispatchedHeroIds(cur.expeditions);
      for (const id of uniqueIds) {
        if (!cur.ownedHeroes[id]) return false;
        if (cur.deck.includes(id)) {
          showToast('출전 덱에 편성된 영웅은 파견할 수 없습니다.');
          return false;
        }
        if (dispatched.has(id)) {
          showToast('이미 다른 지역에 파견된 영웅입니다.');
          return false;
        }
      }

      const now = Date.now();
      const { reward } = computeExpeditionSnapshot(
        regionId,
        uniqueIds,
        cur.ownedHeroes,
        cur.maxStage
      );

      setState((prev) => {
        const nextSlots = prev.expeditions.map((s) =>
          s.index === slotIndex
            ? {
                index: slotIndex,
                regionId,
                heroIds: uniqueIds,
                startedAt: now,
                endsAt: now + region.durationMin * 60_000,
                rewardSnapshot: reward,
              }
            : s
        );
        return { ...prev, expeditions: nextSlots };
      });

      sound.playUpgrade();
      showToast(`${region.name} 파견 출발`);
      return true;
    },
    [showToast]
  );

  const claimExpedition = useCallback(
    (slotIndex: 0 | 1 | 2): RewardBundle | null => {
      const cur = stateRef.current;
      const now = Date.now();
      const slot = cur.expeditions[slotIndex];
      if (!slot || !isExpeditionComplete(slot, now)) return null;

      const reward = resolveExpeditionClaimReward(slot, cur.ownedHeroes);

      setState((prev) => {
        const s = prev.expeditions[slotIndex];
        if (!s || !isExpeditionComplete(s, now)) return prev;
        const { nextState } = applyRewardBundle(prev, reward);
        const nextSlots = nextState.expeditions.map((item) =>
          item.index === slotIndex
            ? {
                index: slotIndex,
                regionId: null,
                heroIds: [],
                startedAt: 0,
                endsAt: 0,
              }
            : item
        );
        return {
          ...nextState,
          expeditions: nextSlots,
          daily: {
            ...nextState.daily,
            counters: {
              ...nextState.daily.counters,
              expeditionClaims: nextState.daily.counters.expeditionClaims + 1,
            },
          },
          stats: {
            ...nextState.stats,
            expeditionClaims: nextState.stats.expeditionClaims + 1,
          },
        };
      });

      sound.playCoin();
      vibrate(15);
      const summary = formatRewardSummary(reward);
      if (summary) showToast(`파견 수령: ${summary}`);
      return reward;
    },
    [showToast]
  );

  const claimAllExpeditions = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const now = Date.now();
    const doneSlots = cur.expeditions.filter((s) => isExpeditionComplete(s, now));
    if (doneSlots.length === 0) return null;

    const bundles = doneSlots.map((slot) =>
      resolveExpeditionClaimReward(slot, cur.ownedHeroes)
    );
    const merged = mergeRewardBundles(bundles);
    const doneIndexes = new Set(doneSlots.map((s) => s.index));

    setState((prev) => {
      const { nextState } = applyRewardBundle(prev, merged);
      const nextSlots = nextState.expeditions.map((item) =>
        doneIndexes.has(item.index)
          ? {
              index: item.index,
              regionId: null,
              heroIds: [],
              startedAt: 0,
              endsAt: 0,
            }
          : item
      );
      return {
        ...nextState,
        expeditions: nextSlots,
        daily: {
          ...nextState.daily,
          counters: {
            ...nextState.daily.counters,
            expeditionClaims: nextState.daily.counters.expeditionClaims + doneSlots.length,
          },
        },
        stats: {
          ...nextState.stats,
          expeditionClaims: nextState.stats.expeditionClaims + doneSlots.length,
        },
      };
    });

    sound.playCoin();
    vibrate(20);
    const summary = formatRewardSummary(merged);
    if (summary) showToast(`파견 전체 수령: ${summary}`);
    return merged;
  }, [showToast]);

  const instantExpedition = useCallback(
    (slotIndex: 0 | 1 | 2): boolean => {
      const cur = stateRef.current;
      const now = Date.now();
      const slot = cur.expeditions[slotIndex];
      if (!slot || !slot.regionId || now >= slot.endsAt) return false;
      if (cur.daily.instantExpeditions >= EXPEDITION_INSTANT_DAILY_LIMIT) {
        vibrate([12, 30, 12]);
        showToast(`오늘 즉시 완료 한도(${EXPEDITION_INSTANT_DAILY_LIMIT}회)를 모두 사용했습니다.`);
        return false;
      }
      const cost = getInstantExpeditionCost(slot, now);
      if (cur.diamonds < cost) {
        vibrate([12, 30, 12]);
        showToast('특활비가 부족합니다.');
        return false;
      }

      setState((prev) => {
        const s = prev.expeditions[slotIndex];
        if (!s || !s.regionId || now >= s.endsAt) return prev;
        if (prev.daily.instantExpeditions >= EXPEDITION_INSTANT_DAILY_LIMIT) return prev;
        const c = getInstantExpeditionCost(s, now);
        if (prev.diamonds < c) return prev;
        const nextSlots = prev.expeditions.map((item) =>
          item.index === slotIndex ? { ...item, endsAt: now } : item
        );
        return {
          ...prev,
          diamonds: prev.diamonds - c,
          expeditions: nextSlots,
          daily: {
            ...prev.daily,
            instantExpeditions: prev.daily.instantExpeditions + 1,
          },
        };
      });

      sound.playUpgrade();
      showToast('파견 즉시 완료! 보상을 수령하세요.');
      return true;
    },
    [showToast]
  );

  // ==================== v1.0 Dish Actions (§2.4) ====================
  const cookDish = useCallback(
    (recipeId: string, replaceOldest = false) => {
      const cur = stateRef.current;
      if (cur.maxStage < DISH_UNLOCK_STAGE) {
        return { ok: false, error: `스테이지 ${DISH_UNLOCK_STAGE} 돌파 시 해금됩니다.` };
      }
      const recipe = DISH_RECIPE_MAP[recipeId];
      if (!recipe) return { ok: false, error: '존재하지 않는 레시피입니다.' };
      if (!canAffordDish(cur.ingredients, recipeId)) {
        vibrate([12, 30, 12]);
        showToast('회식 재료가 부족합니다.');
        return { ok: false, error: '재료 부족' };
      }

      const now = Date.now();
      const res = computeCookResult(cur.activeBuffs, recipeId, now, replaceOldest);
      if (res.needsConfirmReplace) {
        return {
          ok: false,
          needsConfirmReplace: true,
          replacedRecipeId: res.replacedRecipeId,
        };
      }
      if (!res.ok || !res.nextBuffs) return { ok: false, error: '회식 실패' };

      const nextBuffs = res.nextBuffs;
      setState((prev) => {
        if (!canAffordDish(prev.ingredients, recipeId)) return prev;
        return {
          ...prev,
          ingredients: deductDishIngredients(prev.ingredients, recipeId),
          activeBuffs: nextBuffs,
          daily: {
            ...prev.daily,
            counters: {
              ...prev.daily.counters,
              dishes: prev.daily.counters.dishes + 1,
            },
          },
          stats: {
            ...prev.stats,
            dishes: prev.stats.dishes + 1,
          },
        };
      });

      sound.playSkill('BUFF');
      vibrate([15, 25, 15]);
      showToast(`${recipe.name} 회식 시작`);
      return { ok: true };
    },
    [showToast]
  );

  // ==================== v1.0 World Boss Actions (§2.5) ====================
  const enterWorldBoss = useCallback(
    (buyExtra = false): boolean => {
      const cur = stateRef.current;
      if (cur.maxStage < WORLD_BOSS_UNLOCK_STAGE) {
        showToast(`스테이지 ${WORLD_BOSS_UNLOCK_STAGE} 돌파 시 월드보스가 해금됩니다.`);
        return false;
      }

      if (cur.worldBoss.attemptsLeft > 0) {
        setState((prev) => {
          if (prev.worldBoss.attemptsLeft <= 0) return prev;
          return {
            ...prev,
            worldBoss: {
              ...prev.worldBoss,
              attemptsLeft: prev.worldBoss.attemptsLeft - 1,
            },
          };
        });
        sound.playBossSiren();
        EventBus.emit(EVT.START_WORLD_BOSS, undefined);
        return true;
      }

      if (buyExtra) {
        if (cur.worldBoss.extraBought >= WORLD_BOSS_EXTRA_DAILY_LIMIT) {
          showToast('오늘 추가 도전 횟수를 모두 사용했습니다.');
          return false;
        }
        if (cur.diamonds < WORLD_BOSS_EXTRA_DIA_COST) {
          showToast(`특활비 ${WORLD_BOSS_EXTRA_DIA_COST.toLocaleString()}이 부족합니다.`);
          return false;
        }
        setState((prev) => {
          if (
            prev.worldBoss.extraBought >= WORLD_BOSS_EXTRA_DAILY_LIMIT ||
            prev.diamonds < WORLD_BOSS_EXTRA_DIA_COST
          ) {
            return prev;
          }
          return {
            ...prev,
            diamonds: prev.diamonds - WORLD_BOSS_EXTRA_DIA_COST,
            worldBoss: {
              ...prev.worldBoss,
              extraBought: prev.worldBoss.extraBought + 1,
            },
          };
        });
        sound.playBossSiren();
        EventBus.emit(EVT.START_WORLD_BOSS, undefined);
        return true;
      }

      showToast('오늘 무료 월드보스 도전 횟수를 모두 사용했습니다.');
      return false;
    },
    [showToast]
  );

  // ==================== v1.0 Mission / Attendance / Achievement / Title (§2.6) ====================
  const claimMission = useCallback(
    (missionId: string): RewardBundle | null => {
      const cur = stateRef.current;
      if (missionId === 'd_all') {
        if (!canClaimDailyAllClear(cur)) return null;
        setState((prev) => {
          if (!canClaimDailyAllClear(prev)) return prev;
          const sp = normalizeSeasonPass(prev.seasonPass);
          const { nextState } = applyRewardBundle(prev, DAILY_ALL_CLEAR_REWARD);
          return {
            ...nextState,
            seasonPass: { ...sp, xp: sp.xp + 80 },
            daily: { ...nextState.daily, allClearClaimed: true },
          };
        });
        sound.playSummonFanfare(true, false);
        vibrate([20, 30, 40]);
        showToast(`일일 올클리어: ${formatRewardSummary(DAILY_ALL_CLEAR_REWARD)}`);
        return DAILY_ALL_CLEAR_REWARD;
      }

      if (!isDailyMissionClaimable(cur, missionId)) return null;
      const def = DAILY_MISSIONS.find((m) => m.id === missionId);
      if (!def) return null;
      const stats = getStageEnemyStats(cur.maxStage);
      const reward = def.reward(stats.goldReward, stats.expReward);

      setState((prev) => {
        if (!isDailyMissionClaimable(prev, missionId)) return prev;
        const sp = normalizeSeasonPass(prev.seasonPass);
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          seasonPass: { ...sp, xp: sp.xp + 40 },
          daily: {
            ...nextState.daily,
            claimed: [...nextState.daily.claimed, missionId],
          },
        };
      });

      sound.playCoin();
      vibrate(10);
      showToast(`임무 완료: ${formatRewardSummary(reward)}`);
      return reward;
    },
    [showToast]
  );

  const claimAllMissions = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const active = getActiveDailyMissions(cur);
    const stats = getStageEnemyStats(cur.maxStage);
    const toClaimIds: string[] = [];
    const bundles: RewardBundle[] = [];

    for (const m of active) {
      if (!cur.daily.claimed.includes(m.id) && m.progress(cur) >= m.target) {
        toClaimIds.push(m.id);
        bundles.push(m.reward(stats.goldReward, stats.expReward));
      }
    }

    const nextClaimedSet = new Set([...cur.daily.claimed, ...toClaimIds]);
    const shouldClaimAll =
      !cur.daily.allClearClaimed &&
      active.length > 0 &&
      active.every((m) => nextClaimedSet.has(m.id));
    if (shouldClaimAll) {
      bundles.push(DAILY_ALL_CLEAR_REWARD);
    }

    if (bundles.length === 0) return null;
    const merged = mergeRewardBundles(bundles);

    setState((prev) => {
      const sp = normalizeSeasonPass(prev.seasonPass);
      const xpGain = toClaimIds.length * 40 + (shouldClaimAll ? 80 : 0);
      const { nextState } = applyRewardBundle(prev, merged);
      return {
        ...nextState,
        seasonPass: { ...sp, xp: sp.xp + xpGain },
        daily: {
          ...nextState.daily,
          claimed: Array.from(new Set([...nextState.daily.claimed, ...toClaimIds])),
          allClearClaimed: nextState.daily.allClearClaimed || shouldClaimAll,
        },
      };
    });

    sound.playSummonFanfare(shouldClaimAll, false);
    vibrate(shouldClaimAll ? [20, 30, 40] : 15);
    showToast(`일일 임무 일괄 수령: ${formatRewardSummary(merged)}`);
    return merged;
  }, [showToast]);

  const claimAttendance = useCallback((): RewardBundle | null => {
    const cur = stateRef.current;
    const today = localTodayKey();
    if (!canClaimAttendanceToday(cur, today)) return null;

    const { cycle, dayIndex } = getNextAttendanceSlot(cur.attendance);
    const reward = buildAttendanceReward(cycle, dayIndex, cur.maxStage);

    setState((prev) => {
      if (!canClaimAttendanceToday(prev, today)) return prev;
      const { nextState } = applyRewardBundle(prev, reward);
      return {
        ...nextState,
        attendance: {
          cycle,
          day: dayIndex,
          lastClaimDate: today,
        },
      };
    });

    sound.playSummonFanfare(dayIndex === 7, dayIndex === 7);
    vibrate(dayIndex === 7 ? [30, 40, 60] : 15);
    showToast(`${dayIndex}일차 출석 완료: ${formatRewardSummary(reward)}`);
    return reward;
  }, [showToast]);

  const claimAchievement = useCallback(
    (achId: string): RewardBundle | null => {
      const cur = stateRef.current;
      if (!isAchievementClaimable(cur, achId)) return null;
      const def = ACHIEVEMENT_MAP[achId];
      if (!def) return null;

      const curStep = cur.achievements[achId] || 0;
      const nextStep = curStep + 1;
      const reward = def.reward(nextStep);
      const unlockedTitle =
        def.titleGrant && def.titleGrant.step === nextStep ? def.titleGrant.title : null;

      setState((prev) => {
        if (!isAchievementClaimable(prev, achId)) return prev;
        const { nextState } = applyRewardBundle(prev, reward);
        return {
          ...nextState,
          achievements: {
            ...nextState.achievements,
            [achId]: nextStep,
          },
          equippedTitle:
            unlockedTitle && !nextState.equippedTitle
              ? unlockedTitle
              : nextState.equippedTitle,
        };
      });

      sound.playSummonFanfare(Boolean(unlockedTitle), false);
      vibrate(unlockedTitle ? [30, 40, 60] : 15);
      const summary = formatRewardSummary(reward);
      showToast(
        unlockedTitle
          ? `업적 달성 · 칭호 [${unlockedTitle}] 획득! ${summary}`
          : `업적 보상: ${summary}`
      );
      return reward;
    },
    [showToast]
  );

  const equipTitle = useCallback(
    (title: string | null) => {
      if (title !== null) {
        const unlocked = getUnlockedTitles(stateRef.current);
        if (!unlocked.some((t) => t.title === title)) {
          showToast('아직 해금되지 않은 칭호입니다.');
          return;
        }
      }
      sound.playClick();
      setState((prev) => ({ ...prev, equippedTitle: title }));
      showToast(title ? `칭호 [${title}] 장착` : '칭호를 해제했습니다.');
    },
    [showToast]
  );

  // ==================== Save Code Export / Import (§2.9) ====================
  const exportSaveCode = useCallback((): string => {
    return encodeSaveCode(stateRef.current);
  }, []);

  const importSaveCode = useCallback(
    (rawCode: string): { ok: boolean; error?: string } => {
      const def = makeDefaultState();
      const res = decodeSaveCode(rawCode, def);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      const rolled = rolloverDaily(res.state, localTodayKey());
      saveLocalGameState(rolled);
      setOfflineReward(null);
      setLastResultModal(null);
      setUnlockQueue([]);
      setState(rolled);
      setNowMinuteTick((t) => t + 1);
      sound.playSummonFanfare(true, false);
      showToast('세이브 코드를 불러왔습니다.');
      return { ok: true };
    },
    [showToast]
  );

  const resetSaveData = useCallback(() => {
    clearLocalGameState();
    const fresh = makeDefaultState();
    fresh.accessGranted = true;
    fresh.nickname = stateRef.current.nickname;
    stateRef.current = fresh;
    saveLocalGameState(fresh);
    setOfflineReward(null);
    setState(fresh);
    setLastResultModal(null);
    setUnlockQueue([]);
    showToast('세이브 데이터가 초기화되었습니다.');
  }, [showToast]);

  const bumpSkinVersion = useCallback(() => {
    setSkinVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (!isQaMode()) return;
    publishQaGameState({
      stage: state.stage,
      maxStage: state.maxStage,
      towerFloor: state.towerFloor,
      gold: Math.floor(state.gold),
      exp: Math.floor(state.exp),
      diamonds: Math.floor(state.diamonds),
      cashWon: Math.floor(state.cashWon),
      combatPower: Math.floor(bonuses.combatPower),
      deckCount: state.deck.length,
      ownedHeroCount: Object.keys(state.ownedHeroes).length,
      gearCount: (state.gearInventory || []).length,
      claimedBonds: (state.claimedBonds || []).length,
      townTaps: state.daily.townTaps || 0,
      pvpTickets: state.pvpTickets?.left ?? 0,
      upgradesAtk: state.upgrades.atk,
      summonLevel: state.summonLevel,
      totalSummons: state.totalSummons,
      pickupPity: state.pickupPity || 0,
      seasonPassXp: state.seasonPass?.xp || 0,
      screenShakeEnabled: state.screenShakeEnabled ?? true,
      ecoMode: Boolean(state.ecoMode),
    });
  }, [
    state.stage,
    state.maxStage,
    state.towerFloor,
    state.gold,
    state.exp,
    state.diamonds,
    state.cashWon,
    bonuses.combatPower,
    state.deck.length,
    state.ownedHeroes,
    state.gearInventory,
    state.claimedBonds,
    state.daily.townTaps,
    state.pvpTickets,
    state.upgrades.atk,
    state.summonLevel,
    state.totalSummons,
    state.pickupPity,
    state.seasonPass?.xp,
    state.screenShakeEnabled,
    state.ecoMode,
  ]);

  const heroVisualValue = useMemo<HeroVisualContextValue>(
    () => ({ skinVersion, getHeroVariant }),
    [skinVersion, getHeroVariant]
  );

  const gameContextValue = useMemo<GameContextValue>(
    () => ({
      state,
      bonuses,
      badges,
      offlineReward,
      lastResultModal,
      dismissResultModal,
      bossDefeatNotice,
      dismissBossDefeatNotice,
      unlockBanner,
      dismissUnlockBanner,
      rankings,
      skinVersion,
      toastMessage,
      showToast,
      saveNow,
      unlockAccess,
      updateNickname,
      upgradeStat,
      smartUpgradeAllStats,
      getBulkUpgradeCost: getBulkUpgradeCostBound,
      levelUpHero,
      levelUpDeckEvenly,
      ascendHero,
      ascendAllHeroes,
      toggleDeckHero,
      autoBuildBestDeck,
      summonHeroes,
      summonRelics,
      claimSpecialActivityFund,
      toggleVipPass,
      toggleAutoBoss,
      toggleAutoSkill,
      getHeroVariant,
      toggleGlobalSatireMode,
      setHeroVariant,
      triggerFever,
      triggerHeroSkill,
      cycleGameSpeed,
      toggleSfx,
      toggleBgm,
      cycleVoiceMode,
      toggleScreenShake,
      toggleEcoMode,
      buyCashPackage,
      breakthroughHero,
      salvageOverflowShards,
      buyShardShopItem,
      claimGuideQuest,
      claimOfflineReward,
      challengeBossNow,
      enterDungeon,
      sweepDungeon,
      sweepAllDungeons,
      enterTower,
      toggleTowerAutoClimb,
      towerAutoClimbPending,
      cancelTowerAutoClimbPending,
      startPvP,
      refillPvpTickets,
      moveFormationHero,
      autoArrangeFormation,
      equipGear,
      unequipGear,
      autoEquipHeroGear,
      enhanceGear,
      craftGear,
      dismantleGear,
      dismantleBulkGear,
      dismantleRareGear,
      claimBond,
      tapTownHero,
      harvestTownBuilding,
      harvestAllTown,
      upgradeTownBuilding,
      assignTownWorker,
      buyTownDeco,
      togglePlaceTownDeco,
      unlockGoldenSeasonPass,
      claimSeasonPassTier,
      claimAllSeasonPass,
      claimPartyCoopMilestone,
      skipFtue,
      abandonBattle,
      refreshRankings,
      resetSaveData,
      bumpSkinVersion,
      grantRewards,
      rerollPotential,
      confirmPotential,
      togglePotentialLock,
      buyDiceWithDia,
      levelTrait,
      resetTraits,
      startExpedition,
      claimExpedition,
      claimAllExpeditions,
      instantExpedition,
      cookDish,
      enterWorldBoss,
      claimMission,
      claimAllMissions,
      claimAttendance,
      claimAchievement,
      equipTitle,
      exportSaveCode,
      importSaveCode,
      exportSave: exportSaveCode,
      importSave: importSaveCode,
    }),
    [
      state,
      bonuses,
      badges,
      offlineReward,
      lastResultModal,
      dismissResultModal,
      bossDefeatNotice,
      dismissBossDefeatNotice,
      unlockBanner,
      dismissUnlockBanner,
      rankings,
      skinVersion,
      toastMessage,
      showToast,
      saveNow,
      unlockAccess,
      updateNickname,
      upgradeStat,
      smartUpgradeAllStats,
      getBulkUpgradeCostBound,
      levelUpHero,
      levelUpDeckEvenly,
      ascendHero,
      ascendAllHeroes,
      toggleDeckHero,
      autoBuildBestDeck,
      summonHeroes,
      summonRelics,
      claimSpecialActivityFund,
      toggleVipPass,
      toggleAutoBoss,
      toggleAutoSkill,
      getHeroVariant,
      toggleGlobalSatireMode,
      setHeroVariant,
      triggerFever,
      triggerHeroSkill,
      cycleGameSpeed,
      toggleSfx,
      toggleBgm,
      cycleVoiceMode,
      toggleScreenShake,
      toggleEcoMode,
      buyCashPackage,
      breakthroughHero,
      salvageOverflowShards,
      buyShardShopItem,
      claimGuideQuest,
      claimOfflineReward,
      challengeBossNow,
      enterDungeon,
      sweepDungeon,
      sweepAllDungeons,
      enterTower,
      toggleTowerAutoClimb,
      towerAutoClimbPending,
      cancelTowerAutoClimbPending,
      startPvP,
      refillPvpTickets,
      moveFormationHero,
      autoArrangeFormation,
      equipGear,
      unequipGear,
      autoEquipHeroGear,
      enhanceGear,
      craftGear,
      dismantleGear,
      dismantleBulkGear,
      dismantleRareGear,
      claimBond,
      tapTownHero,
      harvestTownBuilding,
      harvestAllTown,
      upgradeTownBuilding,
      assignTownWorker,
      buyTownDeco,
      togglePlaceTownDeco,
      unlockGoldenSeasonPass,
      claimSeasonPassTier,
      claimAllSeasonPass,
      claimPartyCoopMilestone,
      skipFtue,
      abandonBattle,
      refreshRankings,
      resetSaveData,
      bumpSkinVersion,
      grantRewards,
      rerollPotential,
      confirmPotential,
      togglePotentialLock,
      buyDiceWithDia,
      levelTrait,
      resetTraits,
      startExpedition,
      claimExpedition,
      claimAllExpeditions,
      instantExpedition,
      cookDish,
      enterWorldBoss,
      claimMission,
      claimAllMissions,
      claimAttendance,
      claimAchievement,
      equipTitle,
      exportSaveCode,
      importSaveCode,
    ]
  );

  return (
    <GameContext.Provider value={gameContextValue}>
      <HeroVisualContext.Provider value={heroVisualValue}>
        <BattleHudProvider initialStage={state.stage}>{children}</BattleHudProvider>
      </HeroVisualContext.Provider>
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}

export function useBattleHud(): BattleHudContextValue {
  const ctx = useContext(BattleHudContext);
  if (!ctx) throw new Error('useBattleHud must be used inside GameProvider');
  return ctx;
}

export function useBattleMode(): BattleMode {
  return useContext(BattleModeContext);
}

export function useHeroVisual(): HeroVisualContextValue {
  const ctx = useContext(HeroVisualContext);
  if (!ctx) throw new Error('useHeroVisual must be used inside GameProvider');
  return ctx;
}
