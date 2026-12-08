import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTER_MAP } from '../data/characters';
import { INGREDIENT_META, INGREDIENTS_ORDER } from '../data/dishes';
import { GEAR_RARITY_META } from '../data/gear';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import { getGearItemName } from '../systems/gear';
import { WORLD_BOSS_EXTRA_DAILY_LIMIT } from '../systems/worldBoss';
import {
  ApprovalExp,
  Button,
  CrownIcon,
  DiaGem,
  GavelIcon,
  GoldCoin,
  IngredientIcon,
  Overlay,
  PartyPoint,
  PollDice,
  SkullBossIcon,
  TitlePlate,
} from '../ui';
import { BoltIcon } from '../ui/icons/GameIcons';
import { formatNum } from '../utils/format';
import { HeroAvatar } from './HeroAvatar';

interface RewardDisplayItem {
  key: string;
  label: string;
  amount: number;
  icon: React.ReactNode;
  accentClass: string;
}

function useCountUp(target: number, durationMs: number, active: boolean): number {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active || target <= 0) {
      setVal(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setVal(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };
    setVal(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, active]);

  return val;
}

function getGradeBadgeStyle(grade?: string): string {
  switch (grade) {
    case 'SSS':
      return 'border-gold-200 bg-gradient-to-b from-gold-200 via-gold-400 to-dan-500 text-ink-950 shadow-[0_0_24px_rgba(242,201,76,0.75)]';
    case 'SS':
      return 'border-gold-300 bg-gradient-to-b from-gold-300 to-gold-600 text-ink-950 shadow-[0_0_18px_rgba(233,196,106,0.55)]';
    case 'S':
      return 'border-rr-epic bg-gradient-to-b from-[#9b6bdf] to-[#4c2882] text-paper-100';
    case 'A':
      return 'border-patina-300 bg-gradient-to-b from-patina-400 to-patina-700 text-paper-100';
    case 'B':
      return 'border-rr-rare bg-gradient-to-b from-[#4aa3df] to-[#1e5078] text-paper-100';
    case 'C':
      return 'border-rr-normal bg-gradient-to-b from-ink-600 to-ink-850 text-tx-hi';
    default:
      return 'border-ink-600 bg-ink-900 text-tx-lo';
  }
}

/**
 * Unified Battle Result Modal for Dungeons, Tower, PvP Arena, and World Boss (§1.5.9, §2.5.3).
 * Renders strictly inside the 460px game frame via `<Overlay>`.
 */
