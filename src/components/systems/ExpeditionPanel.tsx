import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import {
  EXPEDITION_INSTANT_DAILY_LIMIT,
  EXPEDITION_REGION_MAP,
  EXPEDITION_REGIONS,
  EXPEDITION_SLOT_2_STAGE,
  EXPEDITION_SLOT_3_TOWER,
} from '../../data/expeditions';
import { haptic } from '../../hooks/useHoldRepeat';
import { skinService } from '../../services/skinService';
import { useGame } from '../../state/gameStore';
import {
  computeExpeditionSnapshot,
  getDispatchedHeroIds,
  getInstantExpeditionCost,
  isExpeditionComplete,
  isExpeditionSlotUnlocked,
} from '../../systems/expedition';
import {
  FACTION_META,
  IngredientId,
  RARITY_ORDER,
  RewardBundle,
} from '../../types/game';
import {
  BottomSheet,
  Button,
  CheckIcon,
  ClockIcon,
  CoinIcon,
  DiaIcon,
  DiceIcon,
  ExpIcon,
  IngredientIcon,
  LockIcon,
  MapPinIcon,
  RoleIcon,
  SectionHeader,
  SparkleIcon,
  StarIcon,
  TruckIcon,
} from '../../ui';
import { formatNum } from '../../utils/format';
import { HeroPortrait } from '../HeroPortrait';

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

function formatRegionDuration(min: number): string {
  if (min >= 60 && min % 60 === 0) return `${min / 60}시간`;
  return `${min}분`;
}

const RewardChips: React.FC<{ bundle?: RewardBundle; isJeju?: boolean }> = ({
  bundle,
  isJeju = false,
}) => {
  if (!bundle) return null;
  const ingEntries = bundle.ingredients
    ? (Object.entries(bundle.ingredients) as Array<[IngredientId, number]>).filter(
        ([, n]) => n && n > 0
      )
    : [];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {bundle.gold ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-200">
          <CoinIcon size={13} />
          <span className="num">{formatNum(bundle.gold)}</span>
        </span>
      ) : null}
      {bundle.exp ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-patina-200">
          <ExpIcon size={13} />
          <span className="num">{formatNum(bundle.exp)}</span>
        </span>
      ) : null}
      {bundle.dia ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-cur-dia">
          <DiaIcon size={13} />
          <span className="num">{formatNum(bundle.dia)}</span>
        </span>
      ) : null}
      {bundle.dice ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-100">
          <DiceIcon size={13} />
          <span className="num">{bundle.dice}</span>
        </span>
      ) : null}
      {ingEntries.map(([id, n]) => (
        <span
          key={id}
          className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-tx-hi"
        >
          <IngredientIcon id={id} size={13} />
          <span className="num">{n}</span>
        </span>
      ))}
      {isJeju && (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-300">
          <SparkleIcon size={12} />
          조각 +1
        </span>
      )}
    </div>
  );
};

