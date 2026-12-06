import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import {
  CASH_PACKAGE_MAP,
  CASH_PACKAGES,
  checkPackageUnlock,
  DAILY_CASH_STIPEND_WON,
  DAILY_SPECIAL_FUND_LIMIT,
  getDailySpecialFundAmount,
  getSalvageableShardCount,
  SHARD_SHOP_ITEMS,
  SHARD_SOULSTONE_YIELD,
} from '../../data/cashPackages';
import { DICE_DAILY_BUY_LIMIT, DICE_DIA_PRICE } from '../../data/potentials';
import {
  calculateSummonLevel,
  getSummonTier,
  MAX_SUMMON_LEVEL,
} from '../../data/summonRates';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import {
  getWeeklyPickupBanner,
  PICKUP_PITY_MAX,
} from '../../systems/weeklyEvents';
import { RARITY_META, RARITY_ORDER, SummonPullResult } from '../../types/game';
import { HeroAvatar } from '../HeroAvatar';
import { Button, TitlePlate } from '../../ui';
import {
  AutoIcon,
  CheckIcon,
  CrownIcon,
  DiaIcon,
  DiceIcon,
  GavelIcon,
  LockIcon,
  RelicIcon,
  SparkleIcon,
  StarIcon,
} from '../../ui/icons/GameIcons';
import { formatNum } from '../../utils/format';

export type SummonSubTab = 'ALTAR' | 'PACKAGES' | 'SHARDS';

