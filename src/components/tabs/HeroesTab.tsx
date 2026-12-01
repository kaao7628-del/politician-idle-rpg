import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTERS, CHARACTER_MAP, getCharacterDialogues } from '../../data/characters';
import {
  getBreakthroughCopyCost,
  getSalvageableShardCount,
  MAX_HERO_BREAKTHROUGH,
  MAX_HERO_STARS,
  MAX_RELIC_LEVEL,
  SHARD_SOULSTONE_YIELD,
} from '../../data/cashPackages';
import { getEffectLabel } from '../../data/effectLabels';
import { resolveHeroCombatForm } from '../../data/dualFormCombat';
import { RELICS } from '../../data/relics';
import { haptic, useHoldRepeat } from '../../hooks/useHoldRepeat';
import {
  formatHeroStarText,
  getBulkHeroLevelUpCost,
  getHeroAscendRequirement,
  getHeroStarMultiplier,
  getRelicUpgradeRequirement,
  useGame,
} from '../../state/gameStore';
import {
  getHeroLevelMultiplier,
  getNextMilestoneLevel,
  HERO_BREAK_START,
  HERO_BREAK_STEP,
  HERO_LEVEL_TIER_MULT,
} from '../../systems/rewards';
import { getDispatchedHeroIds } from '../../systems/expedition';
import {
  CharacterDef,
  FACTION_META,
  Faction,
  RARITY_META,
  RARITY_ORDER,
  RelicDef,
  ROLE_META,
  Role,
} from '../../types/game';
import { BottomSheet, Button, IconButton } from '../../ui';
import {
  BoltIcon,
  BookIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CoinIcon,
  CrosshairIcon,
  CrownIcon,
  ExpIcon,
  FlameIcon,
  GavelIcon,
  HeartIcon,
  LockIcon,
  RelicIcon,
  RoleIcon,
  ScrollIcon,
  ShieldIcon,
  SparkleIcon,
  StarIcon,
} from '../../ui/icons/GameIcons';
import { formatMult, formatNum } from '../../utils/format';
import { getHeroDisplayName, getHeroDisplayTitle } from '../../utils/sdRenderer';
import { HeroAvatar } from '../HeroAvatar';
import { PotentialPanel } from '../systems/PotentialPanel';

export type HeroesSubTab = 'HEROES' | 'CODEX' | 'RELICS';
type DetailSubTab = 'INFO' | 'GROW' | 'POTENTIAL';
type HeroFilterKey =
  | 'ALL'
  | 'OWNED'
  | 'ASCENDABLE'
  | Role
  | Faction;

const HERO_FILTERS: Array<{ key: HeroFilterKey; label: string }> = [
  { key: 'ALL', label: '전체' },
  { key: 'OWNED', label: '보유' },
  { key: 'ASCENDABLE', label: '승급가능' },
  { key: 'TANK', label: '탱커' },
  { key: 'MELEE', label: '근딜' },
  { key: 'RANGED', label: '원딜' },
  { key: 'SUPPORT', label: '서폿' },
  { key: 'CONSERVATIVE', label: '보수' },
  { key: 'PROGRESSIVE', label: '진보' },
  { key: 'THIRD_PARTY', label: '제3' },
  { key: 'HISTORICAL', label: '역사' },
];

const RELIC_STAT_LABEL: Record<RelicDef['statType'], string> = {
  ATK_PCT: '공격력',
  HP_PCT: '체력',
  CRIT_RATE: '치명 확률',
  CRIT_DMG: '치명 피해',
  GOLD_PCT: '세비 획득',
  EXP_PCT: '지지율',
  SKILL_DMG: '궁극기 피해',
  ASPD_PCT: '공격 속도',
};

const FACTION_PILL_STYLE: Record<Faction, string> = {
  CONSERVATIVE: 'bg-fc-con/25 text-dan-300 border-fc-con/60',
  PROGRESSIVE: 'bg-fc-prog/25 text-[#9bc1ff] border-fc-prog/60',
  THIRD_PARTY: 'bg-fc-third/25 text-gold-200 border-fc-third/60',
  HISTORICAL: 'bg-gold-500/20 text-gold-200 border-gold-400/70',
};

function renderRelicSvg(relic: RelicDef, size = 22): React.ReactNode {
  switch (relic.id) {
    case 'hunmin_edition':
      return <ScrollIcon size={size} />;
    case 'presidential_seal':
      return <CrownIcon size={size} />;
    case 'secret_recording':
      return <SparkleIcon size={size} />;
    case 'immunity_clause':
      return <ShieldIcon size={size} />;
    case 'golden_corp_card':
      return <CoinIcon size={size} />;
    case 'ace_aide':
      return <BoltIcon size={size} />;
    case 'assembly_gavel':
      return <GavelIcon size={size} />;
    case 'poll_manipulator':
      return <ExpIcon size={size} />;
    case 'extra_budget_bill':
      return <BookIcon size={size} />;
    case 'whistleblower_box':
      return <CrosshairIcon size={size} />;
    case 'press_pass':
      return <FlameIcon size={size} />;
    case 'instant_coffee':
      return <HeartIcon size={size} />;
    default:
      return <RelicIcon size={size} />;
  }
}

const StarStrip: React.FC<{ stars: number; size?: number }> = ({ stars, size = 12 }) => {
  if (stars <= 0) {
    return <span className="text-badge text-tx-lo">미승급</span>;
  }
  const moon = stars > 10;
  const crimson = !moon && stars > 5;
  const count = moon ? stars - 10 : crimson ? stars - 5 : stars;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={formatHeroStarText(stars)}>
      {Array.from({ length: count }).map((_, i) => (
        <StarIcon key={i} size={size} filled crimson={crimson} moon={moon} />
      ))}
    </span>
  );
};

