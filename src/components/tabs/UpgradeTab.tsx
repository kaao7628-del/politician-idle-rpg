import React, { useEffect, useRef, useState } from 'react';
import { countClaimableBonds, TOWN_TAP_DAILY_CAP } from '../../data/bonds';
import { TRAIT_UNLOCK_STAGE } from '../../data/traits';
import { haptic, useHoldRepeat } from '../../hooks/useHoldRepeat';
import {
  getBulkUpgradeCost,
  getUpgradeAtkMultiplier,
  getUpgradeHpMultiplier,
  getUpgradeMaxLevel,
  useGame,
} from '../../state/gameStore';
import {
  getUpgradeTier,
  UPGRADE_ATK_TIER_MULT,
  UPGRADE_HP_TIER_MULT,
  UPGRADE_TIER_START,
  UPGRADE_TIER_STEP,
} from '../../systems/rewards';
import { getFtueUnlocks } from '../../systems/ftue';
import { countReadyTownBuildings } from '../../systems/town';
import { availablePartyPoints } from '../../systems/traits';
import { GameState, StatUpgrades } from '../../types/game';
import {
  BoltIcon,
  BookIcon,
  CoinIcon,
  CrosshairIcon,
  FlameIcon,
  HeartIcon,
  LockIcon,
  MapPinIcon,
  PartyPointIcon,
  SparkleIcon,
} from '../../ui/icons/GameIcons';
import { formatMult, formatNum } from '../../utils/format';
import { BondsCodexPanel } from '../systems/BondsCodexPanel';
import { TraitTree } from '../systems/TraitTree';
import { YeouidoTownPanel } from '../systems/YeouidoTownPanel';

export type UpgradeSubTab = 'UPGRADE' | 'PLAZA' | 'BONDS' | 'TRAIT';
type BulkOption = 1 | 10 | 'MAX';

type ExtendedUpgradeState = GameState & {
  claimedBonds?: string[];
  daily: GameState['daily'] & { townTaps?: number };
};

interface StatTileConfig {
  key: keyof StatUpgrades;
  label: string;
  statTag: (lv: number) => string;
  icon: React.ReactNode;
  valueText: (lv: number) => string;
  accentBar: string;
}

const STAT_TILES: StatTileConfig[] = [
  {
    key: 'atk',
    label: '언변력',
    statTag: (lv) =>
      lv >= UPGRADE_TIER_START
        ? `공격력 · ${UPGRADE_TIER_STEP}Lv ×${UPGRADE_ATK_TIER_MULT} (T${getUpgradeTier(lv)})`
        : `공격력 · Lv.${UPGRADE_TIER_START} 승급 해금`,
    icon: <FlameIcon size={16} />,
    valueText: (lv) =>
      lv >= UPGRADE_TIER_START
        ? `×${formatMult(getUpgradeAtkMultiplier(lv))}`
        : `+${((lv - 1) * 22).toLocaleString()}%`,
    accentBar: 'bg-dan-400',
  },
  {
    key: 'hp',
    label: '맷집',
    statTag: (lv) =>
      lv >= UPGRADE_TIER_START
        ? `최대 체력 · ${UPGRADE_TIER_STEP}Lv ×${UPGRADE_HP_TIER_MULT} (T${getUpgradeTier(lv)})`
        : `최대 체력 · Lv.${UPGRADE_TIER_START} 승급 해금`,
    icon: <HeartIcon size={16} />,
    valueText: (lv) =>
      lv >= UPGRADE_TIER_START
        ? `×${formatMult(getUpgradeHpMultiplier(lv))}`
        : `+${((lv - 1) * 24).toLocaleString()}%`,
    accentBar: 'bg-patina-400',
  },
  {
    key: 'critRate',
    label: '이슈 선점',
    statTag: () => '치명 확률',
    icon: <CrosshairIcon size={16} />,
    valueText: (lv) => `${(12 + (lv - 1) * 0.5).toFixed(1)}%`,
    accentBar: 'bg-gold-400',
  },
  {
    key: 'critDmg',
    label: '팩폭',
    statTag: () => '치명 피해',
    icon: <SparkleIcon size={16} />,
    valueText: (lv) => `${(160 + (lv - 1) * 8).toLocaleString()}%`,
    accentBar: 'bg-gold-300',
  },
  {
    key: 'aspd',
    label: '의사진행',
    statTag: () => '공격 속도',
    icon: <BoltIcon size={16} />,
    valueText: (lv) => `+${lv - 1}%`,
    accentBar: 'bg-patina-300',
  },
  {
    key: 'goldGain',
    label: '세비 효율',
    statTag: () => '세비 획득',
    icon: <CoinIcon size={16} />,
    valueText: (lv) => `+${((lv - 1) * 12).toLocaleString()}%`,
    accentBar: 'bg-gold-500',
  },
];

