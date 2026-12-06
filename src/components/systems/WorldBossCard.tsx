import React, { useMemo } from 'react';
import { getStageEnemyStats } from '../../data/monsters';
import { haptic } from '../../hooks/useHoldRepeat';
import { useBattleMode, useGame } from '../../state/gameStore';
import {
  computeWorldBossRewards,
  nextWorldBossTierThreshold,
  WORLD_BOSS_DAILY_ATTEMPTS,
  WORLD_BOSS_EXTRA_DAILY_LIMIT,
  WORLD_BOSS_EXTRA_DIA_COST,
  WORLD_BOSS_MAX_TIER,
  WORLD_BOSS_PHASES,
  WORLD_BOSS_UNLOCK_STAGE,
  WorldBossGrade,
  worldBossGradeLabel,
} from '../../systems/worldBoss';
import {
  Button,
  CoinIcon,
  DiaIcon,
  DiceIcon,
  HanwooIcon,
  LockIcon,
  SkullBossIcon,
  TitlePlate,
} from '../../ui';
import { formatNum } from '../../utils/format';

function resolveBgUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${path.replace(/^\//, '')}`;
}

function gradeStyle(grade: WorldBossGrade): {
  color: string;
  isPrism?: boolean;
} {
  switch (grade) {
    case 'SSS':
      return { color: '#fff3b0', isPrism: true };
    case 'SS':
      return { color: '#e9b949' };
    case 'S':
      return { color: '#9b6bdf' };
    case 'A':
      return { color: '#56b8a1' };
    case 'B':
      return { color: '#4aa3df' };
    case 'C':
      return { color: '#8a94a6' };
    default:
      return { color: '#525b6e' };
  }
}

const PHASE_ACCENT: Record<0 | 1 | 2 | 3, { badge: string; border: string; note: string }> = {
  0: {
    badge: 'bg-ink-700 text-tx-md',
    border: 'border-ink-600/80',
    note: '전열 안정 구간',
  },
  1: {
    badge: 'bg-gold-900/90 text-gold-200',
    border: 'border-gold-600/60',
    note: '탱커·힐 생존 유지',
  },
  2: {
    badge: 'bg-sky-950/90 text-sky-200',
    border: 'border-sky-500/60',
    note: '32~37s 방어막 · 궁극기 대기',
  },
  3: {
    badge: 'bg-dan-700/90 text-dan-300',
    border: 'border-dan-400/80',
    note: '45~60s 폭주딜 · FEVER 총공격',
  },
};

export const WorldBossCard: React.FC = () => {
  const { state, enterWorldBoss } = useGame();
  const battleMode = useBattleMode();
  const bgUrl = resolveBgUrl('assets/bg/bg_plenary.jpg');

  const isUnlocked = state.maxStage >= WORLD_BOSS_UNLOCK_STAGE;
  const wb = state.worldBoss;
  const bestGrade = worldBossGradeLabel(wb.bestTier);
  const bestGradeVisual = gradeStyle(bestGrade);
  const nextThreshold = nextWorldBossTierThreshold(wb.bestTier);
  const nextGrade =
    wb.bestTier < WORLD_BOSS_MAX_TIER ? worldBossGradeLabel(wb.bestTier + 1) : 'SSS';

  const stageGoldG = useMemo(
    () => getStageEnemyStats(Math.max(1, state.maxStage)).goldReward,
    [state.maxStage]
  );

  // Preview rewards for current best tier (or Tier 1 if no record yet)
  const previewTierDamage = useMemo(() => {
    const targetTier = Math.max(1, wb.bestTier);
    return Math.floor(100_000 * Math.pow(3, targetTier - 1));
  }, [wb.bestTier]);

  const previewReward = useMemo(
    () => computeWorldBossRewards(previewTierDamage, stageGoldG, Math.max(1, wb.bestTier)),
    [previewTierDamage, stageGoldG, wb.bestTier]
  );

  // Locked Card (maxStage < 20)
  if (!isUnlocked) {
    const pct = Math.min(100, Math.round((state.maxStage / WORLD_BOSS_UNLOCK_STAGE) * 100));
    return (
      <div className="ui-frame ui-frame--danger ui-frame--ornate overflow-hidden">
        <div
          className="relative p-4 flex flex-col items-center text-center gap-3 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(7,9,15,0.82), rgba(7,9,15,0.96)), url('${bgUrl}')`,
          }}
        >
          <div className="w-12 h-12 rounded-full bg-ink-950/90 border border-dan-500/80 flex items-center justify-center shadow-slot">
            <LockIcon size={24} />
          </div>
          <TitlePlate tone="danger" size="md" leftIcon={<SkullBossIcon size={16} />}>
            거대 언론 카르텔 메카
          </TitlePlate>
          <p className="text-body text-tx-md">
            스테이지 <span className="num text-gold-300">{WORLD_BOSS_UNLOCK_STAGE}</span> 돌파 시
            60초 누적딜 월드보스가 해금됩니다.
          </p>
          <div className="w-full max-w-[260px] space-y-1.5">
            <div className="flex justify-between text-cap text-tx-lo">
              <span>해금 진행도</span>
              <span className="num text-gold-200">
                {state.maxStage} / {WORLD_BOSS_UNLOCK_STAGE}
              </span>
            </div>
            <div className="ui-bar h-2.5">
              <div
                className="ui-bar__fill bg-gradient-to-r from-dan-700 to-dan-400"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            <span className="ui-slot px-2 py-1 inline-flex items-center gap-1 text-badge text-gold-100">
              <DiceIcon size={13} />
              여론조사 주사위
            </span>
            <span className="ui-slot px-2 py-1 inline-flex items-center gap-1 text-badge text-gold-200">
              <HanwooIcon size={13} />
              한우 · 회식 재료
            </span>
            <span className="ui-slot px-2 py-1 inline-flex items-center gap-1 text-badge text-cur-dia">
              <DiaIcon size={13} />
              특활비
            </span>
          </div>
        </div>
      </div>
    );
  }

  const prevThreshold =
    wb.bestTier <= 0 ? 0 : Math.floor(100_000 * Math.pow(3, wb.bestTier - 1));
  const milestonePct =
    nextThreshold === null
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((wb.bestDamage - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) *
                100
            )
          )
        );

  const isBusyInMode = battleMode !== 'IDLE_STAGE';
  const hasFreeAttempts = wb.attemptsLeft > 0;
  const canBuyExtra =
    !hasFreeAttempts &&
    wb.extraBought < WORLD_BOSS_EXTRA_DAILY_LIMIT &&
    state.diamonds >= WORLD_BOSS_EXTRA_DIA_COST;
  const extraRemaining = Math.max(0, WORLD_BOSS_EXTRA_DAILY_LIMIT - wb.extraBought);

  const handleEnter = (buyExtra: boolean) => {
    const ok = enterWorldBoss(buyExtra);
    if (ok) haptic.celebrate();
  };

  return (
    <div className="ui-frame ui-frame--danger ui-frame--ornate overflow-hidden space-y-3 p-3">
      {/* 1. Dramatic Boss Banner + Rank Stamp */}
      <div
        className="relative rounded-sm border border-dan-500/70 p-3 overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(7,9,15,0.95) 0%, rgba(126,29,20,0.68) 55%, rgba(7,9,15,0.92) 100%), url('${bgUrl}')`,
        }}
      >
        <div className="relative flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-dan-500/90 text-tx-hi text-badge font-extrabold">
              <SkullBossIcon size={13} />
              <span>60초 누적딜 보스</span>
            </div>
            <h3 className="font-display text-h2 text-tx-hi leading-tight truncate">
              거대 언론 카르텔 메카
            </h3>
            <p className="text-cap text-gold-200/90 truncate">
              &ldquo;단독! 속보! 충격! 경악!&rdquo;
            </p>
          </div>

          {/* Rank Stamp Seal (C ~ SSS) */}
          <div className="shrink-0 flex flex-col items-center gap-1">
            {bestGradeVisual.isPrism ? (
              <div
                data-rarity="TRANSCENDENT"
                className="rarity-frame w-14 h-14 rounded-full flex flex-col items-center justify-center shadow-[0_0_16px_rgba(255,243,176,0.45)]"
              >
                <span className="font-display text-h2 num-gold leading-none">{bestGrade}</span>
                <span className="num text-badge text-gold-100 leading-none mt-0.5">
                  T{wb.bestTier}
                </span>
              </div>
            ) : (
              <div
                style={{
                  borderColor: bestGradeVisual.color,
                  color: bestGradeVisual.color,
                  backgroundColor: `${bestGradeVisual.color}1e`,
                  boxShadow: `inset 0 0 12px ${bestGradeVisual.color}33`,
                }}
                className="w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center"
              >
                <span className="font-display text-h2 leading-none">{bestGrade}</span>
                <span className="num text-badge text-tx-md leading-none mt-0.5">
                  {wb.bestTier > 0 ? `T${wb.bestTier}` : '미기록'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Best Damage + Next Tier Milestone Bar */}
      <div className="ui-slot p-2.5 space-y-2">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-badge text-tx-lo">최고 누적 피해</div>
            <div className="num num-gold text-h2 leading-tight">
              {wb.bestDamage > 0 ? formatNum(wb.bestDamage) : '0'}
            </div>
          </div>
          {wb.lastDamage > 0 && (
            <div className="text-right">
              <div className="text-badge text-tx-lo">직전 기록</div>
              <div className="num text-label text-tx-md leading-tight">
                {formatNum(wb.lastDamage)}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-badge">
            <span className="text-tx-md">
              {nextThreshold !== null
                ? `다음 티어 T${wb.bestTier + 1} (${nextGrade})`
                : '최고 티어 달성 (T25 · SSS)'}
            </span>
            <span className="num text-gold-200">
              {nextThreshold !== null ? formatNum(nextThreshold) : 'MAX'}
            </span>
          </div>
          <div className="ui-bar h-2">
            <div
              className="ui-bar__fill bg-gradient-to-r from-dan-500 via-gold-400 to-gold-200"
              style={{ width: `${milestonePct}%` }}
            />
          </div>
        </div>

        {/* Reward Preview Strip */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-ink-800">
          <span className="text-badge text-tx-lo">
            T{Math.max(1, wb.bestTier)} 기준 보상
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {previewReward.rewards.dice ? (
              <span className="inline-flex items-center gap-0.5 text-badge text-gold-100 num">
                <DiceIcon size={12} />+{previewReward.rewards.dice}
              </span>
            ) : null}
            {previewReward.rewards.dia ? (
              <span className="inline-flex items-center gap-0.5 text-badge text-cur-dia num">
                <DiaIcon size={12} />
                {formatNum(previewReward.rewards.dia)}
              </span>
            ) : null}
            {previewReward.rewards.gold ? (
              <span className="inline-flex items-center gap-0.5 text-badge text-gold-300 num">
                <CoinIcon size={12} />
                {formatNum(previewReward.rewards.gold)}
              </span>
            ) : null}
            {previewReward.rewards.ingredients?.hanwoo ? (
              <span className="inline-flex items-center gap-0.5 text-badge text-gold-200 num">
                <HanwooIcon size={12} />+{previewReward.rewards.ingredients.hanwoo}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* 3. 4-Phase Strategy Guide Strip */}
      <div className="space-y-1.5">
        <div className="text-cap font-bold text-gold-200">4단계 공략 타임라인</div>
        <div className="grid grid-cols-2 gap-1.5">
          {WORLD_BOSS_PHASES.map((p) => {
            const accent = PHASE_ACCENT[p.phase];
            return (
              <div
                key={p.phase}
                className={`rounded-sm bg-ink-950/90 border px-2 py-2 space-y-1 ${accent.border}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`px-1.5 py-0.5 rounded-xs text-badge num leading-none ${accent.badge}`}>
                    {p.startSec}~{p.endSec}s
                  </span>
                  <span className="text-cap font-bold text-tx-hi truncate">{p.name}</span>
                </div>
                <div className="text-badge text-tx-lo leading-snug">{accent.note}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Attempts Counter + Challenge CTA */}
      <div className="space-y-2 pt-0.5">
        <div className="flex items-center justify-between text-cap px-0.5">
          <span className="text-tx-md">
            무료 도전{' '}
            <span className="num text-gold-200">
              {wb.attemptsLeft} / {WORLD_BOSS_DAILY_ATTEMPTS}
            </span>
          </span>
          <span className="text-tx-lo">
            추가 도전 잔여{' '}
            <span className="num text-cur-dia">
              {extraRemaining} / {WORLD_BOSS_EXTRA_DAILY_LIMIT}
            </span>
          </span>
        </div>

        {hasFreeAttempts ? (
          <Button
            variant="gold"
            size="lg"
            fullWidth
            disabled={isBusyInMode}
            onClick={() => handleEnter(false)}
            leftIcon={<SkullBossIcon size={20} />}
          >
            {isBusyInMode ? '전투 진행 중' : '60초 월드보스 도전'}
          </Button>
        ) : extraRemaining > 0 ? (
          <Button
            variant="gold"
            size="lg"
            fullWidth
            disabled={isBusyInMode || !canBuyExtra}
            onClick={() => handleEnter(true)}
            leftIcon={<DiaIcon size={18} />}
          >
            {isBusyInMode ? (
              '전투 진행 중'
            ) : (
              <>
                추가 도전 · <span className="num">{formatNum(WORLD_BOSS_EXTRA_DIA_COST)}</span>
              </>
            )}
          </Button>
        ) : (
          <Button variant="ink" size="lg" fullWidth disabled>
            오늘 도전 횟수 소진 · 자정 초기화
          </Button>
        )}
      </div>
    </div>
  );
};
