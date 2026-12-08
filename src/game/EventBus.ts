import {
  BattleMode,
  CharacterDef,
  CharacterSkill,
  FormationCol,
  FormationRow,
  HeroCombatContribution,
  HeroVariant,
  PvPDeckSnapshotItem,
  Rarity,
  RankingEntry,
  Role,
} from '../types/game';

export interface CombatHeroConfig {
  def: CharacterDef;
  variant: HeroVariant;
  activeRole: Role;
  activeSkill: CharacterSkill;
  activeAttackRange: number;
  activeAttackSpeed: number;
  formBiasLabel?: string;
  formationCol?: FormationCol;
  formationRow?: FormationRow;
  formationRangeBonus?: number;
  level: number;
  stars: number;
  atk: number;
  maxHp: number;
  defStat: number;
  critRate: number;
  critDmg: number;
  aspdMult: number;
  cdrPct: number;
  skillDmgMult: number;
  finalDmgMult: number;
  evasionPct: number;
  bossDmgMult?: number;  // 1 + T.bossDmgPct / 100
  dmgTakenMult?: number; // 1 - T.dmgReducePct / 100
}

export interface BattleSyncPayload {
  stage: number;
  towerFloor: number;
  gameSpeed: 1 | 2 | 3;
  autoBoss: boolean;
  autoSkill: boolean;
  screenShakeEnabled: boolean;
  ecoMode: boolean;
  vipPassActive: boolean;
  goldBonusPct: number;
  expBonusPct: number;
  heroes: CombatHeroConfig[];
  bossTimerBonusSec?: number;
  feverBonusSec?: number;
  feverFinalDmgPct?: number;
  reviveOnce?: boolean;
}

export interface RewardGainedEvent {
  gold: number;
  exp: number;
  dia?: number;
  kills?: number;
}

export interface CutInEvent {
  heroId: string;
  heroName: string;
  rarity: Rarity;
  skillName: string;
  quote: string;
  variant?: HeroVariant;
  isManual?: boolean;
}

export interface BossWarningEvent {
  bossName: string;
  warningText: string;
  mode: BattleMode;
  bossHeroId?: string;
  bossVariant?: HeroVariant;
}

export interface SkillSlotState {
  heroId: string;
  name: string;
  rarity: Rarity;
  skillName: string;
  readyPct: number; // 0..100
  isReady: boolean;
}

export interface BossDefeatEvent {
  stage: number;
  reason: 'WIPE' | 'TIMEOUT';
  bossName: string;
  bossHpPct: number;
  bossHeroId?: string;
  topContributors: HeroCombatContribution[];
}

export interface BattleHudUpdate {
  mode: BattleMode;
  stageNumber: number;
  waveKills: number;
  waveRequired: number;
  isBossActive: boolean;
  bossName?: string;
  bossHpPct?: number;
  timerSec?: number;
  rivalName?: string;
  allyAlive?: number;
  enemyAlive?: number;
  comboCount: number;
  feverPct: number; // 0..100
  feverActiveSec: number;
  truckActive: boolean;
  skillSlots: SkillSlotState[];
  wbDamage?: number;
  wbPhase?: 0 | 1 | 2 | 3;
  dungeonGimmickText?: string;
  bossBreakCharging?: {
    skillName: string;
    progressPct: number;
    secLeft: number;
  };
  bossBrokenSec?: number;
}

export interface BattleModeCompleteEvent {
  mode: BattleMode;
  victory: boolean;
  stageOrFloor: number;
  goldReward: number;
  expReward: number;
  diaReward: number;
  rival?: RankingEntry;
  damageDealt?: number;
  damageBreakdown?: HeroCombatContribution[];
}

export interface StartPvPEvent {
  rival: RankingEntry;
  rivalDeck: PvPDeckSnapshotItem[];
}

type Handler<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<string, Set<Handler<unknown>>>();

  on<T>(event: string, handler: Handler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(handler as Handler<unknown>);
    return () => set.delete(handler as Handler<unknown>);
  }

  emit<T>(event: string, payload: T) {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => fn(payload));
  }
}

export const EventBus = new TypedEventBus();

export const EVT = {
  SYNC_STATE_TO_PHASER: 'SYNC_STATE_TO_PHASER',
  CHALLENGE_BOSS: 'CHALLENGE_BOSS',
  START_DUNGEON: 'START_DUNGEON',
  START_TOWER: 'START_TOWER',
  START_PVP: 'START_PVP',
  START_WORLD_BOSS: 'START_WORLD_BOSS',
  RETURN_IDLE: 'RETURN_IDLE',
  RELOAD_HERO_TEXTURE: 'RELOAD_HERO_TEXTURE',
  REQUEST_INITIAL_SYNC: 'REQUEST_INITIAL_SYNC',
  TRIGGER_FEVER: 'TRIGGER_FEVER',
  TRIGGER_HERO_SKILL: 'TRIGGER_HERO_SKILL',
  PERFORMANCE_MODE_CHANGED: 'PERFORMANCE_MODE_CHANGED',
  IDLE_SLEEP_CHANGED: 'IDLE_SLEEP_CHANGED',
  // Phaser -> React
  REWARD_GAINED: 'REWARD_GAINED',
  HUD_UPDATE: 'HUD_UPDATE',
  BOSS_WARNING: 'BOSS_WARNING',
  ULT_CUTIN: 'ULT_CUTIN',
  MODE_COMPLETE: 'MODE_COMPLETE',
  STAGE_CLEARED: 'STAGE_CLEARED',
  BOSS_DEFEAT: 'BOSS_DEFEAT',
} as const;
