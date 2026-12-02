import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import {
  DICE_DAILY_BUY_LIMIT,
  DICE_DIA_PRICE,
  POTENTIAL_GRADE_META,
  POTENTIAL_GRADE_ORDER,
  POTENTIAL_GRADE_RATES,
  POTENTIAL_PITY_MAX,
  POTENTIAL_STAT_META,
  POTENTIAL_UNLOCK_STAGE,
} from '../../data/potentials';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import {
  canLockLine,
  comparePotentialGrade,
  countLockedLines,
  normalizePotential,
  rerollCost,
  unlockedLineCount,
} from '../../systems/potential';
import { PotentialGrade, PotentialLine } from '../../types/game';
import {
  Button,
  DiaIcon,
  DiceIcon,
  LockIcon,
  SparkleIcon,
  StarIcon,
  TitlePlate,
} from '../../ui';
import { formatNum } from '../../utils/format';

const LINE_STAR_REQ: readonly [number, number, number] = [1, 3, 5];

function formatLineValue(line: PotentialLine): string {
  const meta = POTENTIAL_STAT_META[line.stat];
  return `+${line.value}${meta.unit}`;
}

function isHighGrade(grade: PotentialGrade): boolean {
  return grade === 'S' || grade === 'SS' || grade === 'SSS';
}

const GradeSeal: React.FC<{ grade: PotentialGrade; compact?: boolean }> = ({
  grade,
  compact = false,
}) => {
  const meta = POTENTIAL_GRADE_META[grade];
  const sizeClass = compact ? 'w-7 h-7 text-badge' : 'w-8 h-8 text-cap';

  if (meta.isPrism) {
    return (
      <span
        data-rarity="TRANSCENDENT"
        className={`rarity-frame inline-flex items-center justify-center shrink-0 rounded-full font-display leading-none tracking-tight text-gold-100 ${sizeClass}`}
      >
        {meta.label}
      </span>
    );
  }

  return (
    <span
      style={{
        borderColor: meta.color,
        color: meta.color,
        backgroundColor: `${meta.color}1c`,
        boxShadow: `inset 0 0 8px ${meta.color}33`,
      }}
      className={`inline-flex items-center justify-center shrink-0 rounded-full border-2 font-display leading-none tracking-tight ${sizeClass}`}
    >
      {meta.label}
    </span>
  );
};

