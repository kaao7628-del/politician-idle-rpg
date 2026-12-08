export type Rarity =
  | 'NORMAL'
  | 'RARE'
  | 'EPIC'
  | 'LEGEND'
  | 'MYTHIC'
  | 'TRANSCENDENT';

export type Role = 'TANK' | 'MELEE' | 'RANGED' | 'SUPPORT';

export type Faction = 'CONSERVATIVE' | 'PROGRESSIVE' | 'THIRD_PARTY' | 'HISTORICAL';

export type HeroVariant = 'PRO' | 'ANTI';

export interface DualFormMeta {
  proLabel: string;
  antiLabel: string;
  proTitle: string;
  antiTitle: string;
  proAsset: string;
  antiAsset: string;
  proUltName?: string;
  antiUltName?: string;
}

export type SkillVfxType =
  | 'HANGUL_METEOR'
  | 'OVERTIME_METEOR'
  | 'BULLDOZER'
  | 'GUITAR_WAVE'
  | 'SUNSHINE_BEAM'
  | 'GAVEL_SMASH'
  | 'BULLETPROOF_DOME'
  | 'TURTLE_SHIP_VOLLEY'
  | 'DUAL_PISTOL_BOMB'
  | 'GOAT_SHOCKWAVE'
  | 'WARRANT_BARRAGE'
  | 'HEARING_LASER'
  | 'SLEEP_FILIBUSTER'
  | 'ASTRAL_MISSILES'
  | 'HUNGER_TENT'
  | 'BIG_TENT_BUFF'
  | 'AMNESIA_SHIELD'
  | 'SHAVED_BERSERK'
  | 'CLONE_SUMMON'
  | 'MIGRATORY_BLINK'
  | 'SUPERCHAT_RAIN'
  | 'BRIEFING_WAVE'
  | 'FUND_SUPPLY';

export interface FormStatBias {
  atkMult?: number;
  hpMult?: number;
  defMult?: number;
  aspdMult?: number;
  role?: Role;
  attackRange?: number;
  biasLabel: string;
}

export interface HeroFormCombatOverride {
  skill: CharacterSkill;
  statBias: FormStatBias;
}

export interface SdVisualSpec {
  skinTone: string;
  hairStyle:
    | 'CROWN_IKSEONGWAN'
    | 'SHORT_MILITARY'
    | 'PARTED_GRAY'
    | 'NEAT_ELDER'
    | 'BUSH_BROW'
    | 'SLEEK_BACK'
    | 'SHARP_PART'
    | 'GLASSES_PART'
    | 'UPDO_BUN'
    | 'MESSY_HEADBAND'
    | 'SHAVED_SHINY'
    | 'WAVE_MODERN'
    | 'SPIKY_ROOKIE'
    | 'BOB_BRIEFING';
  hairColor: string;
  outfitType: 'HANBOK_ROYAL' | 'FIELD_JACKET' | 'SUIT' | 'VEST_ARMOR' | 'TENT_BLANKET';
  outfitColor: string;
  tieColor: string;
  accessory:
    | 'NONE'
    | 'SUNGLASSES'
    | 'GLASSES'
    | 'ROUND_GLASSES'
    | 'HEADBAND_RED'
    | 'HEADBAND_WHITE'
    | 'HEADSET'
    | 'PEARL_NECKLACE';
  weapon:
    | 'SCROLL'
    | 'BATON'
    | 'GUITAR'
    | 'CANE'
    | 'BRUSH'
    | 'SHIELD_BADGE'
    | 'WARRANT'
    | 'MIC'
    | 'LAW_BOOK'
    | 'NOTEBOOK'
    | 'WATER_BOTTLE'
    | 'MEGAPHONE'
    | 'CLIPPER'
    | 'BALLOT'
    | 'BRIEFCASE'
    | 'GAVEL';
  auraColor: string;
  facialHair?: 'BEARD_KING' | 'MUSTACHE' | 'NONE';
}