interface StatUpgradeTileProps {
  config: StatTileConfig;
  level: number;
  maxLevel: number;
  bulk: BulkOption;
  gold: number;
  discountPct: number;
  onUpgrade: (stat: keyof StatUpgrades, count: BulkOption) => number;
}

const StatUpgradeTile: React.FC<StatUpgradeTileProps> = ({
  config,
  level,
  maxLevel,
  bulk,
  gold,
  discountPct,
  onUpgrade,
}) => {
  const [punchKey, setPunchKey] = useState(0);
  const prevLevelRef = useRef(level);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      setPunchKey((k) => k + 1);
    }
    prevLevelRef.current = level;
  }, [level]);

  const isMax = level >= maxLevel;
  const preview = getBulkUpgradeCost(config.key, level, bulk, gold, discountPct);
  const canAfford = !isMax && preview.levels > 0 && gold >= preview.cost;

  const holdBindings = useHoldRepeat(
    () => {
      const bought = onUpgrade(config.key, bulk);
      if (bought > 0) return true;
      haptic.error();
      return false;
    },
    { disabled: isMax }
  );

  return (
    <button
      type="button"
      disabled={isMax}
      aria-label={`${config.label} ${config.statTag(level)} 강화`}
      {...holdBindings}
      className={`ui-frame relative flex flex-col justify-between px-2 py-1.5 text-left select-none touch-manipulation transition-[transform,filter,border-color] duration-75 min-h-[48px] overflow-hidden ${
        isMax
          ? 'ui-frame--patina opacity-90 cursor-default'
          : canAfford
            ? 'border-gold-500/85 active:translate-y-[2px] shadow-[inset_0_1px_0_rgba(255,246,214,0.22),0_2px_0_#2a1f05]'
            : 'border-ink-600/80 brightness-[0.78] active:translate-y-[1px]'
      }`}
    >
      {/* Left accent pip */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full ${
          isMax ? 'bg-patina-400' : canAfford ? config.accentBar : 'bg-ink-600'
        }`}
      />

      {/* Top row: Icon + Full world-lore label + Lv (never dual-truncates into "언... 공...") */}
      <div className="flex items-center justify-between gap-1 pl-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-5 h-5 rounded-xs bg-ink-950/90 border border-gold-700/50 flex items-center justify-center shrink-0">
            {config.icon}
          </span>
          <span className="text-body font-extrabold text-tx-hi whitespace-nowrap leading-tight">
            {config.label}
          </span>
        </div>
        <span className="shrink-0 px-1.5 py-0.5 rounded-xs bg-ink-950/90 border border-gold-700/45 text-badge num leading-none text-gold-300">
          Lv.{level}
        </span>
      </div>

      {/* Bottom row: Stat tag + Current value & recessed cumulative cost slot */}
      <div className="flex items-center justify-between gap-1 pl-1 mt-1">
        <div className="min-w-0 flex flex-col leading-tight">
          <span className="text-badge text-tx-lo font-semibold truncate">
            {config.statTag(level)}
          </span>
          <span
            key={punchKey}
            className={`text-label num leading-tight truncate ${
              punchKey > 0 ? 'animate-punch' : ''
            } ${isMax ? 'text-patina-300' : 'text-gold-100'}`}
          >
            {config.valueText(level)}
          </span>
        </div>

        <div className="ui-slot shrink-0 flex items-center gap-1 px-1.5 py-0.5 min-w-[68px] justify-end">
          {isMax ? (
            <span className="text-badge num text-patina-300 leading-tight">MAX</span>
          ) : (
            <>
              <CoinIcon size={12} />
              <span
                className={`text-cap num leading-tight ${
                  canAfford ? 'text-gold-200' : 'text-dan-300'
                }`}
              >
                {formatNum(preview.cost)}
              </span>
              {preview.levels > 1 && (
                <span className="text-badge num text-patina-300 leading-tight">
                  +{preview.levels}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </button>
  );
};

export interface UpgradeTabProps {
  initialSubTab?: UpgradeSubTab;
}

export const UpgradeTab: React.FC<UpgradeTabProps> = ({ initialSubTab = 'UPGRADE' }) => {
  const { state: rawState, bonuses, upgradeStat, smartUpgradeAllStats, showToast } = useGame();
  const state = rawState as ExtendedUpgradeState;
  const [subTab, setSubTab] = useState<UpgradeSubTab>(initialSubTab);
  const [bulk, setBulk] = useState<BulkOption>(1);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const ftueUnlocks = getFtueUnlocks(state);
  const traitUnlocked = state.maxStage >= TRAIT_UNLOCK_STAGE;
  const freePartyPoints = availablePartyPoints(state.partyPointsEarned, state.traits);
  const discountPct = bonuses.traitBonuses.upgradeDiscountPct;
  const claimableBonds = countClaimableBonds(state.ownedHeroes, state.claimedBonds ?? []);
  const townTapsLeft = Math.max(0, TOWN_TAP_DAILY_CAP - (state.daily.townTaps ?? 0));
  const readyTownBuildings = countReadyTownBuildings(state.town, state.maxStage, state.ownedHeroes);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Segmented Sub-tabs: 강화 | 광장 | 인연 | 당헌 (44px touch height) */}
      <div className="seg shrink-0 !h-11" role="tablist" aria-label="성장 하위 탭">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'UPGRADE'}
          onClick={() => {
            haptic.tap();
            setSubTab('UPGRADE');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          <FlameIcon size={14} />
          <span className="whitespace-nowrap">강화</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'PLAZA'}
          onClick={() => {
            haptic.tap();
            if (!ftueUnlocks.plazaUnlocked) {
              showToast('여의도 광장은 스테이지 4 돌파 시 개장됩니다! (건너뛰기 가능)');
              return;
            }
            setSubTab('PLAZA');
          }}
          className={`min-h-[44px] flex items-center justify-center gap-1 px-1 ${
            !ftueUnlocks.plazaUnlocked ? 'opacity-55' : ''
          }`}
        >
          {ftueUnlocks.plazaUnlocked ? <MapPinIcon size={14} /> : <LockIcon size={13} />}
          <span className="whitespace-nowrap">광장</span>
          {ftueUnlocks.plazaUnlocked && readyTownBuildings > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full bg-gold-500 text-ink-950 text-[10.5px] font-extrabold num leading-none">
              {readyTownBuildings}
            </span>
          ) : ftueUnlocks.plazaUnlocked && townTapsLeft > 0 ? (
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-patina-300 shrink-0"
            />
          ) : null}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'BONDS'}
          onClick={() => {
            haptic.tap();
            if (!ftueUnlocks.bondsUnlocked) {
              showToast('인연 도감은 스테이지 4 돌파 시 해금됩니다! (건너뛰기 가능)');
              return;
            }
            setSubTab('BONDS');
          }}
          className={`min-h-[44px] flex items-center justify-center gap-1 px-1 ${
            !ftueUnlocks.bondsUnlocked ? 'opacity-55' : ''
          }`}
        >
          {ftueUnlocks.bondsUnlocked ? <BookIcon size={14} /> : <LockIcon size={13} />}
          <span className="whitespace-nowrap">인연</span>
          {ftueUnlocks.bondsUnlocked && claimableBonds > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-[11px] num leading-none">
              {claimableBonds}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'TRAIT'}
          onClick={() => {
            haptic.tap();
            setSubTab('TRAIT');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          {traitUnlocked ? <PartyPointIcon size={14} /> : <LockIcon size={13} />}
          <span className="whitespace-nowrap">당헌</span>
          {traitUnlocked && freePartyPoints > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-[11px] num leading-none">
              {freePartyPoints > 99 ? '99+' : freePartyPoints}
            </span>
          )}
        </button>
      </div>

      {/* Sub-tab 1: NO-SCROLL 2x3 Lacquer-Gold Stat Grid */}
      {subTab === 'UPGRADE' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Control Strip: Title + x1 / x10 / MAX Bulk Selector */}
          <div className="shrink-0 px-2.5 flex items-center justify-between gap-2 min-h-[44px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-1.5 h-1.5 rotate-45 bg-gold-400 shrink-0" />
              <span className="font-display text-label text-gold-200 truncate">
                여의도 영지 강화
              </span>
              {discountPct > 0 && (
                <span className="px-1.5 py-0.5 rounded-xs bg-patina-900 border border-patina-600/70 text-badge num text-patina-200 shrink-0">
                  -{discountPct}%
                </span>
              )}
              <span className="hidden sm:inline text-badge text-tx-lo truncate">
                길게 눌러 연속 강화
              </span>
            </div>

            <div
              className="flex items-center shrink-0"
              role="group"
              aria-label="일괄 강화 배수"
            >
              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  smartUpgradeAllStats();
                }}
                aria-label="추천 일괄 강화"
                className="min-h-[44px] px-0.5 flex items-center justify-center mr-0.5"
              >
                <span className="h-7 px-2 rounded-xs flex items-center justify-center text-[11px] font-extrabold border bg-patina-800 border-patina-400 text-patina-100 shadow-frame whitespace-nowrap">
                  추천 강화
                </span>
              </button>
              {([1, 10, 'MAX'] as const).map((opt) => {
                const active = bulk === opt;
                return (
                  <button
                    key={String(opt)}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      haptic.tap();
                      setBulk(opt);
                    }}
                    className="min-h-[44px] min-w-[44px] px-0.5 flex items-center justify-center"
                  >
                    <span
                      className={`h-7 min-w-[38px] px-2 rounded-xs flex items-center justify-center text-cap num transition-colors border ${
                        active
                          ? 'btn-gold border-gold-200 shadow-[0_2px_0_#6b4a07]'
                          : 'bg-ink-900 text-tx-lo border-gold-700/40'
                      }`}
                    >
                      {opt === 'MAX' ? 'MAX' : `x${opt}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2x3 Grid (zero vertical scroll across 360x740 ~ 412x915) */}
          <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-3 gap-1.5 px-2.5 pb-2 pt-0.5 overflow-hidden">
            {STAT_TILES.map((tile) => (
              <StatUpgradeTile
                key={tile.key}
                config={tile}
                level={state.upgrades[tile.key]}
                maxLevel={getUpgradeMaxLevel(tile.key)}
                bulk={bulk}
                gold={state.gold}
                discountPct={discountPct}
                onUpgrade={upgradeStat}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab 2: 여의도 의사당 광장 (인터랙티브 디오라마) */}
      {subTab === 'PLAZA' && (
        <div className="flex-1 min-h-0 overflow-hidden">
          <YeouidoTownPanel />
        </div>
      )}

      {/* Sub-tab 3: 여의도 인연 도감 (4컷 단막극 · 영구 스탯) */}
      {subTab === 'BONDS' && (
        <div className="flex-1 min-h-0 overflow-hidden">
          <BondsCodexPanel />
        </div>
      )}

      {/* Sub-tab 4: 당헌·당규 특성 트리 */}
      {subTab === 'TRAIT' && (
        <div className="flex-1 min-h-0 overflow-hidden">
          <TraitTree />
        </div>
      )}
    </div>
  );
};