export const PotentialPanel: React.FC<{ heroId: string }> = ({ heroId }) => {
  const {
    state,
    rerollPotential,
    confirmPotential,
    togglePotentialLock,
    buyDiceWithDia,
  } = useGame();

  const [showExchange, setShowExchange] = useState(false);
  const [showRates, setShowRates] = useState(false);
  const [sssStampVisible, setSssStampVisible] = useState(false);
  const [flashRollSeq, setFlashRollSeq] = useState(0);

  useEffect(() => {
    setSssStampVisible(false);
  }, [heroId]);

  useEffect(() => {
    if (!sssStampVisible) return;
    const t = window.setTimeout(() => setSssStampVisible(false), 900);
    return () => window.clearTimeout(t);
  }, [sssStampVisible]);

  const owned = state.ownedHeroes[heroId];
  const isSystemUnlocked = state.maxStage >= POTENTIAL_UNLOCK_STAGE;

  const pot = useMemo(() => {
    if (!owned) return normalizePotential(undefined);
    return normalizePotential(owned.potential ?? state.heroPotentials[heroId]);
  }, [owned, state.heroPotentials, heroId]);

  // Locked before Stage 10 (§2.1.1)
  if (!isSystemUnlocked) {
    const pct = Math.min(100, Math.round((state.maxStage / POTENTIAL_UNLOCK_STAGE) * 100));
    return (
      <div className="ui-frame ui-frame--ornate p-4 flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-ink-950 border border-gold-600/70 flex items-center justify-center shadow-slot">
          <LockIcon size={24} />
        </div>
        <TitlePlate size="sm" tone="gold">
          여론조사 잠재력
        </TitlePlate>
        <p className="text-body text-tx-md">
          스테이지 <span className="num text-gold-300">{POTENTIAL_UNLOCK_STAGE}</span> 돌파 시 해금됩니다.
        </p>
        <div className="w-full max-w-[260px] space-y-1.5">
          <div className="flex justify-between text-cap text-tx-lo">
            <span>해금 진행도</span>
            <span className="num text-gold-200">
              {state.maxStage} / {POTENTIAL_UNLOCK_STAGE}
            </span>
          </div>
          <div className="ui-bar h-2.5">
            <div
              className="ui-bar__fill bg-gradient-to-r from-gold-600 to-gold-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="w-full grid grid-cols-3 gap-1.5 pt-1">
          {LINE_STAR_REQ.map((star, idx) => (
            <div
              key={star}
              className="ui-slot px-2 py-2 flex flex-col items-center gap-1 opacity-75"
            >
              <span className="inline-flex items-center gap-0.5 text-badge text-gold-300">
                <StarIcon size={11} />
                {star}성
              </span>
              <span className="text-badge text-tx-lo">{idx + 1}번 옵션</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
          {POTENTIAL_GRADE_ORDER.map((g) => (
            <GradeSeal key={g} grade={g} compact />
          ))}
        </div>
      </div>
    );
  }

  if (!owned) {
    return (
      <div className="ui-frame p-4 text-center text-body text-tx-lo">
        영웅을 획득하면 잠재력을 개방할 수 있습니다.
      </div>
    );
  }

  const heroRarity = CHARACTER_MAP[heroId]?.rarity;
  const unlockedCount = unlockedLineCount(owned.stars, heroRarity);
  const lockedCount = countLockedLines(pot.lines);
  const cost = rerollCost(pot.lines);
  const hasPending = Boolean(pot.pending);
  const pityPct = Math.min(100, Math.round((state.dicePity / POTENTIAL_PITY_MAX) * 100));
  const pityReady = state.dicePity >= POTENTIAL_PITY_MAX;
  const remainingExchange = Math.max(0, DICE_DAILY_BUY_LIMIT - state.daily.diceBought);
  const canRoll = !hasPending && unlockedCount > 0 && state.pollDice >= cost;

  const hasCurrentHighGrade = pot.lines.some((l) => l && (l.grade === 'SS' || l.grade === 'SSS'));
  const hasPendingHighGrade =
    pot.pending?.some((l) => l && (l.grade === 'SS' || l.grade === 'SSS')) ?? false;

  const handleReroll = () => {
    const res = rerollPotential(heroId);
    if (!res.ok) return;
    setFlashRollSeq((n) => n + 1);
    if (res.hitSss) {
      setSssStampVisible(true);
    }
  };

  const handleToggleLock = (idx: 0 | 1 | 2) => {
    const ok = togglePotentialLock(heroId, idx);
    if (ok) haptic.tap();
  };

  const handleConfirm = (accept: boolean) => {
    if (accept) {
      haptic.upgrade();
    } else {
      haptic.tap();
    }
    confirmPotential(heroId, accept);
  };

  return (
    <div className="relative space-y-2.5">
      {/* SSS Center Stamp Slam (§2.1.6) */}
      {sssStampVisible && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div
            data-rarity="TRANSCENDENT"
            className="rarity-frame animate-stamp-slam px-6 py-3 rounded-md shadow-[0_0_32px_rgba(255,243,176,0.55)]"
          >
            <span className="font-display text-h1 num-gold tracking-wider">SSS</span>
          </div>
        </div>
      )}

      {/* Top Resource & Pity Bar */}
      <div className="ui-frame p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="ui-slot px-2.5 py-1.5 flex items-center gap-1.5">
              <DiceIcon size={18} />
              <span className="num num-gold text-title">{formatNum(state.pollDice)}</span>
            </div>
            <div className="min-w-0">
              <div className="text-cap font-bold text-tx-hi leading-tight truncate">
                여론조사 주사위
              </div>
              <div className="text-badge text-tx-lo leading-tight">
                개방 슬롯 <span className="num text-gold-200">{unlockedCount}/3</span>
              </div>
            </div>
          </div>

          <Button
            variant={showExchange ? 'patina' : 'ink'}
            size="sm"
            onClick={() => setShowExchange((v) => !v)}
            hapticTap
            className="min-h-[44px] px-3 shrink-0"
          >
            <DiaIcon size={14} />
            환전
          </Button>
        </div>

        {/* Inline Dice Exchange Drawer */}
        {showExchange && (
          <div className="ui-slot p-2.5 space-y-2 border border-gold-700/40">
            <div className="flex items-center justify-between text-cap">
              <span className="text-tx-md font-semibold">특활비 주사위 환전</span>
              <span className="text-tx-lo">
                일일 잔여{' '}
                <span className="num text-gold-300">
                  {remainingExchange}/{DICE_DAILY_BUY_LIMIT}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ink"
                size="sm"
                disabled={remainingExchange < 1 || state.diamonds < DICE_DIA_PRICE}
                onClick={() => buyDiceWithDia(1)}
                hapticTap
                className="min-h-[44px]"
              >
                <DiceIcon size={14} />
                1개 · <DiaIcon size={13} />
                <span className="num">{formatNum(DICE_DIA_PRICE)}</span>
              </Button>
              <Button
                variant="gold"
                size="sm"
                disabled={remainingExchange < 1 || state.diamonds < DICE_DIA_PRICE * Math.min(10, remainingExchange)}
                onClick={() => buyDiceWithDia(Math.min(10, remainingExchange))}
                hapticTap
                className="min-h-[44px]"
              >
                <DiceIcon size={14} />
                {Math.min(10, Math.max(1, remainingExchange))}개 · <DiaIcon size={13} />
                <span className="num">
                  {formatNum(DICE_DIA_PRICE * Math.min(10, Math.max(1, remainingExchange)))}
                </span>
              </Button>
            </div>
          </div>
        )}

        {/* Pity Meter (0~150) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-badge">
            <span className="inline-flex items-center gap-1 text-tx-md">
              <SparkleIcon size={12} />
              결집 게이지
              <span className={pityReady ? 'text-gold-200 font-extrabold' : 'text-patina-300'}>
                {pityReady ? '다음 SS+ 확정' : '150 도달 시 SS+ 확정'}
              </span>
            </span>
            <span className={`num ${pityReady ? 'text-gold-200' : 'text-tx-hi'}`}>
              {state.dicePity} / {POTENTIAL_PITY_MAX}
            </span>
          </div>
          <div className="ui-bar h-2">
            <div
              className={`ui-bar__fill ${
                pityReady
                  ? 'bg-gradient-to-r from-gold-500 via-gold-200 to-gold-400'
                  : 'bg-gradient-to-r from-patina-600 to-patina-300'
              }`}
              style={{ width: `${pityPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Zero unlocked lines warning */}
      {unlockedCount === 0 && (
        <div className="ui-frame ui-frame--danger px-3 py-2.5 flex items-center gap-2 text-body text-dan-300">
          <StarIcon size={16} />
          <span>영웅을 ★1 이상 승급하면 첫 번째 잠재력 줄이 열립니다.</span>
        </div>
      )}

      {/* Pending Comparison View OR Current 3 Potential Lines */}
      {hasPending && pot.pending ? (
        <div key={flashRollSeq} className="ui-frame ui-frame--ornate p-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-gold-700/40 pb-1.5">
            <span className="font-display text-label text-gold-200">여론조사 결과 비교</span>
            {hasPendingHighGrade ? (
              <span className="px-2 py-0.5 rounded-xs bg-gold-500/20 border border-gold-400/60 text-badge text-gold-200">
                고등급 옵션 출현
              </span>
            ) : hasCurrentHighGrade ? (
              <span className="px-2 py-0.5 rounded-xs bg-dan-500/20 border border-dan-400/60 text-badge text-dan-300">
                기존 고등급 주의
              </span>
            ) : (
              <span className="text-badge text-tx-lo">적용 또는 유지 선택</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-center text-badge text-tx-lo">
            <div className="py-1 rounded-xs bg-ink-950/70">기존 옵션</div>
            <div className="py-1 rounded-xs bg-gold-900/50 text-gold-200">신규 옵션</div>
          </div>

          <div className="space-y-1.5">
            {([0, 1, 2] as const).map((idx) => {
              const reqStar = LINE_STAR_REQ[idx];
              if (idx >= unlockedCount) {
                return (
                  <div
                    key={idx}
                    className="ui-slot px-3 py-2 flex items-center justify-between text-cap text-tx-dim"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <LockIcon size={13} />
                      {idx + 1}줄 미해금
                    </span>
                    <span>★{reqStar} 승급 시 개방</span>
                  </div>
                );
              }

              const oldLine = pot.lines[idx];
              const newLine = pot.pending?.[idx] ?? null;
              const isLocked = Boolean(oldLine?.locked);

              let delta: 'up' | 'down' | 'same' = 'same';
              if (!isLocked && newLine) {
                if (!oldLine) {
                  delta = 'up';
                } else {
                  const cmp = comparePotentialGrade(newLine.grade, oldLine.grade);
                  if (cmp > 0) delta = 'up';
                  else if (cmp < 0) delta = 'down';
                  else if (newLine.stat === oldLine.stat && newLine.value !== oldLine.value) {
                    delta = newLine.value > oldLine.value ? 'up' : 'down';
                  }
                }
              }

              const highlightNew = Boolean(newLine && !isLocked && isHighGrade(newLine.grade));

              return (
                <div key={idx} className="grid grid-cols-2 gap-1.5 items-stretch">
                  {/* Before */}
                  <div className="ui-slot px-2 py-2 flex items-center gap-1.5 min-w-0">
                    {oldLine ? (
                      <>
                        <GradeSeal grade={oldLine.grade} compact />
                        <div className="min-w-0 flex-1">
                          <div className="text-badge text-tx-lo truncate">
                            {POTENTIAL_STAT_META[oldLine.stat].label}
                          </div>
                          <div className="num text-body text-tx-md leading-tight">
                            {formatLineValue(oldLine)}
                          </div>
                        </div>
                      </>
                    ) : (
                      <span className="text-cap text-tx-dim px-1">없음</span>
                    )}
                  </div>

                  {/* After */}
                  <div
                    className={`rounded-sm px-2 py-2 flex items-center gap-1.5 min-w-0 border ${
                      isLocked
                        ? 'bg-ink-900/70 border-gold-700/40 opacity-85'
                        : highlightNew
                          ? 'bg-gold-900/35 border-gold-400 shadow-[0_0_12px_rgba(233,196,106,0.28)] animate-punch'
                          : delta === 'up'
                            ? 'bg-patina-900/35 border-patina-500/70'
                            : delta === 'down'
                              ? 'bg-ink-900 border-dan-700/60'
                              : 'bg-ink-900 border-ink-600'
                    }`}
                  >
                    {newLine ? (
                      <>
                        <GradeSeal grade={newLine.grade} compact />
                        <div className="min-w-0 flex-1">
                          <div className="text-badge text-tx-hi truncate flex items-center gap-1">
                            <span className="truncate">
                              {POTENTIAL_STAT_META[newLine.stat].label}
                            </span>
                            {isLocked && <LockIcon size={11} />}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="num text-body text-gold-100 leading-tight">
                              {formatLineValue(newLine)}
                            </span>
                            {!isLocked && delta === 'up' && (
                              <span className="text-badge text-patina-300 font-extrabold">▲</span>
                            )}
                            {!isLocked && delta === 'down' && (
                              <span className="text-badge text-dan-300 font-extrabold">▼</span>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <span className="text-cap text-tx-dim px-1">없음</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="ink"
              fullWidth
              onClick={() => handleConfirm(false)}
              className="min-h-[44px]"
            >
              유지
            </Button>
            <Button
              variant="gold"
              fullWidth
              onClick={() => handleConfirm(true)}
              className="min-h-[44px]"
            >
              적용
            </Button>
          </div>
        </div>
      ) : (
        /* Normal 3 Potential Lines */
        <div className="space-y-1.5">
          {([0, 1, 2] as const).map((idx) => {
            const reqStar = LINE_STAR_REQ[idx];
            const isUnlocked = idx < unlockedCount;
            const line = pot.lines[idx];

            if (!isUnlocked) {
              return (
                <div
                  key={idx}
                  className="ui-slot px-3 min-h-[54px] flex items-center justify-between gap-2 text-tx-lo"
                >
                  <div className="flex items-center gap-2">
                    <LockIcon size={16} />
                    <span className="text-body">잠재력 {idx + 1}슬롯</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-ink-850 border border-ink-600 text-badge text-gold-300">
                    <StarIcon size={11} />
                    ★{reqStar} 승급 시 해금
                  </span>
                </div>
              );
            }

            if (!line) {
              return (
                <div
                  key={idx}
                  className="ui-frame px-3 min-h-[54px] flex items-center justify-between gap-2 border-dashed border-gold-700/60"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full ui-slot inline-flex items-center justify-center text-cap text-tx-dim font-display">
                      ?
                    </span>
                    <div>
                      <div className="text-body text-tx-md font-semibold">미부여 옵션</div>
                      <div className="text-badge text-tx-lo">주사위를 굴려 옵션을 부여하세요</div>
                    </div>
                  </div>
                  <span className="text-badge text-patina-300">개방됨</span>
                </div>
              );
            }

            const lockAllowed = canLockLine(pot.lines, idx, owned.stars, heroRarity);
            const gradeColor = POTENTIAL_GRADE_META[line.grade].color;
            const isSss = line.grade === 'SSS';

            return (
              <div
                key={idx}
                data-rarity={isSss ? 'TRANSCENDENT' : undefined}
                style={
                  !isSss
                    ? { borderColor: line.locked ? 'var(--gold-400)' : `${gradeColor}77` }
                    : undefined
                }
                className={`${
                  isSss ? 'rarity-frame' : 'ui-frame'
                } pl-2.5 pr-1.5 py-1.5 min-h-[56px] flex items-center justify-between gap-2`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <GradeSeal grade={line.grade} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-body font-bold text-tx-hi truncate">
                        {POTENTIAL_STAT_META[line.stat].label}
                      </span>
                      {line.locked && (
                        <span className="px-1.5 py-0.5 rounded-xs bg-gold-500/20 border border-gold-400/50 text-badge text-gold-200 leading-none">
                          잠금
                        </span>
                      )}
                    </div>
                    <div
                      style={{ color: isSss ? '#fff6d6' : gradeColor }}
                      className="num text-title leading-tight"
                    >
                      {formatLineValue(line)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!line.locked && !lockAllowed}
                  onClick={() => handleToggleLock(idx)}
                  aria-label={line.locked ? `${idx + 1}줄 잠금 해제` : `${idx + 1}줄 잠금`}
                  aria-pressed={line.locked}
                  className={`min-w-[44px] min-h-[44px] rounded-sm inline-flex items-center justify-center transition-colors ${
                    line.locked
                      ? 'bg-gold-900/70 border border-gold-400/70'
                      : lockAllowed
                        ? 'bg-ink-950/70 border border-ink-600 active:bg-ink-800'
                        : 'bg-ink-950/40 border border-ink-800 opacity-35 cursor-not-allowed'
                  }`}
                >
                  <LockIcon size={18} unlocked={!line.locked} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Grade Probability Toggle Row (always accessible even while comparing pending rolls) */}
      <div className="flex items-center justify-between text-badge text-tx-lo px-0.5 pt-0.5">
        <span>
          잠금 <span className="num text-gold-300">{lockedCount}</span>줄 · 소모 주사위{' '}
          <span className="num text-gold-200">{cost}</span>개
        </span>
        <button
          type="button"
          onClick={() => setShowRates((v) => !v)}
          className="min-h-[44px] -my-3 px-2 text-badge text-tx-md underline underline-offset-2"
        >
          {showRates ? '확률 닫기' : '등급 확률'}
        </button>
      </div>

      {/* Primary Reroll Button */}
      {!hasPending && (
        <div className="space-y-1.5">
          <Button
            variant="gold"
            size="lg"
            fullWidth
            disabled={!canRoll}
            onClick={handleReroll}
            leftIcon={<DiceIcon size={20} />}
          >
            주사위 굴리기 · <span className="num">{cost}</span>
          </Button>
        </div>
      )}

      {/* Collapsible Probability Table */}
      {showRates && (
        <div className="ui-slot p-2.5 space-y-1.5">
          <div className="text-badge text-gold-200">여론조사 등급 확률</div>
          <div className="grid grid-cols-3 gap-1.5">
            {POTENTIAL_GRADE_ORDER.map((g) => (
              <div
                key={g}
                className="flex items-center justify-between px-2 py-1 rounded-xs bg-ink-900/90 border border-ink-700/70"
              >
                <span
                  style={{ color: POTENTIAL_GRADE_META[g].color }}
                  className="font-display text-cap"
                >
                  {g}
                </span>
                <span className="num text-badge text-tx-md">{POTENTIAL_GRADE_RATES[g]}%</span>
              </div>
            ))}
          </div>
          <p className="text-badge text-tx-lo">
            최종 피해 옵션은 A등급 이상에서 등장합니다. 잠금 0/1/2줄 비용: 1/2/4개.
          </p>
        </div>
      )}
    </div>
  );
};