export interface SummonTabProps {
  initialSubTab?: SummonSubTab;
  onShowResults: (
    results: SummonPullResult[],
    mode: 'HERO' | 'RELIC',
    autoLoop: boolean,
    useWeeklyPickup?: boolean
  ) => void;
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

export const SummonTab: React.FC<SummonTabProps> = ({
  initialSubTab = 'ALTAR',
  onShowResults,
}) => {
  const {
    state,
    summonHeroes,
    summonRelics,
    claimSpecialActivityFund,
    buyDiceWithDia,
    buyCashPackage,
    salvageOverflowShards,
    buyShardShopItem,
  } = useGame();

  const [subTab, setSubTab] = useState<SummonSubTab>(initialSubTab);
  const [showRates, setShowRates] = useState(false);
  const [autoAfterResult, setAutoAfterResult] = useState(false);
  const [useWeeklyPickup, setUseWeeklyPickup] = useState(true);

  const weeklyBanner = useMemo(() => getWeeklyPickupBanner(), []);
  const pickupPity = state.pickupPity || 0;
  const pickupPityPct = Math.min(100, (pickupPity / PICKUP_PITY_MAX) * 100);
  const pickupPityTierLabel =
    state.summonLevel >= 12 ? '초월' : state.summonLevel >= 8 ? '신화' : '전설';

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const prog = calculateSummonLevel(state.totalSummons);
  const tier = getSummonTier(prog.level);
  const expPct =
    prog.nextReq > 0 ? Math.min(100, (prog.currentExp / prog.nextReq) * 100) : 100;

  const remainingDiceQuota = Math.max(0, DICE_DAILY_BUY_LIMIT - state.daily.diceBought);
  const affordableDiceCount = Math.floor(state.diamonds / DICE_DIA_PRICE);
  const maxBuyableDice = Math.min(remainingDiceQuota, affordableDiceCount);

  const usedSubsidyToday = state.daily.specialFundClaimedCount || 0;
  const remainingSubsidyToday = Math.max(0, DAILY_SPECIAL_FUND_LIMIT - usedSubsidyToday);
  const subsidyDiaAmount = getDailySpecialFundAmount(state.maxStage);

  const overflowShardSummary = useMemo(() => {
    let heroCount = 0;
    let copyCount = 0;
    let expectedStones = 0;
    for (const oh of Object.values(state.ownedHeroes)) {
      const def = CHARACTER_MAP[oh.id];
      if (!def) continue;
      const salvageable = getSalvageableShardCount(oh.stars, oh.breakthrough, oh.copies, {
        rarity: def.rarity,
        bulkSafe: true,
      });
      if (salvageable > 0) {
        heroCount += 1;
        copyCount += salvageable;
        expectedStones += salvageable * SHARD_SOULSTONE_YIELD[def.rarity];
      }
    }
    return { heroCount, copyCount, expectedStones };
  }, [state.ownedHeroes]);

  const handleHeroPull = (count: 10 | 30, forceAuto?: boolean) => {
    const loop = forceAuto ?? (count === 30 && autoAfterResult);
    const res = summonHeroes(count, useWeeklyPickup);
    if (res) onShowResults(res, 'HERO', loop, useWeeklyPickup);
  };

  const handleRelicPull = (autoLoop = false) => {
    const res = summonRelics(10);
    if (res) onShowResults(res, 'RELIC', autoLoop);
  };

  const handleBuyPackage = (pkgId: string) => {
    haptic.tap();
    const heroPull = buyCashPackage(pkgId);
    if (heroPull && heroPull.length > 0) {
      onShowResults(heroPull, 'HERO', false);
    }
  };

  const handleBuyShardItem = (itemId: string) => {
    haptic.tap();
    const heroPull = buyShardShopItem(itemId);
    if (heroPull && heroPull.length > 0) {
      onShowResults(heroPull, 'HERO', false);
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top 3-Segment Sub-Tab Bar: 공천 소환 | 패키지 상점 | 조각 교환소 */}
      <div className="seg shrink-0 !h-11" role="tablist" aria-label="소환 및 상점 분류">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'ALTAR'}
          onClick={() => {
            haptic.tap();
            setSubTab('ALTAR');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <GavelIcon size={14} />
          <span>공천 소환</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'PACKAGES'}
          onClick={() => {
            haptic.tap();
            setSubTab('PACKAGES');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <CrownIcon size={14} />
          <span>패키지 상점</span>
          {(state.cashWon || 0) >= (CASH_PACKAGE_MAP.pkg_ad_remove_vip?.priceWon ?? 19_000) && (
            <span className="px-1.5 py-0.5 rounded-full bg-gold-500 text-ink-950 text-badge num leading-none">
              ₩
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'SHARDS'}
          onClick={() => {
            haptic.tap();
            setSubTab('SHARDS');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1"
        >
          <StarIcon size={13} />
          <span>조각 상점</span>
          {overflowShardSummary.expectedStones > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-patina-500 text-ink-950 text-badge num leading-none">
              !
            </span>
          )}
        </button>
      </div>

      {/* ==================== SUB-TAB 1: 공천 소환 제단 (Lv.1 ~ Lv.30) ==================== */}
      {subTab === 'ALTAR' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2.5">
          {/* 0. Weekly Rotating Pickup Banner + Parliamentary Agenda Buff (v1.7.0) */}
          <div className="ui-frame border-gold-400/80 bg-gradient-to-br from-[#231907] via-ink-950 to-[#141a2b] p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-[1px] rounded-xs bg-dan-600 text-paper-100 text-[10px] font-extrabold leading-none shrink-0">
                    주간 픽업 D-{weeklyBanner.daysLeft}
                  </span>
                  <span className="font-display text-label text-gold-100 truncate">
                    {weeklyBanner.agenda.title}
                  </span>
                </div>
                <p className="text-[11px] text-patina-200 font-bold truncate mt-0.5">
                  주간 버프 적용 중: {weeklyBanner.agenda.subtitle}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={useWeeklyPickup}
                onClick={() => {
                  haptic.tap();
                  setUseWeeklyPickup((v) => !v);
                }}
                className={`shrink-0 min-h-[30px] px-2 rounded-xs border text-[10.5px] font-extrabold whitespace-nowrap transition-colors ${
                  useWeeklyPickup
                    ? 'bg-gold-500/25 border-gold-300 text-gold-100'
                    : 'bg-ink-900 border-ink-600 text-tx-lo'
                }`}
              >
                {useWeeklyPickup ? '픽업 적용 ON' : '일반 소환'}
              </button>
            </div>

            {/* Featured Weekly Heroes Strip (1 Transcendent + 2 Mythic + 3 Legend) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {[
                weeklyBanner.transcendentId,
                ...weeklyBanner.mythicIds,
                ...weeklyBanner.legendIds,
              ].map((hid) => {
                const def = CHARACTER_MAP[hid];
                if (!def) return null;
                return (
                  <div
                    key={hid}
                    className="shrink-0 flex items-center gap-1 rounded-xs bg-ink-950/90 border border-gold-700/55 pl-1 pr-1.5 py-0.5"
                  >
                    <HeroAvatar heroId={hid} showRarityFrame className="w-7 h-7 p-[1px]" />
                    <div className="leading-tight">
                      <div className={`text-[9.5px] font-extrabold ${RARITY_META[def.rarity].textColor}`}>
                        {RARITY_META[def.rarity].short} UP
                      </div>
                      <div className="text-[10.5px] font-bold text-tx-hi whitespace-nowrap">
                        {def.name}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 150-Pull Weekly Pity Bar */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-gold-200 font-bold">
                  150회 천장 확정: 주간 픽업 [{pickupPityTierLabel}] 1인
                </span>
                <span className="num text-tx-hi font-extrabold">
                  {pickupPity} / {PICKUP_PITY_MAX}
                </span>
              </div>
              <div className="ui-bar h-1.5">
                <div
                  className="ui-bar__fill bg-gradient-to-r from-dan-500 via-gold-400 to-gold-200"
                  style={{ width: `${pickupPityPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 1. Bespoke Lacquer + Gold Summon Altar (Lv.1 ~ Lv.30) */}
          <div
            className="ui-frame ui-frame--ornate p-3 overflow-hidden space-y-2.5"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(7,9,15,0.86) 0%, rgba(13,17,28,0.92) 60%, rgba(7,9,15,0.97) 100%), url(${resolvePublicAsset('/assets/bg/bg_plenary.webp')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <TitlePlate size="sm" leftIcon={<GavelIcon size={13} />}>
                  소환 Lv.{prog.level}/{MAX_SUMMON_LEVEL}
                </TitlePlate>
                <span className="font-display text-title text-gold-100 truncate">
                  여의도 공천·국감 증인 소환
                </span>
              </div>

              <button
                type="button"
                aria-expanded={showRates}
                onClick={() => {
                  haptic.tap();
                  setShowRates((v) => !v);
                }}
                className="min-h-[44px] px-2 flex items-center shrink-0"
              >
                <span className="h-7 px-2.5 rounded-xs bg-ink-950/90 border border-gold-600/65 text-cap font-bold text-gold-200 inline-flex items-center">
                  {showRates ? '확률 닫기' : '확률표'}
                </span>
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-cap">
                <span className="inline-flex items-center gap-1 text-gold-200 font-bold truncate">
                  {prog.level >= MAX_SUMMON_LEVEL && <DiaIcon size={12} className="shrink-0" />}
                  <span className="truncate">{tier.unlockHighlight}</span>
                </span>
                <span className="num text-tx-md shrink-0">
                  {prog.nextReq > 0
                    ? `${prog.currentExp.toLocaleString()} / ${prog.nextReq.toLocaleString()}`
                    : 'MAX'}
                </span>
              </div>
              <div className="ui-bar h-2.5">
                <div
                  className="ui-bar__fill bg-gradient-to-r from-gold-600 via-gold-400 to-gold-100"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>

            {showRates && (
              <div className="ui-slot p-2 grid grid-cols-3 gap-1.5">
                {[...RARITY_ORDER].reverse().map((r) => (
                  <div
                    key={r}
                    className="flex items-center justify-between px-2 py-1 rounded-xs bg-ink-900 border border-ink-700"
                  >
                    <span className={`text-badge ${RARITY_META[r].textColor}`}>
                      {RARITY_META[r].label}
                    </span>
                    <span className="text-cap num text-tx-hi">{tier.rates[r]}%</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ink"
                hapticTap
                onClick={() => handleHeroPull(10, false)}
                className="flex-col !py-1.5 !gap-0.5 !min-h-[52px]"
              >
                <span className="text-label font-extrabold">10회 소환</span>
                <span className="inline-flex items-center gap-1 text-cap num text-[#99e4fc]">
                  <DiaIcon size={13} /> 1,000
                </span>
              </Button>

              <Button
                variant="gold"
                hapticTap
                onClick={() => handleHeroPull(30)}
                className="flex-col !py-1.5 !gap-0.5 !min-h-[52px]"
              >
                <span className="inline-flex items-center gap-1 text-label font-extrabold">
                  <SparkleIcon size={15} /> 30회 소환
                </span>
                <span className="inline-flex items-center gap-1 text-cap num">
                  <DiaIcon size={13} /> 2,700
                </span>
              </Button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                role="checkbox"
                aria-checked={autoAfterResult}
                onClick={() => {
                  haptic.tap();
                  setAutoAfterResult((v) => !v);
                }}
                className="min-h-[44px] flex items-center gap-2 text-left"
              >
                <span
                  className={`w-5 h-5 rounded-xs border flex items-center justify-center transition-colors ${
                    autoAfterResult
                      ? 'bg-patina-500 border-patina-200 text-ink-950'
                      : 'bg-ink-950 border-gold-700/60 text-transparent'
                  }`}
                >
                  <CheckIcon size={13} />
                </span>
                <span className="text-cap font-bold text-tx-md">결과 후 자동 반복</span>
              </button>

              <Button
                variant="patina"
                size="sm"
                hapticTap
                leftIcon={<AutoIcon size={14} />}
                onClick={() => handleHeroPull(30, true)}
                className="!min-h-[44px] shrink-0"
              >
                연속 자동 30회
              </Button>
            </div>
          </div>

          {/* 2. Relic Summon (with Auto-Summon!) */}
          <div className="ui-frame p-3 space-y-2">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="rarity-frame w-11 h-11 shrink-0 flex items-center justify-center"
                  data-rarity="EPIC"
                >
                  <RelicIcon size={24} />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-label text-tx-hi truncate">유물 소환</div>
                  <div className="text-cap text-tx-lo truncate">
                    법안 · 보좌관 영구 패시브 획득 (Lv.999)
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  variant="gold"
                  size="sm"
                  hapticTap
                  onClick={() => handleRelicPull(false)}
                  className="!min-h-[44px] shrink-0"
                >
                  <span className="inline-flex items-center gap-1">
                    <span>10회</span>
                    <DiaIcon size={13} />
                    <span className="num">1.5K</span>
                  </span>
                </Button>
                <Button
                  variant="patina"
                  size="sm"
                  hapticTap
                  leftIcon={<AutoIcon size={14} />}
                  onClick={() => handleRelicPull(true)}
                  className="!min-h-[44px] shrink-0"
                >
                  자동 소환
                </Button>
              </div>
            </div>
          </div>

          {/* 3. 특활비 → 여론조사 주사위 교환 */}
          <div className="ui-frame ui-frame--patina p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <DiceIcon size={20} />
                <div className="min-w-0">
                  <div className="font-display text-label text-patina-200 truncate">
                    여론조사 주사위 교환
                  </div>
                  <div className="flex items-center gap-1.5 text-cap text-tx-lo">
                    <span className="inline-flex items-center gap-0.5 num">
                      <DiaIcon size={12} /> {DICE_DIA_PRICE.toLocaleString()} / 1개
                    </span>
                    <span>·</span>
                    <span className="num text-gold-300">
                      일 한도 {remainingDiceQuota}/{DICE_DAILY_BUY_LIMIT}
                    </span>
                  </div>
                </div>
              </div>

              <div className="ui-slot px-2 py-1 flex items-center gap-1 shrink-0">
                <DiceIcon size={14} />
                <span className="text-label num text-gold-200">{state.pollDice}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <Button
                variant="ink"
                size="sm"
                hapticTap
                disabled={remainingDiceQuota < 1 || state.diamonds < DICE_DIA_PRICE}
                onClick={() => buyDiceWithDia(1)}
                className="!min-h-[44px]"
              >
                1개 교환
              </Button>
              <Button
                variant="ink"
                size="sm"
                hapticTap
                disabled={
                  remainingDiceQuota < 1 ||
                  state.diamonds < Math.min(10, remainingDiceQuota) * DICE_DIA_PRICE
                }
                onClick={() => buyDiceWithDia(Math.min(10, remainingDiceQuota))}
                className="!min-h-[44px]"
              >
                {Math.min(10, Math.max(1, remainingDiceQuota))}개 교환
              </Button>
              <Button
                variant="patina"
                size="sm"
                hapticTap
                disabled={maxBuyableDice <= 0}
                onClick={() => buyDiceWithDia(maxBuyableDice)}
                className="!min-h-[44px]"
              >
                {remainingDiceQuota <= 0 ? '한도 완료' : `최대 (${maxBuyableDice})`}
              </Button>
            </div>
          </div>

          {/* 4. 일일 무료 추경 보급 (하루 3회 + 스테이지 비례 보급) */}
          <div className="ui-frame ui-frame--ornate p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <DiaIcon size={19} />
                <div className="min-w-0">
                  <div className="font-display text-label text-gold-200 truncate">
                    일일 국회 추경 보급
                  </div>
                  <div className="text-cap text-tx-lo">
                    최고 스테이지({state.maxStage}) 비례 하루 {DAILY_SPECIAL_FUND_LIMIT}회 무료 보급
                  </div>
                </div>
              </div>
              <span className="ui-slot px-2 py-1 text-badge num text-patina-200 shrink-0">
                남은 횟수 {remainingSubsidyToday}/{DAILY_SPECIAL_FUND_LIMIT}
              </span>
            </div>

            <Button
              variant="gold"
              fullWidth
              hapticTap
              disabled={remainingSubsidyToday <= 0}
              leftIcon={<DiaIcon size={16} />}
              onClick={claimSpecialActivityFund}
            >
              {remainingSubsidyToday > 0
                ? `추경 보급 수령 (+${subsidyDiaAmount.toLocaleString()} 특활비)`
                : '오늘 추경 보급 완료 (자정 초기화)'}
            </Button>
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 2: 세나키식 가상 후원금 패키지 상점 ==================== */}
      {subTab === 'PACKAGES' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2.5">
          {/* Daily ₩150,000 Stipend Wallet Banner */}
          <div className="ui-frame ui-frame--ornate p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-badge text-patina-300 font-bold">
                  무과금 유저 전용 · 매일 접속 시{' '}
                  <span className="whitespace-nowrap">
                    +₩{DAILY_CASH_STIPEND_WON.toLocaleString()}
                  </span>{' '}
                  자동 지급!
                </div>
                <div className="font-display text-title text-gold-200 mt-0.5">
                  국회 후원금 패키지 상점
                </div>
              </div>
              <div className="ui-slot px-3 py-1.5 border border-gold-500/70 text-right shrink-0">
                <div className="text-badge text-tx-lo">보유 후원금</div>
                <div className="num text-title text-gold-100 leading-tight">
                  ₩{(state.cashWon || 0).toLocaleString()}
                </div>
              </div>
            </div>

            {state.monthlyPassDaysLeft > 0 && (
              <div className="ui-slot px-2.5 py-1.5 flex items-center justify-between text-cap border border-patina-600/60">
                <span className="inline-flex items-center gap-1 text-patina-200 font-bold">
                  <SparkleIcon size={12} />
                  <span>공천 하이패스 월정액 적용 중</span>
                </span>
                <span className="num text-gold-300">잔여 {state.monthlyPassDaysLeft}일</span>
              </div>
            )}
          </div>

          {/* 8 Seven-Knights-Idle Style Packages */}
          <div className="space-y-2 pb-2">
            {CASH_PACKAGES.map((pkg) => {
              const ownedCount = state.ownedPackages?.[pkg.id] || 0;
              const dailyCount = state.daily.packageDailyPurchases?.[pkg.id] || 0;
              const unlock = checkPackageUnlock(pkg, {
                summonLevel: state.summonLevel,
                maxStage: state.maxStage,
              });
              const isSoldOut =
                ((pkg.limitType === 'PERMANENT' || pkg.limitType === 'ACCOUNT') &&
                  Boolean(pkg.maxPurchases && ownedCount >= pkg.maxPurchases)) ||
                (pkg.limitType === 'DAILY' &&
                  Boolean(pkg.maxPurchases && dailyCount >= pkg.maxPurchases));
              const canAfford =
                unlock.unlocked && !isSoldOut && (state.cashWon || 0) >= pkg.priceWon;
              const isPermanentActive =
                pkg.limitType === 'PERMANENT' && ownedCount > 0;

              const limitLabel = !unlock.unlocked
                ? '잠금됨'
                : pkg.limitType === 'PERMANENT'
                  ? isPermanentActive
                    ? '영구 적용중'
                    : '계정 1회 영구'
                  : pkg.limitType === 'ACCOUNT'
                    ? `계정 ${ownedCount}/${pkg.maxPurchases}`
                    : pkg.limitType === 'DAILY'
                      ? `일일 ${dailyCount}/${pkg.maxPurchases}`
                      : pkg.limitType === 'MONTHLY'
                        ? state.monthlyPassDaysLeft > 0
                          ? `잔여 ${state.monthlyPassDaysLeft}일 (+30일 연장)`
                          : '30일 매일 보급'
                        : '무제한 구매 가능';

              return (
                <div
                  key={pkg.id}
                  className={`ui-frame p-3 space-y-2 ${
                    !unlock.unlocked
                      ? 'border-ink-600/80 opacity-85'
                      : isPermanentActive
                        ? 'ui-frame--patina border-patina-400/80'
                        : pkg.tone === 'danger'
                          ? 'ui-frame--danger ui-frame--ornate'
                          : pkg.tone === 'patina'
                            ? 'ui-frame--patina'
                            : 'border-gold-600/75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded-xs text-badge font-extrabold ${
                            pkg.tone === 'danger'
                              ? 'bg-dan-500 text-paper-100'
                              : pkg.tone === 'patina'
                                ? 'bg-patina-500 text-ink-950'
                                : 'bg-gold-400 text-ink-950'
                          }`}
                        >
                          {pkg.badgeText}
                        </span>
                        <span className="font-extrabold text-label text-tx-hi">
                          {pkg.name}
                        </span>
                      </div>
                      <p className="text-cap text-tx-lo mt-0.5">{pkg.subtitle}</p>
                    </div>

                    <span className="ui-slot px-2 py-0.5 text-badge num text-gold-300 shrink-0">
                      {limitLabel}
                    </span>
                  </div>

                  {!unlock.unlocked && unlock.reason && (
                    <div className="ui-slot px-2.5 py-1.5 border border-dan-500/60 flex items-center gap-1.5 text-badge text-dan-300">
                      <LockIcon size={12} className="shrink-0" />
                      <span>{unlock.reason}</span>
                    </div>
                  )}

                  <ul className="ui-slot p-2 space-y-1">
                    {pkg.perks.map((line, idx) => (
                      <li
                        key={idx}
                        className="text-cap text-tx-hi flex items-center gap-1.5 leading-snug"
                      >
                        <SparkleIcon size={11} className="text-gold-300 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={
                      !unlock.unlocked
                        ? 'ink'
                        : isPermanentActive
                          ? 'patina'
                          : pkg.tone === 'danger'
                            ? 'red'
                            : 'gold'
                    }
                    fullWidth
                    hapticTap
                    disabled={!canAfford}
                    leftIcon={!unlock.unlocked ? <LockIcon size={14} /> : undefined}
                    onClick={() => handleBuyPackage(pkg.id)}
                  >
                    {!unlock.unlocked
                      ? unlock.reason || '진행도 조건 미달성'
                      : isPermanentActive
                        ? '✓ 영구 패스 활성화 완료'
                        : isSoldOut
                          ? '구매 한도 달성'
                          : `₩${pkg.priceWon.toLocaleString()} 후원금으로 즉시 구매`}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 3: ★10 잉여 조각 정산 & 조각 상점 ==================== */}
      {subTab === 'SHARDS' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2.5">
          {/* SoulStone Header + One-Click Overflow Salvage */}
          <div className="ui-frame ui-frame--ornate p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1 font-display text-title text-gold-200">
                  <StarIcon size={15} moon />
                  <span>★10+ 잉여 조각 정산소</span>
                </div>
                <p className="text-cap text-tx-lo mt-0.5">
                  전설·신화·초월의 🌙1~🌙5 달 각성용 조각은 자동 보호됩니다. 노말~에픽 ★10+ 및 🌙5 달성 초과 조각만 안전하게 일괄 정산됩니다.
                </p>
              </div>
              <div className="ui-slot px-3 py-1.5 border border-patina-500/70 text-right shrink-0">
                <div className="text-badge text-tx-lo">공천 인장</div>
                <div className="num text-title text-patina-200 leading-tight">
                  {(state.soulStones || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <Button
              variant="patina"
              fullWidth
              hapticTap
              disabled={overflowShardSummary.expectedStones <= 0}
              onClick={() => salvageOverflowShards()}
            >
              {overflowShardSummary.expectedStones > 0
                ? `잉여 조각 ${overflowShardSummary.copyCount}개 일괄 정산 (+${overflowShardSummary.expectedStones.toLocaleString()} 인장)`
                : '일괄 정산 가능한 잉여 조각 없음'}
            </Button>
          </div>

          {/* Shard Shop Catalog */}
          <div className="space-y-2 pb-2">
            {SHARD_SHOP_ITEMS.map((item) => {
              const canBuy = (state.soulStones || 0) >= item.costSoulStones;
              return (
                <div
                  key={item.id}
                  className="ui-frame p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-display text-label text-gold-100">
                      {item.name}
                    </div>
                    <p className="text-cap text-tx-lo mt-0.5">{item.desc}</p>
                  </div>
                  <Button
                    variant={item.tone === 'danger' ? 'red' : item.tone === 'gold' ? 'gold' : 'patina'}
                    size="sm"
                    hapticTap
                    disabled={!canBuy}
                    onClick={() => handleBuyShardItem(item.id)}
                    className="!min-h-[44px] shrink-0"
                  >
                    인장 {item.costSoulStones}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
