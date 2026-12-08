import React, { useEffect, useRef } from 'react';
import { CHARACTER_MAP } from '../data/characters';
import { DAILY_CASH_STIPEND_WON } from '../data/cashPackages';
import { getCampaignChapterInfo } from '../data/politicianBosses';
import { useBattleHud, useGame } from '../state/gameStore';
import {
  computeWorldBossTier,
  WORLD_BOSS_PHASES,
  worldBossGradeLabel,
} from '../systems/worldBoss';
import { haptic } from '../hooks/useHoldRepeat';
import {
  ApprovalExp,
  Button,
  ClockIcon,
  CrownIcon,
  DiaGem,
  GoldCoin,
  IconButton,
  MenuIcon,
  SkullBossIcon,
  SpeedIcon,
  TitlePlate,
  useOverlay,
} from '../ui';
import { formatNum } from '../utils/format';

export interface TopHudProps {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenShop?: () => void;
}

function formatClock(sec?: number): string {
  const s = Math.max(0, Math.ceil(sec ?? 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export const TopHud: React.FC<TopHudProps> = ({
  onOpenSettings,
  onOpenProfile,
  onOpenShop,
}) => {
  const { state, bonuses, cycleGameSpeed, abandonBattle } = useGame();
  const { hud } = useBattleHud();
  const { openOverlay, closeOverlay } = useOverlay();
  const hudRef = useRef<HTMLDivElement>(null);

  // Measure live HUD height and write --hud-h to parent section & .game-root (§1.1 U5, §1.5.1)
  useEffect(() => {
    const el = hudRef.current;
    if (!el) return;

    const applyHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h <= 0) return;
      const val = `${h}px`;
      el.parentElement?.style.setProperty('--hud-h', val);
      const root = el.closest('.game-root') as HTMLElement | null;
      root?.style.setProperty('--hud-h', val);
    };

    applyHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(applyHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close abandon confirmation automatically if battle finishes or returns to idle
  useEffect(() => {
    if (hud.mode === 'IDLE_STAGE') {
      closeOverlay('confirm-abandon-battle');
    }
  }, [hud.mode, closeOverlay]);

  const handleRequestAbandon = () => {
    haptic.tap();
    openOverlay({
      id: 'confirm-abandon-battle',
      align: 'center',
      ariaLabel: '전투 포기 확인',
      render: ({ close }) => (
        <div
          onClick={(e) => e.stopPropagation()}
          className="ui-frame ui-frame--ornate ui-frame--danger w-full max-w-[310px] p-4 text-center animate-modal-pop"
        >
          <TitlePlate tone="danger" size="md">
            전투 포기
          </TitlePlate>
          <p className="text-body text-tx-md mt-3 leading-relaxed">
            진행 중인 전투를 중단하고 여의도 기본 스테이지로 돌아갑니다.
            <br />
            <span className="text-dan-300 font-bold">
              소모된 입장권·도전 횟수는 반환되지 않습니다.
            </span>
          </p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <Button variant="ink" onClick={close} hapticTap>
              계속 싸우기
            </Button>
            <Button
              variant="red"
              onClick={() => {
                close();
                abandonBattle();
              }}
              hapticTap
            >
              포기하기
            </Button>
          </div>
        </div>
      ),
    });
  };

  const isSpecialMode = hud.mode !== 'IDLE_STAGE';
  const isWorldBoss = hud.mode === 'WORLD_BOSS';

  const wbPhaseIdx = (hud.wbPhase ?? 0) as 0 | 1 | 2 | 3;
  const wbPhaseInfo = WORLD_BOSS_PHASES[wbPhaseIdx] ?? WORLD_BOSS_PHASES[0];
  const wbDamage = Math.max(0, Math.floor(hud.wbDamage ?? 0));
  const wbTier = computeWorldBossTier(wbDamage);
  const wbGrade = worldBossGradeLabel(wbTier);

  const chapterBiomes = ['윤중로', '정론관', '대토론장', '광화문', '청와대'];
  const biomeLabel =
    chapterBiomes[Math.floor(Math.max(0, state.stage - 1) / 5) % chapterBiomes.length];
  const chapterInfo = getCampaignChapterInfo(state.stage);
  const nextBossName =
    CHARACTER_MAP[chapterInfo.boss.heroId]?.name || chapterInfo.boss.bossTitle;

  const modeLabel = (() => {
    switch (hud.mode) {
      case 'IDLE_STAGE':
        return `${biomeLabel} · 스테이지 ${state.stage}`;
      case 'DUNGEON_GOLD':
        return '세비 금고';
      case 'DUNGEON_EXP':
        return '유세전';
      case 'DUNGEON_RAID':
        return '국정감사';
      case 'TOWER':
        return `본회의장 ${hud.stageNumber || state.towerFloor}층`;
      case 'PVP_ARENA':
        return `결투장 · vs ${hud.rivalName || '라이벌'}`;
      case 'WORLD_BOSS':
        return `월드보스 · ${wbPhaseInfo.name}`;
    }
  })();

  const plateTone = isWorldBoss || hud.isBossActive
    ? 'danger'
    : hud.mode === 'PVP_ARENA'
      ? 'patina'
      : 'gold';

  const totalSegments = Math.max(1, Math.min(15, hud.waveRequired || 8));
  const filledSegments =
    hud.waveRequired > 0
      ? Math.min(
          totalSegments,
          Math.floor((hud.waveKills / hud.waveRequired) * totalSegments)
        )
      : 0;

  const bossHpPct = Math.max(0, Math.min(100, hud.bossHpPct ?? 100));
  const nickInitial = (state.nickname.trim().charAt(0) || '초').toUpperCase();

  return (
    <header
      ref={hudRef}
      style={{ paddingTop: 'calc(var(--safe-t) + 4px)' }}
      className="absolute top-0 inset-x-0 z-20 px-2 pb-1.5 bg-gradient-to-b from-[#07090f]/95 via-[#07090f]/75 to-transparent pointer-events-auto"
    >
        {/* Row 1: Profile/CP + Fixed-Width Currencies + Speed + Menu */}
        <div className="flex items-center justify-between gap-1 min-h-[44px]">
          {/* Profile & Combat Power Chip */}
          <button
            type="button"
            onClick={() => {
              haptic.tap();
              onOpenProfile();
            }}
            aria-label="프로필 및 칭호"
            className="flex items-center gap-1 min-[390px]:gap-1.5 min-h-tap min-w-0 pr-0.5 rounded-sm text-left active:translate-y-[1px] transition-transform"
          >
            <div className="relative w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 rounded-full shrink-0 grid place-items-center bg-gradient-to-b from-gold-500/35 to-ink-900 border border-gold-400/80 shadow-frame">
              <span className="font-extrabold text-[12px] min-[390px]:text-[13px] text-gold-200 leading-none">
                {nickInitial}
              </span>
              {state.equippedTitle && (
                <span className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-ink-950 border border-gold-400 grid place-items-center">
                  <CrownIcon size={10} />
                </span>
              )}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-badge text-tx-lo truncate max-w-[66px] min-[390px]:max-w-[84px]">
                {state.equippedTitle ? state.equippedTitle : '전투력'}
              </div>
              <div className="num num-gold text-[13.5px] min-[390px]:text-[15px] leading-none whitespace-nowrap">
                {formatNum(bonuses.combatPower)}
              </div>
            </div>
          </button>

          {/* 2x2 Compact Currency Cluster: 세비 · 지지율 · 특활비 · 후원금(₩) */}
          <div className="grid grid-cols-2 gap-1 shrink-0">
            <div
              className="ui-slot w-[72px] min-[390px]:w-[82px] h-[22px] px-1 min-[390px]:px-1.5 flex items-center gap-0.5 min-[390px]:gap-1 border border-gold-700/60"
              title="보유 세비 (스탯 강화)"
            >
              <GoldCoin size={11} />
              <span className="num text-[10.5px] min-[390px]:text-[11px] text-gold-200 truncate flex-1 text-right">
                {formatNum(state.gold)}
              </span>
            </div>
            <div
              className="ui-slot w-[72px] min-[390px]:w-[82px] h-[22px] px-1 min-[390px]:px-1.5 flex items-center gap-0.5 min-[390px]:gap-1 border border-patina-700/60"
              title="보유 지지율 (영웅 레벨업)"
            >
              <ApprovalExp size={11} />
              <span className="num text-[10.5px] min-[390px]:text-[11px] text-patina-200 truncate flex-1 text-right">
                {formatNum(state.exp)}
              </span>
            </div>
            <div
              className="ui-slot w-[72px] min-[390px]:w-[82px] h-[22px] px-1 min-[390px]:px-1.5 flex items-center gap-0.5 min-[390px]:gap-1 border border-sky-700/60"
              title="보유 특활비 (소환)"
            >
              <DiaGem size={11} />
              <span className="num text-[10.5px] min-[390px]:text-[11px] text-cur-dia truncate flex-1 text-right">
                {formatNum(state.diamonds)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onOpenShop) {
                  haptic.tap();
                  onOpenShop();
                }
              }}
              className="ui-slot w-[72px] min-[390px]:w-[82px] h-[22px] px-1 min-[390px]:px-1.5 flex items-center gap-0.5 border border-amber-500/70 active:scale-95 transition-transform"
              title={`정치 후원금 캐시 (매일 +₩${DAILY_CASH_STIPEND_WON.toLocaleString()} 지급 · 패키지 상점)`}
            >
              <span className="text-[10px] font-extrabold text-gold-300 leading-none shrink-0">
                ₩
              </span>
              <span className="num text-[10.5px] min-[390px]:text-[11px] text-gold-100 truncate flex-1 text-right">
                {formatNum(state.cashWon || 0)}
              </span>
            </button>
          </div>

          {/* Right Controls: Speed + Menu (both 44px touch targets) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                cycleGameSpeed();
              }}
              aria-label={`전투 배속 ${state.gameSpeed}배`}
              className="w-11 h-11 grid place-items-center -mr-1"
            >
              <span
                className={`h-[34px] min-w-[38px] px-1.5 rounded-full inline-flex items-center justify-center gap-0.5 border text-badge num transition-colors ${
                  state.gameSpeed >= 3
                    ? 'bg-gold-900/90 border-gold-300 text-gold-100'
                    : state.gameSpeed === 2
                      ? 'bg-patina-900/90 border-patina-400 text-patina-200'
                      : 'bg-ink-900/95 border-gold-700/80 text-gold-200'
                }`}
              >
                <SpeedIcon size={11} />
                <span>{state.gameSpeed}x</span>
              </span>
            </button>

            <IconButton
              icon={<MenuIcon size={17} />}
              ariaLabel="메뉴 및 설정"
              onClick={onOpenSettings}
            />
          </div>
        </div>

        {/* Row 2: Mode/Stage Ribbon + Abandon Button in Special Modes */}
        <div className="relative flex items-center justify-center min-h-[28px] mt-0.5">
          <TitlePlate tone={plateTone} size="sm" className="max-w-[74%]">
            {isWorldBoss && <SkullBossIcon size={13} />}
            <span className="truncate">{modeLabel}</span>
            {isWorldBoss && hud.timerSec !== undefined && (
              <span className="num text-gold-100 ml-1">{formatClock(hud.timerSec)}</span>
            )}
          </TitlePlate>

          {isSpecialMode && (
            <button
              type="button"
              onClick={handleRequestAbandon}
              aria-label="전투 포기"
              className="absolute right-0 top-1/2 -translate-y-1/2 min-w-tap min-h-tap flex items-center justify-end"
            >
              <span className="px-2 py-1 rounded-xs bg-dan-700/85 border border-dan-400/70 text-badge text-paper-100 shadow-frame">
                포기
              </span>
            </button>
          )}
        </div>

        {/* Campaign Chapter Horizon + Next Politician Boss Countdown (v1.1.0) */}
        {!isSpecialMode && (
          <div className="mt-0.5 flex items-center justify-center">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-ink-950/85 border border-gold-700/45 text-[10.5px] leading-tight max-w-full">
              <span className="font-extrabold text-gold-300 shrink-0">
                Ch.{chapterInfo.chapterNum} {chapterInfo.chapterName}
              </span>
              <span className="text-ink-500">·</span>
              <span className="text-tx-md truncate">
                {chapterInfo.nextBossStage}층 [{nextBossName}]{' '}
                <span
                  className={
                    chapterInfo.stagesLeft === 0
                      ? 'font-extrabold text-dan-300'
                      : chapterInfo.recruitsOnClear
                        ? 'font-bold text-patina-300'
                        : 'font-bold text-gold-200'
                  }
                >
                  {chapterInfo.stagesLeft === 0
                    ? chapterInfo.recruitsOnClear
                      ? '영입 보스전!'
                      : '보스전!'
                    : chapterInfo.recruitsOnClear
                      ? `영입 D-${chapterInfo.stagesLeft}`
                      : `D-${chapterInfo.stagesLeft}`}
                </span>
              </span>
            </div>
          </div>
        )}

        {/* Row 3: Mode-Specific Progress (World Boss 4-Phase | Boss HP | 8-Segment Wave) */}
        <div className="mt-1.5">
          {isWorldBoss ? (
            <div className="ui-frame ui-frame--danger px-2.5 py-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-badge text-tx-lo shrink-0">누적 피해</span>
                  <span className="num num-gold num-outline text-[20px] leading-none truncate">
                    {formatNum(wbDamage)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs border text-badge num ${
                      wbTier >= 14
                        ? 'bg-gold-900/90 border-gold-300 text-gold-100'
                        : wbTier >= 7
                          ? 'bg-patina-900/90 border-patina-400 text-patina-200'
                          : 'bg-ink-950 border-ink-600 text-tx-md'
                    }`}
                  >
                    등급 {wbGrade}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-badge num text-dan-300">
                    <ClockIcon size={12} />
                    {formatClock(hud.timerSec)}
                  </span>
                </div>
              </div>

              {/* 4-Phase Indicator Bar (§2.5.4) */}
              <div className="grid grid-cols-4 gap-1 mt-1.5">
                {WORLD_BOSS_PHASES.map((p) => {
                  const active = wbPhaseIdx === p.phase;
                  const passed = wbPhaseIdx > p.phase;
                  const barTone =
                    p.phase === 2
                      ? active
                        ? 'bg-rr-rare border-paper-100 text-ink-950'
                        : passed
                          ? 'bg-rr-rare/45 border-rr-rare/50 text-tx-md'
                          : 'bg-ink-950 border-ink-700 text-tx-lo'
                      : p.phase === 3
                        ? active
                          ? 'bg-dan-500 border-gold-300 text-paper-100'
                          : 'bg-ink-950 border-ink-700 text-tx-lo'
                        : active
                          ? 'bg-gold-400 border-gold-100 text-ink-950'
                          : passed
                            ? 'bg-patina-600/60 border-patina-500/50 text-patina-200'
                            : 'bg-ink-950 border-ink-700 text-tx-lo';

                  return (
                    <div
                      key={p.phase}
                      className={`h-4 rounded-xs border flex items-center justify-center px-1 text-badge truncate transition-colors ${barTone}`}
                    >
                      {p.phase === 0
                        ? '1·찌라시'
                        : p.phase === 1
                          ? '2·미사일'
                          : p.phase === 2
                            ? '3·방어막'
                            : '4·폭주'}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : hud.isBossActive ? (
            <div className="ui-frame ui-frame--danger px-2.5 py-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-cap font-bold text-gold-200 truncate">
                  {hud.bossName || '보스전'}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {hud.mode === 'PVP_ARENA' && (
                    <span className="text-badge num text-patina-300">
                      아군 {hud.allyAlive ?? 0} : 적 {hud.enemyAlive ?? 0}
                    </span>
                  )}
                  {hud.timerSec !== undefined && (
                    <span className="inline-flex items-center gap-0.5 text-badge num text-dan-300">
                      <ClockIcon size={12} />
                      {Math.max(0, Math.ceil(hud.timerSec))}초
                    </span>
                  )}
                </div>
              </div>
              <div className="ui-bar h-2">
                <div className="ui-bar__trail" style={{ width: `${bossHpPct}%` }} />
                <div
                  className="ui-bar__fill bg-gradient-to-r from-dan-700 via-dan-500 to-dan-400"
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>
              {hud.bossBreakCharging ? (
                <div className="mt-1 px-1.5 py-1 rounded-xs bg-gradient-to-r from-dan-900/95 via-[#3d170c]/95 to-dan-900/95 border border-gold-300/85">
                  <div className="flex items-center justify-between gap-1 text-[10.5px] font-extrabold text-gold-200 leading-tight">
                    <span className="truncate">
                      ⚠️ {hud.bossBreakCharging.skillName} · 반박 {hud.bossBreakCharging.progressPct}%
                    </span>
                    <span className="num text-dan-200 shrink-0">
                      {hud.bossBreakCharging.secLeft.toFixed(1)}s · 탭/스킬!
                    </span>
                  </div>
                  <div className="mt-0.5 h-1.5 w-full rounded-full bg-ink-950 overflow-hidden border border-gold-500/40">
                    <div
                      className="h-full bg-gradient-to-r from-gold-400 via-amber-300 to-paper-100 transition-all duration-100"
                      style={{ width: `${Math.min(100, Math.max(0, hud.bossBreakCharging.progressPct))}%` }}
                    />
                  </div>
                </div>
              ) : hud.bossBrokenSec && hud.bossBrokenSec > 0 ? (
                <div className="mt-1 px-2 py-0.5 rounded-xs bg-gold-500/90 border border-gold-200 text-[10.5px] font-extrabold text-ink-950 text-center">
                  💥 대국민 반박 BREAK! 받는 피해 ×2배 ({hud.bossBrokenSec.toFixed(1)}s)
                </div>
              ) : null}
              {hud.dungeonGimmickText && (
                <div className="mt-1 text-badge text-gold-200 font-bold text-center truncate">
                  {hud.dungeonGimmickText}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-1">
              <div
                className="flex-1 grid gap-[3px]"
                style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
                aria-label={`웨이브 진행 ${hud.waveKills}/${hud.waveRequired}`}
              >
                {Array.from({ length: totalSegments }).map((_, idx) => {
                  const filled = idx < filledSegments;
                  return (
                    <div
                      key={idx}
                      className={`h-2 rounded-[2px] transition-colors duration-200 ${
                        filled
                          ? 'bg-gradient-to-b from-patina-300 to-patina-500 border border-patina-200/50 shadow-[0_0_6px_rgba(63,160,138,0.45)]'
                          : 'ui-slot border border-ink-700/70'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-badge num text-tx-md shrink-0">
                {hud.waveKills}/{hud.waveRequired}
              </span>
            </div>
          )}
        </div>
      </header>
  );
};
