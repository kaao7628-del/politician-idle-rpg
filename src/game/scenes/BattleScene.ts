import Phaser from 'phaser';
import { CHARACTER_MAP, getCharacterDialogues } from '../../data/characters';
import { resolveHeroCombatForm } from '../../data/dualFormCombat';
import {
  getStagePoliticianBoss,
  getTowerPoliticianBoss,
  PoliticianBossSpec,
} from '../../data/politicianBosses';
import {
  DUNGEON_BOSSES,
  getStageEnemyStats,
  MonsterTemplate,
  NORMAL_MONSTERS,
  STAGE_BOSSES,
  WORLD_BOSS,
} from '../../data/monsters';
import { computeDungeonBaseRewards } from '../../systems/dungeonRewards';
import { getArenaCoordForFormation } from '../../systems/formation';
import {
  buildPvPRivalSquad,
  computePvPArenaMaxHp,
  computePvPMitigation,
  PVP_ARENA_DMG_PACING,
  PVP_SKILL_DMG_MULT,
  PVP_WIN_DIA_REWARD,
  PVP_WIN_GOLD_MULT,
} from '../../systems/pvp';
import {
  evaluateTowerHeroModifiers,
  getTowerDifficultySpec,
  getTowerFloorRule,
  TowerFloorRule,
} from '../../systems/tower';
import {
  getHeroDisplayName,
  getHeroTextureKey,
  getRenderDpr,
  renderHeroToCanvas,
  SD_HERO_CANVAS_SIZE,
} from '../../utils/sdRenderer';
import { resolvePublicAsset } from '../../router';
import { formatNum } from '../../utils/format';
import { isQaMode, publishQaGameState, QA_SPEED_MULTIPLIER } from '../../utils/qaMode';
import { sound } from '../../utils/sound';
import {
  BattleMode,
  CharacterDef,
  HeroCombatContribution,
  HeroVariant,
  PvPDeckSnapshotItem,
  RARITY_META,
  RankingEntry,
} from '../../types/game';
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
  SkillSlotState,
  StartPvPEvent,
} from '../EventBus';

interface CombatUnit {
  uid: string;
  team: 'ALLY' | 'ENEMY';
  isHero: boolean;
  isClone?: boolean;
  isBoss?: boolean;
  isPoliticianBoss?: boolean;
  isWorldBoss?: boolean;
  isTruck?: boolean;
  homeY?: number;
  heroConfig?: CombatHeroConfig;
  monsterTemplate?: MonsterTemplate;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  auraRing?: Phaser.GameObjects.Image;
  attackAnimSec?: number;
  attackLungeDir?: number;
  wbShieldOverlay?: Phaser.GameObjects.Arc;
  wbEnrageOverlay?: Phaser.GameObjects.Arc;
  hitShield?: number;
  hitShieldMax?: number;
  hitShieldOverlay?: Phaser.GameObjects.Arc;
  hitShieldLabel?: Phaser.GameObjects.Text;
  shieldBrokenSec?: number;
  raidEnrageOverlay?: Phaser.GameObjects.Arc;
  hpBg: Phaser.GameObjects.Rectangle;
  hpTrail?: Phaser.GameObjects.Rectangle;
  hpTrailRatio?: number;
  hpFill: Phaser.GameObjects.Rectangle;
  cdFill?: Phaser.GameObjects.Rectangle;
  shadow: Phaser.GameObjects.Ellipse;
  nameText?: Phaser.GameObjects.Text;
  baseScale: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  range: number;
  attackSpeed: number;
  moveSpeed: number;
  critRate: number;
  critDmg: number;
  skillDmgMult: number;
  finalDmgMult: number;
  bossDmgMult: number;
  dmgTakenMult: number;
  evasionPct: number;
  attackTimer: number;
  skillCooldown: number;
  skillTimer: number;
  skillReadyWaitSec?: number;
  wobblePhase: number;
  // Statuses & buffs
  stunSec: number;
  sleepSec: number;
  silenceSec: number;
  invincibleSec: number;
  dmgReduceSec: number;
  evasionBuffSec: number;
  atkBuffSec: number;
  atkBuffMult: number;
  aspdBuffSec: number;
  critDmgBuffSec: number;
  defShredSec: number;
  shieldHp: number;
  lifeSec?: number;
  dead: boolean;
  lastHitFlashMs?: number;
  goldValue: number;
  expValue: number;
  diaValue?: number;
}

const MOB_ASSET_MAP: Record<string, string> = {
  fake_news_slime: '/assets/mobs/fake_news_slime.webp',
  petition_bomb: '/assets/mobs/petition_bomb.webp',
  budget_cut_golem: '/assets/mobs/budget_cut_golem.webp',
  comment_troll: '/assets/mobs/comment_troll.webp',
  filibuster_dragon: '/assets/mobs/filibuster_dragon.webp',
  audit_overlord: '/assets/mobs/audit_overlord.webp',
  veto_titan: '/assets/mobs/veto_titan.webp',
  golden_treasury: '/assets/mobs/golden_treasury.webp',
  poll_monster: '/assets/mobs/poll_monster.webp',
  supreme_audit_dragon: '/assets/mobs/supreme_audit_dragon.webp',
  press_cartel_mecha: '/assets/mobs/press_cartel_mecha.webp',
};

const STAGE_BIOME_KEYS = [
  'bg_yeouido',
  'bg_press_hall',
  'bg_broadcast_studio',
  'bg_night_rally',
  'bg_bluehouse_garden',
] as const;

const DMG_FONT_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.+!,- ';

interface PooledDmgEntry {
  obj: Phaser.GameObjects.BitmapText;
  active: boolean;
  age: number;
  duration: number;
  startY: number;
  riseY: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
}

interface PooledSparkEntry {
  obj: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  duration: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
}

interface PooledRingEntry {
  obj: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  duration: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
}

interface PooledCoinEntry {
  obj: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  popDuration: number;
  flyDuration: number;
  startX: number;
  startY: number;
  peakX: number;
  peakY: number;
}

interface PooledHitFxEntry {
  obj: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  duration: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
  spinSpeed: number;
}

interface PooledProjEntry {
  obj: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  duration: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  auraHex: number;
  attacker: CombatUnit | null;
  target: CombatUnit | null;
}

export class BattleScene extends Phaser.Scene {
  private syncState: BattleSyncPayload | null = null;
  private mode: BattleMode = 'IDLE_STAGE';
  private units: CombatUnit[] = [];
  private waveKills = 0;
  private waveRequired = 8;
  private isBossActive = false;
  private modeTimerSec = 0;
  private activeBossName = '';
  private activeRival: RankingEntry | null = null;
  private texturesReady = false;
  private unsubscribers: Array<() => void> = [];

  // Commercial-grade Painted Parallax Background & Ambient FX
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private ambientParticles: Array<{ obj: Phaser.GameObjects.Arc; vx: number; vy: number }> = [];
  private unitLayer!: Phaser.GameObjects.Layer;
  private vfxLayer!: Phaser.GameObjects.Layer;
  private bubbleLayer!: Phaser.GameObjects.Layer;

  // Dopamine Systems: Combo, Fever Time, Bonus Cash Truck, Hitstop!
  private comboCount = 0;
  private comboDecaySec = 0;
  private feverPct = 0;
  private feverActiveSec = 0;
  private truckSpawnCooldown = 35;
  private hitstopMs = 0;
  private tapStrikeCooldown = 0;

  // Throttlers
  private hudEmitAcc = 0;
  private bubbleTimer = 1.6;
  private activeBubbleCount = 0;
  private activeBubblePositions: Array<{ x: number; y: number }> = [];
  private activeDamageTextCount = 0;
  private lastHitExcuseMs = 0;
  private spawnTimer = 0;
  private cutInCooldown = 0;
  private modeTransitioning = false;
  private modeResetTimer: Phaser.Time.TimerEvent | null = null;
  private lastArenaBounds: { minX: number; maxX: number; minY: number; maxY: number } | null = null;
  private pendingRewardGold = 0;
  private pendingRewardExp = 0;
  private pendingRewardDia = 0;
  private pendingKills = 0;
  private rewardFlushAcc = 0;
  private unitCounter = 0;

  // v1.0 Trait & World Boss runtime state
  private reviveUsed = false;
  private wbDamage = 0;
  private wbElapsedSec = 0;
  private wbPhase: 0 | 1 | 2 | 3 = 0;
  private wbMissileTimer = 0;
  private wbShieldActive = false;
  private wbEnrageActive = false;
  private wbPhaseAnnounced = -1;
  private wbBossUnit: CombatUnit | null = null;
  private pendingHeroBakes = new Map<string, Promise<string>>();

  // v1.4.0 Differentiated Daily Dungeon gimmick runtime state
  private goldSwarmTotal = 20;
  private goldSwarmSpawned = 0;
  private goldSwarmKilled = 0;
  private goldSwarmSpawnTimer = 0;
  private expShieldPhase2Triggered = false;
  private raidElapsedSec = 0;
  private raidShockwaveTimer = 6.5;
  private raidEnraged = false;
  private dungeonGimmickText = '';

  // v1.5.0 Infinite Tower 5-floor Parliamentary Rule runtime state
  private activeTowerFloor = 1;
  private activeTowerRule: TowerFloorRule | null = null;

  // v1.9.0 Zero-allocation pooled VFX engine & reusable unit buffers
  private dmgPool: PooledDmgEntry[] = [];
  private dmgPoolCursor = 0;
  private sparkPool: PooledSparkEntry[] = [];
  private sparkPoolCursor = 0;
  private ringPool: PooledRingEntry[] = [];
  private ringPoolCursor = 0;
  private coinPool: PooledCoinEntry[] = [];
  private coinPoolCursor = 0;
  private hitFxPool: PooledHitFxEntry[] = [];
  private hitFxPoolCursor = 0;
  private projPool: PooledProjEntry[] = [];
  private projPoolCursor = 0;
  private isIdleSleeping = false;
  private allyBuf: CombatUnit[] = [];
  private enemyBuf: CombatUnit[] = [];
  private feverEmberAcc = 0;
  private activeStatusTagCount = 0;
  private activeAfterimageCount = 0;
  // v2.0.0 Global ally auto-skill stagger queue (prevents 10 ultimates firing on the same frame)
  private allySkillStaggerSec = 0;
  // v1.1.0 Combat DPS/Heal meter & Politician Boss "대국민 반박 (BREAK)" state
  private heroDamageMap = new Map<string, number>();
  private heroHealMap = new Map<string, number>();
  private bossChargeCooldown = 6.5;
  private bossChargingSec = 0;
  private bossChargeMaxSec = 3.4;
  private bossBreakPct = 0;
  private bossBrokenSec = 0;
  private bossChargeSkillName = '';
  private bossChargeUnit: CombatUnit | null = null;

  constructor() {
    super('BattleScene');
  }

  private get isEcoMode(): boolean {
    return Boolean(this.syncState?.ecoMode) || this.isIdleSleeping;
  }

  private get dpr(): number {
    return getRenderDpr();
  }

  private get viewW(): number {
    return this.scale.width / this.dpr;
  }

  private get viewH(): number {
    return this.scale.height / this.dpr;
  }

  private syncHiDpiCamera() {
    const cam = this.cameras?.main;
    if (!cam) return;
    cam.setViewport(0, 0, this.scale.width, this.scale.height);
    cam.setZoom(this.dpr);
    cam.centerOn(this.viewW / 2, this.viewH / 2);
  }

  private get isScreenShakeEnabled(): boolean {
    return this.syncState?.screenShakeEnabled !== false;
  }

  private shakeCamera(duration: number, intensity: number) {
    if (!this.isScreenShakeEnabled) return;
    this.cameras?.main?.shake(duration, intensity);
  }

  private flashCamera(duration: number, r: number, g: number, b: number) {
    if (!this.isScreenShakeEnabled) return;
    this.cameras?.main?.flash(duration, r, g, b);
  }

  preload() {
    // Load lush painted 2.5D arena & 5-chapter biome backgrounds
    this.load.image('bg_yeouido', resolvePublicAsset('/assets/bg/bg_yeouido.webp'));
    this.load.image('bg_press_hall', resolvePublicAsset('/assets/bg/bg_press_hall.webp'));
    this.load.image('bg_broadcast_studio', resolvePublicAsset('/assets/bg/bg_broadcast_studio.webp'));
    this.load.image('bg_night_rally', resolvePublicAsset('/assets/bg/bg_night_rally.webp'));
    this.load.image('bg_bluehouse_garden', resolvePublicAsset('/assets/bg/bg_bluehouse_garden.webp'));
    this.load.image('bg_plenary', resolvePublicAsset('/assets/bg/bg_plenary.webp'));
    this.load.image('bg_vault', resolvePublicAsset('/assets/bg/bg_vault.webp'));
    this.load.image('bg_arena', resolvePublicAsset('/assets/bg/bg_arena.webp'));

    // Load illustrated transparent monster & boss sprites
    const uniqueMobAssets = new Set(Object.entries(MOB_ASSET_MAP));
    for (const [id, url] of uniqueMobAssets) {
      this.load.image(`mob_img_${id}`, resolvePublicAsset(url));
    }
  }