export interface CharacterSkill {
  name: string;
  description: string;
  cooldownSec: number;
  damageMultiplier: number;
  vfx: SkillVfxType;
  effectType:
    | 'AOE_SILENCE'
    | 'TEAM_ATK_ASPD_DEF_SHRED'
    | 'AOE_STUN_CRIT_BUFF'
    | 'TEAM_HEAL_SHIELD'
    | 'AOE_DISPEL_DEF_BUFF'
    | 'SELF_DMG_REDUCE_TAUNT'
    | 'MULTI_TARGET_DEF_IGNORE'
    | 'PIERCE_LASER_BLEED'
    | 'AOE_SLEEP_CDR'
    | 'EVASION_MISSILES'
    | 'LOW_HP_TANK_HEAL'
    | 'FACTION_DIVERSITY_BUFF'
    | 'CLEANSE_INVINCIBLE'
    | 'HP_COST_BERSERK'
    | 'SUMMON_CLONES'
    | 'BLINK_GUARANTEED_CRIT'
    | 'AOE_DOT_BARRAGE'
    | 'TEAM_ATK_HEAL'
    | 'TEAM_HEAL_GOLD'
    | 'TRIPLE_STUN';
}

export interface CharacterDialogueEntry {
  battleLines: string[];
  ultLine: string;
  summonLine: string;
  proLines?: string[];
  antiLines?: string[];
  proUltLine?: string;
  antiUltLine?: string;
}

export interface DialoguePack {
  version: string;
  note?: string;
  bossWarnings: string[];
  characters: Record<string, CharacterDialogueEntry>;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  role: Role;
  faction: Faction;
  subFaction?: Faction;
  isPresident?: boolean;
  isSejong?: boolean;
  baseAtk: number;
  baseHp: number;
  baseDef: number;
  attackRange: number;
  attackSpeed: number;
  moveSpeed: number;
  skill: CharacterSkill;
  visual: SdVisualSpec;
  dualForm?: DualFormMeta;
  defaultDialogues: CharacterDialogueEntry;
}

export type PotentialGrade = 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
export type PotentialTier = PotentialGrade;

export type PotentialStat =
  | 'ATK_PCT'
  | 'HP_PCT'
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'ASPD_PCT'
  | 'SKILL_DMG'
  | 'CDR_PCT'
  | 'FINAL_DMG';

export interface PotentialLine {
  stat: PotentialStat;
  grade: PotentialGrade;
  value: number;
  locked: boolean;
}

export interface HeroPotential {
  lines: Array<PotentialLine | null>; // length 3, locked/unrolled/unlocked slots; ununlocked = null
  pending?: Array<PotentialLine | null>;
}

export type HeroPotentialState = HeroPotential;

export type TraitBranch = 'HARD' | 'TANK' | 'FUND';
export type TraitTier = 1 | 2 | 3 | 4 | 5;
export type VoiceMode = 'HIGHLIGHT' | 'IMPORTANT' | 'OFF';

export interface TraitNodeDef {
  id: string;
  branch: TraitBranch;
  tier: TraitTier;
  name: string;
  maxLv: number;
  costPerLv: number;
  desc: (lv: number) => string;
}

export type IngredientId = 'soju' | 'pork' | 'kimbap' | 'hanwoo';

export interface DishEffect {
  atkMult?: number;
  hpMult?: number;
  critDmgPct?: number;
  goldMult?: number;
  expMult?: number;
  finalMult?: number;
  aspdMult?: number;
}

export interface DishRecipeDef {
  id: string;
  name: string;
  cost: Partial<Record<IngredientId, number>>;
  durationMin: number;
  effects: DishEffect;
  flavor: string;
}

export interface ActiveDishBuff {
  recipeId: string;
  endsAt: number;
}

export type FormationCol = 0 | 1 | 2; // 0 = 후열(3칸), 1 = 중열(4칸), 2 = 전열(3칸)
export type FormationRow = 0 | 1 | 2 | 3;

export interface FormationCoord {
  col: FormationCol;
  row: FormationRow;
}

export type GearSetId =
  | 'bulletproof_vest'
  | 'burner_phone'
  | 'golden_gavel'
  | 'hearing_mic'
  | 'golden_corp_card_gear';

export type GearSlot = 'HEAD' | 'WEAPON' | 'OUTFIT' | 'ACCESSORY';

export type GearRarity = 'RARE' | 'EPIC' | 'LEGEND' | 'MYTHIC';

export type GearStatType =
  | 'ATK_PCT'
  | 'HP_PCT'
  | 'DEF_PCT'
  | 'DMG_REDUCE'
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'CDR_PCT'
  | 'ASPD_PCT'
  | 'SKILL_DMG'
  | 'GOLD_PCT';

export interface GearItem {
  uid: string;
  setId: GearSetId;
  slot: GearSlot;
  rarity: GearRarity;
  level: number; // 0 ~ 12
  mainStat: GearStatType;
  mainBase: number;
  subStat: GearStatType;
  subBase: number;
  equippedHeroId?: string | null;
}