export const ExpeditionPanel: React.FC = () => {
  const {
    state,
    getHeroVariant,
    skinVersion,
    startExpedition,
    claimExpedition,
    claimAllExpeditions,
    instantExpedition,
  } = useGame();

  // Live 1s countdown ticker strictly while mounted (§2.3.5)
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const [pickerSlot, setPickerSlot] = useState<0 | 1 | 2 | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string>(EXPEDITION_REGIONS[0].id);
  const [selectedHeroIds, setSelectedHeroIds] = useState<string[]>([]);

  const dispatchedIds = useMemo(
    () => getDispatchedHeroIds(state.expeditions),
    [state.expeditions]
  );
  const deckSet = useMemo(() => new Set(state.deck), [state.deck]);

  // Available bench heroes (strictly excluding deck & active expeditions!)
  const benchHeroes = useMemo(() => {
    return Object.values(state.ownedHeroes)
      .filter((h) => !deckSet.has(h.id) && !dispatchedIds.has(h.id) && Boolean(CHARACTER_MAP[h.id]))
      .sort((a, b) => {
        const defA = CHARACTER_MAP[a.id];
        const defB = CHARACTER_MAP[b.id];
        const rDiff = RARITY_ORDER.indexOf(defB.rarity) - RARITY_ORDER.indexOf(defA.rarity);
        if (rDiff !== 0) return rDiff;
        if (b.stars !== a.stars) return b.stars - a.stars;
        return b.level - a.level;
      });
  }, [state.ownedHeroes, deckSet, dispatchedIds]);

  const completedCount = state.expeditions.filter((s) => isExpeditionComplete(s, now)).length;
  const remainingInstant = Math.max(
    0,
    EXPEDITION_INSTANT_DAILY_LIMIT - state.daily.instantExpeditions
  );

  const selectedRegion = EXPEDITION_REGION_MAP[selectedRegionId] ?? EXPEDITION_REGIONS[0];

  const previewSnapshot = useMemo(() => {
    if (pickerSlot === null || selectedHeroIds.length === 0) return null;
    return computeExpeditionSnapshot(
      selectedRegion.id,
      selectedHeroIds,
      state.ownedHeroes,
      state.maxStage,
      () => 0.35 // deterministic preview for jeju bonus ingredients
    );
  }, [pickerSlot, selectedHeroIds, selectedRegion.id, state.ownedHeroes, state.maxStage]);

  const openPicker = (slotIdx: 0 | 1 | 2) => {
    haptic.tap();
    setPickerSlot(slotIdx);
    setSelectedRegionId(EXPEDITION_REGIONS[0].id);
    setSelectedHeroIds([]);
  };

  const toggleHeroPick = (heroId: string) => {
    haptic.tap();
    setSelectedHeroIds((prev) => {
      if (prev.includes(heroId)) {
        return prev.filter((id) => id !== heroId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, heroId];
    });
  };

  const autoPickForRegion = () => {
    haptic.tap();
    if (benchHeroes.length === 0) return;

    // Try finding a combo up to 3 heroes that triggers region bonus first
    const ids = benchHeroes.map((h) => h.id);
    const defs = ids.map((id) => CHARACTER_MAP[id]);
    let picked: string[] = [];

    // Greedy pass: find matching condition heroes first
    const matching: string[] = [];
    const others: string[] = [];
    for (let i = 0; i < ids.length; i++) {
      const single = [defs[i]];
      const isConditionCandidate =
        selectedRegion.checkBonus(single) ||
        selectedRegion.checkBonus([defs[i], defs[i]]);
      if (isConditionCandidate) matching.push(ids[i]);
      else others.push(ids[i]);
    }

    picked = [...matching, ...others].slice(0, 3);
    setSelectedHeroIds(picked);
  };

  const handleDispatchStart = () => {
    if (pickerSlot === null) return;
    const ok = startExpedition(pickerSlot, selectedRegion.id, selectedHeroIds);
    if (ok) {
      haptic.upgrade();
      setPickerSlot(null);
      setSelectedHeroIds([]);
    }
  };

  const handleClaimAll = () => {
    const res = claimAllExpeditions();
    if (res) haptic.celebrate();
  };

  return (
    <div className="space-y-2.5">
      <SectionHeader
        title="지역구 파견"
        subtitle={`벤치 영웅 ${benchHeroes.length}명 대기 · 즉시 완료 ${remainingInstant}/${EXPEDITION_INSTANT_DAILY_LIMIT}`}
        icon={<MapPinIcon size={18} />}
        tone="patina"
        right={
          completedCount > 0 ? (
            <Button
              variant="gold"
              size="sm"
              onClick={handleClaimAll}
              className="min-h-[44px] px-3"
            >
              전체 수령 ({completedCount})
            </Button>
          ) : null
        }
      />

      {/* 3 Expedition Slots */}
      <div className="space-y-2">
        {state.expeditions.map((slot) => {
          const unlocked = isExpeditionSlotUnlocked(slot.index, state);

          if (!unlocked) {
            const isSlot2 = slot.index === 1;
            const curProg = isSlot2 ? state.maxStage : state.towerFloor;
            const targetProg = isSlot2 ? EXPEDITION_SLOT_2_STAGE : EXPEDITION_SLOT_3_TOWER;
            const pct = Math.min(100, Math.round((curProg / targetProg) * 100));

            return (
              <div key={slot.index} className="ui-slot p-3 space-y-2 opacity-80">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LockIcon size={18} />
                    <div>
                      <div className="text-label text-tx-md">제 {slot.index + 1} 파견대</div>
                      <div className="text-cap text-tx-lo">
                        {isSlot2
                          ? `스테이지 ${EXPEDITION_SLOT_2_STAGE} 돌파 시 해금`
                          : `본회의장 탑 ${EXPEDITION_SLOT_3_TOWER}층 도달 시 해금`}
                      </div>
                    </div>
                  </div>
                  <span className="num text-cap text-gold-300">
                    {curProg} / {targetProg}
                  </span>
                </div>
                <div className="ui-bar h-1.5">
                  <div
                    className="ui-bar__fill bg-gradient-to-r from-gold-600 to-gold-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          }

          // Empty slot
          if (!slot.regionId) {
            return (
              <div
                key={slot.index}
                className="ui-frame p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-sm ui-slot flex items-center justify-center shrink-0">
                    <MapPinIcon size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-label text-tx-hi">제 {slot.index + 1} 파견대</div>
                    <div className="text-cap text-tx-lo truncate">
                      비출전 정치인을 지역구에 파견하세요
                    </div>
                  </div>
                </div>
                <Button
                  variant="patina"
                  size="sm"
                  onClick={() => openPicker(slot.index)}
                  className="min-h-[44px] px-3.5 shrink-0"
                >
                  지역 선택
                </Button>
              </div>
            );
          }

          // Active or Complete slot
          const region = EXPEDITION_REGION_MAP[slot.regionId];
          const complete = isExpeditionComplete(slot, now);
          const totalMs = Math.max(1, slot.endsAt - slot.startedAt);
          const remainMs = Math.max(0, slot.endsAt - now);
          const progressPct = complete
            ? 100
            : Math.min(99, Math.max(2, Math.round(((totalMs - remainMs) / totalMs) * 100)));
          const instantCost = complete ? 0 : getInstantExpeditionCost(slot, now);
          const canInstant =
            !complete && remainingInstant > 0 && state.diamonds >= instantCost;

          return (
            <div
              key={slot.index}
              className={`ui-frame p-3 space-y-2.5 ${
                complete ? 'ui-frame--ornate border-gold-400' : 'ui-frame--patina'
              }`}
            >
              {/* Header row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs text-badge leading-none ${
                      complete
                        ? 'bg-gold-500 text-ink-950'
                        : 'bg-patina-700/80 text-patina-200'
                    }`}
                  >
                    {slot.index + 1}팀
                  </span>
                  <span className="font-display text-title text-tx-hi truncate">
                    {region?.name ?? slot.regionId}
                  </span>
                </div>

                {complete ? (
                  <span className="px-2 py-0.5 rounded-xs bg-gold-500/20 border border-gold-400 text-badge text-gold-200 shrink-0">
                    파견 완료
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 num text-label text-patina-200 shrink-0">
                    <ClockIcon size={14} />
                    {formatCountdown(remainMs)}
                  </span>
                )}
              </div>

              {/* Animated Mini Campaign Marching Progress Strip */}
              <div className="relative rounded-sm bg-ink-950/90 border border-gold-700/40 px-2.5 pt-2 pb-1.5 overflow-hidden">
                {/* Route Endpoints Label Row */}
                <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                  <span className="text-tx-lo">여의도 의사당</span>
                  <span
                    className={`inline-flex items-center gap-0.5 ${
                      complete ? 'text-gold-200' : 'text-patina-200'
                    }`}
                  >
                    <MapPinIcon size={11} />
                    <span>{region?.name ?? slot.regionId}</span>
                  </span>
                </div>

                {/* Marching Caravan Stage */}
                <div className="relative h-12 flex items-end">
                  {/* Dashed Highway Track */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-1 h-2.5 rounded-full bg-ink-850 border border-ink-700 overflow-hidden`}
                  >
                    {/* Glowing Traveled Fill */}
                    <div
                      className={`h-full transition-[width] duration-700 ${
                        complete
                          ? 'bg-gradient-to-r from-gold-600 via-gold-300 to-gold-200'
                          : 'bg-gradient-to-r from-patina-700 to-patina-400'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                    {/* Animated Road Dashes */}
                    {!complete && (
                      <div
                        className="absolute inset-0 opacity-45 animate-road-slide"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(90deg, transparent 0 10px, rgba(255,246,214,0.8) 10px 18px, transparent 18px 32px)',
                          backgroundSize: '32px 100%',
                        }}
                      />
                    )}
                  </div>

                  {/* Destination Pin Beacon on the Right */}
                  <div
                    aria-hidden="true"
                    className={`absolute right-0.5 bottom-3 z-10 w-6 h-6 rounded-full flex items-center justify-center border ${
                      complete
                        ? 'bg-gold-500/30 border-gold-300 shadow-[0_0_12px_rgba(242,201,76,0.75)] animate-float'
                        : 'bg-ink-900 border-patina-500/70'
                    }`}
                  >
                    {complete ? <SparkleIcon size={13} /> : <MapPinIcon size={13} />}
                  </div>

                  {/* Dispatched Hero Portraits Marching Along the Track (Zero-Clip Left..Pin Positioning) */}
                  <div className="absolute inset-y-0 left-0 right-8 pointer-events-none">
                    <div
                      style={{
                        left: `${complete ? 100 : progressPct}%`,
                        transform: `translateX(-${complete ? 100 : progressPct}%)`,
                      }}
                      className="absolute bottom-2 z-20 flex items-end gap-0.5 transition-[left,transform] duration-700"
                    >
                      {slot.heroIds.map((hid, hIdx) => (
                        <div
                          key={hid}
                          className={complete ? 'animate-dine-bob' : 'animate-town-walk'}
                          style={{ animationDelay: `${hIdx * 130}ms` }}
                        >
                          <HeroPortrait
                            heroId={hid}
                            variant={getHeroVariant(hid)}
                            customFaceUrl={skinService.getSkinUrl(hid)}
                            dataSkinVersion={skinVersion}
                            showRarityFrame
                            className="w-8 h-8 shrink-0 p-[1px]"
                          />
                        </div>
                      ))}
                      <div
                        className={`ml-0.5 mb-0.5 ${
                          complete ? '' : 'animate-town-walk'
                        }`}
                      >
                        <TruckIcon size={18} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rewards + Action */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {slot.heroIds.map((hid) => (
                      <span
                        key={`tag_${hid}`}
                        className="px-1.5 py-0.5 rounded-xs bg-ink-950/85 border border-ink-700 text-[11px] font-bold text-tx-md leading-none"
                      >
                        {CHARACTER_MAP[hid]?.name ?? hid}
                      </span>
                    ))}
                    <span className="text-[11px] num text-gold-300 font-bold leading-none">
                      {progressPct}%
                    </span>
                  </div>
                  <RewardChips
                    bundle={slot.rewardSnapshot}
                    isJeju={slot.regionId === 'jeju'}
                  />
                </div>

                <div className="shrink-0">
                  {complete ? (
                    <Button
                      variant="gold"
                      onClick={() => {
                        const r = claimExpedition(slot.index);
                        if (r) haptic.celebrate();
                      }}
                      className="min-h-[44px] px-4"
                    >
                      수령
                    </Button>
                  ) : (
                    <Button
                      variant="ink"
                      size="sm"
                      disabled={!canInstant}
                      onClick={() => {
                        const ok = instantExpedition(slot.index);
                        if (ok) haptic.upgrade();
                      }}
                      className="min-h-[44px] px-2.5 flex-col !gap-0.5"
                    >
                      <span className="text-badge leading-none">즉시 완료</span>
                      <span className="inline-flex items-center gap-0.5 num text-badge text-cur-dia leading-none">
                        <DiaIcon size={11} />
                        {formatNum(instantCost)}
                      </span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Region & Bench-Hero Picker BottomSheet */}
      <BottomSheet
        open={pickerSlot !== null}
        onClose={() => setPickerSlot(null)}
        title={pickerSlot !== null ? `제 ${pickerSlot + 1} 파견대 출격` : '파견 선택'}
        subtitle="출전 덱 및 타 파견 영웅은 자동 제외됩니다"
        tone="patina"
        height="tall"
        footer={
          <div className="space-y-2">
            {/* Live Preview Bar */}
            <div className="flex items-center justify-between gap-2 text-cap">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                {previewSnapshot ? (
                  <>
                    <span className="text-tx-lo">
                      팀 계수 <span className="num text-gold-200">×{previewSnapshot.teamFactor.toFixed(2)}</span>
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-xs border text-badge ${
                        previewSnapshot.hasBonus
                          ? 'bg-patina-900/80 border-patina-400 text-patina-200'
                          : 'bg-ink-900 border-ink-600 text-tx-lo'
                      }`}
                    >
                      {previewSnapshot.hasBonus
                        ? selectedRegion.id === 'jeju'
                          ? '보너스 적용 · 한우 +1'
                          : '보너스 적용 · ×1.5'
                        : `조건: ${selectedRegion.bonusConditionText}`}
                    </span>
                  </>
                ) : (
                  <span className="text-tx-lo">
                    최소 {selectedRegion.minHeroes}명 ~ 최대 3명 선택
                  </span>
                )}
              </div>
            </div>

            {previewSnapshot && (
              <RewardChips
                bundle={previewSnapshot.reward}
                isJeju={selectedRegion.id === 'jeju'}
              />
            )}

            <Button
              variant="gold"
              fullWidth
              disabled={selectedHeroIds.length < selectedRegion.minHeroes}
              onClick={handleDispatchStart}
              leftIcon={<MapPinIcon size={17} />}
            >
              파견 출발 ({selectedHeroIds.length} / {selectedRegion.minHeroes}~3명)
            </Button>
          </div>
        }
      >
        <div className="space-y-3.5">
          {/* 1. Region Selection (6 regions) */}
          <div className="space-y-1.5">
            <div className="text-cap font-bold text-gold-200">1. 파견 지역 선택 (6개 지역)</div>
            <div className="grid grid-cols-1 gap-1.5">
              {EXPEDITION_REGIONS.map((region) => {
                const active = region.id === selectedRegion.id;
                const bonusMet =
                  active &&
                  selectedHeroIds.length > 0 &&
                  region.checkBonus(
                    selectedHeroIds
                      .map((id) => CHARACTER_MAP[id])
                      .filter((c): c is NonNullable<typeof c> => Boolean(c))
                  );

                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => {
                      haptic.tap();
                      setSelectedRegionId(region.id);
                    }}
                    className={`w-full text-left rounded-sm p-2.5 min-h-[56px] border transition-colors ${
                      active
                        ? 'ui-frame ui-frame--patina border-patina-400'
                        : 'bg-ink-900/80 border-ink-700 active:bg-ink-850'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-label text-tx-hi truncate">
                            {region.name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-xs bg-ink-950 text-badge text-gold-300 num shrink-0">
                            {formatRegionDuration(region.durationMin)}
                          </span>
                        </div>
                        <div className="text-cap text-tx-lo truncate mt-0.5">
                          {region.subtitle} · 최소 {region.minHeroes}명
                        </div>
                      </div>

                      <span
                        className={`px-2 py-1 rounded-xs border text-badge shrink-0 ${
                          bonusMet
                            ? 'bg-patina-900/90 border-patina-400 text-patina-200'
                            : 'bg-ink-950 border-gold-700/50 text-gold-300'
                        }`}
                      >
                        {region.bonusConditionText}
                        {region.id !== 'jeju' ? ' · ×1.5' : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Bench Hero Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-cap font-bold text-gold-200">
                2. 벤치 영웅 선택 ({selectedHeroIds.length}/3)
              </div>
              <Button
                variant="ink"
                size="sm"
                disabled={benchHeroes.length === 0}
                onClick={autoPickForRegion}
                className="min-h-[44px] px-3"
              >
                조건 추천 편성
              </Button>
            </div>

            <div className="text-badge text-tx-lo">
              대기 가능 {benchHeroes.length}명 (덱 {state.deck.length}명 · 파견중{' '}
              {dispatchedIds.size}명 제외)
            </div>

            {benchHeroes.length < selectedRegion.minHeroes && (
              <div className="ui-frame ui-frame--danger px-3 py-2 text-cap text-dan-300">
                최소 {selectedRegion.minHeroes}명의 벤치 영웅이 필요합니다. 소환으로 영웅을 늘리거나
                편성에서 조정하세요.
              </div>
            )}

            {benchHeroes.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {benchHeroes.map((hero) => {
                  const def = CHARACTER_MAP[hero.id];
                  if (!def) return null;
                  const picked = selectedHeroIds.includes(hero.id);
                  const disabledPick = !picked && selectedHeroIds.length >= 3;
                  const factionColor = FACTION_META[def.faction].hex;

                  return (
                    <button
                      key={hero.id}
                      type="button"
                      disabled={disabledPick}
                      onClick={() => toggleHeroPick(hero.id)}
                      className={`relative flex flex-col items-center p-1.5 rounded-sm border min-h-[84px] transition-all ${
                        picked
                          ? 'bg-patina-900/50 border-patina-400 shadow-[0_0_10px_rgba(63,160,138,0.35)]'
                          : disabledPick
                            ? 'bg-ink-950/60 border-ink-800 opacity-45 cursor-not-allowed'
                            : 'bg-ink-900/80 border-ink-700 active:bg-ink-800'
                      }`}
                    >
                      <div className="relative">
                        <HeroPortrait
                          heroId={hero.id}
                          variant={getHeroVariant(hero.id)}
                          customFaceUrl={skinService.getSkinUrl(hero.id)}
                          dataSkinVersion={skinVersion}
                          showRarityFrame
                          className="w-12 h-12"
                        />
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-ink-950/90 border border-ink-600 flex items-center justify-center">
                          <RoleIcon role={def.role} size={11} />
                        </span>
                        {picked && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-patina-500 text-ink-950 border border-patina-200 flex items-center justify-center">
                            <CheckIcon size={12} />
                          </span>
                        )}
                      </div>

                      <div className="w-full mt-1 flex items-center justify-center gap-0.5">
                        <span
                          style={{ backgroundColor: factionColor }}
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                        />
                        <span className="text-badge text-tx-hi truncate">{def.name}</span>
                      </div>
                      <span className="inline-flex items-center gap-0.5 text-badge text-gold-300 leading-none mt-0.5">
                        <StarIcon size={9} />
                        <span className="num">{hero.stars}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
