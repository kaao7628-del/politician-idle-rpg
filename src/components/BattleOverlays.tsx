import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { useBattleHud, useGame } from '../state/gameStore';
import { RARITY_META } from '../types/game';
import {
  ApprovalExp,
  Button,
  ClockIcon,
  FlameIcon,
  GavelIcon,
  GiftIcon,
  GoldCoin,
  Overlay,
  SkullBossIcon,
  SparkleIcon,
  TitlePlate,
  TruckIcon,
} from '../ui';
import { formatDuration, formatNum } from '../utils/format';
import { HeroAvatar } from './HeroAvatar';

/**
 * In-Arena Battle Overlays rendered strictly inside the battle section (§1.5.1, U5).
 * Positioned dynamically from `--hud-h` so nothing ever collides with TopHud or SideRail.
 */
export const BattleOverlays: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { hud, bossWarning, cutIn } = useBattleHud();
  const feverOn = hud.feverActiveSec > 0;

  const warningHeader = (() => {
    switch (bossWarning?.mode) {
      case 'PVP_ARENA':
        return '원내대표 10v10 결투장';
      case 'TOWER':
        return '본회의장 무한의 탑';
      case 'WORLD_BOSS':
        return '월드보스 카르텔 경보';
      default:
        return '긴급 국정감사 경보';
    }
  })();

  return (
    <>
      {/* 1. Golden Screen Border Aura during FEVER */}
      {feverOn && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none animate-fever-border"
        />
      )}

      {/* 2. Live Combo Counter (dedicated right lane, clear of SideRailRight & Cut-In) */}
      {hud.comboCount >= 3 && (
        <div
          style={{
            top: compact
              ? 'calc(var(--hud-h, 88px) + 39px)'
              : 'calc(var(--hud-h, 88px) + 6px)',
          }}
          className={`absolute z-20 pointer-events-none text-right ${
            compact ? 'right-2' : 'right-[54px]'
          }`}
        >
          <div className="flex items-baseline justify-end gap-1">
            <span className="num num-gold num-outline text-[22px] leading-none">
              {hud.comboCount}
            </span>
            <span className="font-display text-cap text-gold-200 num-outline">연타</span>
          </div>
          {feverOn && (
            <div className="mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-dan-700/90 border border-gold-300/80 text-badge num text-gold-100">
              <FlameIcon size={11} />
              <span>FEVER {hud.feverActiveSec.toFixed(1)}s</span>
            </div>
          )}
        </div>
      )}

      {/* 3. Protest Truck Bonus Banner */}
      {hud.truckActive && (
        <div
          style={{
            top: compact
              ? 'calc(var(--hud-h, 88px) + 39px)'
              : 'calc(var(--hud-h, 88px) + 46px)',
          }}
          className="absolute left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[240px]"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-dan-700/95 border border-gold-300 text-paper-100 text-badge shadow-frame whitespace-nowrap">
            <TruckIcon size={15} />
            <span>시위 트럭 출현 · 화면 연타</span>
            <GavelIcon size={13} />
          </div>
        </div>
      )}

      {/* 4. Boss / Mode Warning Siren Banner (Milestone Politician Bosses show live variant portrait & zero-truncation text!) */}
      {bossWarning && (
        <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center animate-siren">
          <div className="w-full bg-gradient-to-r from-ink-950/95 via-dan-700/95 to-ink-950/95 border-y-2 border-gold-400 py-2.5 px-3 shadow-2xl">
            <div className="max-w-[388px] mx-auto flex items-center justify-center gap-2.5">
              {bossWarning.bossHeroId && (
                <div className="w-14 h-14 shrink-0 rounded-sm border-2 border-gold-300 bg-ink-950/90 overflow-hidden shadow-lg">
                  <HeroAvatar
                    heroId={bossWarning.bossHeroId}
                    variant={bossWarning.bossVariant}
                    loading="eager"
                    className="w-14 h-14 scale-110"
                  />
                </div>
              )}
              <div className={bossWarning.bossHeroId ? 'text-left min-w-0 flex-1' : 'text-center'}>
                <div className="inline-flex items-center justify-center gap-1.5 text-gold-200 text-cap font-extrabold tracking-wide mb-0.5">
                  {bossWarning.mode === 'PVP_ARENA' ? (
                    <GavelIcon size={15} />
                  ) : (
                    <SkullBossIcon size={15} />
                  )}
                  <span>{bossWarning.bossHeroId ? '거물 정치인 보스 강림' : warningHeader}</span>
                  {bossWarning.mode === 'PVP_ARENA' ? (
                    <GavelIcon size={15} />
                  ) : (
                    <SkullBossIcon size={15} />
                  )}
                </div>
                <div className="font-display text-[15.5px] leading-snug text-paper-100 drop-shadow whitespace-normal break-keep">
                  {bossWarning.warningText}
                </div>
                <div className="text-[11.5px] font-extrabold text-gold-200 mt-0.5 leading-snug whitespace-normal break-keep">
                  {bossWarning.bossName}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Dramatic Manga Speed-Line Ultimate Cut-In Strip (strictly clear of HUD, Combo & SideRails) */}
      {cutIn && (
        <div
          style={
            compact
              ? { bottom: '86px' }
              : { top: 'calc(var(--hud-h, 88px) + 52px)' }
          }
          className={`absolute z-30 pointer-events-none flex justify-center ${
            compact ? 'left-2 right-2' : 'left-[54px] right-[54px]'
          }`}
        >
          <div
            className={`animate-cutin relative overflow-hidden w-full max-w-[296px] min-h-[54px] rounded-sm border-2 flex items-center gap-2.5 px-2.5 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.85)] ${
              cutIn.rarity === 'TRANSCENDENT'
                ? 'bg-gradient-to-r from-[#2c1f05]/95 via-ink-950/95 to-[#3b1512]/95 border-gold-300'
                : cutIn.rarity === 'MYTHIC'
                  ? 'bg-gradient-to-r from-[#310d17]/95 via-ink-950/95 to-[#291708]/95 border-rose-400'
                  : 'bg-gradient-to-r from-[#261a08]/95 via-ink-950/95 to-[#141c2c]/95 border-gold-400/90'
            }`}
          >
            {/* Diagonal Comic Speed-Line Accent Stripe */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-22deg, rgba(253,224,71,0.55) 0 2px, transparent 2px 10px)',
              }}
            />

            <div
              data-rarity={cutIn.rarity}
              className="relative z-10 rarity-frame w-11 h-11 rounded-xs shrink-0 overflow-hidden shadow-lg -my-1"
            >
              <HeroAvatar
                heroId={cutIn.heroId}
                variant={cutIn.variant}
                loading="eager"
                className="w-11 h-11 scale-110"
              />
            </div>

            <div className="relative z-10 min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1 min-w-0">
                <span className="text-[10px] font-extrabold px-1.5 py-[1px] rounded-xs bg-gold-400 text-ink-950 shrink-0 uppercase tracking-tight">
                  {RARITY_META[cutIn.rarity].label} 궁극기
                </span>
                <span className="font-display text-[12.5px] font-extrabold text-gold-100 truncate drop-shadow">
                  {cutIn.heroName}
                </span>
              </div>
              <div className="text-[11px] font-extrabold text-amber-200 whitespace-normal break-keep leading-snug mt-0.5">
                〈{cutIn.skillName}〉
              </div>
              <div className="text-[10.5px] font-medium text-paper-100/95 whitespace-normal break-keep leading-snug line-clamp-2">
                “{cutIn.quote}”
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Full-Frame Overlays mounted inside `.game-root`'s 460px frame (§1.5.1, §1.5.10, U16).
 * Handles Toast notifications, System Unlock Banners, and Offline Idle Rewards Modal
 * with strictly frame-contained `absolute` positioning.
 */
export const FrameOverlays: React.FC = () => {
  const {
    toastMessage,
    offlineReward,
    claimOfflineReward,
    unlockBanner,
    dismissUnlockBanner,
  } = useGame();

  return (
    <>
      {/* 1. Frame-Scoped Toast Notification (never spills outside 460px frame) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{ top: 'calc(var(--hud-h, 88px) + 8px)' }}
          className="absolute inset-x-3 z-40 flex justify-center pointer-events-none"
        >
          <div className="ui-frame max-w-[360px] px-3.5 py-2 bg-ink-950/95 border-gold-400/80 text-gold-200 text-body font-bold text-center shadow-2xl animate-modal-pop">
            {toastMessage}
          </div>
        </div>
      )}

      {/* 2. System Milestone Unlock Banner (§2.7) */}
      <Overlay
        open={Boolean(unlockBanner) && !offlineReward}
        onClose={dismissUnlockBanner}
        align="center"
        ariaLabel="신규 콘텐츠 해금"
      >
        {unlockBanner && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="ui-frame ui-frame--ornate ui-frame--patina w-full max-w-[340px] p-5 text-center animate-modal-pop"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-patina-900 border-2 border-patina-400 grid place-items-center mb-2.5 shadow-frame">
              <SparkleIcon size={24} />
            </div>
            <TitlePlate tone="patina" size="md">
              신규 시스템 해금
            </TitlePlate>
            <h3 className="font-display text-h2 text-gold-200 mt-3">
              {unlockBanner.title}
            </h3>
            <p className="text-body text-tx-md mt-1.5 leading-relaxed">
              {unlockBanner.subtitle}
            </p>
            {unlockBanner.rewardText && (
              <div className="ui-slot mt-3 py-2 px-3 inline-flex items-center gap-1.5 border border-gold-600/60">
                <GiftIcon size={15} />
                <span className="text-body font-extrabold text-gold-200">
                  해금 축하 지급: {unlockBanner.rewardText}
                </span>
              </div>
            )}
            <div className="mt-4">
              <Button
                variant="gold"
                fullWidth
                hapticTap
                onClick={() => {
                  haptic.celebrate();
                  dismissUnlockBanner();
                }}
              >
                확인
              </Button>
            </div>
          </div>
        )}
      </Overlay>

      {/* 3. Offline Idle Rewards Modal (contained inside frame via Overlay) */}
      <Overlay
        open={Boolean(offlineReward)}
        onClose={claimOfflineReward}
        closeOnBackdrop={false}
        align="center"
        ariaLabel="오프라인 방치 보상"
      >
        {offlineReward && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="ui-frame ui-frame--ornate w-full max-w-[340px] p-5 text-center animate-modal-pop"
          >
            <div className="w-14 h-14 mx-auto rounded-md bg-gold-900/75 border border-gold-500/80 grid place-items-center mb-3 shadow-frame">
              <GiftIcon size={28} />
            </div>
            <TitlePlate tone="gold" size="md">
              오프라인 국회 정산
            </TitlePlate>
            <p className="text-body text-tx-md mt-2.5 inline-flex items-center justify-center gap-1">
              <ClockIcon size={14} />
              <span>자리 비운 시간</span>
              <strong className="num text-tx-hi">
                {formatDuration(offlineReward.elapsedSec)}
              </strong>
            </p>
            <p className="text-cap text-tx-lo mt-0.5">
              자동 전투 처치 {offlineReward.killsEstimated.toLocaleString('ko-KR')}회
            </p>

            <div className="grid grid-cols-2 gap-2.5 my-4">
              <div className="ui-slot p-3 border border-gold-700/60">
                <div className="text-cap text-tx-lo">획득 세비</div>
                <div className="mt-1 inline-flex items-center justify-center gap-1 num text-title text-gold-200">
                  <GoldCoin size={16} />
                  <span>+{formatNum(offlineReward.goldEarned)}</span>
                </div>
              </div>
              <div className="ui-slot p-3 border border-patina-700/60">
                <div className="text-cap text-tx-lo">획득 지지율</div>
                <div className="mt-1 inline-flex items-center justify-center gap-1 num text-title text-patina-300">
                  <ApprovalExp size={16} />
                  <span>+{formatNum(offlineReward.expEarned)}</span>
                </div>
              </div>
            </div>

            <Button
              variant="gold"
              fullWidth
              hapticTap
              onClick={() => {
                haptic.celebrate();
                claimOfflineReward();
              }}
            >
              전액 수령
            </Button>
          </div>
        )}
      </Overlay>
    </>
  );
};