export type TownBuildingId = 'pocha' | 'studio' | 'hq' | 'atelier';
export type TownDecoId =
  | 'cherry_tree'
  | 'gavel_statue'
  | 'fountain'
  | 'poll_board'
  | 'coffee_truck'
  | 'red_carpet';

export interface TownBuildingState {
  level: number; // 1 ~ 10
  workerHeroId: string | null;
  lastHarvestAt: number;
}

export interface TownState {
  buildings: Record<TownBuildingId, TownBuildingState>;
  ownedDecos: TownDecoId[];
  placedDecos: TownDecoId[];
}

export interface SeasonPassState {
  seasonKey: string; // YYYY-MM
  xp: number;
  goldenUnlocked: boolean;
  claimedFree: number[];
  claimedGolden: number[];
}

export interface PartyCoopState {
  weekKey: string; // YYYY-Www
  claimedTiers: number[];
}

export interface RewardBundle {
  gold?: number;
  exp?: number;
  dia?: number;
  dice?: number;
  cashWon?: number;
  soulStones?: number;
  ingredients?: Partial<Record<IngredientId, number>>;
  heroCopies?: Array<{ heroId: string; n: number }>;
  partyPoints?: number;
  gearItems?: GearItem[];
}

export interface ExpeditionRegionDef {
  id: string;
  name: string;
  subtitle: string;
  durationMin: number;
  minHeroes: number;
  bonusConditionText: string;
  checkBonus: (heroes: CharacterDef[]) => boolean;
}

export interface ExpeditionSlot {
  index: 0 | 1 | 2;
  regionId: string | null;
  heroIds: string[];
  startedAt: number;
  endsAt: number;
  rewardSnapshot?: RewardBundle;
}

export interface WorldBossState {
  date: string;
  attemptsLeft: number;
  extraBought: number;
  bestDamage: number;
  bestTier: number;
  lastDamage: number;
}

export interface DailyCounters {
  kills: number;
  upgrades: number;
  summons: number;
  dungeonClears: number;
  towerAttempts?: number;
  worldBoss: number;
  expeditionClaims: number;
  dishes: number;
  rerolls: number;
}

export interface DailyState {
  date: string;
  counters: DailyCounters;
  claimed: string[];
  allClearClaimed: boolean;
  diceBought: number;
  instantExpeditions: number;
  cashGrantClaimed?: boolean;
  specialFundClaimedCount?: number;
  packageDailyPurchases?: Record<string, number>;
  dungeonExtraUsed?: {
    gold: number;
    exp: number;
    raid: number;
  };
  townTaps?: number;
}

export interface LifetimeStats extends DailyCounters {
  pvpBattles: number;
}

export interface AttendanceState {
  cycle: number;
  day: number; // 0~7 (completed days in current cycle)
  lastClaimDate: string;
}

export interface OwnedHero {
  id: string;
  level: number;
  stars: number; // 0 to 15 (★1~5 노란별 -> ★6~10 붉은별 -> 🌙1~5 달 각성)
  copies: number;
  breakthrough?: number; // 0 to 30 (🌙5 이후 초월 돌파)
  potential?: HeroPotential;
}

export interface RelicDef {
  id: string;
  name: string;
  subtitle: string;
  rarity: Rarity;
  icon: string;
  statType: 'ATK_PCT' | 'HP_PCT' | 'CRIT_RATE' | 'CRIT_DMG' | 'GOLD_PCT' | 'EXP_PCT' | 'SKILL_DMG' | 'ASPD_PCT';
  baseBonus: number;
  perLevelBonus: number;
  flavorText: string;
}

export interface OwnedRelic {
  id: string;
  level: number;
  copies: number;
}

export interface StatUpgrades {
  atk: number;      // 언변력
  hp: number;       // 맷집
  critRate: number; // 이슈 선점
  critDmg: number;  // 팩폭 데미지
  aspd: number;     // 의사진행 속도
  goldGain: number; // 세비 효율
}

export interface SynergyDef {
  id: string;
  name: string;
  subtitle: string;
  conditionText: string;
  effectText: string;
  color: string;
  check: (heroes: CharacterDef[]) => boolean;
  bonuses: {
    finalDmgPct?: number;
    atkPct?: number;
    hpPct?: number;
    defPct?: number;
    critRatePct?: number;
    critDmgPct?: number;
    cdrPct?: number;
    aspdPct?: number;
    skillDmgPct?: number;
    goldPct?: number;
    evasionPct?: number;
  };
}