  create() {
    this.syncHiDpiCamera();
    this.createSharedVfxTextures();
    this.buildArenaBackground();

    this.unitLayer = this.add.layer().setDepth(100);
    this.vfxLayer = this.add.layer().setDepth(2000);
    this.bubbleLayer = this.add.layer().setDepth(6000);
    this.initVfxPools();

    this.generateFallbackMonsterTextures();
    this.texturesReady = true;

    // Interactive Tap-to-Slam Golden Gavel anywhere on the battlefield!
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.worldY < 90 || pointer.worldX < 64 || pointer.worldX > this.viewW - 64) return;
      this.triggerTapGavelStrike(pointer.worldX, pointer.worldY);
    });

    this.bindEvents();
    this.lastArenaBounds = this.getArenaBounds();
    EventBus.emit(EVT.REQUEST_INITIAL_SYNC, undefined);

    this.scale.on('resize', () => {
      this.syncHiDpiCamera();
      this.layoutArenaBackground();
      const prev = this.lastArenaBounds;
      const b = this.getArenaBounds();
      const prevSpanY = prev ? Math.max(1, prev.maxY - prev.minY) : 0;
      const nextSpanY = Math.max(1, b.maxY - b.minY);
      for (const u of this.units) {
        if (u.dead || u.isTruck) continue;
        u.container.x = Phaser.Math.Clamp(u.container.x, b.minX, b.maxX);
        if (prev && prevSpanY > 1 && Math.abs(nextSpanY - prevSpanY) > 24) {
          const relY = Phaser.Math.Clamp((u.container.y - prev.minY) / prevSpanY, 0.04, 0.96);
          u.container.y = Phaser.Math.Clamp(b.minY + relY * nextSpanY, b.minY, b.maxY);
        } else {
          u.container.y = Phaser.Math.Clamp(u.container.y, b.minY, b.maxY);
        }
      }
      this.lastArenaBounds = b;
    });
  }

  private cancelPendingModeReset() {
    if (this.modeResetTimer) {
      this.modeResetTimer.remove(false);
      this.modeResetTimer = null;
    }
  }

  private createSharedVfxTextures() {
    if (!this.textures.exists('empty_px')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0);
      g.fillRect(0, 0, 2, 2);
      g.generateTexture('empty_px', 2, 2);
      g.destroy();
    }
    if (!this.textures.exists('spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 12);
      g.generateTexture('spark', 24, 24);
      g.destroy();
    }
    if (!this.textures.exists('slash_arc')) {
      const g = this.add.graphics();
      g.lineStyle(10, 0xffffff, 1);
      g.beginPath();
      g.arc(32, 32, 26, Phaser.Math.DegToRad(-65), Phaser.Math.DegToRad(65), false);
      g.strokePath();
      g.lineStyle(4, 0xfef08a, 1);
      g.beginPath();
      g.arc(32, 32, 24, Phaser.Math.DegToRad(-55), Phaser.Math.DegToRad(55), false);
      g.strokePath();
      g.generateTexture('slash_arc', 64, 64);
      g.destroy();
    }
    if (!this.textures.exists('energy_comet')) {
      // Tapered glowing energy bolt for crisp non-geometric projectiles (v1.7.1)
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25);
      g.fillEllipse(24, 14, 44, 14);
      g.fillStyle(0xffffff, 0.65);
      g.fillEllipse(34, 14, 28, 9);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(44, 14, 5.5);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(45, 14, 3);
      g.generateTexture('energy_comet', 56, 28);
      g.destroy();
    }
    if (!this.textures.exists('impact_star')) {
      // Crisp 4-point starburst hit spark (v1.7.1)
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.95);
      g.fillPoints(
        [
          { x: 24, y: 2 },
          { x: 28, y: 20 },
          { x: 46, y: 24 },
          { x: 28, y: 28 },
          { x: 24, y: 46 },
          { x: 20, y: 28 },
          { x: 2, y: 24 },
          { x: 20, y: 20 },
        ],
        true
      );
      g.generateTexture('impact_star', 48, 48);
      g.destroy();
    }
    if (!this.textures.exists('cash_truck')) {
      // Gleaming Golden Special-Activity-Fund Armored Truck (2x Hi-DPI)!
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.35);
      g.fillEllipse(128, 192, 216, 36);
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(8, 0x451a03, 1);
      g.fillRoundedRect(28, 52, 148, 112, 20);
      g.strokeRoundedRect(28, 52, 148, 112, 20);
      g.fillStyle(0xfef08a, 1);
      g.fillRoundedRect(172, 80, 60, 84, 16);
      g.strokeRoundedRect(172, 80, 60, 84, 16);
      g.fillStyle(0x38bdf8, 1);
      g.fillRoundedRect(184, 92, 36, 32, 8);
      g.fillStyle(0x1e293b, 1);
      g.fillCircle(68, 168, 26);
      g.fillCircle(192, 168, 26);
      g.fillStyle(0xfde047, 1);
      g.fillCircle(68, 168, 12);
      g.fillCircle(192, 168, 12);
      g.fillStyle(0xb91c1c, 1);
      g.fillRoundedRect(48, 76, 108, 48, 10);
      g.generateTexture('cash_truck', 256, 216);
      g.destroy();
    }
    if (!this.textures.exists('ring_vfx')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.16);
      g.fillCircle(32, 32, 24);
      g.lineStyle(5, 0xffffff, 0.96);
      g.strokeCircle(32, 32, 25);
      g.generateTexture('ring_vfx', 64, 64);
      g.destroy();
    }
    if (!this.textures.exists('coin_vfx')) {
      const g = this.add.graphics();
      g.fillStyle(0xfde047, 1);
      g.lineStyle(3, 0x92400e, 1);
      g.fillCircle(12, 12, 8.5);
      g.strokeCircle(12, 12, 8.5);
      g.fillStyle(0xfef9c3, 0.9);
      g.fillCircle(9.5, 9.5, 2.5);
      g.generateTexture('coin_vfx', 24, 24);
      g.destroy();
    }
    // v2.0.0 Signature Political Satire & Weapon VFX Textures (replaces generic plain circles!)
    if (!this.textures.exists('vfx_gavel')) {
      const g = this.add.graphics();
      g.fillStyle(0x78350f, 1);
      g.lineStyle(2, 0x451a03, 1);
      g.fillRoundedRect(20, 20, 8, 26, 3);
      g.strokeRoundedRect(20, 20, 8, 26, 3);
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x451a03, 1);
      g.fillRoundedRect(8, 6, 32, 16, 5);
      g.strokeRoundedRect(8, 6, 32, 16, 5);
      g.fillStyle(0xfef08a, 0.95);
      g.fillRect(12, 9, 24, 4);
      g.fillRect(6, 7, 4, 14);
      g.fillRect(38, 7, 4, 14);
      g.generateTexture('vfx_gavel', 48, 48);
      g.destroy();
    }
    if (!this.textures.exists('vfx_warrant')) {
      const g = this.add.graphics();
      g.fillStyle(0xf8fafc, 1);
      g.lineStyle(2.5, 0x0f172a, 1);
      g.fillRoundedRect(4, 3, 28, 38, 3);
      g.strokeRoundedRect(4, 3, 28, 38, 3);
      g.fillStyle(0xdc2626, 1);
      g.fillRect(7, 7, 22, 6);
      g.fillStyle(0x475569, 0.9);
      g.fillRect(8, 17, 20, 2.5);
      g.fillRect(8, 22, 16, 2.5);
      g.fillRect(8, 27, 19, 2.5);
      g.lineStyle(2, 0xdc2626, 0.95);
      g.strokeCircle(23, 33, 4.5);
      g.generateTexture('vfx_warrant', 36, 44);
      g.destroy();
    }
    if (!this.textures.exists('vfx_shield_hex')) {
      const g = this.add.graphics();
      const hexPts = (r: number) =>
        Array.from({ length: 6 }, (_, i) => {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          return { x: 48 + Math.cos(a) * r, y: 48 + Math.sin(a) * r };
        });
      g.fillStyle(0x38bdf8, 0.22);
      g.fillPoints(hexPts(42), true);
      g.lineStyle(4, 0xfef08a, 0.95);
      g.strokePoints(hexPts(42), true);
      g.lineStyle(2, 0x7dd3fc, 0.85);
      g.strokePoints(hexPts(30), true);
      g.generateTexture('vfx_shield_hex', 96, 96);
      g.destroy();
    }
    if (!this.textures.exists('vfx_mic_wave')) {
      const g = this.add.graphics();
      g.lineStyle(6, 0xfef08a, 0.95);
      g.beginPath();
      g.arc(16, 32, 18, Phaser.Math.DegToRad(-55), Phaser.Math.DegToRad(55), false);
      g.strokePath();
      g.lineStyle(4.5, 0xffffff, 0.9);
      g.beginPath();
      g.arc(16, 32, 30, Phaser.Math.DegToRad(-50), Phaser.Math.DegToRad(50), false);
      g.strokePath();
      g.lineStyle(3, 0xfde047, 0.72);
      g.beginPath();
      g.arc(16, 32, 41, Phaser.Math.DegToRad(-44), Phaser.Math.DegToRad(44), false);
      g.strokePath();
      g.generateTexture('vfx_mic_wave', 64, 64);
      g.destroy();
    }
    if (!this.textures.exists('vfx_bill_note')) {
      const g = this.add.graphics();
      g.fillStyle(0xfbbf24, 1);
      g.lineStyle(2, 0x78350f, 1);
      g.fillRoundedRect(2, 3, 36, 18, 3);
      g.strokeRoundedRect(2, 3, 36, 18, 3);
      g.fillStyle(0xfef08a, 0.9);
      g.fillRoundedRect(6, 6, 28, 12, 2);
      g.fillStyle(0x92400e, 0.9);
      g.fillCircle(20, 12, 4);
      g.generateTexture('vfx_bill_note', 40, 24);
      g.destroy();
    }
    if (!this.textures.exists('vfx_cross_slash')) {
      const g = this.add.graphics();
      g.lineStyle(8, 0xffffff, 0.96);
      g.lineBetween(10, 10, 62, 62);
      g.lineBetween(62, 10, 10, 62);
      g.lineStyle(3.5, 0xfef08a, 1);
      g.lineBetween(14, 14, 58, 58);
      g.lineBetween(58, 14, 14, 58);
      g.generateTexture('vfx_cross_slash', 72, 72);
      g.destroy();
    }
    // Pre-baked grounded isometric floor halos (replaces per-unit Phaser.Graphics to preserve WebGL sprite batching!)
    for (const [texKey, color] of [
      ['magic_circle_LEGEND', 0xfbbf24],
      ['magic_circle_MYTHIC', 0xfb7185],
      ['magic_circle_TRANSCENDENT', 0xfef08a],
    ] as const) {
      if (!this.textures.exists(texKey)) {
        const g = this.add.graphics();
        g.fillStyle(color, 0.16);
        g.fillEllipse(32, 12, 54, 16);
        g.lineStyle(2, color, 0.78);
        g.strokeEllipse(32, 12, 52, 15);
        g.lineStyle(1.2, 0xffffff, 0.45);
        g.strokeEllipse(32, 12, 36, 10.5);
        g.generateTexture(texKey, 64, 24);
        g.destroy();
      }
    }
    if (!this.textures.exists('boss_aura_ring')) {
      const g = this.add.graphics();
      g.fillStyle(0xf43f5e, 0.18);
      g.fillEllipse(52, 20, 92, 32);
      g.lineStyle(3, 0xf43f5e, 0.92);
      g.strokeEllipse(52, 20, 88, 30);
      g.lineStyle(2, 0xfde047, 0.86);
      g.strokeEllipse(52, 20, 66, 22);
      g.generateTexture('boss_aura_ring', 104, 40);
      g.destroy();
    }
    if (!this.textures.exists('dmg_font')) {
      const cellW = 24;
      const cellH = 34;
      const cols = 16;
      const rows = Math.ceil(DMG_FONT_CHARS.length / cols);
      const fontCanvas = document.createElement('canvas');
      fontCanvas.width = cols * cellW;
      fontCanvas.height = rows * cellH;
      const ctx = fontCanvas.getContext('2d');
      const measuredAdvances: Record<number, number> = {};
      if (ctx) {
        ctx.font = '900 22px "Pretendard Variable", "Noto Sans KR", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#020617';
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < DMG_FONT_CHARS.length; i++) {
          const ch = DMG_FONT_CHARS[i];
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = col * cellW + 3;
          const y = row * cellH + cellH * 0.54;
          if (ch !== ' ') {
            ctx.strokeText(ch, x, y);
            ctx.fillText(ch, x, y);
          }
          const w = ch === ' ' ? 7 : Math.ceil(ctx.measureText(ch).width) + 2;
          measuredAdvances[ch.charCodeAt(0)] = Math.min(cellW - 1, Math.max(7, w));
        }
      }
      this.textures.addCanvas('dmg_font', fontCanvas);
      if (!this.cache.bitmapFont.exists('dmg_font')) {
        const parsed = Phaser.GameObjects.RetroFont.Parse(this, {
          image: 'dmg_font',
          width: cellW,
          height: cellH,
          chars: DMG_FONT_CHARS,
          charsPerRow: cols,
          'offset.x': 0,
          'offset.y': 0,
          'spacing.x': 0,
          'spacing.y': 0,
          lineSpacing: 0,
        });
        const runtimeChars = (
          parsed as unknown as { data?: { chars?: Record<number, { xAdvance: number }> } }
        )?.data?.chars;
        if (runtimeChars) {
          for (const [codeStr, adv] of Object.entries(measuredAdvances)) {
            const entry = runtimeChars[Number(codeStr)];
            if (entry) entry.xAdvance = adv;
          }
        }
        this.cache.bitmapFont.add('dmg_font', parsed);
      }
    }
  }

  private initVfxPools() {
    this.dmgPool = [];
    for (let i = 0; i < 18; i++) {
      const obj = this.add
        .bitmapText(0, 0, 'dmg_font', '')
        .setOrigin(0.5)
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.dmgPool.push({
        obj,
        active: false,
        age: 0,
        duration: 0.5,
        startY: 0,
        riseY: 24,
        startScale: 0.5,
        endScale: 0.5,
        startAlpha: 0.8,
      });
    }

    this.sparkPool = [];
    for (let i = 0; i < 48; i++) {
      const obj = this.add
        .image(0, 0, 'spark')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.sparkPool.push({
        obj,
        active: false,
        age: 0,
        duration: 0.3,
        startX: 0,
        startY: 0,
        dx: 0,
        dy: 0,
        startScale: 0.3,
        endScale: 0.04,
        startAlpha: 1,
      });
    }

    this.ringPool = [];
    for (let i = 0; i < 12; i++) {
      const obj = this.add
        .image(0, 0, 'ring_vfx')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.ringPool.push({
        obj,
        active: false,
        age: 0,
        duration: 0.36,
        startScale: 0.45,
        endScale: 1.75,
        startAlpha: 0.9,
      });
    }

    this.coinPool = [];
    for (let i = 0; i < 16; i++) {
      const obj = this.add
        .image(0, 0, 'coin_vfx')
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.coinPool.push({
        obj,
        active: false,
        age: 0,
        popDuration: 0.28,
        flyDuration: 0.34,
        startX: 0,
        startY: 0,
        peakX: 0,
        peakY: 0,
      });
    }

    this.hitFxPool = [];
    for (let i = 0; i < 20; i++) {
      const obj = this.add
        .image(0, 0, 'slash_arc')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.hitFxPool.push({
        obj,
        active: false,
        age: 0,
        duration: 0.17,
        startScale: 0.8,
        endScale: 1.3,
        startAlpha: 0.95,
        spinSpeed: 0,
      });
    }

    this.projPool = [];
    for (let i = 0; i < 24; i++) {
      const obj = this.add
        .image(0, 0, 'energy_comet')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false)
        .setActive(false);
      this.vfxLayer.add(obj);
      this.projPool.push({
        obj,
        active: false,
        age: 0,
        duration: 0.15,
        startX: 0,
        startY: 0,
        endX: 0,
        endY: 0,
        auraHex: 0xfef08a,
        attacker: null,
        target: null,
      });
    }
  }

  private updatePooledVfx(rawDt: number) {
    // 1. Pooled BitmapText damage & heal numbers
    for (let i = 0; i < this.dmgPool.length; i++) {
      const e = this.dmgPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      const t = e.age / e.duration;
      if (t >= 1) {
        e.active = false;
        e.obj.setVisible(false).setActive(false);
        this.activeDamageTextCount = Math.max(0, this.activeDamageTextCount - 1);
        continue;
      }
      const easeOut = 1 - (1 - t) * (1 - t) * (1 - t);
      e.obj.y = e.startY - e.riseY * easeOut;
      e.obj.setScale(e.startScale + (e.endScale - e.startScale) * easeOut);
      e.obj.setAlpha(e.startAlpha * (1 - t * t));
    }

    // 2. Pooled additive burst sparks & footstep dust
    for (let i = 0; i < this.sparkPool.length; i++) {
      const e = this.sparkPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      const t = e.age / e.duration;
      if (t >= 1) {
        e.active = false;
        e.obj.setVisible(false).setActive(false);
        continue;
      }
      const easeOut = 1 - (1 - t) * (1 - t);
      e.obj.x = e.startX + e.dx * easeOut;
      e.obj.y = e.startY + e.dy * easeOut;
      e.obj.setScale(e.startScale + (e.endScale - e.startScale) * t);
      e.obj.setAlpha(e.startAlpha * (1 - t));
    }

    // 3. Pooled expanding shockwave rings
    for (let i = 0; i < this.ringPool.length; i++) {
      const e = this.ringPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      const t = e.age / e.duration;
      if (t >= 1) {
        e.active = false;
        e.obj.setVisible(false).setActive(false);
        continue;
      }
      const easeOut = 1 - (1 - t) * (1 - t);
      e.obj.setScale(e.startScale + (e.endScale - e.startScale) * easeOut);
      e.obj.setAlpha(e.startAlpha * (1 - t));
    }

    // 4. Pooled loot coins (pop arc -> fly to top-left HUD gold counter)
    for (let i = 0; i < this.coinPool.length; i++) {
      const e = this.coinPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      if (e.age < e.popDuration) {
        const t = e.age / e.popDuration;
        const easeOut = 1 - (1 - t) * (1 - t);
        e.obj.x = e.startX + (e.peakX - e.startX) * easeOut;
        e.obj.y = e.startY + (e.peakY - e.startY) * easeOut;
        e.obj.setScale(0.58 + 0.14 * (1 - t));
        e.obj.setAlpha(1);
      } else {
        const t = (e.age - e.popDuration) / e.flyDuration;
        if (t >= 1) {
          e.active = false;
          e.obj.setVisible(false).setActive(false);
          continue;
        }
        const easeIn = t * t * t;
        e.obj.x = e.peakX + (64 - e.peakX) * easeIn;
        e.obj.y = e.peakY + (22 - e.peakY) * easeIn;
        e.obj.setScale(0.58 - 0.34 * easeIn);
        e.obj.setAlpha(1 - 0.8 * easeIn);
      }
    }

    // 5. Pooled slash arcs & ranged starburst impacts
    for (let i = 0; i < this.hitFxPool.length; i++) {
      const e = this.hitFxPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      const t = e.age / e.duration;
      if (t >= 1) {
        e.active = false;
        e.obj.setVisible(false).setActive(false);
        continue;
      }
      e.obj.setScale(e.startScale + (e.endScale - e.startScale) * t);
      e.obj.setAlpha(e.startAlpha * (1 - t));
      if (e.spinSpeed !== 0) {
        e.obj.angle += e.spinSpeed * rawDt;
      }
    }

    // 6. Pooled ranged basic-attack projectiles (zero add.image / tweens.add allocations!)
    for (let i = 0; i < this.projPool.length; i++) {
      const e = this.projPool[i];
      if (!e.active) continue;
      e.age += rawDt;
      if (e.target && !e.target.dead && e.target.container?.scene) {
        e.endX = e.target.container.x;
        e.endY = e.target.container.y - 6;
      }
      const t = e.age / e.duration;
      if (t >= 1) {
        e.active = false;
        e.obj.setVisible(false).setActive(false);
        const tgt = e.target;
        const atk = e.attacker;
        e.target = null;
        e.attacker = null;
        if (tgt && !tgt.dead && atk) {
          if (!this.isIdleSleeping) {
            this.spawnPooledHitFx(
              e.endX,
              e.endY,
              'impact_star',
              e.auraHex,
              false,
              0.45,
              1.1,
              0.15,
              300
            );
          }
          this.applyDamage(atk, tgt, 1.32, false);
        }
        continue;
      }
      e.obj.x = e.startX + (e.endX - e.startX) * t;
      e.obj.y = e.startY + (e.endY - e.startY) * t;
      e.obj.setScale(0.72 + 0.24 * t);
    }
  }

  private spawnPooledHitFx(
    x: number,
    y: number,
    texture: 'slash_arc' | 'impact_star',
    tint: number,
    flipX: boolean,
    startScale: number,
    endScale: number,
    durationSec: number,
    spinSpeed = 0
  ) {
    if (this.hitFxPool.length === 0) return;
    const e = this.hitFxPool[this.hitFxPoolCursor];
    this.hitFxPoolCursor = (this.hitFxPoolCursor + 1) % this.hitFxPool.length;
    e.active = true;
    e.age = 0;
    e.duration = durationSec;
    e.startScale = startScale;
    e.endScale = endScale;
    e.startAlpha = 0.92;
    e.spinSpeed = spinSpeed;
    e.obj
      .setTexture(texture)
      .setPosition(x, y)
      .setTint(tint)
      .setFlipX(flipX)
      .setAngle(0)
      .setScale(startScale)
      .setAlpha(0.92)
      .setVisible(true)
      .setActive(true);
  }

  private fillAliveUnits(team: 'ALLY' | 'ENEMY', out: CombatUnit[]): CombatUnit[] {
    out.length = 0;
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (!u.dead && u.team === team) out.push(u);
    }
    return out;
  }

  private buildArenaBackground() {
    this.bgImage = this.add.image(0, 0, this.textures.exists('bg_yeouido') ? 'bg_yeouido' : 'spark');
    this.bgVignette = this.add.graphics();
    this.layoutArenaBackground();

    // Floating cherry blossoms / golden embers for lush living atmosphere (10 lightweight particles)
    for (let i = 0; i < 10; i++) {
      const color = i % 3 === 0 ? 0xfda4af : i % 3 === 1 ? 0xfef08a : 0xbae6fd;
      const p = this.add.circle(
        Phaser.Math.Between(0, this.viewW),
        Phaser.Math.Between(0, this.viewH),
        Phaser.Math.FloatBetween(1.6, 3.6),
        color,
        Phaser.Math.FloatBetween(0.35, 0.78)
      );
      p.setDepth(5);
      this.ambientParticles.push({
        obj: p,
        vx: Phaser.Math.FloatBetween(-26, -8),
        vy: Phaser.Math.FloatBetween(10, 26),
      });
    }
  }

  private getBgTextureForMode(): string {
    if (this.mode === 'DUNGEON_GOLD' && this.textures.exists('bg_vault')) return 'bg_vault';
    if (
      (this.mode === 'TOWER' || this.mode === 'DUNGEON_RAID' || this.mode === 'WORLD_BOSS') &&
      this.textures.exists('bg_plenary')
    )
      return 'bg_plenary';
    if ((this.mode === 'PVP_ARENA' || this.mode === 'DUNGEON_EXP') && this.textures.exists('bg_arena'))
      return 'bg_arena';

    const stage = Math.max(1, this.syncState?.stage || 1);
    const biomeIdx = Math.floor((stage - 1) / 5) % STAGE_BIOME_KEYS.length;
    const biomeKey = STAGE_BIOME_KEYS[biomeIdx];
    if (this.textures.exists(biomeKey)) return biomeKey;
    return this.textures.exists('bg_yeouido') ? 'bg_yeouido' : 'spark';
  }

  private syncBgmTrackForArena() {
    if (this.isBossActive || this.mode !== 'IDLE_STAGE') {
      sound.setBgmTrack('BOSS_BATTLE');
      return;
    }
    const stage = Math.max(1, this.syncState?.stage || 1);
    const biomeIdx = Math.floor((stage - 1) / 5) % STAGE_BIOME_KEYS.length;
    sound.setBgmTrack(biomeIdx === 2 || biomeIdx === 3 ? 'FIELD_NIGHT' : 'FIELD_DAY');
  }

  private layoutArenaBackground() {
    const w = this.viewW;
    const h = this.viewH;
    const key = this.getBgTextureForMode();
    this.syncBgmTrackForArena();
    if (this.textures.exists(key)) {
      this.bgImage.setTexture(key);
      const tex = this.textures.get(key).getSourceImage() as HTMLImageElement;
      const scale = Math.max(w / Math.max(1, tex.width), h / Math.max(1, tex.height)) * 1.04;
      this.bgImage.setScale(scale);
      this.bgImage.setPosition(w / 2, h / 2);
      this.bgImage.setAlpha(1);
    }

    // Recolor ambient floating particles to match current chapter biome!
    const palette =
      key === 'bg_night_rally'
        ? [0xfde047, 0xfb7185, 0x38bdf8]
        : key === 'bg_broadcast_studio'
          ? [0x60a5fa, 0xf87171, 0xe2e8f0]
          : key === 'bg_bluehouse_garden'
            ? [0xfbbf24, 0x86efac, 0xfef08a]
            : key === 'bg_press_hall'
              ? [0xe0f2fe, 0xfef08a, 0x93c5fd]
              : [0xfda4af, 0xfef08a, 0xbae6fd];
    this.ambientParticles.forEach((p, idx) => {
      p.obj.setFillStyle(palette[idx % palette.length], p.obj.fillAlpha);
    });

    this.bgVignette.clear();
    // Subtle top shadow for crisp HUD readability & bottom shadow for 5x2 skill dock readability
    this.bgVignette.fillGradientStyle(0x020617, 0x020617, 0x020617, 0x020617, 0.72, 0.72, 0, 0);
    this.bgVignette.fillRect(0, 0, w, h * 0.28);
    this.bgVignette.fillGradientStyle(0x020617, 0x020617, 0x020617, 0x020617, 0, 0, 0.66, 0.66);
    this.bgVignette.fillRect(0, h * 0.72, w, h * 0.28);
  }

  private bindEvents() {
    this.unsubscribers.push(
      EventBus.on<BattleSyncPayload>(EVT.SYNC_STATE_TO_PHASER, (payload) => {
        const isInitialSync = this.syncState === null;
        const prevDeckSig =
          this.syncState?.heroes
            .map((h) => `${h.def.id}:${h.formationCol ?? ''}:${h.formationRow ?? ''}`)
            .join(',') || '';
        const nextDeckSig = payload.heroes
          .map((h) => `${h.def.id}:${h.formationCol ?? ''}:${h.formationRow ?? ''}`)
          .join(',');
        const prevStage = this.syncState?.stage;
        this.syncState = payload;

        if (payload.screenShakeEnabled === false) {
          this.cameras?.main?.shakeEffect?.reset();
          this.cameras?.main?.flashEffect?.reset();
        }
        const hideAmbient = Boolean(payload.ecoMode);
        for (let i = 0; i < this.ambientParticles.length; i++) {
          this.ambientParticles[i].obj.setVisible(!hideAmbient);
        }

        if (!this.texturesReady) {
          if (isInitialSync || prevStage !== payload.stage) {
            this.layoutArenaBackground();
          }
          return;
        }

        if (isInitialSync && this.mode === 'IDLE_STAGE') {
          this.layoutArenaBackground();
        }

        if (this.mode === 'IDLE_STAGE') {
          if (prevDeckSig !== nextDeckSig || this.getAliveUnits('ALLY').length === 0) {
            this.rebuildAllies();
          } else {
            this.refreshAllyStatsInPlace();
          }
        } else {
          // P0-2A fix: NEVER call rebuildAllies() during active PvP/Tower/Dungeon/WorldBoss
          // (prevents mid-battle full-squad revive & reviveUsed reset exploit).
          this.refreshAllyStatsInPlace();
        }

        if (this.mode === 'IDLE_STAGE' && !this.isBossActive && this.getAliveUnits('ENEMY').length === 0) {
          this.ensureIdleWaveEnemies();
        }

        if (prevStage !== undefined && prevStage !== payload.stage && this.mode === 'IDLE_STAGE') {
          this.resetIdleStage();
        } else if (isInitialSync) {
          this.emitHudNow();
        }
      })
    );

    this.unsubscribers.push(
      EventBus.on<void>(EVT.CHALLENGE_BOSS, () => {
        if (this.mode !== 'IDLE_STAGE' || this.isBossActive) return;
        this.triggerStageBoss();
      })
    );

    this.unsubscribers.push(
      EventBus.on<{ mode: 'DUNGEON_GOLD' | 'DUNGEON_EXP' | 'DUNGEON_RAID' }>(
        EVT.START_DUNGEON,
        ({ mode }) => this.startSpecialMode(mode)
      )
    );

    this.unsubscribers.push(
      EventBus.on<{ floor?: number } | undefined>(EVT.START_TOWER, (payload) =>
        this.startSpecialMode('TOWER', payload?.floor)
      )
    );

    this.unsubscribers.push(
      EventBus.on<StartPvPEvent>(EVT.START_PVP, ({ rival, rivalDeck }) =>
        this.startPvPMode(rival, rivalDeck)
      )
    );

    this.unsubscribers.push(
      EventBus.on<void>(EVT.START_WORLD_BOSS, () => this.startWorldBossMode())
    );

    this.unsubscribers.push(
      EventBus.on<void>(EVT.RETURN_IDLE, () => {
        this.cancelPendingModeReset();
        this.mode = 'IDLE_STAGE';
        this.activeRival = null;
        this.clearWorldBossState();
        this.layoutArenaBackground();
        this.resetIdleStage();
      })
    );

    this.unsubscribers.push(
      EventBus.on<void>(EVT.TRIGGER_FEVER, () => {
        if (this.mode === 'PVP_ARENA') return;
        if (this.feverPct >= 100 && this.feverActiveSec <= 0) {
          this.igniteFeverMode();
        }
      })
    );

    this.unsubscribers.push(
      EventBus.on<{ heroId: string }>(EVT.TRIGGER_HERO_SKILL, ({ heroId }) => {
        const ally = this.units.find(
          (u) => !u.dead && u.team === 'ALLY' && !u.isClone && u.heroConfig?.def.id === heroId
        );
        if (!ally || ally.skillTimer > 0.15) return;
        const enemies = this.getAliveUnits('ENEMY');
        const allies = this.getAliveUnits('ALLY');
        if (enemies.length === 0) return;
        ally.skillTimer = ally.skillCooldown;
        ally.skillReadyWaitSec = 0;
        this.castHeroSkill(ally, enemies[0], enemies, allies, true);
      })
    );

    this.unsubscribers.push(
      EventBus.on<{ heroId: string }>(EVT.RELOAD_HERO_TEXTURE, ({ heroId }) => {
        const def = CHARACTER_MAP[heroId];
        if (!def) return;
        const variants: HeroVariant[] = def.dualForm ? ['PRO', 'ANTI'] : ['ANTI'];
        Promise.all(
          variants.map(async (v) => {
            const canvas = await renderHeroToCanvas(def, v);
            if (!this.sys || !this.textures || !this.scene?.isActive()) return;
            const key = getHeroTextureKey(heroId, v);
            if (this.textures.exists(key)) this.textures.remove(key);
            this.textures.addCanvas(key, canvas);
          })
        ).then(() => {
          if (!this.sys || !this.scene?.isActive()) return;
          const customName = getHeroDisplayName(def);
          this.units.forEach((u) => {
            if (u.heroConfig?.def.id === heroId && u.sprite && u.sprite.scene) {
              const key = getHeroTextureKey(heroId, u.heroConfig.variant);
              if (this.textures.exists(key)) u.sprite.setTexture(key);
              if (u.nameText && !u.isClone) u.nameText.setText(customName);
            }
          });
        });
      })
    );

    this.unsubscribers.push(
      EventBus.on<{ sleeping: boolean }>(EVT.IDLE_SLEEP_CHANGED, ({ sleeping }) => {
        this.isIdleSleeping = Boolean(sleeping);
        if (this.cameras?.main) {
          this.cameras.main.setVisible(!this.isIdleSleeping);
        }
      })
    );

    const cleanup = () => {
      this.cancelPendingModeReset();
      this.unsubscribers.forEach((fn) => fn());
      this.unsubscribers = [];
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup);
  }

  private ensureHeroTexture(hero: CharacterDef, variant: HeroVariant): Promise<string> {
    const key = getHeroTextureKey(hero.id, variant);
    if (this.textures && this.textures.exists(key)) {
      return Promise.resolve(key);
    }
    const existing = this.pendingHeroBakes.get(key);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const canvas = await renderHeroToCanvas(hero, variant);
        if (this.sys && this.textures && !this.textures.exists(key)) {
          this.textures.addCanvas(key, canvas);
        }
      } finally {
        this.pendingHeroBakes.delete(key);
      }
      return key;
    })();

    this.pendingHeroBakes.set(key, promise);
    return promise;
  }

  private generateFallbackMonsterTextures() {
    const allTemplates = [
      ...NORMAL_MONSTERS,
      ...STAGE_BOSSES,
      DUNGEON_BOSSES.GOLD,
      DUNGEON_BOSSES.EXP,
      DUNGEON_BOSSES.RAID,
      WORLD_BOSS,
    ];
    for (const m of allTemplates) {
      const key = `mob_fb_${m.id}`;
      if (this.textures.exists(key)) continue;
      const g = this.add.graphics();
      g.fillStyle(m.color, 1);
      g.lineStyle(4, 0x0f172a, 1);
      g.fillRoundedRect(24, 24, 80, 80, 20);
      g.strokeRoundedRect(24, 24, 80, 80, 20);
      g.generateTexture(key, 128, 128);
      g.destroy();
    }
  }

  private triggerTapGavelStrike(x: number, y: number) {
    if (!this.syncState || this.tapStrikeCooldown > 0) return;
    // P0-3 fix: Disable manual tap-gavel damage & fever charge in PvP Arena for 100% fair 10v10 duels
    if (this.mode === 'PVP_ARENA') return;
    this.tapStrikeCooldown = 0.14;

    const enemies = this.getAliveUnits('ENEMY');
    sound.playHit(true);
    this.shakeCamera(70, 0.004);

    // Glowing Golden Gavel Slam Shockwave VFX (zero-allocation pooled)
    this.spawnRingVfx(x, y, 0xfde047, 0.55, 2.15, 0.28);
    this.spawnBurstParticles(x, y, 0xfde047, 6);

    // Deal real AoE tap damage based on average team ATK (huge bonus vs Cash Truck!)
    const teamAtk = Math.max(
      120,
      this.syncState.heroes.reduce((s, h) => s + h.atk, 0) * 0.45
    );
    const dummyAttacker = this.getAliveUnits('ALLY')[0];
    if (!dummyAttacker) return;

    for (const e of enemies) {
      const dist = Phaser.Math.Distance.Between(x, y, e.container.x, e.container.y);
      if (dist <= 95) {
        const mult = e.isTruck ? 3.5 : 1.15;
        this.applyDirectDamage(e, teamAtk * mult, true, true);
      }
    }

    // Manual tap contributes +16% toward Politician Boss "대국민 반박 (BREAK)" interrupt!
    if (this.bossChargingSec > 0 && this.bossChargeUnit && !this.bossChargeUnit.dead) {
      this.applyBossBreakProgress(16);
    }
  }

  private resetCombatMetrics() {
    this.heroDamageMap.clear();
    this.heroHealMap.clear();
    this.bossChargeCooldown = 6.5;
    this.bossChargingSec = 0;
    this.bossBreakPct = 0;
    this.bossBrokenSec = 0;
    this.bossChargeSkillName = '';
    this.bossChargeUnit = null;
  }

  private getTopContributors(limit = 5): HeroCombatContribution[] {
    const ids = new Set<string>([...this.heroDamageMap.keys(), ...this.heroHealMap.keys()]);
    const list: HeroCombatContribution[] = [];
    for (const heroId of ids) {
      const def = CHARACTER_MAP[heroId];
      if (!def) continue;
      list.push({
        heroId,
        name: getHeroDisplayName(def),
        rarity: def.rarity,
        damage: Math.floor(this.heroDamageMap.get(heroId) || 0),
        heal: Math.floor(this.heroHealMap.get(heroId) || 0),
      });
    }
    list.sort((a, b) => b.damage - a.damage || b.heal - a.heal);
    return list.slice(0, limit);
  }

  private applyBossBreakProgress(amountPct: number) {
    if (this.bossChargingSec <= 0 || !this.bossChargeUnit || this.bossChargeUnit.dead) return;
    this.bossBreakPct = Math.min(100, this.bossBreakPct + amountPct);
    const boss = this.bossChargeUnit;
    this.spawnBurstParticles(boss.container.x, boss.container.y - 16, 0xfde047, 5);
    if (this.bossBreakPct >= 100) {
      // BREAK SUCCESS! Cancel boss ultimate, stun 3.5s, 2x damage taken!
      this.bossChargingSec = 0;
      this.bossBreakPct = 0;
      this.bossBrokenSec = 3.5;
      this.bossChargeCooldown = 10.5;
      boss.stunSec = Math.max(boss.stunSec, 3.5);
      boss.skillTimer = Math.max(boss.skillTimer, 5.0);
      this.comboCount += 10;
      this.comboDecaySec = 4.0;
      if (this.feverActiveSec <= 0) {
        this.feverPct = Math.min(100, this.feverPct + 15);
      }
      const stageGold = getStageEnemyStats(Math.max(1, this.syncState?.stage || 1)).goldReward;
      this.pendingRewardGold += stageGold * 4;
      sound.playSummonFanfare(true, false);
      this.shakeCamera(240, 0.011);
      this.flashCamera(160, 253, 224, 71);
      this.spawnRingVfx(boss.container.x, boss.container.y, 0xfde047, 0.6, 2.5, 0.42);
      this.spawnBurstParticles(boss.container.x, boss.container.y - 10, 0xfde047, 14);
      this.spawnStatusTag(boss, '대국민 반박 BREAK! 피해×2', '#fde047');
      this.showCenterBanner('💥 대국민 반박 성공! 보스 그로기 · 피해 ×2배!', '#fde047');
      this.emitHudNow();
    }
  }

  private updatePoliticianBossBreak(simDt: number, enemies: CombatUnit[], allies: CombatUnit[]) {
    if (this.mode !== 'IDLE_STAGE' && this.mode !== 'TOWER') return;
    const polBoss = enemies.find((e) => e.isPoliticianBoss && !e.dead);
    if (!polBoss) {
      this.bossChargingSec = 0;
      this.bossBrokenSec = 0;
      this.bossChargeUnit = null;
      return;
    }

    if (this.bossBrokenSec > 0) {
      this.bossBrokenSec = Math.max(0, this.bossBrokenSec - simDt);
      return;
    }

    if (this.bossChargingSec > 0) {
      this.bossChargingSec = Math.max(0, this.bossChargingSec - simDt);
      if (this.bossChargingSec <= 0) {
        // Charge completed without interrupt -> unleash boss signature AoE blast!
        this.bossBreakPct = 0;
        this.bossChargeCooldown = 9.0;
        sound.playSkill('HEAVY');
        this.shakeCamera(220, 0.01);
        this.spawnRingVfx(polBoss.container.x, polBoss.container.y, 0xf43f5e, 0.5, 2.4, 0.4);
        this.spawnStatusTag(polBoss, `${this.bossChargeSkillName}!`, '#fb7185');
        for (const a of allies) {
          if (!a.dead) this.applyDamage(polBoss, a, 1.15, true);
        }
      }
      return;
    }

    this.bossChargeCooldown -= simDt;
    if (this.bossChargeCooldown <= 0) {
      this.bossChargeUnit = polBoss;
      this.bossChargingSec = this.bossChargeMaxSec;
      this.bossBreakPct = 0;
      const spec =
        this.mode === 'TOWER'
          ? getTowerPoliticianBoss(this.activeTowerFloor)
          : getStagePoliticianBoss(this.syncState?.stage || 5);
      this.bossChargeSkillName =
        spec?.breakSkillName || polBoss.heroConfig?.activeSkill.name || '정치 필살기';
      sound.playBossSiren();
      this.spawnRingVfx(polBoss.container.x, polBoss.container.y, 0xf59e0b, 0.45, 2.0, 0.35);
      this.spawnStatusTag(polBoss, `⚠️ 반박 찬스!`, '#fde047');
      this.emitHudNow();
    }
  }

  private igniteFeverMode() {
    this.feverPct = 0;
    this.feverActiveSec = 10 + (this.syncState?.feverBonusSec || 0);
    sound.playSummonFanfare(true, true);
    this.shakeCamera(320, 0.012);
    this.flashCamera(260, 255, 224, 110);
    this.showCenterBanner('FEVER! 여의도 광폭화 발동!', '#fde047');

    // Burst golden rings on all allies!
    this.getAliveUnits('ALLY').forEach((a) => {
      this.spawnRingVfx(a.container.x, a.container.y, 0xfde047);
      a.skillTimer = Math.min(a.skillTimer, 0.3);
    });
  }

  private clearUnits(team?: 'ALLY' | 'ENEMY') {
    this.units = this.units.filter((u) => {
      if (team && u.team !== team) return true;
      u.container.destroy();
      return false;
    });
  }

  private getAliveUnits(team: 'ALLY' | 'ENEMY'): CombatUnit[] {
    return this.units.filter((u) => u.team === team && !u.dead);
  }

  private getArenaBounds() {
    const w = this.viewW;
    const h = this.viewH;
    const minY = this.isBossActive ? Math.max(132, h * 0.31) : Math.max(114, h * 0.26);
    const maxY = Math.max(minY + 56, h - 104);
    // Wider horizontal arena (+48px) so 3-column ally squad & enemies breathe cleanly without piling up
    return {
      minX: 44,
      maxX: Math.max(220, w - 44),
      minY,
      maxY,
    };
  }

  private getRoleCombatRange(role: CombatHeroConfig['def']['role'], rawRange: number): number {
    switch (role) {
      case 'TANK':
        return Phaser.Math.Clamp(rawRange, 44, 58);
      case 'MELEE':
        return Phaser.Math.Clamp(Math.max(82, rawRange), 82, 98);
      case 'RANGED':
        return Phaser.Math.Clamp(Math.max(158, rawRange), 158, 192);
      case 'SUPPORT':
        return Phaser.Math.Clamp(Math.max(178, rawRange), 178, 212);
    }
  }

  private getAllyHomeX(role: CombatHeroConfig['def']['role'], bounds: { minX: number; maxX: number }): number {
    const spanX = Math.max(120, bounds.maxX - bounds.minX);
    switch (role) {
      case 'SUPPORT':
        return bounds.minX + Math.min(20, spanX * 0.06);
      case 'RANGED':
        return bounds.minX + Math.min(54, spanX * 0.17);
      case 'MELEE':
        return bounds.minX + Math.min(98, spanX * 0.30);
      case 'TANK':
        return bounds.minX + Math.min(138, spanX * 0.42);
    }
  }

  private rebuildAllies() {
    this.clearUnits('ALLY');
    this.reviveUsed = false;
    if (!this.syncState || this.syncState.heroes.length === 0) return;

    const bounds = this.getArenaBounds();
    const spanY = Math.max(48, bounds.maxY - bounds.minY - 16);
    const hasExplicitFormation = this.syncState.heroes.every(
      (h) => h.formationCol !== undefined && h.formationRow !== undefined
    );

    const spawnConfiguredAlly = (cfg: CombatHeroConfig, x: number, y: number) => {
      const unit = this.spawnHeroUnit(cfg, 'ALLY', x, y);
      // Symmetric PvP Arena HP normalization so late-game 10v10 fights last 12~25s instead of 0.1s!
      if (this.mode === 'PVP_ARENA') {
        const pvpHp = computePvPArenaMaxHp(cfg);
        unit.maxHp = pvpHp;
        unit.hp = pvpHp;
      }
      // Enforce active Infinite Tower 5-floor Parliamentary Rule directly in combat!
      if (this.mode === 'TOWER' && this.activeTowerRule) {
        const mod = evaluateTowerHeroModifiers(this.activeTowerRule, cfg.def, cfg.activeRole);
        if (mod.ruleApplied) {
          unit.atk = Math.max(1, Math.floor(unit.atk * mod.atkMult));
          unit.maxHp = Math.max(1, Math.floor(unit.maxHp * mod.hpMult));
          unit.hp = unit.maxHp;
          unit.critDmg += mod.critDmgAdd;
          unit.attackSpeed *= mod.aspdMult;
          unit.skillDmgMult *= mod.skillDmgMult;
          unit.finalDmgMult *= mod.finalDmgMult;
          unit.dmgTakenMult = Math.max(0.1, unit.dmgTakenMult * mod.dmgTakenMult);
          unit.skillCooldown = Math.max(1.8, unit.skillCooldown * mod.cooldownMult);
          unit.skillTimer = Math.min(unit.skillTimer, unit.skillCooldown);
        }
      }
    };

    if (hasExplicitFormation) {
      for (const cfg of this.syncState.heroes) {
        const pt = getArenaCoordForFormation(cfg.formationCol!, cfg.formationRow!, bounds);
        spawnConfiguredAlly(cfg, pt.x, pt.y);
      }
      return;
    }

    const roleRank = { TANK: 0, MELEE: 1, RANGED: 2, SUPPORT: 3 };
    const ordered = [...this.syncState.heroes].sort(
      (a, b) => roleRank[a.activeRole] - roleRank[b.activeRole]
    );

    const byRole = new Map<CombatHeroConfig['activeRole'], CombatHeroConfig[]>();
    for (const cfg of ordered) {
      const list = byRole.get(cfg.activeRole) || [];
      list.push(cfg);
      byRole.set(cfg.activeRole, list);
    }

    for (const [role, group] of byRole.entries()) {
      const baseX = this.getAllyHomeX(role, bounds);
      group.forEach((cfg, idx) => {
        const x = Phaser.Math.Clamp(baseX + (idx % 2) * 12, bounds.minX, bounds.maxX - 40);
        const y = bounds.minY + 8 + ((idx + 0.5) / Math.max(1, group.length)) * spanY;
        spawnConfiguredAlly(cfg, x, y);
      });
    }
  }

  private refreshAllyStatsInPlace() {
    if (!this.syncState) return;
    const byId = new Map(this.syncState.heroes.map((h) => [h.def.id, h]));
    let anyVariantChanged = false;
    for (const u of this.units) {
      if (u.team === 'ALLY' && u.isHero && !u.isClone && u.heroConfig) {
        const next = byId.get(u.heroConfig.def.id);
        if (!next) continue;
        const variantChanged = u.heroConfig.variant !== next.variant;
        const hpRatio = u.maxHp > 0 ? u.hp / u.maxHp : 1;
        u.heroConfig = next;
        if (variantChanged && u.sprite && u.sprite.scene) {
          anyVariantChanged = true;
          const spriteRef = u.sprite;
          const unitRef = u;
          const posX = u.container.x;
          const posY = u.container.y - 6;
          const nextVariant = next.variant;
          this.ensureHeroTexture(next.def, nextVariant).then((nextKey) => {
            if (
              !unitRef.dead &&
              unitRef.heroConfig?.variant === nextVariant &&
              spriteRef.scene &&
              this.textures.exists(nextKey)
            ) {
              spriteRef.setTexture(nextKey);
              this.spawnBurstParticles(posX, posY, nextVariant === 'ANTI' ? 0xf43f5e : 0xfde047, 9);
            }
          });
        }
        // P0-2B & P1-1 fix: Preserve PvP Arena HP normalization, Tower 5-floor rules & Backline +24 range!
        let nextAtk = next.atk;
        let nextMaxHp = this.mode === 'PVP_ARENA' ? computePvPArenaMaxHp(next) : next.maxHp;
        let nextCritDmg = next.critDmg;
        let nextAspd = next.activeAttackSpeed * next.aspdMult;
        let nextSkillCd = Math.max(3.4, next.activeSkill.cooldownSec * (1 - next.cdrPct / 100));
        let nextSkillDmgMult = next.skillDmgMult;
        let nextFinalDmgMult = next.finalDmgMult;
        let nextDmgTakenMult = next.dmgTakenMult ?? 1;

        if (this.mode === 'TOWER' && this.activeTowerRule) {
          const mod = evaluateTowerHeroModifiers(this.activeTowerRule, next.def, next.activeRole);
          if (mod.ruleApplied) {
            nextAtk = Math.max(1, Math.floor(nextAtk * mod.atkMult));
            nextMaxHp = Math.max(1, Math.floor(nextMaxHp * mod.hpMult));
            nextCritDmg += mod.critDmgAdd;
            nextAspd *= mod.aspdMult;
            nextSkillDmgMult *= mod.skillDmgMult;
            nextFinalDmgMult *= mod.finalDmgMult;
            nextDmgTakenMult = Math.max(0.1, nextDmgTakenMult * mod.dmgTakenMult);
            nextSkillCd = Math.max(1.8, nextSkillCd * mod.cooldownMult);
          }
        }

        u.atk = nextAtk;
        u.maxHp = nextMaxHp;
        u.hp = Math.min(u.maxHp, Math.max(1, u.maxHp * hpRatio));
        u.def = next.defStat;
        u.range =
          this.getRoleCombatRange(next.activeRole, next.activeAttackRange) +
          (next.formationRangeBonus || 0);
        u.critRate = next.critRate;
        u.critDmg = nextCritDmg;
        u.attackSpeed = nextAspd;
        u.skillCooldown = nextSkillCd;
        u.skillTimer = Math.min(u.skillTimer, u.skillCooldown);
        u.skillDmgMult = nextSkillDmgMult;
        u.finalDmgMult = nextFinalDmgMult;
        u.bossDmgMult = next.bossDmgMult ?? 1;
        u.dmgTakenMult = nextDmgTakenMult;
        u.evasionPct = next.evasionPct;
      }
    }
    if (anyVariantChanged) {
      this.emitHudNow();
    }
  }

  private createRarityMagicCircle(rarity: CombatHeroConfig['def']['rarity']): Phaser.GameObjects.Image | undefined {
    if (rarity !== 'LEGEND' && rarity !== 'MYTHIC' && rarity !== 'TRANSCENDENT') return undefined;
    return this.add.image(0, 25, `magic_circle_${rarity}`).setAlpha(0.9);
  }

  private spawnHeroUnit(
    cfg: CombatHeroConfig,
    team: 'ALLY' | 'ENEMY',
    x: number,
    y: number,
    isClone = false
  ): CombatUnit {
    // Seven Knights Idle crisp proportional scale (~58~72px tall so all 10 heroes & HP bars read cleanly!)
    const sizeScale = 256 / SD_HERO_CANVAS_SIZE;
    const baseScale =
      (isClone
        ? 0.18
        : cfg.def.rarity === 'TRANSCENDENT'
          ? 0.285
          : cfg.def.rarity === 'MYTHIC'
            ? 0.26
            : 0.235) * sizeScale;

    const container = this.add.container(x, y);
    this.unitLayer.add(container);

    // Lush dual-layer grounded contact shadow right beneath hero shoes (CR P1-1 fix)
    const auraRing = !isClone ? this.createRarityMagicCircle(cfg.def.rarity) : undefined;
    const outerShadow = this.add.ellipse(0, 23, 42, 12, 0x050812, 0.36);
    const shadow = this.add.ellipse(0, 22, 30, 8.5, 0x02040a, 0.68);

    const key = getHeroTextureKey(cfg.def.id, cfg.variant);
    const hasTex = this.textures.exists(key);
    const sprite = this.add.image(0, 0, hasTex ? key : 'empty_px');
    sprite.setScale(baseScale);
    if (team === 'ENEMY') sprite.setFlipX(true);
    if (isClone) sprite.setAlpha(0.75);
    if (!hasTex) {
      this.ensureHeroTexture(cfg.def, cfg.variant).then((loadedKey) => {
        if (sprite.scene && this.textures.exists(loadedKey)) {
          sprite.setTexture(loadedKey);
          sprite.setScale(baseScale);
        }
      });
    }

    const hpBg = this.add
      .rectangle(0, -35, 38, 6, 0x050914, 0.94)
      .setStrokeStyle(1.1, team === 'ALLY' ? 0xd4a93a : 0x7f1d1d, 0.85);
    const hpColor = team === 'ALLY' ? 0x22c55e : 0xef4444;
    const hpTrail = this.add.rectangle(-18, -35, 36, 4.4, 0xfef08a, 0.85).setOrigin(0, 0.5);
    const hpFill = this.add.rectangle(-18, -35, 36, 4.4, hpColor, 1).setOrigin(0, 0.5);
    const cdFill = this.add.rectangle(-18, -29.5, 0, 2.2, 0xfde047, 0.95).setOrigin(0, 0.5);

    // Render order: floor aura -> soft outer contact shadow -> dark core shadow -> sprite -> bars
    void RARITY_META;
    const children: Phaser.GameObjects.GameObject[] = [];
    if (auraRing) children.push(auraRing);
    children.push(outerShadow, shadow, sprite, hpBg, hpTrail, hpFill, cdFill);
    container.add(children);

    const cooldown = Math.max(3.4, cfg.activeSkill.cooldownSec * (1 - cfg.cdrPct / 100));
    const unitMaxHp = isClone
      ? team === 'ENEMY'
        ? Math.max(1, Math.floor(cfg.maxHp * 0.08))
        : this.mode === 'PVP_ARENA'
          ? Math.floor(computePvPArenaMaxHp(cfg) * 0.4)
          : Math.floor(cfg.maxHp * 0.45)
      : cfg.maxHp;

    const staggerSlot = this.unitCounter % 10;
    const unit: CombatUnit = {
      uid: `u_${++this.unitCounter}`,
      team,
      isHero: true,
      isClone,
      homeY: y,
      heroConfig: cfg,
      container,
      sprite,
      auraRing,
      hpBg,
      hpTrail,
      hpTrailRatio: 1,
      hpFill,
      cdFill,
      shadow,
      baseScale,
      maxHp: unitMaxHp,
      hp: unitMaxHp,
      atk: isClone ? cfg.atk * 0.55 : cfg.atk,
      def: cfg.defStat,
      range:
        this.getRoleCombatRange(cfg.activeRole, cfg.activeAttackRange) +
        (cfg.formationRangeBonus || 0),
      attackSpeed: cfg.activeAttackSpeed * cfg.aspdMult,
      moveSpeed: cfg.def.moveSpeed,
      critRate: cfg.critRate,
      critDmg: cfg.critDmg,
      skillDmgMult: cfg.skillDmgMult,
      finalDmgMult: cfg.finalDmgMult,
      bossDmgMult: cfg.bossDmgMult ?? 1,
      dmgTakenMult: cfg.dmgTakenMult ?? 1,
      evasionPct: cfg.evasionPct,
      attackTimer: 0.15 + (staggerSlot % 5) * 0.12,
      skillCooldown: cooldown,
      skillTimer: isClone ? 999 : cooldown * (0.28 + staggerSlot * 0.065),
      wobblePhase: Math.random() * Math.PI * 2,
      stunSec: 0,
      sleepSec: 0,
      silenceSec: 0,
      invincibleSec: 0,
      dmgReduceSec: 0,
      evasionBuffSec: 0,
      atkBuffSec: 0,
      atkBuffMult: 1,
      aspdBuffSec: 0,
      critDmgBuffSec: 0,
      defShredSec: 0,
      shieldHp: 0,
      lifeSec: isClone ? 9 : undefined,
      dead: false,
      goldValue: 0,
      expValue: 0,
    };

    this.units.push(unit);
    return unit;
  }

  private spawnMonsterUnit(
    template: MonsterTemplate,
    stageLevel: number,
    x: number,
    y: number,
    customHpMult = 1,
    customAtkMult = 1
  ): CombatUnit {
    const stats = getStageEnemyStats(stageLevel);
    const maxHp = Math.floor(stats.hp * template.hpMult * customHpMult);
    const atk = Math.floor(stats.atk * template.atkMult * customAtkMult);

    const container = this.add.container(x, y);
    this.unitLayer.add(container);

    const imgKey = `mob_img_${template.id}`;
    const hasArt = this.textures.exists(imgKey);
    const baseScale = hasArt
      ? (template.isBoss ? 0.36 : 0.21) * Math.min(1.25, template.scale)
      : 0.44 * template.scale;

    const shadow = this.add.ellipse(
      0,
      template.isBoss ? 48 : 26,
      template.isBoss ? 86 : 42,
      template.isBoss ? 22 : 12,
      0x000000,
      0.5
    );
    const sprite = this.add.image(0, 0, hasArt ? imgKey : `mob_fb_${template.id}`).setScale(baseScale);

    const barW = template.isBoss ? 88 : 40;
    const barH = template.isBoss ? 8.5 : 5.5;
    const barY = template.isBoss ? -52 : -34;
    const hpBg = this.add
      .rectangle(0, barY, barW + 2, barH + 1.5, 0x050914, 0.94)
      .setStrokeStyle(template.isBoss ? 1.5 : 1, template.isBoss ? 0xfde047 : 0x450a0a, 0.9);
    const hpTrail = this.add
      .rectangle(-barW / 2, barY, barW, barH, 0xffffff, 0.85)
      .setOrigin(0, 0.5);
    const hpFill = this.add
      .rectangle(-barW / 2, barY, barW, barH, template.isBoss ? 0xf59e0b : 0xef4444, 1)
      .setOrigin(0, 0.5);

    // TopHud already displays the Boss Name & HP bar; omit redundant boss nameplate when height is compact so it never overlaps TopHud ribbon (CR P0-1.3 fix)
    const nameText = undefined;

    const mobChildren: Phaser.GameObjects.GameObject[] = [shadow, sprite, hpBg, hpTrail, hpFill];
    if (nameText) mobChildren.push(nameText);
    container.add(mobChildren);

    const unit: CombatUnit = {
      uid: `m_${++this.unitCounter}`,
      team: 'ENEMY',
      isHero: false,
      isBoss: Boolean(template.isBoss),
      homeY: y,
      monsterTemplate: template,
      container,
      sprite,
      hpBg,
      hpTrail,
      hpTrailRatio: 1,
      hpFill,
      shadow,
      nameText,
      baseScale,
      maxHp,
      hp: maxHp,
      atk,
      def: Math.floor(stageLevel * 4),
      range: template.isBoss ? 92 : 60,
      attackSpeed: template.isBoss ? 0.85 : 0.95,
      moveSpeed: template.isBoss ? 68 : 86,
      critRate: 6,
      critDmg: 150,
      skillDmgMult: 1,
      finalDmgMult: 1,
      bossDmgMult: 1,
      dmgTakenMult: 1,
      evasionPct: 0,
      attackTimer: 0.4 + Math.random() * 0.4,
      skillCooldown: 6.5,
      skillTimer: 4.5,
      wobblePhase: Math.random() * Math.PI * 2,
      stunSec: 0,
      sleepSec: 0,
      silenceSec: 0,
      invincibleSec: 0,
      dmgReduceSec: 0,
      evasionBuffSec: 0,
      atkBuffSec: 0,
      atkBuffMult: 1,
      aspdBuffSec: 0,
      critDmgBuffSec: 0,
      defShredSec: 0,
      shieldHp: 0,
      dead: false,
      goldValue: stats.goldReward * (template.isBoss ? 8 : 1),
      expValue: stats.expReward * (template.isBoss ? 6 : 1),
    };

    this.units.push(unit);
    return unit;
  }

  /**
   * Spawns a real Korean/global Politician as a giant milestone Stage/Tower Boss
   * with their actual illustrated SD sprite, crimson-gold boss aura, intro shout, and signature hero skill!
   */
  private spawnPoliticianBossUnit(
    spec: PoliticianBossSpec,
    stageLevel: number,
    x: number,
    y: number,
    customHpMult = 1,
    customAtkMult = 1
  ): CombatUnit {
    const def = CHARACTER_MAP[spec.heroId] || CHARACTER_MAP.bulletproof_leader;
    const form = resolveHeroCombatForm(def, spec.variant);
    const stats = getStageEnemyStats(stageLevel);
    const maxHp = Math.floor(stats.hp * spec.hpMult * customHpMult);
    const atk = Math.floor(stats.atk * spec.atkMult * customAtkMult);

    const bossConfig: CombatHeroConfig = {
      def,
      variant: spec.variant,
      activeRole: form.role,
      activeSkill: form.skill,
      activeAttackRange: form.attackRange,
      activeAttackSpeed: form.attackSpeed,
      level: Math.max(10, stageLevel * 2),
      stars: 5,
      atk,
      maxHp,
      defStat: Math.floor(stageLevel * 5),
      critRate: 12,
      critDmg: 155,
      aspdMult: 0.9,
      skillDmgMult: 0.55,
      finalDmgMult: 1,
      bossDmgMult: 1,
      dmgTakenMult: 1,
      cdrPct: 0,
      evasionPct: 0,
    };

    const sizeScale = 256 / SD_HERO_CANVAS_SIZE;
    const baseScale = 0.41 * sizeScale;
    const container = this.add.container(x, y);
    this.unitLayer.add(container);

    // Dramatic crimson-gold Boss Magic Circle under shoes (pre-baked sprite for batched WebGL draw)
    const auraRing = this.add.image(0, 40, 'boss_aura_ring').setScale(0.92).setAlpha(0.95);

    const outerShadow = this.add.ellipse(0, 41, 78, 20, 0x050812, 0.44);
    const shadow = this.add.ellipse(0, 40, 56, 14, 0x02040a, 0.72);

    const key = getHeroTextureKey(def.id, spec.variant);
    const hasTex = this.textures.exists(key);
    const sprite = this.add.image(0, 0, hasTex ? key : 'empty_px').setScale(baseScale).setFlipX(true);
    if (!hasTex) {
      this.ensureHeroTexture(def, spec.variant).then((loadedKey) => {
        if (sprite.scene && this.textures.exists(loadedKey)) {
          sprite.setTexture(loadedKey);
          sprite.setScale(baseScale);
        }
      });
    }

    const barW = 86;
    const barH = 8.5;
    const barY = -54;
    const hpBg = this.add
      .rectangle(0, barY, barW + 2, barH + 1.5, 0x050914, 0.95)
      .setStrokeStyle(1.5, 0xfde047, 0.95);
    const hpTrail = this.add.rectangle(-barW / 2, barY, barW, barH, 0xffffff, 0.85).setOrigin(0, 0.5);
    const hpFill = this.add.rectangle(-barW / 2, barY, barW, barH, 0xf43f5e, 1).setOrigin(0, 0.5);
    const cdFill = this.add.rectangle(-barW / 2, barY + 6.5, 0, 2.5, 0xfde047, 0.95).setOrigin(0, 0.5);

    // Compact nameplate strictly below boss shoes so it never collides with TopHud!
    const nameText = this.add
      .text(0, 47, `👑 ${getHeroDisplayName(def)}`, {
        fontFamily: '"Noto Sans KR", sans-serif',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#450a0a',
        padding: { x: 5, y: 1.5 },
      })
      .setResolution(this.dpr)
      .setOrigin(0.5);

    container.add([auraRing, outerShadow, shadow, sprite, hpBg, hpTrail, hpFill, cdFill, nameText]);

    const unit: CombatUnit = {
      uid: `pboss_${++this.unitCounter}`,
      team: 'ENEMY',
      isHero: true,
      isBoss: true,
      isPoliticianBoss: true,
      homeY: y,
      heroConfig: bossConfig,
      container,
      sprite,
      auraRing,
      hpBg,
      hpTrail,
      hpTrailRatio: 1,
      hpFill,
      cdFill,
      shadow,
      nameText,
      baseScale,
      maxHp,
      hp: maxHp,
      atk,
      def: bossConfig.defStat,
      range: Math.min(130, Math.max(76, this.getRoleCombatRange(form.role, form.attackRange))),
      attackSpeed: 0.82,
      moveSpeed: 64,
      critRate: 12,
      critDmg: 155,
      skillDmgMult: 0.55,
      finalDmgMult: 1,
      bossDmgMult: 1,
      dmgTakenMult: 1,
      evasionPct: 0,
      attackTimer: 0.8,
      skillCooldown: 7.5,
      skillTimer: 3.6,
      wobblePhase: 0,
      stunSec: 0,
      sleepSec: 0,
      silenceSec: 0,
      invincibleSec: 0,
      dmgReduceSec: 0,
      evasionBuffSec: 0,
      atkBuffSec: 0,
      atkBuffMult: 1,
      aspdBuffSec: 0,
      critDmgBuffSec: 0,
      defShredSec: 0,
      shieldHp: 0,
      dead: false,
      goldValue: stats.goldReward * 12,
      expValue: stats.expReward * 9,
    };

    this.units.push(unit);
    this.showSpeechBubble(unit, spec.introLine, 'SKILL');
    return unit;
  }

  private spawnBonusCashTruck() {
    if (!this.syncState) return;
    const bounds = this.getArenaBounds();
    const y = (bounds.minY + bounds.maxY) * 0.5;
    const stats = getStageEnemyStats(this.syncState.stage);

    const container = this.add.container(this.viewW + 45, y);
    this.unitLayer.add(container);

    const shadow = this.add.ellipse(0, 28, 72, 16, 0x000000, 0.45);
    const sprite = this.add.image(0, 0, 'cash_truck').setScale(0.375).setFlipX(true);
    const hpBg = this.add.rectangle(0, -42, 68, 7, 0x020617, 0.95);
    const hpFill = this.add.rectangle(-34, -42, 68, 7, 0xfde047, 1).setOrigin(0, 0.5);
    const nameText = this.add
      .text(0, -56, '🚚 특활비 수송트럭! (연타!)', {
        fontFamily: '"Noto Sans KR", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#7c2d12',
        padding: { x: 5, y: 2 },
      })
      .setResolution(this.dpr)
      .setOrigin(0.5);

    container.add([shadow, sprite, hpBg, hpFill, nameText]);

    this.showCenterBanner('🚚 특활비 수송트럭 난입! 화면을 연타해 털어라!', '#fde047');
    sound.playCoin();

    const maxHp = Math.floor(stats.hp * 6.5);
    const truck: CombatUnit = {
      uid: `truck_${++this.unitCounter}`,
      team: 'ENEMY',
      isHero: false,
      isTruck: true,
      container,
      sprite,
      hpBg,
      hpFill,
      shadow,
      nameText,
      baseScale: 0.375,
      maxHp,
      hp: maxHp,
      atk: 1,
      def: 0,
      range: 10,
      attackSpeed: 0.1,
      moveSpeed: 38,
      critRate: 0,
      critDmg: 100,
      skillDmgMult: 1,
      finalDmgMult: 1,
      bossDmgMult: 1,
      dmgTakenMult: 1,
      evasionPct: 0,
      attackTimer: 99,
      skillCooldown: 99,
      skillTimer: 99,
      wobblePhase: 0,
      stunSec: 0,
      sleepSec: 0,
      silenceSec: 0,
      invincibleSec: 0,
      dmgReduceSec: 0,
      evasionBuffSec: 0,
      atkBuffSec: 0,
      atkBuffMult: 1,
      aspdBuffSec: 0,
      critDmgBuffSec: 0,
      defShredSec: 0,
      shieldHp: 0,
      dead: false,
      goldValue: stats.goldReward * 45,
      expValue: stats.expReward * 25,
      diaValue: 1000 + Math.min(3000, Math.max(0, this.syncState.stage - 1) * 80),
    };

    this.units.push(truck);
  }

  private clearDungeonGimmickState() {
    this.goldSwarmTotal = 20;
    this.goldSwarmSpawned = 0;
    this.goldSwarmKilled = 0;
    this.goldSwarmSpawnTimer = 0;
    this.expShieldPhase2Triggered = false;
    this.raidElapsedSec = 0;
    this.raidShockwaveTimer = 6.5;
    this.raidEnraged = false;
    this.dungeonGimmickText = '';
    this.activeTowerRule = null;
  }

  private getWaveRequiredForStage(stage: number): number {
    if (stage <= 4) return 8;
    if (stage <= 14) return 12;
    return 15;
  }

  private resetIdleStage() {
    this.cancelPendingModeReset();
    this.resetCombatMetrics();
    this.mode = 'IDLE_STAGE';
    this.waveKills = 0;
    this.waveRequired = this.getWaveRequiredForStage(this.syncState?.stage || 1);
    this.isBossActive = false;
    this.activeBossName = '';
    this.modeTransitioning = false;
    this.clearWorldBossState();
    this.clearDungeonGimmickState();
    this.layoutArenaBackground();
    this.clearUnits('ENEMY');
    this.rebuildAllies();
    this.ensureIdleWaveEnemies();
    this.emitHudNow();
  }

  private ensureIdleWaveEnemies() {
    if (!this.syncState || this.mode !== 'IDLE_STAGE' || this.isBossActive) return;
    const alive = this.getAliveUnits('ENEMY').filter((e) => !e.isTruck).length;
    // Cleaner 4-enemy wave cap in distinct vertical lanes (replaces messy 6-mob dogpile!)
    const maxWaveAlive = 4;
    const needed = maxWaveAlive - alive;
    if (needed <= 0) return;
    const bounds = this.getArenaBounds();
    const spanY = Math.max(56, bounds.maxY - bounds.minY - 24);
    const biomeIdx = Math.floor(Math.max(0, this.syncState.stage - 1) / 5) % STAGE_BIOME_KEYS.length;

    for (let i = 0; i < needed; i++) {
      const poolIdx =
        Math.random() < 0.55
          ? biomeIdx % NORMAL_MONSTERS.length
          : Math.floor(Math.random() * NORMAL_MONSTERS.length);
      const tpl = NORMAL_MONSTERS[poolIdx];
      const laneIdx = (alive + i) % maxWaveAlive;
      const minEnemyX = Math.min(bounds.maxX - 32, Math.max(bounds.minX + 150, this.viewW * 0.66));
      const x = Phaser.Math.FloatBetween(minEnemyX, bounds.maxX - 6) + (laneIdx % 2) * 10;
      const laneY = bounds.minY + 12 + ((laneIdx + 0.5) / maxWaveAlive) * spanY;
      this.spawnMonsterUnit(tpl, this.syncState.stage, Math.min(bounds.maxX - 4, x), laneY);
    }
  }

  private triggerStageBoss() {
    if (!this.syncState) return;
    this.cancelPendingModeReset();
    this.resetCombatMetrics();
    this.isBossActive = true;
    this.modeTimerSec = 35 + (this.syncState.bossTimerBonusSec || 0);
    this.syncBgmTrackForArena();
    this.clearUnits('ENEMY');
    this.rebuildAllies();

    const stage = this.syncState.stage;
    const bounds = this.getArenaBounds();
    const bossX = Math.min(bounds.maxX - 24, this.viewW * 0.74);
    const guardX = Math.min(bounds.maxX - 8, this.viewW * 0.83);
    const cy = (bounds.minY + bounds.maxY) * 0.5;
    const polBoss = getStagePoliticianBoss(stage);

    if (polBoss) {
      // Every 5th stage (5, 10, 15, ...): Iconic Politician Chapter Boss with dramatic siren + portrait banner!
      this.activeBossName = `${stage}층 보스 · ${polBoss.bossTitle}`;
      EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
        bossName: this.activeBossName,
        warningText: polBoss.warningText,
        mode: 'IDLE_STAGE',
        bossHeroId: polBoss.heroId,
        bossVariant: polBoss.variant,
      });
      sound.playBossSiren();
      this.shakeCamera(260, 0.01);

      this.spawnPoliticianBossUnit(polBoss, stage, bossX, cy);
      for (let i = 0; i < 2; i++) {
        const tpl = NORMAL_MONSTERS[(stage + i) % NORMAL_MONSTERS.length];
        this.spawnMonsterUnit(
          tpl,
          stage,
          guardX,
          bounds.minY + (i === 0 ? 18 : bounds.maxY - bounds.minY - 18)
        );
      }
    } else {
      // Regular non-milestone stage: smooth mid-boss encounter with ZERO repetitive red siren spam!
      const bossTpl = STAGE_BOSSES[(stage - 1) % STAGE_BOSSES.length];
      this.activeBossName = `${stage}층 ${bossTpl.name}`;
      this.spawnMonsterUnit(bossTpl, stage, bossX, cy);
      const guardTpl = NORMAL_MONSTERS[stage % NORMAL_MONSTERS.length];
      this.spawnMonsterUnit(guardTpl, stage, guardX, bounds.minY + 22);
    }
    this.emitHudNow();
  }

  private attachHitShieldToUnit(unit: CombatUnit, hits: number) {
    unit.hitShield = hits;
    unit.hitShieldMax = hits;
    if (!unit.hitShieldOverlay) {
      const overlay = this.add
        .circle(0, -4, 54, 0x38bdf8, 0.22)
        .setStrokeStyle(3.5, 0x7dd3fc, 0.95)
        .setBlendMode(Phaser.BlendModes.ADD);
      unit.container.add(overlay);
      unit.hitShieldOverlay = overlay;
    } else {
      unit.hitShieldOverlay.setVisible(true);
    }
    if (!unit.hitShieldLabel) {
      const lbl = this.add
        .text(0, -90, `🛡️ 타수 실드 ${hits}타`, {
          fontFamily: '"Noto Sans KR", sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#bae6fd',
          backgroundColor: '#0c4a6e',
          padding: { x: 5, y: 2 },
        })
        .setResolution(this.dpr)
        .setOrigin(0.5);
      unit.container.add(lbl);
      unit.hitShieldLabel = lbl;
    } else {
      unit.hitShieldLabel.setText(`🛡️ 타수 실드 ${hits}타`).setVisible(true);
    }
  }

  private spawnGoldSwarmWave(count: number) {
    if (!this.syncState) return;
    const bounds = this.getArenaBounds();
    const lv = Math.max(2, this.syncState.stage);
    for (let i = 0; i < count; i++) {
      if (this.goldSwarmSpawned >= this.goldSwarmTotal) break;
      this.goldSwarmSpawned += 1;
      const isFinalChief = this.goldSwarmSpawned === this.goldSwarmTotal;
      const minX = Math.min(bounds.maxX - 24, Math.max(bounds.minX + 125, this.viewW * 0.6));
      const x = Phaser.Math.FloatBetween(minX, bounds.maxX - 4);
      const y = Phaser.Math.FloatBetween(bounds.minY + 12, bounds.maxY - 12);

      if (isFinalChief) {
        const chief = this.spawnMonsterUnit(DUNGEON_BOSSES.GOLD, lv, Math.min(bounds.maxX - 18, this.viewW * 0.74), (bounds.minY + bounds.maxY) * 0.5, 0.48, 0.75);
        chief.sprite.setTint(0xfde047);
        this.showCenterBanner('👑 황금 금고 수문장 등장!', '#fde047');
      } else {
        const tpl = NORMAL_MONSTERS[(this.goldSwarmSpawned - 1) % NORMAL_MONSTERS.length];
        const mob = this.spawnMonsterUnit(tpl, lv, x, y, 1.35, 0.55);
        mob.sprite.setTint(0xfde047);
      }
    }
  }

  private startSpecialMode(
    mode: 'DUNGEON_GOLD' | 'DUNGEON_EXP' | 'DUNGEON_RAID' | 'TOWER',
    explicitTowerFloor?: number
  ) {
    if (!this.syncState) return;
    this.cancelPendingModeReset();
    this.resetCombatMetrics();
    this.mode = mode;
    this.activeRival = null;
    this.clearWorldBossState();
    this.clearDungeonGimmickState();
    this.modeTransitioning = false;
    this.isBossActive = true;
    this.modeTimerSec = 32 + (this.syncState.bossTimerBonusSec || 0);
    if (mode === 'TOWER') {
      this.activeTowerFloor = Math.max(1, explicitTowerFloor ?? this.syncState.towerFloor);
      this.activeTowerRule = getTowerFloorRule(this.activeTowerFloor);
    }
    this.layoutArenaBackground();
    this.clearUnits();
    this.rebuildAllies();

    const bounds = this.getArenaBounds();
    const cy = (bounds.minY + bounds.maxY) * 0.5;
    const bossX = Math.min(bounds.maxX - 18, this.viewW * 0.72);
    const guardX = Math.min(bounds.maxX - 6, this.viewW * 0.79);

    if (mode === 'TOWER') {
      const floor = this.activeTowerFloor;
      const rule = this.activeTowerRule || getTowerFloorRule(floor);
      const polBoss = getTowerPoliticianBoss(floor);
      const diff = getTowerDifficultySpec(floor);
      this.activeBossName = diff.isGatekeeper
        ? `본회의장 ${floor}층 관문 · ${polBoss.bossTitle}`
        : `본회의장 ${floor}층 · ${polBoss.bossTitle}`;
      this.dungeonGimmickText = `🏛️ [${rule.shortBadge}] ${rule.desc}`;
      const bossUnit = this.spawnPoliticianBossUnit(
        polBoss,
        diff.effectiveStage,
        bossX,
        cy,
        diff.bossHpMult,
        diff.bossAtkMult
      );
      if (diff.isGatekeeper) {
        bossUnit.skillCooldown = 5.8;
        bossUnit.skillTimer = 2.6;
      }
      for (let i = 0; i < 2; i++) {
        const m = NORMAL_MONSTERS[(floor + i) % NORMAL_MONSTERS.length];
        this.spawnMonsterUnit(
          m,
          Math.max(1, diff.effectiveStage - 1),
          guardX,
          bounds.minY + (i === 0 ? 22 : bounds.maxY - bounds.minY - 22),
          diff.guardHpMult,
          diff.guardAtkMult
        );
      }
      EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
        bossName: this.activeBossName,
        warningText: `${rule.name}: ${polBoss.warningText}`,
        mode: 'TOWER',
        bossHeroId: polBoss.heroId,
        bossVariant: polBoss.variant,
      });
    } else if (mode === 'DUNGEON_GOLD') {
      // Gimmick 1: 세비 금고 — 20마리 황금 괴수 떼거지 광역 학살!
      this.goldSwarmTotal = 20;
      this.goldSwarmSpawned = 0;
      this.goldSwarmKilled = 0;
      this.goldSwarmSpawnTimer = 1.1;
      this.activeBossName = '황금 금고 괴수 떼거지 (20마리)';
      this.dungeonGimmickText = '🪙 황금 떼거지 0/20 처치';
      this.spawnGoldSwarmWave(7);
      EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
        bossName: '세비 금고 · 황금 떼거지',
        warningText: '황금 괴수 20마리 연속 돌진! 광역 스킬로 쓸어버려라!',
        mode,
      });
    } else if (mode === 'DUNGEON_EXP') {
      // Gimmick 2: 지지율 유세 — 타수 실드(40타) 파괴 기믹!
      const bossTpl = DUNGEON_BOSSES.EXP;
      const lv = Math.max(2, this.syncState.stage);
      this.activeBossName = bossTpl.name;
      const boss = this.spawnMonsterUnit(bossTpl, lv, bossX, cy, 0.92, 1.15);
      this.attachHitShieldToUnit(boss, 40);
      this.dungeonGimmickText = '🛡️ 여론조작 실드 40타 (연타로 파괴!)';
      for (let i = 0; i < 2; i++) {
        const m = NORMAL_MONSTERS[(i + 1) % NORMAL_MONSTERS.length];
        this.spawnMonsterUnit(m, lv, guardX, bounds.minY + (i === 0 ? 22 : bounds.maxY - bounds.minY - 22), 0.75, 0.9);
      }
      EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
        bossName: bossTpl.name,
        warningText: '여론조작 실드(40타) 가동! 연타·공속으로 실드를 깨뜨려라!',
        mode,
      });
    } else {
      // Gimmick 3: 국정감사 레이드 — 단일 보스 7초 충격파 & 15초/HP 50% 광폭화 생존 체크!
      const bossTpl = DUNGEON_BOSSES.RAID;
      const lv = Math.max(2, this.syncState.stage);
      this.activeBossName = bossTpl.name;
      this.raidElapsedSec = 0;
      this.raidShockwaveTimer = 6.5;
      this.raidEnraged = false;
      this.dungeonGimmickText = '⚠️ 7초 충격파 · HP 50%/15초 광폭화 주의';
      const boss = this.spawnMonsterUnit(bossTpl, lv, bossX, cy, 0.95, 2.15);
      const enrageRing = this.add
        .circle(0, -4, 62, 0xf43f5e, 0.2)
        .setStrokeStyle(4, 0xfde047, 0.92)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false);
      boss.container.addAt(enrageRing, 1);
      boss.raidEnrageOverlay = enrageRing;
      EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
        bossName: bossTpl.name,
        warningText: '초거대 국감 심판룡 강림! 충격파·광폭화를 버텨라!',
        mode,
      });
    }

    sound.playBossSiren();
    this.shakeCamera(220, 0.009);
    this.emitHudNow();
  }

  private startPvPMode(rival: RankingEntry, rivalDeck: PvPDeckSnapshotItem[]) {
    if (!this.syncState) return;
    this.cancelPendingModeReset();
    this.resetCombatMetrics();
    this.mode = 'PVP_ARENA';
    this.activeRival = rival;
    // P0-3 fix: Clear any idle-stage FEVER / combo state so PvP Arena is 100% fair and symmetric!
    this.feverActiveSec = 0;
    this.feverPct = 0;
    this.comboCount = 0;
    this.comboDecaySec = 0;
    this.clearWorldBossState();
    this.clearDungeonGimmickState();
    this.modeTransitioning = false;
    this.isBossActive = true;
    this.modeTimerSec = 45;
    this.activeBossName = `${rival.nickname} 10인 덱`;
    this.layoutArenaBackground();
    this.clearUnits();
    this.rebuildAllies();

    const bounds = this.getArenaBounds();
    const squad = buildPvPRivalSquad(rival, rivalDeck);

    // Mirror rival 3x3 tactical formation onto the right half of the arena!
    for (const entry of squad.entries) {
      const mirrored = getArenaCoordForFormation(entry.col, entry.row, bounds);
      const x = Phaser.Math.Clamp(
        bounds.maxX - (mirrored.x - bounds.minX),
        Math.max(bounds.minX + 130, this.viewW * 0.56),
        bounds.maxX - 6
      );
      const enemyUnit = this.spawnHeroUnit(entry.config, 'ENEMY', x, mirrored.y);
      const pvpHp = computePvPArenaMaxHp(entry.config);
      enemyUnit.maxHp = pvpHp;
      enemyUnit.hp = pvpHp;
    }

    EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
      bossName: `VS ${rival.nickname}`,
      warningText: `원내대표 결투장! 전투력 ${formatNum(rival.combat_power)} 10v10 난투!`,
      mode: 'PVP_ARENA',
    });
    sound.playBossSiren();
    this.emitHudNow();
  }

  private clearWorldBossState() {
    this.wbDamage = 0;
    this.wbElapsedSec = 0;
    this.wbPhase = 0;
    this.wbMissileTimer = 0;
    this.wbShieldActive = false;
    this.wbEnrageActive = false;
    this.wbPhaseAnnounced = -1;
    this.wbBossUnit = null;
  }

  private createWorldBossAura(): Phaser.GameObjects.Image {
    return this.add.image(0, 54, 'boss_aura_ring').setScale(1.12).setAlpha(0.95);
  }

  private restoreUnitTint(u: CombatUnit) {
    if (!u.sprite || !u.sprite.scene) return;
    if (u.isWorldBoss) {
      if (this.wbShieldActive) {
        u.sprite.setTint(0x60a5fa);
      } else if (this.wbEnrageActive) {
        u.sprite.setTint(0xf43f5e);
      } else {
        u.sprite.setTint(0xfca5a5);
      }
      return;
    }
    if (this.mode === 'DUNGEON_GOLD' && u.team === 'ENEMY' && !u.isHero) {
      u.sprite.setTint(0xfde047);
      return;
    }
    if (this.mode === 'DUNGEON_RAID' && u.isBoss && this.raidEnraged) {
      u.sprite.setTint(0xf43f5e);
      return;
    }
    u.sprite.clearTint();
  }

  private spawnWorldBossUnit(stageLevel: number, x: number, y: number): CombatUnit {
    const stats = getStageEnemyStats(Math.max(1, stageLevel));
    const maxHp = Math.max(1e18, stats.hp * 1e9);
    const atk = Math.floor(stats.atk * WORLD_BOSS.atkMult);

    const container = this.add.container(x, y);
    this.unitLayer.add(container);

    const imgKey = `mob_img_${WORLD_BOSS.id}`;
    const hasArt = this.textures.exists(imgKey);
    const baseScale = hasArt ? 0.52 : 0.92;

    const shadow = this.add.ellipse(0, 56, 112, 28, 0x000000, 0.55);
    const auraRing = this.createWorldBossAura();
    const sprite = this.add
      .image(0, 0, hasArt ? imgKey : `mob_fb_${WORLD_BOSS.id}`)
      .setScale(baseScale)
      .setTint(0xfca5a5);

    const wbShieldOverlay = this.add
      .circle(0, -6, 62, 0x38bdf8, 0.24)
      .setStrokeStyle(4, 0x7dd3fc, 0.95)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);

    const wbEnrageOverlay = this.add
      .circle(0, -6, 68, 0xf43f5e, 0.22)
      .setStrokeStyle(4, 0xfde047, 0.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);

    const barW = 104;
    const barY = -74;
    const hpBg = this.add.rectangle(0, barY, barW, 8, 0x020617, 0.92);
    const hpFill = this.add
      .rectangle(-barW / 2, barY, barW, 8, 0xf43f5e, 1)
      .setOrigin(0, 0.5);

    const nameText = this.add
      .text(0, barY - 14, WORLD_BOSS.name, {
        fontFamily: '"Noto Sans KR", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#020617',
        strokeThickness: 4,
      })
      .setResolution(this.dpr)
      .setOrigin(0.5);

    container.add([
      shadow,
      auraRing,
      wbEnrageOverlay,
      sprite,
      wbShieldOverlay,
      hpBg,
      hpFill,
      nameText,
    ]);

    const unit: CombatUnit = {
      uid: `wb_${++this.unitCounter}`,
      team: 'ENEMY',
      isHero: false,
      isBoss: true,
      isWorldBoss: true,
      monsterTemplate: WORLD_BOSS,
      container,
      sprite,
      auraRing,
      wbShieldOverlay,
      wbEnrageOverlay,
      hpBg,
      hpFill,
      shadow,
      nameText,
      baseScale,
      maxHp,
      hp: maxHp,
      atk,
      def: Math.floor(stageLevel * 4),
      range: 108,
      attackSpeed: 0.88,
      moveSpeed: 32,
      critRate: 8,
      critDmg: 150,
      skillDmgMult: 1,
      finalDmgMult: 1,
      bossDmgMult: 1,
      dmgTakenMult: 1,
      evasionPct: 0,
      attackTimer: 0.6,
      skillCooldown: 99,
      skillTimer: 99,
      wobblePhase: 0,
      stunSec: 0,
      sleepSec: 0,
      silenceSec: 0,
      invincibleSec: 0,
      dmgReduceSec: 0,
      evasionBuffSec: 0,
      atkBuffSec: 0,
      atkBuffMult: 1,
      aspdBuffSec: 0,
      critDmgBuffSec: 0,
      defShredSec: 0,
      shieldHp: 0,
      dead: false,
      goldValue: 0,
      expValue: 0,
    };

    this.units.push(unit);
    return unit;
  }

  private startWorldBossMode() {
    if (!this.syncState) return;
    this.cancelPendingModeReset();
    this.resetCombatMetrics();
    this.mode = 'WORLD_BOSS';
    this.activeRival = null;
    // P0-3 fix: Reset carried-over idle FEVER/combo at World Boss start for fair 60s DPS ranking!
    this.feverActiveSec = 0;
    this.feverPct = 0;
    this.comboCount = 0;
    this.comboDecaySec = 0;
    this.clearWorldBossState();
    this.modeTransitioning = false;
    this.isBossActive = true;
    this.modeTimerSec = 60; // Fixed 60s DPS check (no bossTimerBonusSec)
    this.wbPhaseAnnounced = 0;
    this.activeBossName = WORLD_BOSS.name;
    this.layoutArenaBackground();
    this.clearUnits();
    this.rebuildAllies();

    const bounds = this.getArenaBounds();
    const cy = (bounds.minY + bounds.maxY) * 0.5;
    this.wbBossUnit = this.spawnWorldBossUnit(this.syncState.stage, this.viewW * 0.77, cy);

    EventBus.emit<BossWarningEvent>(EVT.BOSS_WARNING, {
      bossName: WORLD_BOSS.name,
      warningText: WORLD_BOSS.taunt,
      mode: 'WORLD_BOSS',
    });
    sound.playBossSiren();
    this.shakeCamera(280, 0.011);
    this.emitHudNow();
  }

  private fireWorldBossMissiles(boss: CombatUnit) {
    const allies = this.getAliveUnits('ALLY');
    if (allies.length === 0) return;

    sound.playSkill('HEAVY');
    this.flashCamera(160, 220, 38, 38);
    this.shakeCamera(170, 0.008);
    this.spawnStatusTag(boss, '단독 보도 미사일!', '#fb7185');

    allies.forEach((ally, idx) => {
      const missile = this.add
        .circle(boss.container.x - 18, boss.container.y - 16, 7, 0xf43f5e, 1)
        .setStrokeStyle(2.5, 0xfde047, 0.95)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.vfxLayer.add(missile);
      this.tweens.add({
        targets: missile,
        x: ally.container.x,
        y: ally.container.y - 6,
        scale: 1.4,
        delay: idx * 24,
        duration: 230,
        ease: 'Quad.easeIn',
        onComplete: () => {
          missile.destroy();
          if (!ally.dead && !boss.dead && this.mode === 'WORLD_BOSS' && !this.modeTransitioning) {
            this.spawnBurstParticles(ally.container.x, ally.container.y - 4, 0xf43f5e, 6);
            this.applyDamage(boss, ally, 1.5, true);
          }
        },
      });
    });
  }

  private updateWorldBoss(rawDt: number) {
    const boss = this.wbBossUnit;
    if (!boss || boss.dead) return;

    this.wbElapsedSec = Phaser.Math.Clamp(60 - this.modeTimerSec, 0, 60);
    const elapsed = this.wbElapsedSec;

    const nextPhase: 0 | 1 | 2 | 3 =
      elapsed < 15 ? 0 : elapsed < 30 ? 1 : elapsed < 45 ? 2 : 3;
    this.wbPhase = nextPhase;

    // Phase entry transitions
    if (nextPhase === 1 && this.wbPhaseAnnounced < 1) {
      this.wbPhaseAnnounced = 1;
      this.wbMissileTimer = 0.6;
      this.showCenterBanner('단독 보도 미사일! 광역 폭격 주의', '#fb923c');
      this.spawnStatusTag(boss, '단독! 속보!', '#fb923c');
    } else if (nextPhase === 2 && this.wbPhaseAnnounced < 2) {
      this.wbPhaseAnnounced = 2;
      this.showCenterBanner('프레임 씌우기 · 방어막 임박', '#60a5fa');
    } else if (nextPhase === 3 && this.wbPhaseAnnounced < 3) {
      this.wbPhaseAnnounced = 3;
      this.wbShieldActive = false;
      this.wbEnrageActive = true;
      boss.wbShieldOverlay?.setVisible(false);
      boss.wbEnrageOverlay?.setVisible(true);
      this.restoreUnitTint(boss);
      sound.playBossSiren();
      this.flashCamera(220, 244, 63, 94);
      this.shakeCamera(260, 0.011);
      this.showCenterBanner('속보 폭주! 피해 +50% · 총공격!', '#fde047');
      this.spawnStatusTag(boss, '받는 피해 +50%!', '#fde047');
    }

    // Phase 1: AoE missile every 3s (15~30s)
    if (nextPhase === 1) {
      this.wbMissileTimer -= rawDt;
      if (this.wbMissileTimer <= 0) {
        this.wbMissileTimer = 3.0;
        this.fireWorldBossMissiles(boss);
      }
    }

    // Phase 2: 32~37s blue shield dome (×0.3 damage taken)
    const shouldShield = elapsed >= 32 && elapsed <= 37;
    if (shouldShield && !this.wbShieldActive) {
      this.wbShieldActive = true;
      boss.wbShieldOverlay?.setVisible(true);
      this.restoreUnitTint(boss);
      sound.playSkill('BUFF');
      this.spawnRingVfx(boss.container.x, boss.container.y, 0x38bdf8);
      this.showCenterBanner('프레임 방어막 발동! 피해 -70%', '#38bdf8');
      this.spawnStatusTag(boss, '방어막 (-70%)', '#38bdf8');
    } else if (!shouldShield && this.wbShieldActive) {
      this.wbShieldActive = false;
      boss.wbShieldOverlay?.setVisible(false);
      this.restoreUnitTint(boss);
      this.spawnStatusTag(boss, '방어막 해제!', '#fde047');
    }

    // Pulse visual overlays
    if (this.wbShieldActive && boss.wbShieldOverlay) {
      const pulse = 1 + Math.sin(elapsed * 8) * 0.06;
      boss.wbShieldOverlay.setScale(pulse);
    }
    if (this.wbEnrageActive && boss.wbEnrageOverlay) {
      const pulse = 1 + Math.sin(elapsed * 12) * 0.09;
      boss.wbEnrageOverlay.setScale(pulse);
    }
  }

  private finishWorldBossMode() {
    if (!this.syncState || this.modeTransitioning) return;
    this.modeTransitioning = true;

    const totalDamage = Math.floor(this.wbDamage);
    const stage = Math.max(1, this.syncState.stage);

    sound.playSummonFanfare(true, true);
    this.showCenterBanner(`월드보스 종료 · 누적 ${formatNum(totalDamage)}`, '#fde047');

    EventBus.emit<BattleModeCompleteEvent>(EVT.MODE_COMPLETE, {
      mode: 'WORLD_BOSS',
      victory: true,
      stageOrFloor: stage,
      goldReward: 0,
      expReward: 0,
      diaReward: 0,
      damageDealt: totalDamage,
      damageBreakdown: this.getTopContributors(5),
    });

    this.cancelPendingModeReset();
    this.modeResetTimer = this.time.delayedCall(isQaMode() ? 180 : 1400, () => {
      this.modeResetTimer = null;
      this.mode = 'IDLE_STAGE';
      this.activeRival = null;
      this.clearWorldBossState();
      this.layoutArenaBackground();
      this.resetIdleStage();
    });
  }

  update(_time: number, deltaMs: number) {
    if (!this.texturesReady || !this.syncState) return;

    const qaActive = isQaMode();

    // Micro hitstop for crunchy commercial game weight (bypassed in ?qa=1 10x speedhack mode)
    if (!qaActive && this.hitstopMs > 0) {
      this.hitstopMs -= deltaMs;
      return;
    }

    const speed = qaActive ? QA_SPEED_MULTIPLIER : this.syncState.gameSpeed || 1;
    const feverTimeBoost = this.feverActiveSec > 0 ? 1.35 : 1.0;
    // Allow up to 66ms per frame so 30FPS Eco mode keeps 100% accurate DPS & timers
    const clampedFrameSec = Math.min(0.066, deltaMs / 1000);
    // Split 2x/3x into substeps so 30FPS mobile never loses DPS to a single-step clamp
    const subSteps = qaActive ? 4 : Math.max(1, Math.ceil(speed));
    const simDtPerStep = (clampedFrameSec * speed) / subSteps;
    const dt = simDtPerStep * feverTimeBoost;
    // Speed-synced non-fever simulation delta for timers, boss patterns & fever duration (fixes 3x timer exploit!)
    const simDt = simDtPerStep * subSteps;
    const rawDt = Math.min(0.066, (deltaMs / 1000) * (qaActive ? 4 : 1));

    this.updatePooledVfx(rawDt);

    if (this.tapStrikeCooldown > 0) this.tapStrikeCooldown -= rawDt;
    if (this.cutInCooldown > 0) this.cutInCooldown -= rawDt;

    // Combo decay & Fever countdown (speed-synced so 3x speed doesn't grant 3x fever attacks)
    if (this.comboDecaySec > 0) {
      this.comboDecaySec -= simDt;
      if (this.comboDecaySec <= 0) this.comboCount = 0;
    }
    if (this.feverActiveSec > 0) {
      this.feverActiveSec = Math.max(0, this.feverActiveSec - simDt);
      // Throttled golden embers during Fever (disabled in Eco mode for cool thermals)
      if (!this.isEcoMode) {
        this.feverEmberAcc += rawDt;
        if (this.feverEmberAcc >= 0.2) {
          this.feverEmberAcc = 0;
          this.spawnBurstParticles(
            Phaser.Math.Between(30, this.viewW - 30),
            Phaser.Math.Between(this.viewH * 0.35, this.viewH * 0.85),
            0xfde047,
            1
          );
        }
      }
    } else if (
      this.mode !== 'PVP_ARENA' &&
      this.feverPct >= 100 &&
      this.syncState.vipPassActive &&
      (this.mode !== 'WORLD_BOSS' || (this.syncState.autoSkill ?? true))
    ) {
      this.igniteFeverMode();
    }

    // Floating cherry blossoms / embers drift (paused in Eco mode)
    if (!this.isEcoMode) {
      const w = this.viewW;
      const h = this.viewH;
      const feverDrift = this.feverActiveSec > 0 ? 2.4 : 1;
      for (let i = 0; i < this.ambientParticles.length; i++) {
        const p = this.ambientParticles[i];
        p.obj.x += p.vx * rawDt * feverDrift;
        p.obj.y += p.vy * rawDt;
        if (p.obj.x < -10) p.obj.x = w + 10;
        if (p.obj.y > h + 10) {
          p.obj.y = -10;
          p.obj.x = Phaser.Math.Between(0, w);
        }
      }
    }

    // Bonus Cash Truck spawner in Idle Stage!
    if (this.mode === 'IDLE_STAGE' && !this.isBossActive) {
      const hasTruck = this.units.some((u) => !u.dead && u.isTruck);
      if (!hasTruck) {
        this.truckSpawnCooldown -= rawDt;
        if (this.truckSpawnCooldown <= 0) {
          this.truckSpawnCooldown = Phaser.Math.FloatBetween(42, 56);
          this.spawnBonusCashTruck();
        }
      }
    }

    for (let step = 0; step < subSteps; step++) {
      if (this.allySkillStaggerSec > 0) {
        this.allySkillStaggerSec = Math.max(0, this.allySkillStaggerSec - simDtPerStep);
      }
      const stepAllies = this.fillAliveUnits('ALLY', this.allyBuf);
      const stepEnemies = this.fillAliveUnits('ENEMY', this.enemyBuf);
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead) continue;
        this.updateUnit(
          u,
          dt,
          u.team === 'ALLY' ? stepEnemies : stepAllies,
          u.team === 'ALLY' ? stepAllies : stepEnemies
        );
      }
      // Fair FIFO auto-skill dispatcher for allies (speed-synced stagger, no distance starvation!)
      this.dispatchAutoAllySkills(stepAllies, stepEnemies);
      // In-place compaction when any unit died during this substep
      let writeIdx = 0;
      for (let i = 0; i < this.units.length; i++) {
        if (!this.units[i].dead) {
          if (writeIdx !== i) this.units[writeIdx] = this.units[i];
          writeIdx++;
        }
      }
      this.units.length = writeIdx;
    }
    const allies = this.fillAliveUnits('ALLY', this.allyBuf);

    // 2.5D depth sorting by Y position
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      u.container.setDepth(100 + Math.floor(u.container.y));
    }

    // Speech bubbles ticker (clean 1-at-a-time satire banter!)
    this.bubbleTimer -= rawDt;
    if (this.bubbleTimer <= 0 && allies.length > 0) {
      this.bubbleTimer = this.isEcoMode ? Phaser.Math.FloatBetween(4.4, 5.8) : Phaser.Math.FloatBetween(3.1, 4.4);
      const speaker = allies[Math.floor(Math.random() * allies.length)];
      if (speaker && speaker.heroConfig && !speaker.isClone) {
        const lines = getCharacterDialogues(speaker.heroConfig.def.id, speaker.heroConfig.variant).battleLines;
        const line = lines[Math.floor(Math.random() * lines.length)];
        if (line) this.showSpeechBubble(speaker, line, 'ATTACK');
      }
    }

    this.handleModeLifecycle(dt, simDt);

    // Batch flush rewards to React store (850ms reduces React state commits by >2x)
    this.rewardFlushAcc += rawDt;
    if (
      this.rewardFlushAcc >= 0.85 &&
      (this.pendingRewardGold > 0 ||
        this.pendingRewardExp > 0 ||
        this.pendingRewardDia > 0 ||
        this.pendingKills > 0)
    ) {
      EventBus.emit<RewardGainedEvent>(EVT.REWARD_GAINED, {
        gold: Math.floor(this.pendingRewardGold),
        exp: Math.floor(this.pendingRewardExp),
        dia: Math.floor(this.pendingRewardDia),
        kills: this.pendingKills,
      });
      this.pendingRewardGold = 0;
      this.pendingRewardExp = 0;
      this.pendingRewardDia = 0;
      this.pendingKills = 0;
      this.rewardFlushAcc = 0;
    }

    this.hudEmitAcc += rawDt;
    const hudInterval = this.isEcoMode ? 0.34 : 0.24;
    if (this.hudEmitAcc >= hudInterval) {
      this.hudEmitAcc = 0;
      this.emitHudNow();
    }
  }

  private fireRaidShockwave(boss: CombatUnit) {
    const allies = this.getAliveUnits('ALLY');
    if (allies.length === 0) return;

    sound.playBossSiren();
    this.showCenterBanner('⚠️ 심판룡 충격파! 전원 증인 출석!', '#fb7185');
    this.spawnStatusTag(boss, '충격파 예고!', '#fb7185');

    const warnRing = this.add
      .circle(boss.container.x, boss.container.y, 26, 0xf43f5e, 0.16)
      .setStrokeStyle(4, 0xf43f5e, 0.95)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.vfxLayer.add(warnRing);
    this.tweens.add({
      targets: warnRing,
      scale: 8.5,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        warnRing.destroy();
        if (boss.dead || this.mode !== 'DUNGEON_RAID' || this.modeTransitioning) return;
        sound.playSkill('HEAVY');
        this.shakeCamera(220, 0.01);
        this.flashCamera(150, 220, 38, 38);
        const curAllies = this.getAliveUnits('ALLY');
        const mult = this.raidEnraged ? 1.85 : 1.45;
        curAllies.forEach((a) => {
          this.spawnRingVfx(a.container.x, a.container.y, 0xf43f5e);
          this.applyDamage(boss, a, mult, true);
        });
      },
    });
  }

  private updateDungeonGimmicks(rawDt: number, enemies: CombatUnit[]) {
    if (this.mode === 'DUNGEON_GOLD') {
      const remaining = Math.max(0, this.goldSwarmTotal - this.goldSwarmKilled);
      this.dungeonGimmickText = `🪙 황금 떼거지 ${this.goldSwarmKilled}/${this.goldSwarmTotal} 처치 (남은 ${remaining})`;
      if (this.goldSwarmSpawned < this.goldSwarmTotal) {
        this.goldSwarmSpawnTimer -= rawDt;
        const needMore = enemies.length < 6 || this.goldSwarmSpawnTimer <= 0;
        if (needMore && enemies.length < 9) {
          this.goldSwarmSpawnTimer = 1.25;
          const batch = Math.min(3, this.goldSwarmTotal - this.goldSwarmSpawned);
          this.spawnGoldSwarmWave(batch);
        }
      }
      return;
    }

    if (this.mode === 'DUNGEON_EXP') {
      const boss = enemies.find((e) => e.isBoss);
      if (!boss) return;
      if (boss.shieldBrokenSec && boss.shieldBrokenSec > 0) {
        boss.shieldBrokenSec = Math.max(0, boss.shieldBrokenSec - rawDt);
        this.dungeonGimmickText = `💥 실드 파괴! 피해 2배 (${boss.shieldBrokenSec.toFixed(1)}초)`;
      } else if (boss.hitShield && boss.hitShield > 0) {
        this.dungeonGimmickText = `🛡️ 여론조작 실드 ${boss.hitShield}타 남음`;
        if (boss.hitShieldOverlay) {
          boss.hitShieldOverlay.setScale(1 + Math.sin(this.time.now * 0.008) * 0.06);
        }
      } else {
        this.dungeonGimmickText = '⚡ 실드 해제 · 집중 화력!';
      }

      // Phase 2 shield refresh at 50% HP (once), only AFTER Phase 1 shield-break burst window ends
      if (
        !this.expShieldPhase2Triggered &&
        boss.hp <= boss.maxHp * 0.5 &&
        (!boss.hitShield || boss.hitShield <= 0) &&
        (!boss.shieldBrokenSec || boss.shieldBrokenSec <= 0)
      ) {
        this.expShieldPhase2Triggered = true;
        boss.shieldBrokenSec = 0;
        this.attachHitShieldToUnit(boss, 30);
        sound.playSkill('BUFF');
        this.spawnRingVfx(boss.container.x, boss.container.y, 0x38bdf8);
        this.showCenterBanner('🛡️ 긴급 여론조작! 2차 실드 30타 발동!', '#38bdf8');
      }
      return;
    }

    if (this.mode === 'DUNGEON_RAID') {
      const boss = enemies.find((e) => e.isBoss);
      if (!boss) return;
      this.raidElapsedSec += rawDt;

      // Enrage check at 15s or 50% HP
      if (!this.raidEnraged && (this.raidElapsedSec >= 15 || boss.hp <= boss.maxHp * 0.5)) {
        this.raidEnraged = true;
        boss.atk = Math.floor(boss.atk * 1.45);
        boss.attackSpeed *= 1.35;
        boss.raidEnrageOverlay?.setVisible(true);
        this.restoreUnitTint(boss);
        sound.playBossSiren();
        this.shakeCamera(260, 0.011);
        this.flashCamera(200, 244, 63, 94);
        this.showCenterBanner('🔥 심판룡 광폭화! 탱커·힐러 생존 총력전!', '#fb7185');
        this.spawnStatusTag(boss, '국감 광폭화!', '#fb7185');
      }

      if (this.raidEnraged && boss.raidEnrageOverlay) {
        boss.raidEnrageOverlay.setScale(1 + Math.sin(this.raidElapsedSec * 12) * 0.08);
      }

      this.raidShockwaveTimer -= rawDt;
      if (this.raidShockwaveTimer <= 0) {
        this.raidShockwaveTimer = this.raidEnraged ? 5.5 : 7.0;
        this.fireRaidShockwave(boss);
      }

      this.dungeonGimmickText = this.raidEnraged
        ? `🔥 광폭화 활성 · 충격파 ${Math.max(0, Math.ceil(this.raidShockwaveTimer))}초`
        : `⚠️ 전군 충격파까지 ${Math.max(0, Math.ceil(this.raidShockwaveTimer))}초`;
    }
  }

  private handleModeLifecycle(dt: number, rawDt: number) {
    if (!this.syncState || this.modeTransitioning) return;
    const allies = this.getAliveUnits('ALLY');
    const enemies = this.getAliveUnits('ENEMY');

    if (allies.length === 0) {
      if (this.mode === 'IDLE_STAGE') {
        if (this.isBossActive) {
          const bossUnit = enemies.find((e) => e.isBoss);
          const bossHpPct = bossUnit
            ? Math.max(1, Math.round((bossUnit.hp / Math.max(1, bossUnit.maxHp)) * 100))
            : 50;
          EventBus.emit<BossDefeatEvent>(EVT.BOSS_DEFEAT, {
            stage: this.syncState.stage,
            reason: 'WIPE',
            bossName: this.activeBossName || `${this.syncState.stage}층 보스`,
            bossHpPct,
            bossHeroId: bossUnit?.heroConfig?.def.id,
            topContributors: this.getTopContributors(3),
          });
        }
        this.resetCombatMetrics();
        this.isBossActive = false;
        this.waveKills = 0;
        this.rebuildAllies();
        this.clearUnits('ENEMY');
        this.ensureIdleWaveEnemies();
      } else if (this.mode === 'WORLD_BOSS') {
        this.finishWorldBossMode();
      } else {
        this.finishSpecialMode(false);
      }
      return;
    }

    if (this.isBossActive && this.modeTimerSec > 0) {
      this.modeTimerSec -= rawDt;
      if (this.mode === 'WORLD_BOSS' && this.modeTimerSec > 0) {
        this.updateWorldBoss(rawDt);
      } else if (
        (this.mode === 'DUNGEON_GOLD' ||
          this.mode === 'DUNGEON_EXP' ||
          this.mode === 'DUNGEON_RAID') &&
        this.modeTimerSec > 0
      ) {
        this.updateDungeonGimmicks(rawDt, enemies);
      } else if ((this.mode === 'IDLE_STAGE' || this.mode === 'TOWER') && this.modeTimerSec > 0) {
        this.updatePoliticianBossBreak(rawDt, enemies, allies);
      }
      if (this.modeTimerSec <= 0) {
        if (this.mode === 'IDLE_STAGE') {
          const bossUnit = enemies.find((e) => e.isBoss);
          const bossHpPct = bossUnit
            ? Math.max(1, Math.round((bossUnit.hp / Math.max(1, bossUnit.maxHp)) * 100))
            : 50;
          EventBus.emit<BossDefeatEvent>(EVT.BOSS_DEFEAT, {
            stage: this.syncState.stage,
            reason: 'TIMEOUT',
            bossName: this.activeBossName || `${this.syncState.stage}층 보스`,
            bossHpPct,
            bossHeroId: bossUnit?.heroConfig?.def.id,
            topContributors: this.getTopContributors(3),
          });
          this.resetCombatMetrics();
          this.isBossActive = false;
          this.waveKills = 0;
          this.clearUnits('ENEMY');
          this.rebuildAllies();
          this.ensureIdleWaveEnemies();
        } else if (this.mode === 'WORLD_BOSS') {
          this.finishWorldBossMode();
        } else if (this.mode === 'PVP_ARENA') {
          const allyRatio =
            allies.reduce((s, u) => s + Math.max(0, u.hp), 0) /
            Math.max(1, allies.reduce((s, u) => s + Math.max(1, u.maxHp), 0));
          const enemyRatio =
            enemies.reduce((s, u) => s + Math.max(0, u.hp), 0) /
            Math.max(1, enemies.reduce((s, u) => s + Math.max(1, u.maxHp), 0));
          this.finishSpecialMode(allyRatio >= enemyRatio);
        } else {
          this.finishSpecialMode(false);
        }
        return;
      }
    }

    if (this.mode === 'WORLD_BOSS') {
      return;
    }

    if (this.mode === 'IDLE_STAGE') {
      if (this.isBossActive) {
        if (enemies.length === 0) {
          this.modeTransitioning = true;
          const clearedStage = this.syncState.stage;
          const wasPolBoss = getStagePoliticianBoss(clearedStage);
          sound.playSummonFanfare(true, Boolean(wasPolBoss));
          this.celebrateAllyVictory();
          this.showCenterBanner(
            wasPolBoss
              ? `🏆 ${clearedStage}층 정치인 보스 격파!`
              : `스테이지 ${clearedStage} 돌파!`,
            '#fde047'
          );
          EventBus.emit(EVT.STAGE_CLEARED, { clearedStage });
          this.cancelPendingModeReset();
          this.modeResetTimer = this.time.delayedCall(isQaMode() ? 140 : 1150, () => {
            this.modeResetTimer = null;
            this.isBossActive = false;
            this.waveKills = 0;
            this.waveRequired = this.getWaveRequiredForStage(this.syncState?.stage || 1);
            this.modeTransitioning = false;
            this.rebuildAllies();
            this.ensureIdleWaveEnemies();
          });
        }
      } else {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = 0.6;
          this.ensureIdleWaveEnemies();
        }
        if (this.waveKills >= this.waveRequired && this.syncState.autoBoss) {
          this.triggerStageBoss();
        }
      }
    } else if (this.mode === 'DUNGEON_GOLD') {
      if (this.goldSwarmSpawned >= this.goldSwarmTotal && enemies.length === 0) {
        this.finishSpecialMode(true);
      }
    } else if (enemies.length === 0) {
      this.finishSpecialMode(true);
    }
  }

  private finishSpecialMode(victory: boolean) {
    if (!this.syncState || this.modeTransitioning) return;
    this.modeTransitioning = true;

    const stage = Math.max(1, this.syncState.stage);
    const base = getStageEnemyStats(stage);
    let goldReward = 0;
    let expReward = 0;
    let diaReward = 0;

    if (victory) {
      sound.playSummonFanfare(true, this.mode === 'PVP_ARENA' || this.mode === 'TOWER');
      if (this.mode === 'DUNGEON_GOLD' || this.mode === 'DUNGEON_EXP' || this.mode === 'DUNGEON_RAID') {
        const kind =
          this.mode === 'DUNGEON_GOLD' ? 'gold' : this.mode === 'DUNGEON_EXP' ? 'exp' : 'raid';
        const dRes = computeDungeonBaseRewards(
          kind,
          stage,
          this.syncState.goldBonusPct,
          this.syncState.expBonusPct
        );
        goldReward = dRes.goldReward;
        expReward = dRes.expReward;
        diaReward = dRes.diaReward;
      } else if (this.mode === 'TOWER') {
        const towerDiff = getTowerDifficultySpec(this.activeTowerFloor);
        const towerBase = getStageEnemyStats(Math.max(stage, towerDiff.effectiveStage));
        goldReward = Math.floor(towerBase.goldReward * 65);
        expReward = Math.floor(towerBase.expReward * 65);
        diaReward =
          (this.activeTowerFloor % 5 === 0 ? 3200 : 1500) +
          Math.min(3500, this.activeTowerFloor * 35);
      } else if (this.mode === 'PVP_ARENA') {
        goldReward = Math.floor(base.goldReward * PVP_WIN_GOLD_MULT);
        diaReward = PVP_WIN_DIA_REWARD;
      }
      this.showCenterBanner(
        this.mode === 'PVP_ARENA' ? '결투장 승리! 원내대표 등극!' : '공략 대성공!',
        '#4ade80'
      );
    } else {
      this.showCenterBanner(
        this.mode === 'PVP_ARENA' ? '결투장 패배... 재도전하라!' : '공략 실패! 강화 후 재도전',
        '#f87171'
      );
    }

    const finishedMode = this.mode;
    const finishedRival = this.activeRival || undefined;
    const stageOrFloor = finishedMode === 'TOWER' ? this.activeTowerFloor : stage;

    EventBus.emit<BattleModeCompleteEvent>(EVT.MODE_COMPLETE, {
      mode: finishedMode,
      victory,
      stageOrFloor,
      goldReward,
      expReward,
      diaReward,
      rival: finishedRival,
      damageBreakdown: this.getTopContributors(5),
    });

    this.cancelPendingModeReset();
    this.modeResetTimer = this.time.delayedCall(isQaMode() ? 180 : 1400, () => {
      this.modeResetTimer = null;
      this.mode = 'IDLE_STAGE';
      this.activeRival = null;
      this.layoutArenaBackground();
      this.resetIdleStage();
    });
  }

  private updateUnit(
    u: CombatUnit,
    dt: number,
    opponents: CombatUnit[],
    allies: CombatUnit[]
  ) {
    // Soft grounded breath pulse on pre-baked magic circle (zero Graphics rotation distortion!)
    if (u.auraRing && !this.isIdleSleeping) {
      u.auraRing.setAlpha(0.76 + Math.sin(u.wobblePhase * 1.4) * 0.18);
    }

    // Bonus Cash Truck drives steadily right-to-left across the screen!
    if (u.isTruck) {
      u.container.x -= u.moveSpeed * dt;
      u.wobblePhase += dt * 14;
      u.sprite.y = -Math.abs(Math.sin(u.wobblePhase)) * 3.5;
      u.hpFill.setScale(Phaser.Math.Clamp(u.hp / u.maxHp, 0, 1), 1);
      if (u.container.x < -50) {
        this.killUnit(u, false);
      }
      return;
    }

    if (u.lifeSec !== undefined) {
      u.lifeSec -= dt;
      if (u.lifeSec <= 0) {
        this.killUnit(u, false);
        return;
      }
    }

    if (u.stunSec > 0) u.stunSec = Math.max(0, u.stunSec - dt);
    if (u.sleepSec > 0) u.sleepSec = Math.max(0, u.sleepSec - dt);
    if (u.silenceSec > 0) u.silenceSec = Math.max(0, u.silenceSec - dt);
    if (u.invincibleSec > 0) u.invincibleSec = Math.max(0, u.invincibleSec - dt);
    if (u.dmgReduceSec > 0) u.dmgReduceSec = Math.max(0, u.dmgReduceSec - dt);
    if (u.evasionBuffSec > 0) u.evasionBuffSec = Math.max(0, u.evasionBuffSec - dt);
    if (u.atkBuffSec > 0) {
      u.atkBuffSec = Math.max(0, u.atkBuffSec - dt);
      if (u.atkBuffSec === 0) u.atkBuffMult = 1;
    }
    if (u.aspdBuffSec > 0) u.aspdBuffSec = Math.max(0, u.aspdBuffSec - dt);
    if (u.critDmgBuffSec > 0) u.critDmgBuffSec = Math.max(0, u.critDmgBuffSec - dt);
    if (u.defShredSec > 0) u.defShredSec = Math.max(0, u.defShredSec - dt);

    const hpRatio = Phaser.Math.Clamp(u.hp / u.maxHp, 0, 1);
    u.hpFill.setScale(hpRatio, 1);
    if (u.hpTrail) {
      const prevTrail = u.hpTrailRatio ?? hpRatio;
      const nextTrail =
        hpRatio >= prevTrail
          ? hpRatio
          : Math.max(hpRatio, prevTrail - Math.max(0.015, (prevTrail - hpRatio) * Math.min(1, dt * 4.8)));
      u.hpTrailRatio = nextTrail;
      u.hpTrail.setScale(nextTrail, 1);
    }
    if (u.cdFill && u.isHero && !u.isClone) {
      const cdRatio = Phaser.Math.Clamp(1 - u.skillTimer / u.skillCooldown, 0, 1);
      u.cdFill.width = (u.isBoss ? 86 : 36) * cdRatio;
    }

    if (u.stunSec > 0 || u.sleepSec > 0) {
      u.sprite.setAngle(u.sleepSec > 0 ? 15 : Math.sin(u.wobblePhase * 18) * 11);
      u.wobblePhase += dt;
      return;
    }

    const target = this.findTarget(u, opponents);
    if (!target) {
      u.wobblePhase += dt * 5;
      const breath = Math.sin(u.wobblePhase) * 0.04;
      u.sprite.setScale(u.baseScale * (1 + breath), u.baseScale * (1 - breath));
      u.sprite.setAngle(0);
      return;
    }

    const dx = target.container.x - u.container.x;
    const dy = target.container.y - u.container.y;
    const dist = Math.hypot(dx, dy);

    if (Math.abs(dx) > 4) {
      // Heroes art faces RIGHT; monster art faces LEFT
      if (u.isHero) {
        u.sprite.setFlipX(dx < 0);
      } else {
        u.sprite.setFlipX(dx > 0);
      }
    }

    // Skill cooldown tick (Ally auto-casts are dispatched fairly in FIFO order by dispatchAutoAllySkills)
    if (u.isHero && !u.isClone && u.silenceSec <= 0) {
      const feverCd = u.team === 'ALLY' && this.feverActiveSec > 0 ? 1.45 : 1.0;
      u.skillTimer = Math.max(0, u.skillTimer - dt * feverCd);
      if (u.team === 'ALLY') {
        if (u.skillTimer <= 0) {
          u.skillReadyWaitSec = (u.skillReadyWaitSec ?? 0) + dt;
        } else {
          u.skillReadyWaitSec = 0;
        }
      } else if (u.skillTimer <= 0 && dist <= Math.max(u.range + 100, 220)) {
        u.skillTimer = u.skillCooldown;
        this.castHeroSkill(u, target, opponents, allies);
        return;
      }
    }

    const bounds = this.getArenaBounds();

    // Strong Elliptical Boids Separation + Y-Lane Anchor (keeps 3-column formation crystal clear!)
    let sepX = 0;
    let sepY = 0;
    for (const ally of allies) {
      if (ally === u) continue;
      let adx = u.container.x - ally.container.x;
      let ady = u.container.y - ally.container.y;
      if (Math.abs(adx) < 0.5 && Math.abs(ady) < 0.5) {
        adx = (u.uid > ally.uid ? 1 : -1) * 2;
        ady = (u.uid > ally.uid ? 1 : -1) * 3;
      }
      const ad = Math.hypot(adx, ady);
      if (ad > 0.05 && ad < 54) {
        const push = (54 - ad) / 54;
        sepX += (adx / ad) * push * 74;
        sepY += (ady / ad) * push * 118;
      }
    }
    for (const foe of opponents) {
      if (foe.isTruck) continue;
      const fdx = u.container.x - foe.container.x;
      const fdy = u.container.y - foe.container.y;
      const fd = Math.hypot(fdx, fdy);
      if (fd > 0.05 && fd < 44) {
        const push = (44 - fd) / 44;
        sepX += (fdx / fd) * push * 80;
        sepY += (fdy / fd) * push * 64;
      }
    }

    // Gentle formation anchor honoring tactical Front/Mid/Back placement & Y-lanes!
    let anchorVx = 0;
    let anchorVy =
      u.homeY !== undefined ? Phaser.Math.Clamp((u.homeY - u.container.y) * 1.15, -36, 36) : 0;
    if (u.team === 'ALLY' && u.isHero && u.heroConfig) {
      const role = u.heroConfig.activeRole;
      const homeX =
        u.heroConfig.formationCol !== undefined
          ? getArenaCoordForFormation(
              u.heroConfig.formationCol,
              u.heroConfig.formationRow ?? 0,
              bounds
            ).x
          : this.getAllyHomeX(role, bounds);
      const isBackRow =
        u.heroConfig.formationCol !== undefined
          ? u.heroConfig.formationCol === 0
          : role === 'RANGED' || role === 'SUPPORT';
      if (u.container.x < homeX - 18) {
        anchorVx = Math.min(48, (homeX - u.container.x) * 1.15);
      } else if (isBackRow && dist < u.range * 0.55 && dx > 0) {
        anchorVx = -42; // Backliners step back cleanly behind tanks!
      }
    } else if (u.team === 'ENEMY' && !u.isBoss && !u.isWorldBoss) {
      const frontlineStopX = bounds.minX + 108;
      if (u.container.x < frontlineStopX && opponents.some((a) => a.heroConfig?.activeRole === 'TANK' || a.heroConfig?.activeRole === 'MELEE')) {
        anchorVx = (frontlineStopX - u.container.x) * 1.8;
      }
    }

    if (dist > u.range) {
      const nx = dx / Math.max(1, dist);
      const ny = dy / Math.max(1, dist);

      u.container.x = Phaser.Math.Clamp(
        u.container.x + (nx * u.moveSpeed + sepX + anchorVx) * dt,
        bounds.minX,
        bounds.maxX
      );
      u.container.y = Phaser.Math.Clamp(
        u.container.y + (ny * u.moveSpeed * 0.65 + sepY + anchorVy * 0.6) * dt,
        bounds.minY,
        bounds.maxY
      );

      // Elastic Seven-Knights-Idle bouncy squash & stretch gallop + dynamic ground shadow + foot dust!
      const prevPhase = u.wobblePhase;
      u.wobblePhase += dt * 13;
      const bounce = Math.abs(Math.sin(u.wobblePhase));
      u.sprite.setAngle(Math.sin(u.wobblePhase) * 8.5);
      u.sprite.y = -bounce * 8.5;
      u.sprite.setScale(u.baseScale * (1.07 - bounce * 0.11), u.baseScale * (0.93 + bounce * 0.13));
      u.shadow.setScale(1 - bounce * 0.28, 1 - bounce * 0.2);
      u.shadow.setAlpha(0.56 - bounce * 0.22);

      // Emit subtle footstep dust puff on stride touch-down
      if (Math.floor(prevPhase / Math.PI) !== Math.floor(u.wobblePhase / Math.PI) && Math.random() < 0.45) {
        this.spawnFootDust(u.container.x, u.container.y + 18);
      }

      // Dash afterimage trail for fast melee/hero chargers
      if (u.isHero && u.heroConfig?.activeRole === 'MELEE' && Math.random() < 0.1) {
        this.spawnAfterimage(u);
      }
    } else {
      // Even while attacking in range, apply soft separation & Y-lane anchor so squads stay legible!
      u.container.x = Phaser.Math.Clamp(
        u.container.x + (sepX * 0.72 + anchorVx * 0.8) * dt,
        bounds.minX,
        bounds.maxX
      );
      u.container.y = Phaser.Math.Clamp(
        u.container.y + (sepY * 0.8 + anchorVy * 0.75) * dt,
        bounds.minY,
        bounds.maxY
      );

      u.wobblePhase += dt * 5.5;
      if (u.attackAnimSec && u.attackAnimSec > 0) {
        u.attackAnimSec = Math.max(0, u.attackAnimSec - dt);
        const elapsed = 0.14 - u.attackAnimSec;
        const dir = u.attackLungeDir || 1;
        if (elapsed < 0.035) {
          const p = elapsed / 0.035;
          u.sprite.x = -dir * 5 * p;
          u.sprite.setAngle(-dir * 8 * p);
          u.sprite.setScale(u.baseScale * (1 - 0.08 * p), u.baseScale * (1 + 0.08 * p));
        } else {
          const p = Math.sin(((elapsed - 0.035) / 0.105) * Math.PI);
          u.sprite.x = dir * 15 * p;
          u.sprite.setAngle(dir * 14 * p);
          u.sprite.setScale(u.baseScale * (1 + 0.16 * p), u.baseScale * (1 - 0.13 * p));
        }
        if (u.attackAnimSec === 0) {
          u.sprite.x = 0;
        }
      } else {
        u.sprite.x = 0;
        const breath = Math.sin(u.wobblePhase) * 0.038;
        u.sprite.setAngle(Math.sin(u.wobblePhase * 0.5) * 1.4);
        u.sprite.y = Math.sin(u.wobblePhase) * 2.0;
        u.sprite.setScale(u.baseScale * (1 + breath), u.baseScale * (1 - breath));
        u.shadow.setScale(1 + breath * 0.8, 1);
        u.shadow.setAlpha(0.52);
      }

      // Weighted hit rhythm (0.76x attack cadence, 1.32x per-hit damage -> identical DPS, far less clutter!)
      const feverAspd = u.team === 'ALLY' && this.feverActiveSec > 0 ? 1.45 : 1;
      const effectiveAspd = u.attackSpeed * 0.76 * (u.aspdBuffSec > 0 ? 1.45 : 1) * feverAspd;
      u.attackTimer -= dt * effectiveAspd;
      if (u.attackTimer <= 0) {
        u.attackTimer = Math.max(0.05, u.attackTimer + 1.0);
        this.performBasicAttack(u, target);
      }
    }
  }

  private spawnFootDust(x: number, y: number) {
    if (isQaMode() || this.isEcoMode || this.sparkPool.length === 0) return;
    const e = this.sparkPool[this.sparkPoolCursor];
    this.sparkPoolCursor = (this.sparkPoolCursor + 1) % this.sparkPool.length;
    e.active = true;
    e.age = 0;
    e.duration = 0.21;
    e.startX = x;
    e.startY = y;
    e.dx = Phaser.Math.FloatBetween(-4, 4);
    e.dy = -7;
    e.startScale = 0.22;
    e.endScale = 0.42;
    e.startAlpha = 0.34;
    e.obj
      .setPosition(x, y)
      .setTint(0xfde68a)
      .setScale(0.22)
      .setAlpha(0.34)
      .setVisible(true)
      .setActive(true);
  }

  private celebrateAllyVictory() {
    if (isQaMode()) return;
    const survivors = this.getAliveUnits('ALLY');
    survivors.forEach((u, idx) => {
      if (!u.sprite?.scene) return;
      this.tweens.add({
        targets: u.sprite,
        y: -22,
        scaleX: u.baseScale * 0.92,
        scaleY: u.baseScale * 1.14,
        delay: idx * 45,
        duration: 140,
        yoyo: true,
        repeat: 1,
        ease: 'Quad.easeOut',
      });
      this.spawnBurstParticles(u.container.x, u.container.y - 18, 0xfde047, 5);
    });
  }

  private playRoleUltSpectacle(
    caster: CombatUnit,
    primaryTarget: CombatUnit,
    opponents: CombatUnit[],
    allies: CombatUnit[]
  ) {
    if (isQaMode()) return;
    const role = caster.heroConfig?.activeRole || 'MELEE';
    const auraHex = caster.heroConfig
      ? Phaser.Display.Color.HexStringToColor(caster.heroConfig.def.visual.auraColor).color
      : 0xfde047;

    // Dramatic cast levitation + ghost burst on every hero ultimate!
    this.spawnAfterimage(caster);
    this.tweens.add({
      targets: caster.sprite,
      y: -18,
      scaleX: caster.baseScale * 1.18,
      scaleY: caster.baseScale * 1.18,
      duration: 130,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    if (role === 'TANK') {
      // Tactical 6-sided Bulletproof Hex Bastion over frontline (replaces plain circle!)
      const dome = this.add
        .image(caster.container.x + (caster.team === 'ALLY' ? 14 : -14), caster.container.y - 4, 'vfx_shield_hex')
        .setScale(0.75)
        .setAlpha(0.95)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.vfxLayer.add(dome);
      this.tweens.add({
        targets: dome,
        scale: 1.42,
        angle: 30,
        alpha: 0,
        duration: 420,
        ease: 'Cubic.easeOut',
        onComplete: () => dome.destroy(),
      });
    } else if (role === 'RANGED') {
      // Triple vertical Parliamentary Hearing Spotlight beams slamming targets
      const targets = opponents.slice(0, 3);
      targets.forEach((t, i) => {
        const beam = this.add
          .rectangle(t.container.x, t.container.y - 90, 22, 190, auraHex, 0.55)
          .setStrokeStyle(2, 0xffffff, 0.85)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.vfxLayer.add(beam);
        this.tweens.add({
          targets: beam,
          scaleX: 0.15,
          alpha: 0,
          delay: i * 45,
          duration: 280,
          ease: 'Quad.easeOut',
          onComplete: () => beam.destroy(),
        });
      });
    } else if (role === 'SUPPORT') {
      // Directional Acoustic Megaphone Wave + rising buff chevrons on allies
      const wave = this.add
        .image(caster.container.x + (caster.team === 'ALLY' ? 16 : -16), caster.container.y - 6, 'vfx_mic_wave')
        .setTint(0x6ee7b7)
        .setFlipX(caster.team !== 'ALLY')
        .setScale(0.65)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.vfxLayer.add(wave);
      this.tweens.add({
        targets: wave,
        x: caster.container.x + (caster.team === 'ALLY' ? 68 : -68),
        scale: 1.55,
        alpha: 0,
        duration: 380,
        ease: 'Cubic.easeOut',
        onComplete: () => wave.destroy(),
      });
      allies.slice(0, 4).forEach((a) => {
        const chev = this.add
          .triangle(a.container.x, a.container.y - 10, 0, 12, 8, 0, 16, 12, 0x6ee7b7, 0.9)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.vfxLayer.add(chev);
        this.tweens.add({
          targets: chev,
          y: a.container.y - 36,
          alpha: 0,
          duration: 360,
          onComplete: () => chev.destroy(),
        });
      });
    } else {
      // MELEE / ASSASSIN: Sharp twin-blade X-Slash sprite on primary target!
      const tx = primaryTarget?.container?.x ?? caster.container.x + 60;
      const ty = primaryTarget?.container?.y ?? caster.container.y;
      const cross = this.add
        .image(tx, ty - 6, 'vfx_cross_slash')
        .setTint(auraHex)
        .setScale(0.75)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.vfxLayer.add(cross);
      this.tweens.add({
        targets: cross,
        scale: 1.45,
        angle: 18,
        alpha: 0,
        duration: 240,
        ease: 'Cubic.easeOut',
        onComplete: () => cross.destroy(),
      });
    }
  }

  private spawnAfterimage(u: CombatUnit) {
    if (this.isEcoMode || isQaMode() || this.activeAfterimageCount >= 4) return;
    this.activeAfterimageCount += 1;
    const ghost = this.add
      .image(u.container.x, u.container.y, u.sprite.texture.key)
      .setScale(u.baseScale)
      .setFlipX(u.sprite.flipX)
      .setTint(0xfde047)
      .setAlpha(0.32);
    this.vfxLayer.add(ghost);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 180,
      onComplete: () => {
        this.activeAfterimageCount = Math.max(0, this.activeAfterimageCount - 1);
        ghost.destroy();
      },
    });
  }

  private findTarget(u: CombatUnit, opponents: CombatUnit[]): CombatUnit | null {
    if (opponents.length === 0) return null;
    // Prioritize Bonus Cash Truck if ally!
    if (u.team === 'ALLY') {
      const truck = opponents.find((o) => o.isTruck);
      if (truck) return truck;
    }
    const taunter = opponents.find((o) => o.isHero && o.heroConfig?.activeRole === 'TANK' && o.dmgReduceSec > 0);
    if (taunter && Math.random() < 0.72) return taunter;

    let best: CombatUnit | null = null;
    let bestD = Infinity;
    for (const o of opponents) {
      const d = Phaser.Math.Distance.Between(u.container.x, u.container.y, o.container.x, o.container.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best;
  }

  private performBasicAttack(attacker: CombatUnit, target: CombatUnit) {
    const lungeDir = target.container.x >= attacker.container.x ? 1 : -1;
    // Zero-allocation anticipation -> snap lunge driven in updateUnit (replaces 2 tweens per hit!)
    attacker.attackAnimSec = 0.14;
    attacker.attackLungeDir = lungeDir;

    const auraHex = attacker.heroConfig
      ? Phaser.Display.Color.HexStringToColor(attacker.heroConfig.def.visual.auraColor).color
      : 0xf97316;

    if (attacker.range >= 120 && this.projPool.length > 0 && !this.isIdleSleeping && !isQaMode()) {
      if (!this.isEcoMode) {
        this.spawnBurstParticles(attacker.container.x + lungeDir * 12, attacker.container.y - 8, 0xfef08a, 1);
      }

      const startX = attacker.container.x;
      const startY = attacker.container.y - 8;
      const endX = target.container.x;
      const endY = target.container.y - 6;
      const angleRad = Phaser.Math.Angle.Between(startX, startY, endX, endY);
      const slot = this.projPool[this.projPoolCursor];
      this.projPoolCursor = (this.projPoolCursor + 1) % this.projPool.length;
      slot.active = true;
      slot.age = 0;
      slot.duration = 0.15;
      slot.startX = startX;
      slot.startY = startY;
      slot.endX = endX;
      slot.endY = endY;
      slot.auraHex = auraHex;
      slot.attacker = attacker;
      slot.target = target;
      slot.obj
        .setPosition(startX, startY)
        .setTint(auraHex)
        .setRotation(angleRad)
        .setScale(0.72)
        .setAlpha(1)
        .setVisible(true)
        .setActive(true);
    } else {
      if (attacker.isHero && !this.isEcoMode && attacker.range < 120 && Math.random() < 0.22) {
        this.spawnAfterimage(attacker);
      }
      if (!this.isIdleSleeping) {
        this.spawnPooledHitFx(
          target.container.x - lungeDir * 10,
          target.container.y - 4,
          attacker.range >= 120 ? 'impact_star' : 'slash_arc',
          auraHex,
          lungeDir < 0,
          attacker.range >= 120 ? 0.45 : 0.8,
          attacker.range >= 120 ? 1.1 : 1.28,
          0.16
        );
      }
      this.applyDamage(attacker, target, 1.32, false);
    }
  }

  /**
   * Fair FIFO ally auto-skill dispatcher (v1.1.1):
   * - Runs on speed-synced `simDtPerStep` stagger (`0.16s`) so 2x/3x + Fever never starves slots #5~#10.
   * - Matches manual SkillDock taps 1:1 (no 220px distance gate that skipped backline supports/tanks).
   * - Always casts the longest-waiting ready ally first (`skillReadyWaitSec` descending).
   */
  private dispatchAutoAllySkills(allies: CombatUnit[], enemies: CombatUnit[]) {
    if (!(this.syncState?.autoSkill ?? true)) return;
    if (enemies.length === 0) return;

    const liveEnemies = enemies.filter((e) => !e.dead);
    if (liveEnemies.length === 0) return;

    const readyAllies = allies.filter(
      (a) =>
        !a.dead &&
        a.isHero &&
        !a.isClone &&
        a.skillTimer <= 0 &&
        a.stunSec <= 0 &&
        a.sleepSec <= 0 &&
        a.silenceSec <= 0
    );
    if (readyAllies.length === 0) return;

    const qaActive = isQaMode();
    if (!qaActive && this.allySkillStaggerSec > 0) return;

    readyAllies.sort((a, b) => (b.skillReadyWaitSec ?? 0) - (a.skillReadyWaitSec ?? 0));

    const toCast = qaActive ? readyAllies : [readyAllies[0]];
    for (const caster of toCast) {
      const currentLiveEnemies = liveEnemies.filter((e) => !e.dead);
      if (currentLiveEnemies.length === 0) break;
      const target = this.findTarget(caster, currentLiveEnemies) || currentLiveEnemies[0];
      caster.skillTimer = caster.skillCooldown;
      caster.skillReadyWaitSec = 0;
      if (!qaActive) {
        this.allySkillStaggerSec = 0.16;
      }
      this.castHeroSkill(caster, target, currentLiveEnemies, allies, false);
    }
  }

  private castHeroSkill(
    caster: CombatUnit,
    primaryTarget: CombatUnit,
    opponents: CombatUnit[],
    allies: CombatUnit[],
    isManual = false
  ) {
    const cfg = caster.heroConfig;
    if (!cfg) return;
    const def = cfg.def;
    const skill = cfg.activeSkill;
    const dialogues = getCharacterDialogues(def.id, cfg.variant);
    const activeSkillName = skill.name;

    this.showSpeechBubble(caster, dialogues.ultLine || `${activeSkillName}!`, 'SKILL');
    this.playRoleUltSpectacle(caster, primaryTarget, opponents, allies);

    if (
      caster.team === 'ALLY' &&
      (isManual ||
        ((def.rarity === 'TRANSCENDENT' || def.rarity === 'MYTHIC' || def.rarity === 'LEGEND') &&
          this.cutInCooldown <= 0))
    ) {
      if (!isManual) {
        this.cutInCooldown = def.rarity === 'LEGEND' ? 5.5 : 4.0;
      }
      EventBus.emit<CutInEvent>(EVT.ULT_CUTIN, {
        heroId: def.id,
        heroName: getHeroDisplayName(def),
        rarity: def.rarity,
        skillName: activeSkillName,
        quote: dialogues.ultLine,
        variant: cfg.variant,
        isManual,
      });
      this.shakeCamera(220, 0.009);
    }

    const mult = skill.damageMultiplier * caster.skillDmgMult;

    // Ally ultimate contributes heavily to Politician Boss "대국민 반박 (BREAK)" (+38% manual, +24% auto)!
    if (caster.team === 'ALLY' && this.bossChargingSec > 0) {
      this.applyBossBreakProgress(isManual ? 38 : 24);
    }

    switch (skill.vfx) {
      case 'HANGUL_METEOR': {
        sound.playSkill('ROYAL');
        this.shakeCamera(300, 0.012);
        this.flashCamera(180, 255, 236, 150);
        this.spawnRingVfx(caster.container.x, caster.container.y, 0xfef08a);
        const jamo = ['훈', '민', '정', '음', 'ㄱ', 'ㄴ', 'ㄷ', 'ㅎ', 'ㅏ', 'ㅓ'];
        const isAllyCaster = caster.team === 'ALLY';
        const minTx = isAllyCaster ? this.viewW * 0.42 : this.viewW * 0.08;
        const maxTx = isAllyCaster ? this.viewW * 0.92 : this.viewW * 0.54;
        const spawnOffsetX = isAllyCaster ? -105 : 105;
        for (let i = 0; i < 9; i++) {
          const tx = Phaser.Math.FloatBetween(minTx, maxTx);
          const ty = Phaser.Math.FloatBetween(this.viewH * 0.42, this.viewH * 0.8);
          const letter = this.add
            .text(tx + spawnOffsetX, ty - 200, jamo[i % jamo.length], {
              fontFamily: '"Black Han Sans", "Noto Sans KR", sans-serif',
              fontSize: '34px',
              color: '#fef08a',
              stroke: '#991b1b',
              strokeThickness: 7,
            })
            .setResolution(this.dpr)
            .setOrigin(0.5);
          this.vfxLayer.add(letter);
          this.tweens.add({
            targets: letter,
            x: tx,
            y: ty,
            scale: 1.5,
            duration: 300 + i * 42,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              this.spawnRingVfx(tx, ty, 0xfde047);
              this.spawnBurstParticles(tx, ty, 0xfde047, 12);
              letter.destroy();
            },
          });
        }
        opponents.forEach((e) => {
          this.applyDamage(caster, e, mult, true);
          e.silenceSec = Math.max(e.silenceSec, caster.isBoss ? 1.8 : 4.0);
          this.spawnStatusTag(e, '맞춤법 교정!', '#fde047');
        });
        break;
      }

      case 'OVERTIME_METEOR': {
        sound.playSkill('ROYAL');
        this.shakeCamera(320, 0.013);
        this.flashCamera(180, 244, 63, 94);
        const stamps = ['야근', '철야', '결재', '퇴근X', '집현전', '초과근무', '기각', '재작성'];
        const isAllyCaster = caster.team === 'ALLY';
        const minTx = isAllyCaster ? this.viewW * 0.42 : this.viewW * 0.08;
        const maxTx = isAllyCaster ? this.viewW * 0.9 : this.viewW * 0.54;
        const spawnOffsetX = isAllyCaster ? -90 : 90;
        for (let i = 0; i < 8; i++) {
          const tx = Phaser.Math.FloatBetween(minTx, maxTx);
          const ty = Phaser.Math.FloatBetween(this.viewH * 0.4, this.viewH * 0.8);
          const tag = this.add
            .text(tx + spawnOffsetX, ty - 190, stamps[i % stamps.length], {
              fontFamily: '"Black Han Sans", "Noto Sans KR", sans-serif',
              fontSize: '20px',
              color: '#fff1f2',
              backgroundColor: '#b91c1c',
              stroke: '#450a0a',
              strokeThickness: 4,
              padding: { x: 5, y: 2 },
            })
            .setResolution(this.dpr)
            .setOrigin(0.5)
            .setAngle(-12);
          this.vfxLayer.add(tag);
          this.tweens.add({
            targets: tag,
            x: tx,
            y: ty,
            scale: 1.25,
            angle: 6,
            duration: 280 + i * 40,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              this.spawnRingVfx(tx, ty, 0xf43f5e);
              this.spawnBurstParticles(tx, ty, 0xfb7185, 10);
              tag.destroy();
            },
          });
        }
        opponents.forEach((e) => {
          this.applyDamage(caster, e, mult, true);
          e.defShredSec = caster.isBoss ? 3.5 : 6.5;
          this.spawnStatusTag(e, '야근 방어분쇄!', '#fb7185');
        });
        allies.forEach((a) => {
          a.atkBuffSec = 6.5;
          a.atkBuffMult = Math.max(a.atkBuffMult, 1.6);
          a.aspdBuffSec = 6.5;
          this.spawnRingVfx(a.container.x, a.container.y, 0xfb7185);
        });
        break;
      }

      case 'DUAL_PISTOL_BOMB': {
        // 치하포 무신 '킬구' 전용 시그니처 VFX: 쌍권총 6연사 + 포물선 도시락 폭탄 대폭발!
        sound.playSkill('HEAVY');
        this.shakeCamera(260, 0.011);
        this.spawnRingVfx(caster.container.x, caster.container.y, 0xf43f5e);
        for (let i = 0; i < 6; i++) {
          const tgt = opponents[i % opponents.length];
          if (!tgt) continue;
          const muzzleY = caster.container.y + (i % 2 === 0 ? -12 : 4);
          const bullet = this.add
            .rectangle(caster.container.x + (caster.team === 'ALLY' ? 14 : -14), muzzleY, 18, 4.5, 0xfef08a, 1)
            .setStrokeStyle(1.5, 0xf43f5e, 1)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(bullet);
          this.tweens.add({
            targets: bullet,
            x: tgt.container.x,
            y: tgt.container.y - 4,
            delay: i * 45,
            duration: 135,
            ease: 'Quad.easeIn',
            onComplete: () => {
              bullet.destroy();
              if (!tgt.dead) {
                this.spawnBurstParticles(tgt.container.x, tgt.container.y - 4, 0xf43f5e, 6);
                this.applyDamage(caster, tgt, mult * 0.24, true, true);
              }
            },
          });
        }
        // Arcing Lunchbox Bomb Finisher! (Snapshot target coords so killing early via bullets never detonates on a destroyed container)
        const bombTarget = primaryTarget || opponents[0];
        if (bombTarget) {
          const snapX = bombTarget.container.x;
          const snapY = bombTarget.container.y;
          const bomb = this.add
            .rectangle(caster.container.x, caster.container.y - 16, 18, 13, 0x94a3b8, 1)
            .setStrokeStyle(2.5, 0xfde047, 1);
          this.vfxLayer.add(bomb);
          const peakX = (caster.container.x + snapX) * 0.5;
          const peakY = Math.min(caster.container.y, snapY) - 82;
          this.tweens.add({
            targets: bomb,
            x: peakX,
            y: peakY,
            angle: 180,
            duration: 180,
            ease: 'Quad.easeOut',
            onComplete: () => {
              const landX = !bombTarget.dead && bombTarget.container?.scene ? bombTarget.container.x : snapX;
              const landY = !bombTarget.dead && bombTarget.container?.scene ? bombTarget.container.y : snapY;
              this.tweens.add({
                targets: bomb,
                x: landX,
                y: landY,
                angle: 360,
                duration: 170,
                ease: 'Quad.easeIn',
                onComplete: () => {
                  bomb.destroy();
                  const blastX = !bombTarget.dead && bombTarget.container?.scene ? bombTarget.container.x : landX;
                  const blastY = !bombTarget.dead && bombTarget.container?.scene ? bombTarget.container.y : landY;
                  sound.playSkill('HEAVY');
                  this.shakeCamera(260, 0.012);
                  this.flashCamera(140, 255, 224, 110);
                  this.spawnRingVfx(blastX, blastY, 0xfde047);
                  this.spawnRingVfx(blastX, blastY, 0xf43f5e);
                  this.spawnBurstParticles(blastX, blastY, 0xf97316, 16);
                  this.getAliveUnits(caster.team === 'ALLY' ? 'ENEMY' : 'ALLY')
                    .slice(0, 5)
                    .forEach((e) => {
                      this.applyDamage(caster, e, mult * 0.42, true, true);
                      this.spawnStatusTag(e, '도시락 폭격!', '#fb7185');
                    });
                },
              });
            },
          });
        }
        break;
      }

      case 'TURTLE_SHIP_VOLLEY': {
        // 충무공 이순신 전용 시그니처 VFX: 황금 학익진 12척 거북선 방벽 + 함포 6발 일제 포격!
        sound.playSkill('ROYAL');
        this.shakeCamera(260, 0.01);
        caster.stunSec = 0;
        caster.sleepSec = 0;
        caster.silenceSec = 0;
        caster.dmgReduceSec = caster.isBoss ? 3.5 : 6.0;
        this.healUnit(caster, caster.maxHp * (caster.isBoss ? 0.06 : 0.3));
        caster.shieldHp = Math.max(caster.shieldHp, caster.maxHp * (caster.isBoss ? 0.08 : 0.25));
        const turtleHex = this.add
          .image(caster.container.x, caster.container.y - 4, 'vfx_shield_hex')
          .setTint(0xfde047)
          .setScale(0.72)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.vfxLayer.add(turtleHex);
        this.tweens.add({
          targets: turtleHex,
          scale: 1.55,
          angle: 45,
          alpha: 0,
          duration: 440,
          onComplete: () => turtleHex.destroy(),
        });
        this.spawnStatusTag(caster, '거북선 학익진!', '#fde047');

        for (let i = 0; i < 5; i++) {
          const tgt = opponents[i % opponents.length];
          if (!tgt) continue;
          const angleRad = Phaser.Math.Angle.Between(
            caster.container.x + 8,
            caster.container.y - 14,
            tgt.container.x,
            tgt.container.y - 4
          );
          const ball = this.add
            .image(caster.container.x + 8, caster.container.y - 14, 'energy_comet')
            .setTint(0xf59e0b)
            .setRotation(angleRad)
            .setScale(0.9)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(ball);
          this.tweens.add({
            targets: ball,
            x: tgt.container.x,
            y: tgt.container.y - 4,
            scale: 1.25,
            delay: i * 55,
            duration: 210,
            ease: 'Quad.easeIn',
            onComplete: () => {
              ball.destroy();
              if (!tgt.dead) {
                this.spawnBurstParticles(tgt.container.x, tgt.container.y, 0xf59e0b, 6);
                this.applyDamage(caster, tgt, mult * 0.38, true);
              }
            },
          });
        }
        break;
      }

      case 'GOAT_SHOCKWAVE': {
        // 대상혁 불사대마왕 전용 시그니처 VFX: 5성 황금 왕관 잔상 + 별빛 쇼크웨이브 5연사!
        sound.playSkill('ROYAL');
        caster.evasionBuffSec = 5.5;
        this.spawnAfterimage(caster);
        this.spawnRingVfx(caster.container.x, caster.container.y, 0xfef08a);
        this.spawnStatusTag(caster, '불사 무빙 90%!', '#fde047');
        opponents.slice(0, 5).forEach((e, idx) => {
          const star = this.add.star(caster.container.x, caster.container.y - 12, 5, 6, 14, 0xfde047);
          star.setStrokeStyle(2, 0xffffff, 0.95);
          star.setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(star);
          this.tweens.add({
            targets: star,
            x: e.container.x,
            y: e.container.y,
            angle: 360,
            scale: 1.35,
            delay: idx * 45,
            duration: 210,
            onComplete: () => {
              star.destroy();
              if (!e.dead) {
                this.spawnRingVfx(e.container.x, e.container.y, 0xfde047);
                this.applyDamage(caster, e, mult * 0.72, true);
              }
            },
          });
        });
        break;
      }

      case 'BULLDOZER': {
        sound.playSkill('HEAVY');
        this.shakeCamera(270, 0.011);
        const arena = this.getArenaBounds();
        const yMid = arena.minY + (arena.maxY - arena.minY) * 0.55;
        const dozer = this.add.container(-60, yMid);
        const body = this.add.rectangle(0, 0, 74, 40, 0xf59e0b).setStrokeStyle(3, 0x451a03);
        const cab = this.add.rectangle(-10, -24, 34, 24, 0xfef08a).setStrokeStyle(3, 0x451a03);
        const blade = this.add.rectangle(44, 4, 18, 44, 0x94a3b8).setStrokeStyle(3, 0x0f172a);
        const dozerLabel =
          def.id === 'gwanggaeto'
            ? '개마무사'
            : def.id === 'lee_mb'
              ? '청계천호'
              : def.id === 'kim_ms'
                ? '무성대장'
                : def.id === 'na_kw'
                  ? '붉은빠루'
                  : '새마을호';
        const label = this.add
          .text(0, 0, dozerLabel, { fontSize: '12px', fontStyle: 'bold', color: '#451a03' })
          .setResolution(this.dpr)
          .setOrigin(0.5);
        dozer.add([body, cab, blade, label]);
        this.vfxLayer.add(dozer);
        const dir = caster.team === 'ALLY' ? 1 : -1;
        dozer.x = dir === 1 ? -60 : this.viewW + 60;
        dozer.setScale(dir, 1);

        this.tweens.add({
          targets: dozer,
          x: dir === 1 ? this.viewW + 85 : -85,
          duration: 580,
          ease: 'Sine.easeInOut',
          onComplete: () => dozer.destroy(),
        });

        opponents.forEach((e) => {
          this.applyDamage(caster, e, mult, true);
          e.defShredSec = 6.0;
          this.spawnStatusTag(e, '방어 분쇄!', '#fb923c');
        });
        allies.forEach((a) => {
          a.atkBuffSec = 6.0;
          a.atkBuffMult = 1.6;
          a.aspdBuffSec = 6.0;
          this.spawnRingVfx(a.container.x, a.container.y, 0xf59e0b);
        });
        break;
      }

      case 'GUITAR_WAVE': {
        sound.playSkill('WAVE');
        this.shakeCamera(210, 0.009);
        const dir = caster.team === 'ALLY' ? 1 : -1;
        for (let i = 0; i < 3; i++) {
          const wave = this.add
            .image(caster.container.x + dir * 18, caster.container.y - 6, 'vfx_mic_wave')
            .setTint(i === 1 ? 0xfb7185 : 0xfde047)
            .setFlipX(dir < 0)
            .setScale(0.55)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(wave);
          this.tweens.add({
            targets: wave,
            x: caster.container.x + dir * (135 + i * 38),
            scale: 1.9 + i * 0.35,
            alpha: 0,
            delay: i * 80,
            duration: 420,
            ease: 'Cubic.easeOut',
            onComplete: () => wave.destroy(),
          });
        }
        opponents.forEach((e) => {
          this.applyDamage(caster, e, mult, true);
          e.stunSec = Math.max(e.stunSec, 2.2);
          this.spawnStatusTag(e, '기절! 🎸', '#fde047');
        });
        allies.forEach((a) => {
          a.critDmgBuffSec = 7.0;
        });
        break;
      }

      case 'SUNSHINE_BEAM': {
        sound.playSkill('BUFF');
        allies.forEach((a) => {
          const beam = this.add.rectangle(a.container.x, a.container.y - 120, 30, 280, 0xfef08a, 0.45);
          beam.setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(beam);
          this.tweens.add({
            targets: beam,
            alpha: 0,
            scaleX: 2.0,
            duration: 500,
            onComplete: () => beam.destroy(),
          });
          const healAmt = caster.isBoss ? Math.min(a.maxHp * 0.06, caster.atk * 2.0) : caster.atk * 3.8;
          this.healUnit(a, healAmt);
          a.shieldHp = Math.max(a.shieldHp, a.maxHp * (caster.isBoss ? 0.08 : 0.25));
        });
        opponents.forEach((e) => this.applyDamage(caster, e, mult * 0.65, true));
        break;
      }

      case 'BULLETPROOF_DOME':
      case 'AMNESIA_SHIELD':
      case 'HUNGER_TENT': {
        sound.playSkill('BUFF');
        const isInvinc = skill.vfx === 'AMNESIA_SHIELD';
        caster.stunSec = 0;
        caster.sleepSec = 0;
        caster.silenceSec = 0;
        if (isInvinc) {
          caster.invincibleSec = caster.isBoss ? 1.4 : 4.0;
          const invincTag =
            def.id === 'chun_dh'
              ? '29만원 절대무적!'
              : def.id === 'hunger_striker'
                ? '보온병 무적!'
                : def.id === 'chung_mg'
                  ? '사퇴불가 무적!'
                  : '기억 안 남(무적)!';
          this.spawnStatusTag(caster, invincTag, '#e2e8f0');
        } else {
          caster.dmgReduceSec = caster.isBoss ? 3.5 : 6.0;
          this.healUnit(caster, caster.maxHp * (caster.isBoss ? 0.06 : 0.28));
          this.spawnStatusTag(caster, skill.vfx === 'BULLETPROOF_DOME' ? '방탄 도발!' : '단식 결사!', '#60a5fa');
        }
        const hexShield = this.add
          .image(caster.container.x, caster.container.y - 4, 'vfx_shield_hex')
          .setScale(0.65)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.vfxLayer.add(hexShield);
        this.tweens.add({
          targets: hexShield,
          scale: 1.55,
          angle: 45,
          alpha: 0,
          duration: 450,
          onComplete: () => hexShield.destroy(),
        });
        opponents.slice(0, 3).forEach((e) => this.applyDamage(caster, e, mult * 0.7, true));
        break;
      }

      case 'WARRANT_BARRAGE': {
        sound.playSkill('HEAVY');
        if (def.id === 'han_dh' && cfg.variant === 'ANTI') {
          caster.evasionBuffSec = Math.max(caster.evasionBuffSec, 3.5);
          this.spawnStatusTag(caster, '24자리 회피!', '#38bdf8');
        }
        for (let i = 0; i < 4; i++) {
          const tgt = opponents[i % opponents.length];
          if (!tgt) continue;
          const doc = this.add.image(caster.container.x, caster.container.y - 10, 'vfx_warrant').setScale(0.72);
          this.vfxLayer.add(doc);
          this.tweens.add({
            targets: doc,
            x: tgt.container.x,
            y: tgt.container.y,
            angle: 360,
            delay: i * 55,
            duration: 210,
            onComplete: () => {
              doc.destroy();
              if (!tgt.dead) {
                this.spawnPooledHitFx(tgt.container.x, tgt.container.y - 4, 'impact_star', 0xdc2626, false, 0.5, 1.15, 0.16, 260);
                this.applyDamage(caster, tgt, mult * 0.44, true, true);
              }
            },
          });
        }
        break;
      }

      case 'HEARING_LASER': {
        sound.playSkill('WAVE');
        const beam = this.add
          .rectangle(caster.container.x, caster.container.y - 4, this.viewW * 0.88, 20, 0x38bdf8, 0.9)
          .setOrigin(caster.team === 'ALLY' ? 0 : 1, 0.5)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.vfxLayer.add(beam);
        this.tweens.add({
          targets: beam,
          scaleY: 0.08,
          alpha: 0,
          duration: 340,
          onComplete: () => beam.destroy(),
        });
        opponents.forEach((e) => this.applyDamage(caster, e, mult * 0.85, true));
        break;
      }

      case 'SLEEP_FILIBUSTER': {
        sound.playSkill('BUFF');
        opponents.forEach((e, idx) => {
          const a4 = this.add.image(e.container.x, e.container.y - 72, 'vfx_warrant').setScale(0.68).setTint(0xe9d5ff);
          this.vfxLayer.add(a4);
          this.tweens.add({
            targets: a4,
            y: e.container.y,
            angle: 35,
            alpha: 0,
            delay: idx * 45,
            duration: 320,
            onComplete: () => a4.destroy(),
          });
          e.sleepSec = Math.max(e.sleepSec, caster.isBoss ? 1.8 : 3.2);
          this.applyDamage(caster, e, mult * 0.65, true);
          this.spawnStatusTag(e, 'Zzz A4 낭독', '#c084fc');
        });
        allies.forEach((a) => {
          a.skillTimer = Math.max(0.2, a.skillTimer - 1.5);
        });
        break;
      }

      case 'ASTRAL_MISSILES': {
        sound.playSkill('WAVE');
        caster.evasionBuffSec = caster.isBoss ? 2.5 : 5.5;
        this.spawnStatusTag(caster, '회피 90%!', '#f472b6');
        opponents.slice(0, 4).forEach((e, idx) => {
          const gavel = this.add.image(caster.container.x, caster.container.y - 12, 'vfx_cross_slash').setTint(0xf472b6).setScale(0.45).setBlendMode(Phaser.BlendModes.ADD);
          this.vfxLayer.add(gavel);
          this.tweens.add({
            targets: gavel,
            x: e.container.x,
            y: e.container.y,
            angle: 270,
            scale: 0.9,
            delay: idx * 50,
            duration: 230,
            onComplete: () => {
              gavel.destroy();
              if (!e.dead) this.applyDamage(caster, e, mult * 0.85, true);
            },
          });
        });
        break;
      }

      case 'SHAVED_BERSERK': {
        sound.playSkill('HEAVY');
        if (!caster.isBoss) {
          caster.hp = Math.max(1, caster.hp * 0.8);
        }
        caster.atkBuffSec = 8.0;
        caster.atkBuffMult = caster.isBoss ? 1.65 : 3.0;
        caster.aspdBuffSec = 8.0;
        const berserkTag =
          def.id === 'elon_musk'
            ? 'DOGE 예산 90% 해고!'
            : def.id === 'shin_cs'
              ? '전격 리부트 정상화!'
              : def.id === 'park_jh'
                ? '불도저 광폭!'
                : def.id === 'yi_ss'
                  ? '통나무 원맨캐리!'
                  : def.id === 'kim_ys'
                    ? '닭목 철퇴 폭주!'
                    : def.id === 'prosecutor_boss'
                      ? caster.isBoss
                        ? '격노 압수수색!'
                        : '격노 폭주 300%!'
                      : def.id === 'min_hj'
                        ? '맞다이 폭주!'
                        : def.id === 'choo_ma'
                          ? '추다르크 광폭!'
                          : '삭발 폭주 300%!';
        this.spawnStatusTag(caster, berserkTag, def.id === 'elon_musk' || def.id === 'shin_cs' ? '#fde047' : '#ef4444');

        if (def.id === 'elon_musk' || skill.effectType === 'AOE_DISPEL_DEF_BUFF') {
          // Elon Musk DOGE Golden Chainsaw: dispels enemy buffs, shreds DEF, and slashes budget notes!
          this.shakeCamera(240, 0.01);
          opponents.slice(0, 5).forEach((e, idx) => {
            const saw = this.add
              .image(e.container.x, e.container.y - 8, 'vfx_cross_slash')
              .setTint(0xf59e0b)
              .setScale(0.72)
              .setBlendMode(Phaser.BlendModes.ADD);
            const note = this.add.image(e.container.x, e.container.y - 24, 'vfx_bill_note').setScale(0.78);
            this.vfxLayer.add([saw, note]);
            this.tweens.add({
              targets: saw,
              scale: 1.45,
              angle: 90,
              alpha: 0,
              delay: idx * 38,
              duration: 240,
              onComplete: () => saw.destroy(),
            });
            this.tweens.add({
              targets: note,
              y: e.container.y - 58,
              angle: 45,
              alpha: 0,
              delay: idx * 38,
              duration: 320,
              onComplete: () => note.destroy(),
            });
            e.atkBuffSec = 0;
            e.atkBuffMult = 1;
            e.aspdBuffSec = 0;
            e.evasionBuffSec = 0;
            e.defShredSec = caster.isBoss ? 3.5 : 5.5;
            this.applyDamage(caster, e, mult * 0.78, true);
            this.spawnStatusTag(e, '예산·버프 해고!', '#fbbf24');
          });
          allies.forEach((a) => {
            a.shieldHp = Math.max(a.shieldHp, a.maxHp * (caster.isBoss ? 0.06 : 0.16));
          });
        } else if (def.id === 'shin_cs') {
          // God Chang-seop Absolute Normalization: Triple Golden Gavel Slam!
          sound.playSkill('ROYAL');
          this.shakeCamera(260, 0.011);
          opponents.slice(0, 4).forEach((e, idx) => {
            const gavel = this.add
              .image(e.container.x, e.container.y - 64, 'vfx_gavel')
              .setScale(1.1)
              .setAngle(-38);
            this.vfxLayer.add(gavel);
            this.tweens.add({
              targets: gavel,
              y: e.container.y - 6,
              angle: 18,
              delay: idx * 55,
              duration: 165,
              ease: 'Cubic.easeIn',
              onComplete: () => {
                if (!e.dead) {
                  this.spawnRingVfx(e.container.x, e.container.y, 0xfde047, 0.45, 1.8, 0.32);
                  e.stunSec = Math.max(e.stunSec, caster.isBoss ? 1.0 : 1.6);
                  this.applyDamage(caster, e, mult * 0.82, true);
                  this.spawnStatusTag(e, '정상화 완료!', '#fde047');
                }
                gavel.destroy();
              },
            });
          });
        } else if (def.id === 'prosecutor_boss') {
          // Yoon Seok-yeol: Uppercut + 5 Blue Raid Boxes slamming down from above!
          this.shakeCamera(240, 0.01);
          for (let i = 0; i < 5; i++) {
            const tgt = opponents[i % opponents.length];
            if (!tgt) continue;
            const box = this.add
              .rectangle(tgt.container.x + Phaser.Math.Between(-16, 16), tgt.container.y - 110, 22, 17, 0x1d4ed8, 0.96)
              .setStrokeStyle(2, 0xfef08a, 0.95);
            this.vfxLayer.add(box);
            this.tweens.add({
              targets: box,
              y: tgt.container.y - 2,
              angle: Phaser.Math.Between(-10, 10),
              delay: i * 48,
              duration: 190,
              ease: 'Cubic.easeIn',
              onComplete: () => {
                box.destroy();
                if (!tgt.dead) {
                  this.spawnBurstParticles(tgt.container.x, tgt.container.y, 0x3b82f6, 6);
                  this.applyDamage(caster, tgt, mult * 0.42, true);
                }
              },
            });
          }
        } else if (def.id === 'choo_ma' || def.id === 'kim_ys') {
          const tint = def.id === 'kim_ys' ? 0xfbbf24 : 0xf43f5e;
          this.spawnRingVfx(caster.container.x, caster.container.y, tint);
          opponents.slice(0, 3).forEach((e, idx) => {
            const slash = this.add
              .image(e.container.x, e.container.y - 6, 'vfx_cross_slash')
              .setTint(tint)
              .setScale(0.75)
              .setBlendMode(Phaser.BlendModes.ADD);
            this.vfxLayer.add(slash);
            this.tweens.add({
              targets: slash,
              scale: 1.45,
              alpha: 0,
              delay: idx * 45,
              duration: 230,
              onComplete: () => slash.destroy(),
            });
            this.applyDamage(caster, e, mult * 0.78, true);
          });
        } else {
          this.spawnRingVfx(caster.container.x, caster.container.y, 0xef4444);
          this.applyDamage(caster, primaryTarget, mult, true);
        }
        break;
      }

      case 'CLONE_SUMMON': {
        sound.playSkill('BUFF');
        const arena = this.getArenaBounds();
        const currentClones = allies.filter((a) => a.isClone).length;
        const maxClones = caster.isBoss ? 2 : 4;
        const spawnCount = caster.isBoss ? 1 : 2;
        if (currentClones < maxClones) {
          for (let i = 0; i < spawnCount; i++) {
            this.spawnHeroUnit(
              cfg,
              caster.team,
              Phaser.Math.Clamp(caster.container.x + (caster.team === 'ALLY' ? 28 : -28), arena.minX, arena.maxX),
              Phaser.Math.Clamp(caster.container.y + (i === 0 ? -22 : 22), arena.minY, arena.maxY),
              true
            );
          }
        }
        opponents.slice(0, 3).forEach((e) => this.applyDamage(caster, e, mult * 0.65, true));
        break;
      }

      case 'MIGRATORY_BLINK': {
        sound.playSkill('HEAVY');
        const arena = this.getArenaBounds();
        const weakest = [...opponents].sort((a, b) => a.hp - b.hp)[0] || primaryTarget;
        this.spawnBurstParticles(caster.container.x, caster.container.y, 0xc084fc, 10);
        caster.container.x = Phaser.Math.Clamp(
          weakest.container.x + (caster.team === 'ALLY' ? -30 : 30),
          arena.minX,
          arena.maxX
        );
        caster.container.y = Phaser.Math.Clamp(weakest.container.y, arena.minY, arena.maxY);
        this.applyDamage(caster, weakest, mult, true, false, true);
        break;
      }

      case 'SUPERCHAT_RAIN': {
        sound.playSkill('WAVE');
        const rainLabel =
          def.id === 'baek_jw'
            ? '설탕 콸콸!'
            : def.id === 'oh_sh'
              ? '물폭탄!'
              : def.id === 'park_jw'
                ? '특급찌라시'
                : def.id === 'lee_js'
                  ? '데이터폭격'
                  : '₩50,000';
        const shouldSugarStun = def.id === 'baek_jw' && cfg.variant === 'ANTI';
        for (let i = 0; i < 6; i++) {
          const e = opponents[i % opponents.length];
          if (!e) continue;
          const badge = this.add
            .text(e.container.x + Phaser.Math.Between(-25, 25), e.container.y - 125, rainLabel, {
              fontSize: '11px',
              fontStyle: 'bold',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              padding: { x: 4, y: 2 },
            })
            .setResolution(this.dpr)
            .setOrigin(0.5);
          this.vfxLayer.add(badge);
          this.tweens.add({
            targets: badge,
            y: e.container.y,
            delay: i * 50,
            duration: 250,
            onComplete: () => {
              badge.destroy();
              if (!e.dead && e.container?.scene) {
                if (shouldSugarStun) {
                  e.stunSec = Math.max(e.stunSec, 0.8);
                }
                this.applyDamage(caster, e, mult * 0.55, true);
              }
            },
          });
        }
        break;
      }

      case 'BIG_TENT_BUFF':
      case 'BRIEFING_WAVE':
      case 'FUND_SUPPLY': {
        sound.playSkill('BUFF');
        allies.forEach((a, idx) => {
          a.atkBuffSec = 6.0;
          a.atkBuffMult = Math.max(a.atkBuffMult, 1.35);
          const healAmt = caster.isBoss ? Math.min(a.maxHp * 0.05, caster.atk * 1.5) : caster.atk * 2.4;
          this.healUnit(a, healAmt);
          if (idx < 4) {
            const note = this.add.image(a.container.x, a.container.y - 26, 'vfx_bill_note').setScale(0.75);
            this.vfxLayer.add(note);
            this.tweens.add({
              targets: note,
              y: a.container.y - 52,
              alpha: 0,
              duration: 420,
              onComplete: () => note.destroy(),
            });
          }
        });
        if (skill.vfx === 'FUND_SUPPLY' && caster.team === 'ALLY') {
          this.pendingRewardGold += getStageEnemyStats(this.syncState?.stage || 1).goldReward * 2;
        }
        opponents.slice(0, 2).forEach((e) => this.applyDamage(caster, e, mult * 0.65, true));
        break;
      }

      case 'GAVEL_SMASH':
      default: {
        sound.playSkill('HEAVY');
        this.shakeCamera(180, 0.008);
        // Giant Golden Parliamentary Gavel slam!
        const gavel = this.add
          .image(primaryTarget.container.x, primaryTarget.container.y - 58, 'vfx_gavel')
          .setScale(1.15)
          .setAngle(-42);
        this.vfxLayer.add(gavel);
        this.tweens.add({
          targets: gavel,
          y: primaryTarget.container.y - 8,
          angle: 18,
          duration: 165,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            this.spawnRingVfx(primaryTarget.container.x, primaryTarget.container.y, 0xfbbf24, 0.5, 1.9, 0.34);
            this.spawnBurstParticles(primaryTarget.container.x, primaryTarget.container.y, 0xfef08a, 8);
            this.tweens.add({
              targets: gavel,
              alpha: 0,
              scale: 1.35,
              duration: 180,
              onComplete: () => gavel.destroy(),
            });
          },
        });
        const isDispel = skill.effectType === 'AOE_DISPEL_DEF_BUFF';
        opponents.slice(0, 4).forEach((e) => {
          this.applyDamage(caster, e, mult * 0.8, true);
          e.stunSec = Math.max(e.stunSec, isDispel ? 1.4 : 1.8);
          if (isDispel) {
            e.atkBuffSec = 0;
            e.atkBuffMult = 1;
            e.aspdBuffSec = 0;
            e.evasionBuffSec = 0;
            this.spawnStatusTag(e, '버프 해제!', '#fde047');
          }
        });
        if (isDispel) {
          allies.forEach((a) => {
            a.shieldHp = Math.max(a.shieldHp, a.maxHp * (caster.isBoss ? 0.06 : 0.16));
          });
        }
        break;
      }
    }
  }

  private flashUnitOnHit(target: CombatUnit) {
    if (!target.sprite || !target.sprite.scene) return;
    const nowMs = performance.now();
    // Throttle hit tint so rapid 10v10 multi-hits never turn units into solid white blobs!
    if (target.lastHitFlashMs && nowMs - target.lastHitFlashMs < 220) return;
    target.lastHitFlashMs = nowMs;
    target.sprite.setTint(0xffd2c4);
    this.time.delayedCall(45, () => {
      this.restoreUnitTint(target);
    });
  }

  /**
   * Processes DUNGEON_EXP multi-hit shield mechanic.
   * Returns a damage multiplier: 0.15 while shielded, 2.0 during shield-break vulnerability, 1.0 normally.
   */
  private processHitShield(target: CombatUnit, hitDelta: number): number {
    if (target.hitShield && target.hitShield > 0) {
      target.hitShield = Math.max(0, target.hitShield - hitDelta);
      if (target.hitShield > 0) {
        target.hitShieldLabel?.setText(`🛡️ 타수 실드 ${target.hitShield}타`);
        return 0.15;
      }
      // SHIELD BREAK!
      target.hitShieldOverlay?.setVisible(false);
      target.hitShieldLabel?.setVisible(false);
      target.stunSec = Math.max(target.stunSec, 4.5);
      target.shieldBrokenSec = 6.0;
      sound.playSummonFanfare(true, false);
      this.shakeCamera(260, 0.011);
      this.flashCamera(180, 125, 211, 252);
      this.spawnRingVfx(target.container.x, target.container.y, 0x38bdf8);
      this.spawnBurstParticles(target.container.x, target.container.y, 0x7dd3fc, 18);
      this.showCenterBanner('💥 여론조작 실드 파괴! 기절 & 피해 2배!', '#38bdf8');
      this.spawnStatusTag(target, '실드 파괴! 피해×2', '#fde047');
      return 2.0;
    }
    if (target.shieldBrokenSec && target.shieldBrokenSec > 0) {
      return 2.0;
    }
    return 1.0;
  }

  private applyDirectDamage(target: CombatUnit, rawDmg: number, isCrit: boolean, isSkill: boolean) {
    if (target.dead) return;
    let scaled = rawDmg;
    if (this.feverActiveSec > 0 && (this.syncState?.feverFinalDmgPct || 0) > 0) {
      scaled *= 1 + (this.syncState!.feverFinalDmgPct || 0) / 100;
    }
    if (target.isWorldBoss) {
      if (this.wbShieldActive) scaled *= 0.3;
      else if (this.wbEnrageActive) scaled *= 1.5;
    }
    if (target.isPoliticianBoss && this.bossBrokenSec > 0) {
      scaled *= 2.0;
    }
    scaled *= this.processHitShield(target, isSkill ? 3 : 1);
    const dmg = Math.max(1, Math.floor(scaled));

    if (target.isWorldBoss) {
      this.wbDamage += dmg;
      target.hp = Math.max(target.maxHp * 0.01, target.hp - dmg);
    } else {
      target.hp -= dmg;
    }

    this.comboCount += 1;
    this.comboDecaySec = 3.2;
    if (this.feverActiveSec <= 0) {
      this.feverPct = Math.min(100, this.feverPct + 1.8);
    }

    this.flashUnitOnHit(target);

    // Tactile micro-knockback + impact squash-stretch on direct/gavel hits
    if (!target.dead && !target.isWorldBoss && target.team === 'ENEMY') {
      const knockPx = target.isBoss ? 2.5 : isCrit ? 6.5 : 4.0;
      const arena = this.getArenaBounds();
      target.container.x = Phaser.Math.Clamp(target.container.x + knockPx, arena.minX, arena.maxX);
      target.sprite.setScale(target.baseScale * 1.15, target.baseScale * 0.85);
    }

    if (
      target.team === 'ALLY' &&
      target.isHero &&
      !target.isClone &&
      this.time.now - this.lastHitExcuseMs > 2600 &&
      Math.random() < 0.22
    ) {
      this.lastHitExcuseMs = this.time.now;
      const EXCUSE_LINES = [
        '기억이 전혀 나지 않습니다!',
        '이건 명백한 정치 탄압입니다!',
        '유감입니다만 사퇴는 안 합니다!',
        '실무진의 단순 착오였습니다!',
        '제 유체이탈 화법 못 보셨나요?!',
        '청문회 위증이라니, 오해입니다!',
        '특활비 영수증은 기밀입니다!',
        '재택근무 중인데 왜 때려요?!',
        '국민 눈높이에서 반사하겠습니다!',
        '법적·도의적 책임은... 검토 중!',
      ];
      const excuse = EXCUSE_LINES[Math.floor(Math.random() * EXCUSE_LINES.length)];
      this.showSpeechBubble(target, excuse, 'HIT');
    }

    this.spawnDamageNumber(target.container.x, target.container.y - 28, dmg, isCrit, isSkill);
    this.spawnBurstParticles(target.container.x, target.container.y - 8, 0xfde047, 7);

    if (!target.isWorldBoss && target.hp <= 0) this.killUnit(target, true);
  }

  private applyDamage(
    attacker: CombatUnit,
    target: CombatUnit,
    multiplier: number,
    isSkill: boolean,
    ignoreDef = false,
    forceCrit = false
  ) {
    if (target.dead) return;

    if (target.invincibleSec > 0) {
      this.spawnStatusTag(target, '무적!', '#e2e8f0');
      return;
    }

    const totalEvade = target.evasionPct + (target.evasionBuffSec > 0 ? 75 : 0);
    if (Math.random() * 100 < Math.min(90, totalEvade)) {
      this.spawnStatusTag(target, '회피!', '#38bdf8');
      return;
    }

    const effectiveAtk = attacker.atk * attacker.atkBuffMult * multiplier * attacker.finalDmgMult;
    const effectiveDef = ignoreDef ? 0 : target.def * (target.defShredSec > 0 ? 0.45 : 1);
    const mitigation =
      this.mode === 'PVP_ARENA'
        ? computePvPMitigation(effectiveDef, effectiveAtk)
        : 100 / (100 + Math.max(0, effectiveDef * 0.45));

    const feverGuaranteeCrit = attacker.team === 'ALLY' && this.feverActiveSec > 0;
    const isCrit = forceCrit || feverGuaranteeCrit || Math.random() * 100 < attacker.critRate;
    const critMult = isCrit
      ? (attacker.critDmg + (attacker.critDmgBuffSec > 0 ? 80 : 0) + (feverGuaranteeCrit ? 25 : 0)) / 100
      : 1;

    let dmg = effectiveAtk * mitigation * critMult * Phaser.Math.FloatBetween(0.92, 1.08);
    if (target.isBoss) {
      dmg *= attacker.bossDmgMult;
    }
    if (attacker.team === 'ALLY' && this.feverActiveSec > 0) {
      const feverBonusPct = this.syncState?.feverFinalDmgPct || 0;
      if (feverBonusPct > 0) dmg *= 1 + feverBonusPct / 100;
    }
    if (target.isHero) {
      dmg *= target.dmgTakenMult;
    }
    if (this.mode === 'PVP_ARENA') {
      dmg *= PVP_ARENA_DMG_PACING;
      if (isSkill) dmg *= PVP_SKILL_DMG_MULT;
    }
    if (target.dmgReduceSec > 0) dmg *= 0.28;
    if (target.isWorldBoss) {
      if (this.wbShieldActive) dmg *= 0.3;
      else if (this.wbEnrageActive) dmg *= 1.5;
    }
    if (target.isPoliticianBoss && this.bossBrokenSec > 0) {
      dmg *= 2.0;
    }
    if (attacker.team === 'ALLY') {
      dmg *= this.processHitShield(target, isSkill ? 3 : 1);
    }
    dmg = Math.max(1, Math.floor(dmg));

    if (attacker.team === 'ALLY' && attacker.heroConfig) {
      const hid = attacker.heroConfig.def.id;
      this.heroDamageMap.set(hid, (this.heroDamageMap.get(hid) || 0) + dmg);
    }

    if (target.shieldHp > 0) {
      const absorbed = Math.min(target.shieldHp, dmg);
      target.shieldHp -= absorbed;
      dmg -= absorbed;
    }

    if (target.isWorldBoss) {
      this.wbDamage += dmg;
      target.hp = Math.max(target.maxHp * 0.01, target.hp - dmg);
    } else {
      target.hp -= dmg;
    }

    this.flashUnitOnHit(target);

    // Tactile directional micro-knockback + impact squash-stretch on struck foes (clamped inside arena!)
    if (!target.dead && !target.isWorldBoss && target.team === 'ENEMY') {
      const knockDir = target.container.x >= attacker.container.x ? 1 : -1;
      const knockPx = target.isBoss ? (isSkill ? 3.5 : 1.5) : isCrit ? 7.5 : 4.0;
      const arena = this.getArenaBounds();
      target.container.x = Phaser.Math.Clamp(
        target.container.x + knockDir * knockPx,
        arena.minX,
        arena.maxX
      );
      if (isCrit || isSkill) {
        target.sprite.setScale(target.baseScale * 1.15, target.baseScale * 0.85);
      }
    }

    if (
      target.team === 'ALLY' &&
      target.isHero &&
      !target.isClone &&
      this.time.now - this.lastHitExcuseMs > 2600 &&
      Math.random() < 0.22
    ) {
      this.lastHitExcuseMs = this.time.now;
      const EXCUSE_LINES = [
        '기억이 전혀 나지 않습니다!',
        '이건 명백한 정치 탄압입니다!',
        '유감입니다만 사퇴는 안 합니다!',
        '실무진의 단순 착오였습니다!',
        '제 유체이탈 화법 못 보셨나요?!',
        '청문회 위증이라니, 오해입니다!',
        '특활비 영수증은 기밀입니다!',
        '재택근무 중인데 왜 때려요?!',
        '국민 눈높이에서 반사하겠습니다!',
        '법적·도의적 책임은... 검토 중!',
      ];
      const excuse = EXCUSE_LINES[Math.floor(Math.random() * EXCUSE_LINES.length)];
      this.showSpeechBubble(target, excuse, 'HIT');
    }

    if (attacker.team === 'ALLY') {
      this.comboCount += 1;
      this.comboDecaySec = 3.2;
      if (this.feverActiveSec <= 0 && this.mode !== 'PVP_ARENA') {
        this.feverPct = Math.min(100, this.feverPct + (isSkill ? 2.4 : 1.15));
      }
      sound.playHit(isCrit);
      if (isCrit && (isSkill || Math.random() < 0.35)) {
        this.shakeCamera(90, 0.005);
      }
      if (isCrit && isSkill && target.isBoss) {
        this.hitstopMs = 50; // Crisp 50ms commercial impact hitstop!
      }
    }

    this.spawnDamageNumber(target.container.x, target.container.y - 28, dmg, isCrit, isSkill);
    this.spawnBurstParticles(
      target.container.x,
      target.container.y - 6,
      isCrit ? 0xfde047 : isSkill ? 0xf97316 : 0xffffff,
      isCrit ? 8 : 4
    );

    if (!target.isWorldBoss && target.hp <= 0) {
      this.killUnit(target, true);
    }
  }

  private acquireDmgSlot(
    x: number,
    y: number,
    label: string,
    tint: number,
    startScale: number,
    endScale: number,
    startAlpha: number,
    riseY: number,
    durationSec: number
  ) {
    if (this.dmgPool.length === 0) return;
    let entry: PooledDmgEntry | null = null;
    for (let i = 0; i < this.dmgPool.length; i++) {
      const idx = (this.dmgPoolCursor + i) % this.dmgPool.length;
      if (!this.dmgPool[idx].active) {
        entry = this.dmgPool[idx];
        this.dmgPoolCursor = (idx + 1) % this.dmgPool.length;
        break;
      }
    }
    if (!entry) {
      entry = this.dmgPool[this.dmgPoolCursor];
      this.dmgPoolCursor = (this.dmgPoolCursor + 1) % this.dmgPool.length;
      if (entry.active) {
        this.activeDamageTextCount = Math.max(0, this.activeDamageTextCount - 1);
      }
    }
    entry.active = true;
    entry.age = 0;
    entry.duration = durationSec;
    entry.startY = y;
    entry.riseY = riseY;
    entry.startScale = startScale;
    entry.endScale = endScale;
    entry.startAlpha = startAlpha;
    this.activeDamageTextCount += 1;

    entry.obj
      .setText(label)
      .setPosition(x, y)
      .setTint(tint)
      .setScale(startScale)
      .setAlpha(startAlpha)
      .setVisible(true)
      .setActive(true);
  }

  private healUnit(target: CombatUnit, amount: number) {
    if (target.dead) return;
    const ruleHealMult =
      this.mode === 'TOWER' && this.activeTowerRule?.healMult
        ? this.activeTowerRule.healMult
        : 1;
    const heal = Math.max(1, Math.floor(amount * ruleHealMult));
    target.hp = Math.min(target.maxHp, target.hp + heal);
    if (target.team === 'ALLY' && target.heroConfig) {
      const hid = target.heroConfig.def.id;
      this.heroHealMap.set(hid, (this.heroHealMap.get(hid) || 0) + heal);
    }
    if (this.isEcoMode && this.activeDamageTextCount >= 10) return;
    this.acquireDmgSlot(
      target.container.x + Phaser.Math.Between(-10, 10),
      target.container.y - 34,
      `+${formatNum(heal)}`,
      0x4ade80,
      0.56,
      0.56,
      0.86,
      26,
      0.58
    );
  }

  private spawnCoinFountain(x: number, y: number, count: number) {
    if (this.coinPool.length === 0) return;
    const capped = this.isEcoMode ? Math.min(3, Math.ceil(count * 0.4)) : Math.min(8, count);
    for (let i = 0; i < capped; i++) {
      const e = this.coinPool[this.coinPoolCursor];
      this.coinPoolCursor = (this.coinPoolCursor + 1) % this.coinPool.length;
      e.active = true;
      e.age = 0;
      e.popDuration = 0.26 + i * 0.025;
      e.flyDuration = 0.34;
      e.startX = x;
      e.startY = y;
      e.peakX = x + Phaser.Math.Between(-42, 42);
      e.peakY = y - Phaser.Math.Between(35, 76);
      e.obj
        .setPosition(x, y)
        .setScale(0.62)
        .setAlpha(1)
        .setVisible(true)
        .setActive(true);
    }
  }

  private killUnit(u: CombatUnit, grantRewards: boolean) {
    if (u.dead) return;
    if (u.isWorldBoss) return;

    // 방탄파 T4 특성 '재공천': 전투당 1회 첫 비분신 아군 사망 시 HP 50%로 부활
    if (
      u.team === 'ALLY' &&
      u.isHero &&
      !u.isClone &&
      !this.reviveUsed &&
      this.syncState?.reviveOnce
    ) {
      this.reviveUsed = true;
      u.hp = Math.max(1, Math.floor(u.maxHp * 0.5));
      u.hpFill.setScale(0.5, 1);
      u.invincibleSec = Math.max(u.invincibleSec, 1.2);
      u.stunSec = 0;
      u.sleepSec = 0;
      this.spawnRingVfx(u.container.x, u.container.y, 0xfde047);
      this.spawnBurstParticles(u.container.x, u.container.y - 6, 0xfde047, 16);
      this.spawnStatusTag(u, '재공천!', '#fde047');
      sound.playSkill('BUFF');
      return;
    }

    u.dead = true;

    this.spawnBurstParticles(u.container.x, u.container.y, u.team === 'ENEMY' ? 0xfde047 : 0xef4444, u.isBoss || u.isTruck ? 24 : 12);

    if (grantRewards && u.team === 'ENEMY' && (!u.isHero || u.isPoliticianBoss) && this.syncState) {
      // Note: goldBonusPct & expBonusPct from gameStore already include vipPassActive (+50%) & packages
      const goldBonus = 1 + this.syncState.goldBonusPct / 100;
      const expBonus = 1 + this.syncState.expBonusPct / 100;
      const feverGold = this.feverActiveSec > 0 ? 2.0 : 1.0;

      this.pendingRewardGold += u.goldValue * goldBonus * feverGold;
      this.pendingRewardExp += u.expValue * expBonus;
      this.pendingKills += 1;
      if (u.diaValue) {
        this.pendingRewardDia += u.diaValue;
        sound.playSummonFanfare(true, false);
        this.showCenterBanner(`특활비 트럭 잭팟! +${u.diaValue.toLocaleString()} 특활비`, '#fde047');
      }

      this.spawnCoinFountain(u.container.x, u.container.y, u.isBoss || u.isTruck ? 12 : 4);

      if (u.isBoss) {
        this.hitstopMs = 55;
        this.shakeCamera(300, 0.012);
        this.spawnRingVfx(u.container.x, u.container.y, 0xfde047);
        // Immediately dissolve any summoned enemy clones when the Boss falls so players never stall!
        this.units.forEach((other) => {
          if (!other.dead && other.team === 'ENEMY' && other.isClone) {
            this.killUnit(other, false);
          }
        });
      }

      if (this.mode === 'IDLE_STAGE' && !this.isBossActive && !u.isTruck) {
        this.waveKills = Math.min(this.waveRequired, this.waveKills + 1);
      } else if (this.mode === 'DUNGEON_GOLD') {
        this.goldSwarmKilled = Math.min(this.goldSwarmTotal, this.goldSwarmKilled + 1);
      }
    }

    const container = u.container;
    this.tweens.add({
      targets: container,
      alpha: 0,
      scale: 0.25,
      y: container.y - 20,
      duration: 210,
      onComplete: () => container.destroy(),
    });
  }

  private spawnDamageNumber(x: number, y: number, dmg: number, isCrit: boolean, isSkill: boolean) {
    const softCap = this.isEcoMode ? 8 : 14;
    if (!isCrit && !isSkill && this.activeDamageTextCount >= softCap) return;
    if (this.isEcoMode && !isSkill && this.activeDamageTextCount >= 12) return;

    const jitterX = Phaser.Math.Between(-28, 28);
    const jitterY = Phaser.Math.Between(-14, 10);
    const label = isCrit ? `${formatNum(dmg)}!` : formatNum(dmg);
    const tint = isCrit ? (isSkill ? 0xfb7185 : 0xfde047) : 0xe2e8f0;
    const baseScale = isCrit ? (isSkill ? 0.68 : 0.58) : 0.44;
    const endScale = isCrit ? baseScale * 1.15 : baseScale * 0.96;
    const startAlpha = isCrit ? (isSkill ? 0.88 : 0.78) : 0.62;

    this.acquireDmgSlot(
      x + jitterX,
      y + jitterY,
      label,
      tint,
      baseScale,
      endScale,
      startAlpha,
      isCrit ? 34 : 22,
      isCrit ? 0.6 : 0.42
    );
  }

  private spawnStatusTag(target: CombatUnit, label: string, color: string) {
    const maxTags = this.isEcoMode ? 1 : 3;
    if (this.activeStatusTagCount >= maxTags) return;
    this.activeStatusTagCount += 1;
    const txt = this.add
      .text(target.container.x, target.container.y - 48, label, {
        fontFamily: '"Noto Sans KR", sans-serif',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 3.5,
      })
      .setResolution(this.dpr)
      .setOrigin(0.5);
    this.vfxLayer.add(txt);
    this.tweens.add({
      targets: txt,
      y: txt.y - 26,
      alpha: 0,
      duration: 720,
      onComplete: () => {
        this.activeStatusTagCount = Math.max(0, this.activeStatusTagCount - 1);
        txt.destroy();
      },
    });
  }

  private spawnRingVfx(
    x: number,
    y: number,
    color: number,
    startScale = 0.42,
    endScale = 1.65,
    durationSec = 0.36
  ) {
    if (this.ringPool.length === 0) return;
    const e = this.ringPool[this.ringPoolCursor];
    this.ringPoolCursor = (this.ringPoolCursor + 1) % this.ringPool.length;
    e.active = true;
    e.age = 0;
    e.duration = durationSec;
    e.startScale = startScale;
    e.endScale = endScale;
    e.startAlpha = 0.92;
    e.obj
      .setPosition(x, y)
      .setTint(color)
      .setScale(startScale)
      .setAlpha(0.92)
      .setVisible(true)
      .setActive(true);
  }

  private spawnBurstParticles(x: number, y: number, color: number, count: number) {
    if (this.sparkPool.length === 0) return;
    const capped = this.isEcoMode
      ? Math.min(4, Math.max(1, Math.ceil(count * 0.35)))
      : Math.min(12, count);
    for (let i = 0; i < capped; i++) {
      const e = this.sparkPool[this.sparkPoolCursor];
      this.sparkPoolCursor = (this.sparkPoolCursor + 1) % this.sparkPool.length;
      const ang = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.FloatBetween(20, 60);
      const startScale = Phaser.Math.FloatBetween(0.18, 0.44);
      e.active = true;
      e.age = 0;
      e.duration = Phaser.Math.FloatBetween(0.22, 0.4);
      e.startX = x;
      e.startY = y;
      e.dx = Math.cos(ang) * dist;
      e.dy = Math.sin(ang) * dist;
      e.startScale = startScale;
      e.endScale = 0.04;
      e.startAlpha = 0.95;
      e.obj
        .setPosition(x, y)
        .setTint(color)
        .setScale(startScale)
        .setAlpha(0.95)
        .setVisible(true)
        .setActive(true);
    }
  }

  private showSpeechBubble(
    unit: CombatUnit,
    message: string,
    kind: 'ATTACK' | 'SKILL' | 'HIT' = 'ATTACK'
  ) {
    if (unit.dead || this.isIdleSleeping) return;
    const isSkill = kind === 'SKILL';
    const isHit = kind === 'HIT';
    const isBossShout = Boolean(unit.isPoliticianBoss && isSkill);
    // Keep ambient chatter readable in normal arena; allow Boss/Skill shouts even in compact view
    if (this.viewH < 265 && !isSkill) return;
    // Clean 1-at-a-time banter (max 2 ONLY when a Boss or Skill shout fires!)
    if (!isSkill && this.activeBubbleCount >= 1) return;
    if (!isBossShout && this.activeBubbleCount >= 2) return;

    const minBubbleY = this.isBossActive
      ? Math.max(142, this.viewH * 0.34)
      : Math.max(118, this.viewH * 0.28);
    const maxBubbleY = Math.max(minBubbleY + 12, this.viewH - 114);
    let y = Phaser.Math.Clamp(unit.container.y - (unit.isBoss ? 72 : 58), minBubbleY, maxBubbleY);

    const speakerName = unit.heroConfig
      ? getHeroDisplayName(unit.heroConfig.def)
      : unit.monsterTemplate?.name || '';
    // Zero truncation on Boss & Skill lines so satirical punchlines NEVER get cut off!
    const maxChars = isBossShout || isSkill ? 96 : 48;
    const clippedBody = message.length > maxChars ? `${message.slice(0, maxChars - 1)}…` : message;
    const fullLabel = speakerName ? `[${speakerName}] ${clippedBody}` : clippedBody;
    const wrapWidth = Math.min(this.viewW - 28, isBossShout ? 256 : isSkill ? 224 : 188);
    const textObj = this.add
      .text(0, 0, fullLabel, {
        fontFamily: '"Noto Sans KR", "Pretendard Variable", sans-serif',
        fontSize: isBossShout ? '11.5px' : isSkill ? '11px' : '10.5px',
        fontStyle: 'bold',
        color: isBossShout ? '#fef08a' : isSkill ? '#fef9c3' : isHit ? '#fecdd3' : '#f8fafc',
        wordWrap: { width: wrapWidth, useAdvancedWrap: true },
        align: 'center',
      })
      .setResolution(this.dpr)
      .setOrigin(0.5);

    const padX = 8.5;
    const padY = 5;
    const bw = Math.max(64, textObj.width + padX * 2);
    const bh = Math.max(22, textObj.height + padY * 2);
    const halfBw = bw / 2 + 8;
    const x = Phaser.Math.Clamp(
      unit.container.x,
      Math.min(halfBw, this.viewW / 2),
      Math.max(halfBw, this.viewW - halfBw)
    );

    // Avoid overlapping with another active speech bubble
    for (const pos of this.activeBubblePositions) {
      if (Math.abs(pos.x - x) < 120 && Math.abs(pos.y - y) < 38) {
        if (!isSkill) {
          textObj.destroy();
          return;
        }
        y = Math.max(minBubbleY, pos.y - Math.max(40, bh + 6));
      }
    }

    this.activeBubbleCount += 1;
    const posRecord = { x, y };
    this.activeBubblePositions.push(posRecord);

    const bgFill = isBossShout ? 0x5c0b16 : isSkill ? 0x2a1408 : isHit ? 0x3b0724 : 0x090f1d;
    const borderCol = isBossShout ? 0xfde047 : isSkill ? 0xfacc15 : isHit ? 0xfb7185 : 0xd4a93a;

    const bg = this.add.graphics();
    bg.fillStyle(bgFill, 0.94);
    bg.lineStyle(1.6, borderCol, 0.96);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 6);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 6);

    // Compact comic pointer tail pointing down toward speaker
    const tailOffsetX = Phaser.Math.Clamp(unit.container.x - x, -bw / 2 + 10, bw / 2 - 10);
    bg.fillStyle(bgFill, 0.94);
    bg.fillTriangle(tailOffsetX - 5, bh / 2 - 1, tailOffsetX + 5, bh / 2 - 1, tailOffsetX, bh / 2 + 5.5);
    bg.lineStyle(1.4, borderCol, 0.96);
    bg.lineBetween(tailOffsetX - 5, bh / 2, tailOffsetX, bh / 2 + 5.5);
    bg.lineBetween(tailOffsetX + 5, bh / 2, tailOffsetX, bh / 2 + 5.5);

    const bubbleContainer = this.add.container(x, y, [bg, textObj]).setScale(0.88);
    this.bubbleLayer.add(bubbleContainer);

    this.tweens.add({
      targets: bubbleContainer,
      scale: 1,
      y: y - 4,
      duration: 130,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: bubbleContainer,
          y: y - 14,
          alpha: 0,
          delay: isBossShout ? 2500 : isSkill ? 1550 : 1450,
          duration: 280,
          onComplete: () => {
            this.activeBubbleCount = Math.max(0, this.activeBubbleCount - 1);
            const idx = this.activeBubblePositions.indexOf(posRecord);
            if (idx >= 0) this.activeBubblePositions.splice(idx, 1);
            bubbleContainer.destroy();
          },
        });
      },
    });
  }

  private showCenterBanner(text: string, color: string) {
    if (this.isIdleSleeping) return;
    const banner = this.add
      .text(this.viewW / 2, this.viewH * 0.4, text, {
        fontFamily: '"Black Han Sans", "Noto Sans KR", sans-serif',
        fontSize: '21px',
        color,
        stroke: '#020617',
        strokeThickness: 6,
      })
      .setResolution(this.dpr)
      .setOrigin(0.5)
      .setScale(0.55);
    this.bubbleLayer.add(banner);
    this.tweens.add({
      targets: banner,
      scale: 1.06,
      y: banner.y - 16,
      duration: 280,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: banner,
          alpha: 0,
          delay: 850,
          duration: 320,
          onComplete: () => banner.destroy(),
        });
      },
    });
  }

  private emitHudNow() {
    if (!this.syncState) return;
    const enemies = this.getAliveUnits('ENEMY');
    const allies = this.getAliveUnits('ALLY');
    const boss = enemies.find((e) => e.isBoss);
    const truckActive = enemies.some((e) => e.isTruck);

    let bossHpPct: number | undefined;
    if (this.mode === 'DUNGEON_GOLD') {
      const remaining = Math.max(0, this.goldSwarmTotal - this.goldSwarmKilled);
      bossHpPct = (remaining / Math.max(1, this.goldSwarmTotal)) * 100;
    } else if (boss) {
      bossHpPct = Math.max(0, (boss.hp / boss.maxHp) * 100);
    } else if (this.mode === 'PVP_ARENA') {
      const totalHp = enemies.reduce((s, e) => s + Math.max(0, e.hp), 0);
      const totalMax = Math.max(1, enemies.reduce((s, e) => s + e.maxHp, 0));
      bossHpPct = (totalHp / totalMax) * 100;
    }

    // All 10 deployed heroes for the 5x2 interactive Ultimate Skill Dock (ordered by deck slot)!
    const allyByHeroId = new Map<string, CombatUnit>();
    for (const a of allies) {
      if (a.isHero && !a.isClone && a.heroConfig) {
        allyByHeroId.set(a.heroConfig.def.id, a);
      }
    }
    const orderedAllies = this.syncState.heroes
      .map((cfg) => allyByHeroId.get(cfg.def.id))
      .filter((u): u is CombatUnit => Boolean(u))
      .slice(0, 10);

    const skillSlots: SkillSlotState[] = orderedAllies.map((a) => {
      const cfg = a.heroConfig!;
      const def = cfg.def;
      const pct = Phaser.Math.Clamp((1 - a.skillTimer / a.skillCooldown) * 100, 0, 100);
      const activeSkillName = cfg.activeSkill.name;
      return {
        heroId: def.id,
        name: getHeroDisplayName(def),
        rarity: def.rarity,
        skillName: activeSkillName,
        readyPct: pct,
        isReady: a.skillTimer <= 0.12,
      };
    });

    const allyNonClones = allies.filter((a) => !a.isClone);
    const enemyNonClones = enemies.filter((e) => !e.isClone);
    const allyTotalHp = allyNonClones.reduce((s, a) => s + Math.max(0, a.hp), 0);
    const allyTotalMax = Math.max(1, allyNonClones.reduce((s, a) => s + a.maxHp, 0));

    if (isQaMode()) {
      publishQaGameState({
        battleMode: this.mode,
        waveKills: this.waveKills,
        waveRequired: this.waveRequired,
        bossActive: this.isBossActive,
        bossHpPct: bossHpPct ?? 0,
        allyAlive: allyNonClones.length,
        enemyAlive: enemyNonClones.length,
        allyHpPct: Math.round((allyTotalHp / allyTotalMax) * 100),
        combo: this.comboCount,
        feverPct: Math.round(this.feverPct),
        gameOver: allyNonClones.length === 0 && this.syncState.heroes.length > 0,
      });
    }

    EventBus.emit<BattleHudUpdate>(EVT.HUD_UPDATE, {
      mode: this.mode,
      stageNumber: this.mode === 'TOWER' ? this.activeTowerFloor : this.syncState.stage,
      waveKills: this.waveKills,
      waveRequired: this.waveRequired,
      isBossActive: this.isBossActive,
      bossName: this.activeBossName || undefined,
      bossHpPct,
      timerSec: this.isBossActive ? Math.max(0, Math.ceil(this.modeTimerSec)) : undefined,
      rivalName: this.activeRival?.nickname,
      allyAlive: allyNonClones.length,
      enemyAlive: enemyNonClones.length,
      comboCount: this.comboCount,
      feverPct: this.feverPct,
      feverActiveSec: this.feverActiveSec,
      truckActive,
      skillSlots,
      wbDamage: this.mode === 'WORLD_BOSS' ? Math.floor(this.wbDamage) : undefined,
      wbPhase: this.mode === 'WORLD_BOSS' ? this.wbPhase : undefined,
      dungeonGimmickText:
        this.mode === 'DUNGEON_GOLD' ||
        this.mode === 'DUNGEON_EXP' ||
        this.mode === 'DUNGEON_RAID' ||
        this.mode === 'TOWER'
          ? this.dungeonGimmickText || undefined
          : undefined,
      bossBreakCharging:
        this.bossChargingSec > 0
          ? {
              skillName: this.bossChargeSkillName,
              progressPct: Math.round(this.bossBreakPct),
              secLeft: Number(this.bossChargingSec.toFixed(1)),
            }
          : undefined,
      bossBrokenSec: this.bossBrokenSec > 0 ? Number(this.bossBrokenSec.toFixed(1)) : undefined,
    });
  }
}