interface LevelUpHoldButtonProps {
  heroId: string;
  times: 1 | 10;
  level: number;
  exp: number;
  onLevelUp: (heroId: string, times: 1 | 10) => boolean;
}

const LevelUpHoldButton: React.FC<LevelUpHoldButtonProps> = ({
  heroId,
  times,
  level,
  exp,
  onLevelUp,
}) => {
  const preview = getBulkHeroLevelUpCost(level, times, exp);
  const canAfford = preview.levels > 0 && exp >= preview.cost;

  const holdBindings = useHoldRepeat(
    () => {
      const ok = onLevelUp(heroId, times);
      if (!ok) {
        haptic.error();
        return false;
      }
      return true;
    },
    { disabled: !canAfford }
  );

  return (
    <button
      type="button"
      disabled={!canAfford}
      {...holdBindings}
      className={`btn ${times === 10 ? 'btn-gold' : 'btn-patina'} w-full flex-col !py-1.5 !gap-0.5 min-h-[50px]`}
    >
      <span className="text-body font-extrabold leading-tight">
        {times === 1
          ? '레벨업 x1'
          : preview.levels > 1
            ? `레벨업 +${preview.levels}`
            : '레벨업 x10'}
      </span>
      <span className="inline-flex items-center gap-1 text-badge num opacity-95 leading-none">
        <ExpIcon size={12} />
        {formatNum(preview.cost)}
      </span>
    </button>
  );
};

export interface HeroesTabProps {
  initialSubTab?: HeroesSubTab;
}