export type BattleMode =
  | 'IDLE_STAGE'
  | 'DUNGEON_GOLD'
  | 'DUNGEON_EXP'
  | 'DUNGEON_RAID'
  | 'TOWER'
  | 'PVP_ARENA'
  | 'WORLD_BOSS';

export interface ActiveModeState {
  mode: BattleMode;
  stageNumber: number;
  waveKills: number;
  waveRequired: number;
  isBossActive: boolean;
  bossName?: string;
  bossHpPct?: number;
  timerSec?: number;
  rivalName?: string;
  rivalScore?: number;
}

export interface PvPDeckSnapshotItem {
  id: string;
  level: number;
  stars: number;
}

export interface RankingEntry {
  player_id: string;
  nickname: string;
  room_code: string;
  max_stage: number;
  tower_floor: number;
  combat_power: number;
  arena_score: number;
  wins: number;
  losses: number;
  world_boss_best?: number;
  equipped_title?: string | null;
  deck_snapshot: PvPDeckSnapshotItem[];
  updated_at: string;
  isMock?: boolean;
}

export interface HeroCombatContribution {
  heroId: string;
  name: string;
  rarity: Rarity;
  damage: number;
  heal: number;
}

export interface ResultModalData {
  mode: BattleMode;
  victory: boolean;
  title: string;
  subtitle?: string;
  rewards: RewardBundle;
  damageDealt?: number;
  wbTier?: number;
  wbGrade?: string;
  isNewRecord?: boolean;
  dungeonKind?: 'gold' | 'exp' | 'raid';
  rival?: RankingEntry;
  canRetry?: boolean;
  damageBreakdown?: HeroCombatContribution[];
}

export interface UnlockBannerNotice {
  id: string;
  title: string;
  subtitle: string;
  rewardText?: string;
}

export interface SummonPullResult {
  kind: 'HERO' | 'RELIC';
  id: string;
  name: string;
  rarity: Rarity;
  isNew: boolean;
  quote?: string;
}

export interface OfflineRewardSummary {
  elapsedSec: number;
  goldEarned: number;
  expEarned: number;
  killsEstimated: number;
}

export interface GameState {
  saveVersion: number;
  playerId: string;
  nickname: string;
  roomCode: string;
  accessGranted: boolean;
  gold: number;            // 세비
  diamonds: number;        // 국회 특활비
  exp: number;             // 지지율 (영웅 레벨업 재화)
  cashWon: number;         // 정치 후원금 캐시 (매일 접속 시 +150,000원 지급)
  soulStones: number;      // 공천 인장 (🌙5 + 돌파 +30 초과 중복 조각 정산 주화)
  pollDice: number;        // 여론조사 주사위
  dicePity: number;        // 결집 게이지 (0~150)
  stage: number;
  maxStage: number;
  towerFloor: number;
  arenaScore: number;
  arenaWins: number;
  arenaLosses: number;
  autoBoss: boolean;
  autoSkill: boolean;
  satireMode: HeroVariant;
  heroVariants: Record<string, HeroVariant>;
  gameSpeed: 1 | 2 | 3;
  vipPassActive: boolean;  // 광고제거 · 3배속 영구 패스
  sfxEnabled: boolean;
  bgmEnabled: boolean;
  voiceMode?: VoiceMode;
  screenShakeEnabled: boolean;
  ecoMode: boolean;
  ownedPackages: Record<string, number>;
  monthlyPassDaysLeft: number;
  summonLevel: number;     // 1 ~ 30
  summonExp: number;
  totalSummons: number;
  relicSummons: number;
  specialFundClicks: number;
  upgrades: StatUpgrades;
  ownedHeroes: Record<string, OwnedHero>;
  heroPotentials: Record<string, HeroPotential>;
  deck: string[];          // max 10 hero IDs
  formation?: Record<string, FormationCoord>;
  gearInventory?: GearItem[];
  ownedRelics: Record<string, OwnedRelic>;
  dungeonTickets: {
    gold: number;
    exp: number;
    raid: number;
    lastResetDate: string;
    /** Calendar date when `fund_cap` (+1/day ticket trait) was already granted today (prevents resetTraits exploit) */
    fundCapBonusDate?: string;
  };
  dungeonClears?: {
    gold: number;
    exp: number;
    raid: number;
  };
  pvpTickets?: {
    left: number;
    refillsUsed: number;
    lastResetDate: string;
  };
  towerAutoClimb?: boolean;
  claimedBonds?: string[];
  partyPointsEarned: number;
  traits: Record<string, number>;
  traitResetsUsed: number;
  expeditions: ExpeditionSlot[];
  ingredients: Record<IngredientId, number>;
  activeBuffs: ActiveDishBuff[];
  worldBoss: WorldBossState;
  daily: DailyState;
  stats: LifetimeStats;
  attendance: AttendanceState;
  achievements: Record<string, number>;
  equippedTitle: string | null;
  unlockedMilestones?: string[];
  town?: TownState;
  pickupPity?: number;
  seasonPass?: SeasonPassState;
  partyCoop?: PartyCoopState;
  ftueSkipped?: boolean;
  ftueCompleted?: boolean;
  questStep: number;
  lastSavedAt: number;
}