export const ResultModal: React.FC = () => {
  const {
    state,
    lastResultModal,
    dismissResultModal,
    enterDungeon,
    enterTower,
    toggleTowerAutoClimb,
    towerAutoClimbPending,
    cancelTowerAutoClimbPending,
    startPvP,
    enterWorldBoss,
  } = useGame();

  const [stampVisible, setStampVisible] = useState(false);

  const open = Boolean(lastResultModal);
  const isWorldBoss = lastResultModal?.mode === 'WORLD_BOSS';
  const damageTarget = lastResultModal?.damageDealt ?? 0;
  const animatedDamage = useCountUp(damageTarget, 1100, open && Boolean(isWorldBoss));
  const rewardProgress = useCountUp(1000, 600, open);

  // World Boss rank stamp slam after brief build-up (§2.5.3)
  useEffect(() => {
    if (!open || !isWorldBoss) {
      setStampVisible(false);
      return;
    }
    setStampVisible(false);
    const t = window.setTimeout(() => {
      setStampVisible(true);
      haptic.celebrate();
    }, 420);
    return () => window.clearTimeout(t);
  }, [open, isWorldBoss, lastResultModal]);

  const rewardItems = useMemo<RewardDisplayItem[]>(() => {
    if (!lastResultModal) return [];
    const r = lastResultModal.rewards;
    const list: RewardDisplayItem[] = [];

    if (r.gold && r.gold > 0) {
      list.push({
        key: 'gold',
        label: '세비',
        amount: r.gold,
        icon: <GoldCoin size={20} />,
        accentClass: 'text-gold-200',
      });
    }
    if (r.exp && r.exp > 0) {
      list.push({
        key: 'exp',
        label: '지지율',
        amount: r.exp,
        icon: <ApprovalExp size={20} />,
        accentClass: 'text-patina-300',
      });
    }
    if (r.dia && r.dia > 0) {
      list.push({
        key: 'dia',
        label: '특활비',
        amount: r.dia,
        icon: <DiaGem size={20} />,
        accentClass: 'text-cur-dia',
      });
    }
    if (r.dice && r.dice > 0) {
      list.push({
        key: 'dice',
        label: '주사위',
        amount: r.dice,
        icon: <PollDice size={20} />,
        accentClass: 'text-gold-100',
      });
    }
    if (r.partyPoints && r.partyPoints > 0) {
      list.push({
        key: 'partyPoints',
        label: '당원 P',
        amount: r.partyPoints,
        icon: <PartyPoint size={20} />,
        accentClass: 'text-gold-300',
      });
    }
    if (r.ingredients) {
      for (const ingId of INGREDIENTS_ORDER) {
        const qty = r.ingredients[ingId];
        if (qty && qty > 0) {
          list.push({
            key: `ing_${ingId}`,
            label: INGREDIENT_META[ingId].name,
            amount: qty,
            icon: <IngredientIcon id={ingId} size={20} />,
            accentClass: ingId === 'hanwoo' ? 'text-gold-200' : 'text-paper-200',
          });
        }
      }
    }
    if (r.heroCopies) {
      for (const hc of r.heroCopies) {
        if (hc.n > 0) {
          const def = CHARACTER_MAP[hc.heroId];
          list.push({
            key: `hero_${hc.heroId}`,
            label: `${def?.name || hc.heroId} 조각`,
            amount: hc.n,
            icon: <HeroAvatar heroId={hc.heroId} className="w-6 h-6" />,
            accentClass: 'text-gold-200',
          });
        }
      }
    }
    if (r.gearItems && r.gearItems.length > 0) {
      const topGear = r.gearItems[0];
      list.push({
        key: 'gear_items',
        label:
          r.gearItems.length === 1
            ? `[${GEAR_RARITY_META[topGear.rarity].label}] ${getGearItemName(topGear)}`
            : `여의도 장착품`,
        amount: r.gearItems.length,
        icon: <GavelIcon size={20} />,
        accentClass:
          topGear.rarity === 'MYTHIC'
            ? 'text-rose-300'
            : topGear.rarity === 'LEGEND'
              ? 'text-amber-300'
              : 'text-purple-300',
      });
    }
    return list;
  }, [lastResultModal]);

  if (!lastResultModal) return null;

  const canRetryAction = (() => {
    if (!lastResultModal.canRetry) return false;
    if (
      lastResultModal.mode === 'DUNGEON_GOLD' ||
      lastResultModal.mode === 'DUNGEON_EXP' ||
      lastResultModal.mode === 'DUNGEON_RAID'
    ) {
      const kind =
        lastResultModal.dungeonKind ||
        (lastResultModal.mode === 'DUNGEON_GOLD'
          ? 'gold'
          : lastResultModal.mode === 'DUNGEON_EXP'
            ? 'exp'
            : 'raid');
      return (state.dungeonTickets[kind] || 0) > 0;
    }
    if (lastResultModal.mode === 'WORLD_BOSS') {
      return (
        state.worldBoss.attemptsLeft > 0 ||
        state.worldBoss.extraBought < WORLD_BOSS_EXTRA_DAILY_LIMIT
      );
    }
    if (lastResultModal.mode === 'PVP_ARENA') {
      return Boolean(lastResultModal.rival) && (state.pvpTickets?.left ?? 0) > 0;
    }
    return true;
  })();

  const retryLabel = (() => {
    if (lastResultModal.mode === 'WORLD_BOSS') {
      return state.worldBoss.attemptsLeft > 0 ? '재도전' : '추가 도전';
    }
    if (lastResultModal.mode === 'TOWER' && lastResultModal.victory) {
      return '다음 층 도전';
    }
    return '재도전';
  })();

  const handleRetry = () => {
    const data = lastResultModal;
    dismissResultModal();

    switch (data.mode) {
      case 'DUNGEON_GOLD':
      case 'DUNGEON_EXP':
      case 'DUNGEON_RAID': {
        const kind =
          data.dungeonKind ||
          (data.mode === 'DUNGEON_GOLD'
            ? 'gold'
            : data.mode === 'DUNGEON_EXP'
              ? 'exp'
              : 'raid');
        enterDungeon(kind);
        break;
      }
      case 'TOWER':
        enterTower();
        break;
      case 'PVP_ARENA':
        if (data.rival) startPvP(data.rival);
        break;
      case 'WORLD_BOSS':
        enterWorldBoss(state.worldBoss.attemptsLeft <= 0);
        break;
    }
  };

  const plateTone = isWorldBoss
    ? 'gold'
    : lastResultModal.victory
      ? 'patina'
      : 'danger';

  const frameMod = isWorldBoss
    ? 'ui-frame--ornate'
    : lastResultModal.victory
      ? 'ui-frame--ornate ui-frame--patina'
      : 'ui-frame--ornate ui-frame--danger';

  const countFactor = Math.min(1, rewardProgress / 1000);

  return (
    <Overlay
      open={open}
      onClose={dismissResultModal}
      align="center"
      ariaLabel="전투 결과"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`ui-frame ${frameMod} w-full max-w-[356px] p-5 text-center animate-modal-pop`}
      >
        {/* Result Plate */}
        <div className="flex flex-col items-center">
          <TitlePlate tone={plateTone} size="lg">
            {isWorldBoss ? (
              <>
                <SkullBossIcon size={17} />
                <span>결산 완료</span>
              </>
            ) : lastResultModal.victory ? (
              <>
                <GavelIcon size={17} />
                <span>의결 통과</span>
              </>
            ) : (
              <span>부결</span>
            )}
          </TitlePlate>

          <h3 className="font-display text-title text-tx-hi mt-2.5">
            {lastResultModal.title}
          </h3>
          {lastResultModal.subtitle && (
            <p className="text-cap font-semibold text-tx-md mt-0.5">
              {lastResultModal.subtitle}
            </p>
          )}
        </div>

        {/* World Boss Count-Up Damage & Rank Stamp Slam (§2.5.3) */}
        {isWorldBoss && (
          <div className="ui-slot relative mt-3.5 p-3.5 border border-gold-600/70">
            {lastResultModal.isNewRecord && (
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xs bg-gold-400 text-ink-950 text-badge mb-2 shadow">
                <CrownIcon size={12} />
                <span>신기록 갱신</span>
              </div>
            )}

            <div className="text-cap text-tx-lo">60초 누적 피해량</div>
            <div className="num num-gold num-outline text-[34px] leading-tight mt-0.5 break-all">
              {formatNum(animatedDamage)}
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-3">
              <div
                className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center transition-opacity ${getGradeBadgeStyle(
                  lastResultModal.wbGrade
                )} ${stampVisible ? 'opacity-100 animate-stamp-slam' : 'opacity-0'}`}
              >
                <span className="font-display text-h2 leading-none">
                  {lastResultModal.wbGrade || '—'}
                </span>
                <span className="text-badge leading-none mt-0.5">
                  T{lastResultModal.wbTier ?? 0}
                </span>
              </div>
              <div className="text-left">
                <div className="text-body font-bold text-paper-100">
                  도달 티어 {lastResultModal.wbTier ?? 0}
                </div>
                <div className="text-cap text-tx-lo">
                  역대 최고 {formatNum(Math.max(state.worldBoss.bestDamage, damageTarget))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reward Slots Grid with Staggered Reveal + Count-Up */}
        {rewardItems.length > 0 ? (
          <div className="mt-3.5">
            <div className="text-badge text-tx-lo text-left mb-1.5">획득 보상</div>
            <div
              className={`grid gap-1.5 ${
                rewardItems.length === 1
                  ? 'grid-cols-1'
                  : rewardItems.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3'
              }`}
            >
              {rewardItems.map((item, idx) => {
                const shown = Math.max(
                  item.amount > 0 ? 1 : 0,
                  Math.round(item.amount * countFactor)
                );
                return (
                  <div
                    key={item.key}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="ui-slot p-2 border border-gold-700/50 flex flex-col items-center justify-center gap-0.5 animate-modal-pop"
                  >
                    {item.icon}
                    <span className={`num text-label ${item.accentClass}`}>
                      +{formatNum(shown)}
                    </span>
                    <span className="text-badge text-tx-lo truncate max-w-full">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="ui-slot mt-3.5 p-3 border border-dan-700/50 text-body text-tx-md leading-relaxed">
            전력이 부족해 목표를 달성하지 못했습니다.
            <br />
            <span className="text-cap text-tx-lo">
              스탯 강화·당헌 특성·여의도 회식 버프를 활용해 다시 도전해 보세요.
            </span>
          </div>
        )}

        {/* Combat Contribution Top-5 DPS Meter (v1.1.0) */}
        {lastResultModal.damageBreakdown && lastResultModal.damageBreakdown.length > 0 && (
          <div className="mt-3 ui-slot p-2.5 border border-gold-700/45 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-badge font-extrabold text-gold-200">
                전투 기여도 TOP {lastResultModal.damageBreakdown.length}
              </span>
              <span className="text-[10px] text-tx-lo">누적 피해량 기준</span>
            </div>
            <div className="space-y-1.5">
              {(() => {
                const totalDamage = Math.max(
                  1,
                  lastResultModal.damageBreakdown.reduce(
                    (sum, e) => sum + Math.max(0, e.damage),
                    0
                  )
                );
                return lastResultModal.damageBreakdown.map((entry, idx) => {
                  const pct = Math.round((Math.max(0, entry.damage) / totalDamage) * 100);
                  return (
                    <div key={entry.heroId} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-xs overflow-hidden border border-gold-600/60 bg-ink-950 shrink-0">
                        <HeroAvatar heroId={entry.heroId} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 text-[11px] leading-tight">
                          <span className="flex items-center gap-1 min-w-0">
                            {idx === 0 && (
                              <span className="px-1 py-[1px] rounded-xs bg-gold-400 text-ink-950 text-[9px] font-extrabold shrink-0">
                                MVP
                              </span>
                            )}
                            <span className="font-bold text-paper-100 truncate">{entry.name}</span>
                          </span>
                          <span className="num text-[10.5px] text-gold-200 shrink-0">
                            {formatNum(entry.damage)}{' '}
                            <span className="text-tx-lo">({pct}%)</span>
                          </span>
                        </div>
                        <div className="mt-0.5 h-1.5 w-full rounded-full bg-ink-950 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              idx === 0
                                ? 'bg-gradient-to-r from-gold-500 to-gold-300'
                                : 'bg-gradient-to-r from-patina-600 to-patina-400'
                            }`}
                            style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* Infinite Tower Auto-Climb Controls */}
        {lastResultModal.mode === 'TOWER' && (
          <div className="mt-3 ui-slot px-3 py-2 border border-patina-600/60 flex items-center justify-between gap-2">
            <div className="text-left min-w-0">
              <div className="text-cap font-extrabold text-patina-200 inline-flex items-center gap-1">
                {towerAutoClimbPending ? (
                  <>
                    <BoltIcon size={12} />
                    <span>{state.towerFloor}층 자동 등반 진입 중...</span>
                  </>
                ) : (
                  '무한의 탑 연속 자동 등반'
                )}
              </div>
              <div className="text-badge text-tx-lo truncate">
                {state.towerAutoClimb
                  ? '승리 시 패배할 때까지 다음 층을 자동 도전합니다'
                  : '켜두면 승리 즉시 다음 층으로 연속 도전합니다'}
              </div>
            </div>
            {towerAutoClimbPending ? (
              <Button
                variant="red"
                size="sm"
                hapticTap
                onClick={() => {
                  cancelTowerAutoClimbPending();
                  toggleTowerAutoClimb(false);
                }}
                className="!min-h-[36px] shrink-0"
              >
                중지
              </Button>
            ) : (
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(state.towerAutoClimb)}
                onClick={() => {
                  haptic.tap();
                  toggleTowerAutoClimb();
                }}
                className={`min-h-[36px] px-2.5 rounded-xs border text-badge font-extrabold shrink-0 ${
                  state.towerAutoClimb
                    ? 'bg-patina-800 border-patina-300 text-patina-100'
                    : 'bg-ink-950 border-ink-600 text-tx-lo'
                }`}
              >
                {state.towerAutoClimb ? 'ON' : 'OFF'}
              </button>
            )}
          </div>
        )}

        {/* Action Footer */}
        <div
          className={`mt-4 grid gap-2 ${canRetryAction ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          <Button variant="ink" fullWidth hapticTap onClick={dismissResultModal}>
            확인
          </Button>
          {canRetryAction && (
            <Button variant="gold" fullWidth hapticTap onClick={handleRetry}>
              {retryLabel}
            </Button>
          )}
        </div>
      </div>
    </Overlay>
  );
};