export const HeroesTab: React.FC<HeroesTabProps> = ({ initialSubTab = 'HEROES' }) => {
  const {
    state,
    bonuses,
    getHeroVariant,
    setHeroVariant,
    levelUpHero,
    ascendHero,
    ascendAllHeroes,
    breakthroughHero,
    salvageOverflowShards,
    toggleDeckHero,
  } = useGame();

  const [subTab, setSubTab] = useState<HeroesSubTab>(initialSubTab);
  const [filter, setFilter] = useState<HeroFilterKey>('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<DetailSubTab>('INFO');

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const dispatchedSet = useMemo(
    () => getDispatchedHeroIds(state.expeditions),
    [state.expeditions]
  );

  const sortedHeroes = useMemo(() => {
    return [...CHARACTERS].sort((a, b) => {
      const aOwned = state.ownedHeroes[a.id];
      const bOwned = state.ownedHeroes[b.id];
      if (Boolean(aOwned) !== Boolean(bOwned)) return aOwned ? -1 : 1;
      const rDiff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
      if (rDiff !== 0) return rDiff;
      if (aOwned && bOwned) {
        if (bOwned.stars !== aOwned.stars) return bOwned.stars - aOwned.stars;
        if ((bOwned.breakthrough || 0) !== (aOwned.breakthrough || 0)) {
          return (bOwned.breakthrough || 0) - (aOwned.breakthrough || 0);
        }
        if (bOwned.level !== aOwned.level) return bOwned.level - aOwned.level;
      }
      return a.name.localeCompare(b.name, 'ko');
    });
  }, [state.ownedHeroes]);

  const filteredHeroes = useMemo(() => {
    return sortedHeroes.filter((hero) => {
      const owned = state.ownedHeroes[hero.id];
      switch (filter) {
        case 'ALL':
          return true;
        case 'OWNED':
          return Boolean(owned);
        case 'ASCENDABLE':
          return Boolean(
            owned &&
              ((owned.stars < MAX_HERO_STARS && owned.copies >= getHeroAscendRequirement(owned.stars)) ||
                (owned.stars >= MAX_HERO_STARS &&
                  (owned.breakthrough || 0) < MAX_HERO_BREAKTHROUGH &&
                  owned.copies >= getBreakthroughCopyCost(owned.breakthrough || 0)))
          );
        case 'TANK':
        case 'MELEE':
        case 'RANGED':
        case 'SUPPORT':
          return resolveHeroCombatForm(hero, getHeroVariant(hero.id)).role === filter;
        case 'CONSERVATIVE':
        case 'PROGRESSIVE':
        case 'THIRD_PARTY':
        case 'HISTORICAL':
          return hero.faction === filter || hero.subFaction === filter;
        default:
          return true;
      }
    });
  }, [sortedHeroes, filter, state.ownedHeroes, getHeroVariant]);

  const batchAscendCount = useMemo(
    () =>
      Object.values(state.ownedHeroes).filter(
        (h) => h.stars < MAX_HERO_STARS && h.copies >= getHeroAscendRequirement(h.stars)
      ).length,
    [state.ownedHeroes]
  );

  const ascendableCount = useMemo(
    () =>
      Object.values(state.ownedHeroes).filter(
        (h) =>
          (h.stars < MAX_HERO_STARS && h.copies >= getHeroAscendRequirement(h.stars)) ||
          (h.stars >= MAX_HERO_STARS &&
            (h.breakthrough || 0) < MAX_HERO_BREAKTHROUGH &&
            h.copies >= getBreakthroughCopyCost(h.breakthrough || 0))
      ).length,
    [state.ownedHeroes]
  );

  const navList: CharacterDef[] = useMemo(() => {
    if (subTab === 'CODEX') return CHARACTERS;
    if (filteredHeroes.length > 0 && selectedHeroId && filteredHeroes.some((h) => h.id === selectedHeroId)) {
      return filteredHeroes;
    }
    return sortedHeroes;
  }, [subTab, filteredHeroes, sortedHeroes, selectedHeroId]);

  const selectedDef = selectedHeroId ? CHARACTER_MAP[selectedHeroId] : null;
  const selectedOwned = selectedHeroId ? state.ownedHeroes[selectedHeroId] : null;
  const selectedIndex = selectedHeroId ? navList.findIndex((h) => h.id === selectedHeroId) : -1;

  const openHeroDetail = (heroId: string, initialDetail: DetailSubTab = 'INFO') => {
    haptic.tap();
    setDetailTab(initialDetail);
    setSelectedHeroId(heroId);
  };

  const navigateHero = (dir: -1 | 1) => {
    if (navList.length <= 1 || selectedIndex < 0) return;
    haptic.tap();
    const nextIdx = (selectedIndex + dir + navList.length) % navList.length;
    setSelectedHeroId(navList[nextIdx].id);
  };

  const handleDetailSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleDetailSwipeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      navigateHero(dx < 0 ? 1 : -1);
    }
  };

  const ownedHeroCount = Object.keys(state.ownedHeroes).length;
  const ownedRelicCount = Object.keys(state.ownedRelics).length;

  const selectedVariant = selectedDef ? getHeroVariant(selectedDef.id) : 'ANTI';
  const selectedForm = selectedDef
    ? resolveHeroCombatForm(selectedDef, selectedVariant)
    : null;
  const selectedHeroStat = selectedDef ? bonuses.heroStatsMap[selectedDef.id] : undefined;
  const selectedInDeck = selectedDef ? state.deck.includes(selectedDef.id) : false;
  const selectedDispatched = selectedDef ? dispatchedSet.has(selectedDef.id) : false;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top Sub-tab bar: 정치인 | 도감 | 유물 (44px touch height) */}
      <div className="seg shrink-0 !h-11" role="tablist" aria-label="영웅 하위 탭">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'HEROES'}
          onClick={() => {
            haptic.tap();
            setSubTab('HEROES');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <span>정치인</span>
          <span className="text-badge num text-tx-lo">
            {ownedHeroCount}/{CHARACTERS.length}
          </span>
          {ascendableCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-badge num leading-none">
              {ascendableCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'CODEX'}
          onClick={() => {
            haptic.tap();
            setSubTab('CODEX');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <BookIcon size={14} />
          <span>도감</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'RELICS'}
          onClick={() => {
            haptic.tap();
            setSubTab('RELICS');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <RelicIcon size={14} />
          <span>유물</span>
          <span className="text-badge num text-tx-lo">
            {ownedRelicCount}/{RELICS.length}
          </span>
        </button>
      </div>

      {/* Sub-tab 1: 정치인 (4-column grid + filter chips + EXP readout) */}
      {subTab === 'HEROES' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* EXP Balance + Batch Ascend Bar */}
          <div className="shrink-0 px-2.5 pt-1.5 flex items-center justify-between gap-2">
            <div className="ui-slot px-2.5 py-1 flex items-center gap-1.5">
              <ExpIcon size={15} />
              <span className="text-badge text-tx-lo">지지율</span>
              <span className="text-label num text-patina-200">{formatNum(state.exp)}</span>
            </div>

            {batchAscendCount > 0 ? (
              <Button
                variant="gold"
                size="sm"
                hapticTap
                onClick={ascendAllHeroes}
                leftIcon={<StarIcon size={13} />}
                className="!min-h-[44px]"
              >
                일괄 승급 ({batchAscendCount})
              </Button>
            ) : (
              <span className="text-cap text-tx-lo num">
                표시 {filteredHeroes.length} / {CHARACTERS.length}
              </span>
            )}
          </div>

          {/* Horizontal Filter Chips (44px touch height wrapper) */}
          <div className="shrink-0 px-2.5 flex items-center gap-1 overflow-x-auto game-scroll">
            {HERO_FILTERS.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    haptic.tap();
                    setFilter(item.key);
                  }}
                  className="shrink-0 min-h-[44px] flex items-center"
                >
                  <span
                    className={`h-7 px-2.5 rounded-xs border text-cap font-bold inline-flex items-center whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-gold-500/20 border-gold-400 text-gold-200'
                        : 'bg-ink-900 border-ink-600/80 text-tx-lo'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4-Column Hero Roster Grid */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 pb-3 pt-0.5">
            {filteredHeroes.length === 0 ? (
              <div className="ui-frame p-6 text-center text-body text-tx-lo mt-2">
                조건에 맞는 정치인이 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5 content-start">
                {filteredHeroes.map((hero) => {
                  const owned = state.ownedHeroes[hero.id];
                  const inDeck = state.deck.includes(hero.id);
                  const isDispatched = dispatchedSet.has(hero.id);
                  const curBt = owned?.breakthrough || 0;
                  const reqCopies = owned
                    ? owned.stars < MAX_HERO_STARS
                      ? getHeroAscendRequirement(owned.stars)
                      : curBt < MAX_HERO_BREAKTHROUGH
                        ? getBreakthroughCopyCost(curBt)
                        : 0
                    : 0;
                  const canAscend = Boolean(
                    owned &&
                      ((owned.stars < MAX_HERO_STARS && owned.copies >= reqCopies) ||
                        (owned.stars >= MAX_HERO_STARS && curBt < MAX_HERO_BREAKTHROUGH && owned.copies >= reqCopies))
                  );
                  const copyPct = owned
                    ? reqCopies > 0
                      ? Math.min(100, (owned.copies / reqCopies) * 100)
                      : 100
                    : 0;

                  return (
                    <button
                      key={hero.id}
                      type="button"
                      onClick={() => openHeroDetail(hero.id)}
                      className="group flex flex-col text-left select-none active:translate-y-[1px] transition-transform"
                    >
                      <div
                        data-rarity={hero.rarity}
                        className="rarity-frame relative aspect-square w-full overflow-hidden flex items-center justify-center"
                      >
                        <HeroAvatar
                          heroId={hero.id}
                          silhouette={!owned}
                          className="w-full h-full pt-3.5 pb-3 px-1.5"
                        />

                        {/* Top-left Level or Unowned plate */}
                        <span className="absolute top-0.5 left-0.5 px-1 py-0.5 rounded-xs bg-ink-950/88 text-badge num leading-none text-tx-hi">
                          {owned ? `Lv.${owned.level}` : '미보유'}
                        </span>

                        {/* Top-right Role SVG icon */}
                        <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-xs bg-ink-950/85 flex items-center justify-center">
                          <RoleIcon
                            role={resolveHeroCombatForm(hero, getHeroVariant(hero.id)).role}
                            size={12}
                          />
                        </span>

                        {/* Static ascendable dot (no infinite pulse!) */}
                        {canAscend && <span className="dot !top-0.5 !right-0.5" />}

                        {/* Bottom status strip: In-Deck / Dispatched & Stars */}
                        <div className="absolute inset-x-0 bottom-0 px-1 py-0.5 bg-gradient-to-t from-ink-950/95 via-ink-950/75 to-transparent flex items-center justify-between gap-0.5">
                          {inDeck ? (
                            <span className="px-1 rounded-xs bg-patina-600/95 text-tx-hi text-badge leading-tight">
                              출전
                            </span>
                          ) : isDispatched ? (
                            <span className="px-1 rounded-xs bg-gold-700/95 text-gold-100 text-badge leading-tight">
                              파견
                            </span>
                          ) : (
                            <span className="text-badge font-bold text-tx-lo leading-tight">
                              {RARITY_META[hero.rarity].short}
                            </span>
                          )}

                          {owned && owned.stars > 0 && (
                            <span
                              className={`inline-flex items-center gap-0.5 text-badge num leading-none ${
                                owned.stars > 10
                                  ? 'text-sky-300'
                                  : owned.stars > 5
                                    ? 'text-dan-300'
                                    : 'text-gold-300'
                              }`}
                            >
                              <StarIcon
                                size={10}
                                crimson={owned.stars > 5 && owned.stars <= 10}
                                moon={owned.stars > 10}
                              />
                              {owned.stars > 10
                                ? owned.stars - 10
                                : owned.stars > 5
                                  ? owned.stars - 5
                                  : owned.stars}
                              {curBt > 0 ? `+${curBt}` : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Copies bar */}
                      <div className="w-full h-1 bg-ink-950 rounded-full overflow-hidden mt-1 border border-ink-700/70">
                        <div
                          className={`h-full transition-all ${
                            canAscend ? 'bg-gold-300' : 'bg-patina-500'
                          }`}
                          style={{ width: `${owned ? copyPct : 0}%` }}
                        />
                      </div>

                      {/* Hero Name (2-line wrap without ... punchline truncation) */}
                      <span
                        className={`text-[10.5px] font-bold text-center break-keep line-clamp-2 w-full mt-0.5 leading-[1.15] ${
                          owned ? 'text-tx-hi' : 'text-tx-lo'
                        }`}
                      >
                        {getHeroDisplayName(hero)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-tab 2: 정계 인맥 도감 */}
      {subTab === 'CODEX' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2">
          <div className="ui-frame ui-frame--ornate p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <BookIcon size={17} />
                <span className="font-display text-title text-gold-200">정계 인맥 도감</span>
              </div>
              <span className="text-cap num text-gold-300">
                수집 {ownedHeroCount} / {CHARACTERS.length}
              </span>
            </div>
            <p className="text-cap text-tx-md mt-1">
              편성 여부와 무관하게 보유 및 초월(★) 수치가 전체 아군에게 영구 합산됩니다.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="ui-slot p-2 text-center">
                <div className="text-badge text-tx-lo">도감 공격력</div>
                <div className="text-title num text-dan-300 mt-0.5">
                  +{bonuses.codexAtkPct.toLocaleString()}%
                </div>
              </div>
              <div className="ui-slot p-2 text-center">
                <div className="text-badge text-tx-lo">도감 최대 체력</div>
                <div className="text-title num text-patina-300 mt-0.5">
                  +{bonuses.codexHpPct.toLocaleString()}%
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pb-1">
            {CHARACTERS.map((hero) => {
              const owned = state.ownedHeroes[hero.id];
              const meta = RARITY_META[hero.rarity];
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => openHeroDetail(hero.id)}
                  className={`ui-frame w-full p-2 flex items-center justify-between gap-2 text-left min-h-[56px] transition-opacity ${
                    owned ? 'border-gold-700/70' : 'border-ink-700 opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      data-rarity={hero.rarity}
                      className="rarity-frame w-11 h-11 shrink-0 overflow-hidden"
                    >
                      <HeroAvatar
                        heroId={hero.id}
                        silhouette={!owned}
                        className="w-full h-full p-0.5"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-badge ${meta.textColor}`}>[{meta.label}]</span>
                        <span className="text-body font-extrabold text-tx-hi truncate">
                          {getHeroDisplayName(hero)}
                        </span>
                      </div>
                      <p className="text-cap text-tx-lo truncate mt-0.5">
                        “{getCharacterDialogues(hero.id).summonLine}”
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {owned ? (
                      <div
                        className={`inline-flex items-center gap-0.5 text-cap num ${
                          owned.stars > 10
                            ? 'text-sky-300'
                            : owned.stars > 5
                              ? 'text-dan-300'
                              : 'text-gold-300'
                        }`}
                      >
                        <StarIcon
                          size={12}
                          crimson={owned.stars > 5 && owned.stars <= 10}
                          moon={owned.stars > 10}
                        />
                        <span>
                          {formatHeroStarText(owned.stars)}
                          {owned.breakthrough ? `+${owned.breakthrough}` : ''}
                        </span>
                      </div>
                    ) : (
                      <span className="text-badge text-tx-lo">미수집</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-tab 3: 유물 (법안 · 보좌관) */}
      {subTab === 'RELICS' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-1.5">
          <div className="ui-frame ui-frame--patina p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RelicIcon size={18} />
              <div>
                <div className="font-extrabold text-label text-patina-200">법안 · 보좌관 유물</div>
                <div className="text-cap text-tx-lo">보유만으로 영구 패시브 자동 적용</div>
              </div>
            </div>
            <span className="ui-slot px-2 py-1 text-cap num text-gold-200">
              {ownedRelicCount} / {RELICS.length}
            </span>
          </div>

          {RELICS.map((relic) => {
            const owned = state.ownedRelics[relic.id];
            const meta = RARITY_META[relic.rarity];
            const bonusVal = owned
              ? relic.baseBonus + (owned.level - 1) * relic.perLevelBonus
              : relic.baseBonus;

            return (
              <div
                key={relic.id}
                className={`ui-frame p-2.5 flex items-center justify-between gap-2.5 ${
                  owned ? 'border-gold-700/75' : 'border-ink-700 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    data-rarity={relic.rarity}
                    className="rarity-frame w-11 h-11 shrink-0 flex items-center justify-center"
                  >
                    {renderRelicSvg(relic, 22)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-badge ${meta.textColor}`}>[{meta.label}]</span>
                      <span className="text-body font-extrabold text-tx-hi truncate">
                        {relic.name}
                      </span>
                      {owned && (
                        <span className="text-badge num text-gold-300">
                          Lv.{owned.level}/{MAX_RELIC_LEVEL}
                        </span>
                      )}
                    </div>
                    <p className="text-cap text-tx-lo truncate mt-0.5">
                      {owned && owned.level < MAX_RELIC_LEVEL
                        ? `다음 강화 조각 ${owned.copies}/${getRelicUpgradeRequirement(owned.level)} · ${relic.flavorText}`
                        : relic.flavorText}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-label num text-patina-300">+{bonusVal}%</div>
                  <div className="text-badge text-tx-lo">
                    {RELIC_STAT_LABEL[relic.statType]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hero Detail BottomSheet (Full-height inside game frame via Overlay) */}
      <BottomSheet
        open={Boolean(selectedDef)}
        onClose={() => setSelectedHeroId(null)}
        id="hero-detail-sheet"
        height="full"
        noPadding
        title={selectedDef ? getHeroDisplayName(selectedDef) : ''}
        subtitle={
          selectedDef ? getHeroDisplayTitle(selectedDef, selectedVariant) : undefined
        }
        tone={
          selectedDef?.rarity === 'MYTHIC'
            ? 'danger'
            : selectedDef?.rarity === 'TRANSCENDENT'
              ? 'gold'
              : 'gold'
        }
        headerLeft={
          navList.length > 1 ? (
            <IconButton
              ariaLabel="이전 영웅"
              icon={<ChevronLeftIcon size={18} />}
              onClick={() => navigateHero(-1)}
            />
          ) : undefined
        }
        headerRight={
          navList.length > 1 ? (
            <IconButton
              ariaLabel="다음 영웅"
              icon={<ChevronRightIcon size={18} />}
              onClick={() => navigateHero(1)}
            />
          ) : undefined
        }
        bodyClassName="flex flex-col !overflow-hidden"
      >
        {selectedDef && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Top Showcase Banner (supports horizontal swipe to switch heroes) */}
            <div
              onPointerDown={handleDetailSwipeStart}
              onPointerUp={handleDetailSwipeEnd}
              className="shrink-0 px-3.5 pt-2.5 pb-2.5 bg-gradient-to-b from-ink-800/80 via-ink-900/70 to-ink-950 border-b border-gold-700/45"
            >
              <div className="flex items-center gap-3">
                {/* Large Ornate Rarity Portrait */}
                <div
                  data-rarity={selectedDef.rarity}
                  className="rarity-frame w-28 h-28 shrink-0 overflow-hidden flex items-center justify-center"
                >
                  <HeroAvatar
                    heroId={selectedDef.id}
                    variant={selectedVariant}
                    silhouette={!selectedOwned}
                    className="w-full h-full p-1"
                  />
                </div>

                {/* Metadata + Level/Stars */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span
                      className={`px-1.5 py-0.5 rounded-xs bg-ink-950 border border-gold-700/50 text-badge ${
                        RARITY_META[selectedDef.rarity].textColor
                      }`}
                    >
                      {RARITY_META[selectedDef.rarity].label}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-xs border text-badge ${
                        FACTION_PILL_STYLE[selectedDef.faction]
                      }`}
                    >
                      {FACTION_META[selectedDef.faction].label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs border text-badge ${
                        selectedForm?.roleChanged
                          ? 'bg-gold-900/80 border-gold-400/80 text-gold-200'
                          : 'bg-ink-950 border-ink-600 text-tx-md'
                      }`}
                    >
                      <RoleIcon role={selectedForm?.role ?? selectedDef.role} size={11} />
                      {ROLE_META[selectedForm?.role ?? selectedDef.role].label}
                      {selectedForm?.roleChanged ? ' · 전환' : ''}
                    </span>
                  </div>

                  {selectedOwned ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-h2 num text-gold-200 leading-none">
                          Lv.{selectedOwned.level}
                        </span>
                        <StarStrip stars={selectedOwned.stars} size={13} />
                        {(selectedOwned.breakthrough || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded-xs bg-patina-900 border border-patina-400 text-badge num text-patina-200 leading-none">
                            +{selectedOwned.breakthrough}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-cap">
                        {selectedInDeck && (
                          <span className="px-1.5 py-0.5 rounded-xs bg-patina-900 border border-patina-500/70 text-badge text-patina-200">
                            10인 덱 출전중
                          </span>
                        )}
                        {selectedDispatched && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-gold-900/90 border border-gold-500/70 text-badge text-gold-200">
                            <LockIcon size={10} /> 지역구 파견중
                          </span>
                        )}
                        <span className="text-badge num text-tx-lo">
                          조각 {selectedOwned.copies} /{' '}
                          {selectedOwned.stars >= MAX_HERO_STARS
                            ? (selectedOwned.breakthrough || 0) >= MAX_HERO_BREAKTHROUGH
                              ? 'MAX'
                              : getBreakthroughCopyCost(selectedOwned.breakthrough || 0)
                            : getHeroAscendRequirement(selectedOwned.stars)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-body font-bold text-dan-300">
                      미보유 · 소환 탭에서 획득 가능
                    </div>
                  )}
                </div>
              </div>

              {/* Dual-Form Pro/Anti Side-by-Side Switcher */}
              {selectedDef.dualForm && (
                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  {(['PRO', 'ANTI'] as const).map((mode) => {
                    const active = selectedVariant === mode;
                    const modeForm = resolveHeroCombatForm(selectedDef, mode);
                    const formLabel =
                      mode === 'PRO'
                        ? selectedDef.dualForm!.proLabel
                        : selectedDef.dualForm!.antiLabel;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          haptic.tap();
                          setHeroVariant(selectedDef.id, mode);
                        }}
                        className={`min-h-[44px] px-2.5 py-1.5 rounded-sm border text-left transition-all flex items-center gap-2 ${
                          active
                            ? mode === 'PRO'
                              ? 'bg-patina-900/90 border-patina-300 shadow-[inset_0_1px_0_rgba(185,234,221,0.3)]'
                              : 'bg-dan-700/45 border-gold-400 shadow-[inset_0_1px_0_rgba(255,246,214,0.28)]'
                            : 'bg-ink-950/80 border-ink-600/80 opacity-70'
                        }`}
                      >
                        <HeroAvatar
                          heroId={selectedDef.id}
                          variant={mode}
                          silhouette={!selectedOwned}
                          className="w-9 h-9 shrink-0"
                        />
                        <div className="min-w-0">
                          <div
                            className={`text-badge leading-tight ${
                              mode === 'PRO' ? 'text-patina-200' : 'text-dan-300'
                            }`}
                          >
                            {mode === 'PRO' ? '✨ 지지' : '🌶️ 풍자'} · {ROLE_META[modeForm.role].label}
                          </div>
                          <div className="text-cap font-bold text-tx-hi truncate leading-tight mt-0.5">
                            {formLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detail Inner Segmented Tabs: 정보 | 성장 | 잠재력 */}
            <div className="seg shrink-0 !h-11" role="tablist" aria-label="영웅 상세 탭">
              {(
                [
                  { id: 'INFO', label: '정보' },
                  { id: 'GROW', label: '성장' },
                  { id: 'POTENTIAL', label: '잠재력' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === t.id}
                  onClick={() => {
                    haptic.tap();
                    setDetailTab(t.id);
                  }}
                  className="min-h-[44px] flex items-center justify-center"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Detail Tab Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-3.5 py-3 space-y-3">
              {/* TAB 1: INFO */}
              {detailTab === 'INFO' && (
                <>
                  {/* Calculated Combat Stats */}
                  <div className="ui-frame p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                      <span className="font-extrabold text-label text-gold-200">
                        {selectedHeroStat ? '실제 전투 능력치' : '기본 능력치 (미보유)'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {selectedForm?.statBiasLabel && (
                          <span className="px-1.5 py-0.5 rounded-xs bg-gold-900/80 border border-gold-500/60 text-badge text-gold-200">
                            {selectedForm.statBiasLabel}
                          </span>
                        )}
                        {selectedHeroStat && (
                          <span className="text-badge text-patina-300">버프 · 잠재력 반영</span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {selectedHeroStat ? (
                        <>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">공격력</div>
                            <div className="text-label num text-dan-300 mt-0.5">
                              {formatNum(selectedHeroStat.atk)}
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">최대 체력</div>
                            <div className="text-label num text-patina-300 mt-0.5">
                              {formatNum(selectedHeroStat.maxHp)}
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">방어력</div>
                            <div className="text-label num text-tx-hi mt-0.5">
                              {formatNum(selectedHeroStat.defStat)}
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">치명 확률</div>
                            <div className="text-label num text-gold-200 mt-0.5">
                              {selectedHeroStat.critRate.toFixed(1)}%
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">치명 피해</div>
                            <div className="text-label num text-gold-300 mt-0.5">
                              {Math.round(selectedHeroStat.critDmg)}%
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">공격 속도</div>
                            <div className="text-label num text-patina-200 mt-0.5">
                              {(selectedHeroStat.activeAttackSpeed * selectedHeroStat.aspdMult).toFixed(2)}/s
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">기본 공격</div>
                            <div className="text-label num text-dan-300 mt-0.5">
                              {selectedForm?.baseAtk ?? selectedDef.baseAtk}
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">기본 체력</div>
                            <div className="text-label num text-patina-300 mt-0.5">
                              {selectedForm?.baseHp ?? selectedDef.baseHp}
                            </div>
                          </div>
                          <div className="ui-slot p-2">
                            <div className="text-badge text-tx-lo">기본 방어</div>
                            <div className="text-label num text-tx-hi mt-0.5">
                              {selectedForm?.baseDef ?? selectedDef.baseDef}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Signature Ultimate Skill Card */}
                  <div className="ui-frame ui-frame--ornate p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-badge text-gold-400">고유 궁극기</span>
                          {selectedDef.dualForm && (
                            <span
                              className={`px-1.5 py-0.5 rounded-xs border text-badge leading-none ${
                                selectedVariant === 'PRO'
                                  ? 'bg-patina-900/90 border-patina-500/70 text-patina-200'
                                  : 'bg-dan-900/70 border-dan-400/70 text-dan-200'
                              }`}
                            >
                              {selectedVariant === 'PRO' ? '✨ 지지 전용' : '🌶️ 풍자 전용'}
                            </span>
                          )}
                        </div>
                        <div className="font-display text-title text-gold-100 leading-snug mt-0.5">
                          {selectedForm?.skill.name ?? selectedDef.skill.name}
                        </div>
                      </div>
                      <span className="ui-slot px-2 py-1 inline-flex items-center gap-1 text-badge num text-tx-md shrink-0">
                        <ClockIcon size={12} />
                        {selectedForm?.skill.cooldownSec ?? selectedDef.skill.cooldownSec}초
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-xs bg-patina-900 border border-patina-600/70 text-badge text-patina-200">
                        {getEffectLabel(selectedForm?.skill.effectType ?? selectedDef.skill.effectType)}
                      </span>
                      <span className="px-2 py-0.5 rounded-xs bg-ink-950 border border-gold-700/60 text-badge num text-gold-300">
                        배율 ×{selectedForm?.skill.damageMultiplier ?? selectedDef.skill.damageMultiplier}
                      </span>
                    </div>

                    <p className="text-body text-tx-md leading-relaxed">
                      {selectedForm?.skill.description ?? selectedDef.skill.description}
                    </p>

                    <div className="pt-2 border-t border-gold-700/35 text-cap text-gold-200/90 italic">
                      “{getCharacterDialogues(selectedDef.id, selectedVariant).ultLine}”
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: GROW (Level Up x1/x10, Star Ascension + Preview, Deck Toggle) */}
              {detailTab === 'GROW' && (
                <>
                  {selectedOwned ? (
                    <>
                      {/* Level Up Card */}
                      <div className="ui-frame p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-extrabold text-label text-gold-200">
                              영웅 레벨업 · ×{formatMult(getHeroLevelMultiplier(selectedOwned.level))}
                            </div>
                            <div className="text-cap text-tx-lo">
                              {selectedOwned.level < HERO_BREAK_START
                                ? `Lv.${HERO_BREAK_START} 도달 시 지수 돌파 해금 · 길게 눌러 연속 성장`
                                : `Lv.${getNextMilestoneLevel(selectedOwned.level, HERO_BREAK_STEP, HERO_BREAK_START)} 돌파 시 공·체 ×${HERO_LEVEL_TIER_MULT} · 길게 눌러 연속 성장`}
                            </div>
                          </div>
                          <div className="ui-slot px-2.5 py-1 flex items-center gap-1.5 shrink-0">
                            <ExpIcon size={14} />
                            <span className="text-label num text-patina-200">
                              {formatNum(state.exp)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <LevelUpHoldButton
                            heroId={selectedDef.id}
                            times={1}
                            level={selectedOwned.level}
                            exp={state.exp}
                            onLevelUp={levelUpHero}
                          />
                          <LevelUpHoldButton
                            heroId={selectedDef.id}
                            times={10}
                            level={selectedOwned.level}
                            exp={state.exp}
                            onLevelUp={levelUpHero}
                          />
                        </div>
                      </div>

                      {/* Star Ascension Card with Next ★/🌙 Preview (노란별 1~5 -> 붉은별 6~10 -> 달 등급 11~15) */}
                      {(() => {
                        const isMaxStar = selectedOwned.stars >= MAX_HERO_STARS;
                        const req = getHeroAscendRequirement(selectedOwned.stars);
                        const canAscend = !isMaxStar && selectedOwned.copies >= req;
                        const pct = isMaxStar
                          ? 100
                          : Math.min(100, (selectedOwned.copies / Math.max(1, req)) * 100);
                        const curMult = getHeroStarMultiplier(selectedOwned.stars);
                        const nextMult = getHeroStarMultiplier(selectedOwned.stars + 1);
                        const unlockHint =
                          selectedOwned.stars === 0
                            ? '★1 승급 시 잠재력 1번 슬롯 해금'
                            : selectedOwned.stars === 2
                              ? '★3 승급 시 잠재력 2번 슬롯 해금'
                              : selectedOwned.stars === 4
                                ? '★5 승급 시 잠재력 3번 슬롯 해금 (다음 단계부터 붉은별!)'
                                : selectedOwned.stars === 9
                                  ? '다음 승급 시 🌙 달 등급 각성 진입!'
                                  : null;

                        return (
                          <div className="ui-frame ui-frame--ornate p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-label text-gold-200">
                                성급 초월 (노란별 → 붉은별 → 달🌙)
                              </span>
                              <span className="text-cap num text-gold-300">
                                {isMaxStar
                                  ? '최대 달 각성 🌙5'
                                  : `조각 ${selectedOwned.copies} / ${req}`}
                              </span>
                            </div>

                            <div className="ui-bar h-2.5">
                              <div
                                className="ui-bar__fill bg-gradient-to-r from-gold-500 via-gold-300 to-sky-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            {!isMaxStar && (
                              <div className="ui-slot px-2.5 py-2 space-y-1">
                                <div className="flex items-center justify-between text-cap">
                                  <span className="text-tx-lo">
                                    {formatHeroStarText(selectedOwned.stars)} →{' '}
                                    {formatHeroStarText(selectedOwned.stars + 1)} 효과
                                  </span>
                                  <span className="num text-patina-300">
                                    공·체 ×{curMult.toFixed(2)} → ×{nextMult.toFixed(2)}
                                  </span>
                                </div>
                                {unlockHint && (
                                  <div className="text-badge text-gold-300">{unlockHint}</div>
                                )}
                              </div>
                            )}

                            <Button
                              variant="gold"
                              fullWidth
                              hapticTap
                              disabled={!canAscend}
                              leftIcon={
                                <StarIcon
                                  size={16}
                                  crimson={selectedOwned.stars >= 5 && selectedOwned.stars < 10}
                                  moon={selectedOwned.stars >= 10}
                                />
                              }
                              onClick={() => ascendHero(selectedDef.id)}
                            >
                              {isMaxStar
                                ? '최대 달 각성 🌙5 완료'
                                : `${formatHeroStarText(selectedOwned.stars + 1)} 초월 승급`}
                            </Button>

                            {isMaxStar && (() => {
                              const curBt = selectedOwned.breakthrough || 0;
                              const isMaxBt = curBt >= MAX_HERO_BREAKTHROUGH;
                              const btReq = getBreakthroughCopyCost(curBt);
                              const canBt = !isMaxBt && selectedOwned.copies >= btReq;
                              const salvageable = getSalvageableShardCount(
                                selectedOwned.stars,
                                curBt,
                                selectedOwned.copies
                              );
                              const stoneYield =
                                salvageable * SHARD_SOULSTONE_YIELD[selectedDef.rarity];
                              return (
                                <div className="pt-2 border-t border-gold-700/40 space-y-2">
                                  <div className="flex items-center justify-between text-cap">
                                    <span className="font-bold text-patina-200">
                                      초월 돌파 +{curBt}/{MAX_HERO_BREAKTHROUGH} (단계당 공·체 +30%)
                                    </span>
                                    <span className="num text-gold-300">
                                      {isMaxBt
                                        ? 'MAX 돌파'
                                        : `조각 ${selectedOwned.copies} / ${btReq}`}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <Button
                                      variant="patina"
                                      size="sm"
                                      hapticTap
                                      disabled={!canBt}
                                      onClick={() => breakthroughHero(selectedDef.id)}
                                      className="!min-h-[44px]"
                                    >
                                      {isMaxBt ? '돌파 MAX' : `초월 돌파 +${curBt + 1}`}
                                    </Button>
                                    <Button
                                      variant="ink"
                                      size="sm"
                                      hapticTap
                                      disabled={salvageable <= 0}
                                      onClick={() => salvageOverflowShards(selectedDef.id)}
                                      className="!min-h-[44px]"
                                    >
                                      {salvageable > 0
                                        ? `초과 정산 (+${stoneYield})`
                                        : isMaxBt
                                          ? '초과 조각 없음'
                                          : '돌파 우선 보호'}
                                    </Button>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })()}

                      {/* Deck Assignment */}
                      {selectedDispatched ? (
                        <Button
                          variant="ink"
                          fullWidth
                          disabled
                          leftIcon={<LockIcon size={16} />}
                        >
                          지역구 파견중 (복귀 후 편성 가능)
                        </Button>
                      ) : (
                        <Button
                          variant={selectedInDeck ? 'red' : 'patina'}
                          fullWidth
                          hapticTap
                          onClick={() => toggleDeckHero(selectedDef.id)}
                        >
                          {selectedInDeck ? '출전 덱에서 제외' : '10인 덱 편성'}
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="ui-frame p-5 text-center space-y-1.5">
                      <div className="font-display text-title text-gold-200">미보유 정치인</div>
                      <p className="text-body text-tx-lo">
                        소환 탭에서 공천 소환으로 획득한 뒤 레벨업과 초월을 진행할 수 있습니다.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* TAB 3: POTENTIAL (WP6 PotentialPanel) */}
              {detailTab === 'POTENTIAL' && (
                <div>
                  {selectedOwned ? (
                    <PotentialPanel heroId={selectedDef.id} />
                  ) : (
                    <div className="ui-frame p-5 text-center space-y-2">
                      <LockIcon size={24} className="mx-auto" />
                      <div className="font-extrabold text-label text-gold-200">
                        영웅 보유 시 잠재력 개방
                      </div>
                      <p className="text-cap text-tx-lo">
                        소환으로 영웅을 획득하고 ★1 승급을 달성하면 여론조사 잠재력을 굴릴 수 있습니다.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