export const RARITY_ORDER: Rarity[] = [
  'NORMAL',
  'RARE',
  'EPIC',
  'LEGEND',
  'MYTHIC',
  'TRANSCENDENT',
];

export const RARITY_META: Record<
  Rarity,
  {
    label: string;
    short: string;
    textColor: string;
    borderColor: string;
    bgGrad: string;
    hex: number;
    cssHex: string;
    powerMult: number;
  }
> = {
  NORMAL: {
    label: '노말',
    short: '노말',
    textColor: 'text-slate-300',
    borderColor: 'border-slate-500',
    bgGrad: 'from-slate-700 to-slate-900',
    hex: 0x94a3b8,
    cssHex: '#94a3b8',
    powerMult: 1.0,
  },
  RARE: {
    label: '레어',
    short: '레어',
    textColor: 'text-sky-300',
    borderColor: 'border-sky-400',
    bgGrad: 'from-sky-800 to-slate-900',
    hex: 0x38bdf8,
    cssHex: '#38bdf8',
    powerMult: 1.45,
  },
  EPIC: {
    label: '에픽',
    short: '에픽',
    textColor: 'text-purple-300',
    borderColor: 'border-purple-400',
    bgGrad: 'from-purple-800 to-slate-950',
    hex: 0xc084fc,
    cssHex: '#c084fc',
    powerMult: 2.15,
  },
  LEGEND: {
    label: '전설',
    short: '전설',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-400',
    bgGrad: 'from-amber-700 via-orange-900 to-slate-950',
    hex: 0xfbbf24,
    cssHex: '#fbbf24',
    powerMult: 3.4,
  },
  MYTHIC: {
    label: '신화',
    short: '신화',
    textColor: 'text-rose-300',
    borderColor: 'border-rose-400',
    bgGrad: 'from-rose-700 via-red-900 to-amber-950',
    hex: 0xfb7185,
    cssHex: '#fb7185',
    powerMult: 5.5,
  },
  TRANSCENDENT: {
    label: '초월',
    short: '초월',
    textColor: 'text-yellow-200',
    borderColor: 'border-yellow-300',
    bgGrad: 'from-yellow-500 via-amber-600 to-indigo-900',
    hex: 0xfef08a,
    cssHex: '#fde047',
    powerMult: 9.2,
  },
};

export const ROLE_META: Record<Role, { label: string; icon: string; badgeClass: string }> = {
  TANK: { label: '탱커', icon: '🛡️', badgeClass: 'bg-blue-900/80 text-blue-200 border-blue-500/50' },
  MELEE: { label: '근딜', icon: '🔨', badgeClass: 'bg-red-900/80 text-red-200 border-red-500/50' },
  RANGED: { label: '원딜', icon: '🎙️', badgeClass: 'bg-amber-900/80 text-amber-200 border-amber-500/50' },
  SUPPORT: { label: '서폿', icon: '💼', badgeClass: 'bg-emerald-900/80 text-emerald-200 border-emerald-500/50' },
};

export const FACTION_META: Record<Faction, { label: string; colorClass: string; hex: string }> = {
  CONSERVATIVE: { label: '보수(여·적)', colorClass: 'bg-red-600/80 text-white', hex: '#dc2626' },
  PROGRESSIVE: { label: '진보(야·청)', colorClass: 'bg-blue-600/80 text-white', hex: '#2563eb' },
  THIRD_PARTY: { label: '제3지대', colorClass: 'bg-amber-500/80 text-slate-950', hex: '#f59e0b' },
  HISTORICAL: { label: '역사/전설', colorClass: 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950', hex: '#eab308' },
};
