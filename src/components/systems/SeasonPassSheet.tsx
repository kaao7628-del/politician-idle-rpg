import React, { useMemo } from 'react';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import {
  countClaimableSeasonPassRewards,
  getCurrentSeasonKey,
  getSeasonPassTier,
  normalizeSeasonPass,
  SEASON_PASS_GOLDEN_PRICE_WON,
  SEASON_PASS_MAX_TIER,
  SEASON_PASS_TIERS,
  SEASON_XP_PER_TIER,
} from '../../systems/seasonPass';
import { BottomSheet, Button, CheckIcon, CrownIcon, LockIcon, SparkleIcon } from '../../ui';
import { sound } from '../../utils/sound';

export interface SeasonPassSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * 30-Day Monthly Parliamentary Season Pass (국회 정기회 시즌 패스, v1.7.0).
 * Gives players & friend groups a clear 30-day monthly progression goal (Tier 1~30)
 * with Free Track + Virtual Cash (₩99,000) Golden Plenary Track!
 */
export const SeasonPassSheet: React.FC<SeasonPassSheetProps> = ({ open, onClose }) => {
  const { state, unlockGoldenSeasonPass, claimSeasonPassTier, claimAllSeasonPass } = useGame();

  const seasonInfo = useMemo(() => getCurrentSeasonKey(), []);
  const pass = useMemo(() => normalizeSeasonPass(state.seasonPass), [state.seasonPass]);
  const curTier = getSeasonPassTier(pass.xp);
  const xpIntoTier = curTier >= SEASON_PASS_MAX_TIER ? SEASON_XP_PER_TIER : pass.xp % SEASON_XP_PER_TIER;
  const xpPct = Math.min(100, Math.round((xpIntoTier / SEASON_XP_PER_TIER) * 100));
  const claimableCount = countClaimableSeasonPassRewards(pass);
  const canAffordGolden = (state.cashWon || 0) >= SEASON_PASS_GOLDEN_PRICE_WON;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      id="season-pass-sheet"
      title={seasonInfo.seasonTitle}
      subtitle={`남은 기간 ${seasonInfo.daysLeft}일 · 매월 1일 신규 시즌 리셋`}
      tone="gold"
      height="tall"
      footer={
        <div className="grid grid-cols-2 gap-2">
          {!pass.goldenUnlocked ? (
            <Button
              variant={canAffordGolden ? 'gold' : 'ink'}
              fullWidth
              hapticTap
              disabled={!canAffordGolden}
              onClick={() => {
                sound.playClick();
                unlockGoldenSeasonPass();
              }}
              leftIcon={<CrownIcon size={15} />}
            >
              골든 해금 ₩{(SEASON_PASS_GOLDEN_PRICE_WON / 1000).toFixed(0)}K
            </Button>
          ) : (
            <div className="ui-slot flex items-center justify-center gap-1.5 text-cap font-extrabold text-gold-200 border border-gold-400/70">
              <CrownIcon size={14} />
              <span>골든 본회의 활성</span>
            </div>
          )}

          <Button
            variant={claimableCount > 0 ? 'patina' : 'ink'}
            fullWidth
            hapticTap
            disabled={claimableCount <= 0}
            onClick={() => claimAllSeasonPass()}
          >
            {claimableCount > 0 ? `보상 일괄 수령 (${claimableCount})` : '수령 완료'}
          </Button>
        </div>
      }
    >
      <div className="space-y-2.5">
        {/* Progress Header Card */}
        <div className="ui-frame ui-frame--ornate p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <SparkleIcon size={16} />
              <span className="font-display text-title text-gold-100">
                현재 {curTier} / {SEASON_PASS_MAX_TIER} 티어
              </span>
            </div>
            <span className="text-badge num text-tx-md">
              의정 XP {xpIntoTier} / {SEASON_XP_PER_TIER}
            </span>
          </div>
          <div className="ui-bar h-2">
            <div
              className="ui-bar__fill bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200"
              style={{ width: `${xpPct}%` }}
            />
          </div>
          <p className="text-[11px] text-tx-lo leading-snug">
            스테이지 돌파 · 소환 · 광장 수확 · 친구 정당 협동으로 매일 XP를 모아 30일 완주 보상(초월·신화 확정)을 노려보세요!
          </p>
        </div>

        {/* 30-Tier Track List */}
        <div className="space-y-1.5">
          {SEASON_PASS_TIERS.map((def) => {
            const unlocked = curTier >= def.tier;
            const freeClaimed = pass.claimedFree.includes(def.tier);
            const goldenClaimed = pass.claimedGolden.includes(def.tier);
            const canClaimFree = unlocked && !freeClaimed;
            const canClaimGolden = unlocked && pass.goldenUnlocked && !goldenClaimed;

            return (
              <div
                key={def.tier}
                className={`ui-frame p-2 ${
                  def.isMilestone
                    ? 'border-gold-400/80 bg-gradient-to-r from-gold-950/60 via-ink-900 to-ink-950'
                    : unlocked
                      ? 'border-gold-700/55'
                      : 'border-ink-800 opacity-75'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-xs grid place-items-center shrink-0 border font-display text-label num ${
                      unlocked
                        ? 'bg-gold-500/25 border-gold-400 text-gold-100'
                        : 'bg-ink-950 border-ink-700 text-tx-lo'
                    }`}
                  >
                    {def.tier}
                  </div>

                  <div className="flex-1 min-w-0 grid grid-cols-2 gap-1.5">
                    {/* Free Track Cell */}
                    <button
                      type="button"
                      disabled={!canClaimFree}
                      onClick={() => {
                        haptic.tap();
                        claimSeasonPassTier(def.tier, 'FREE');
                      }}
                      className={`text-left rounded-xs border px-2 py-1 min-h-[42px] flex flex-col justify-between transition-colors ${
                        freeClaimed
                          ? 'bg-patina-950/60 border-patina-600/50 text-patina-200'
                          : canClaimFree
                            ? 'bg-gold-500/20 border-gold-300 text-gold-100 active:scale-[0.98]'
                            : 'bg-ink-950/80 border-ink-700 text-tx-md'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                        <span className="text-tx-lo">일반</span>
                        {freeClaimed ? (
                          <CheckIcon size={11} />
                        ) : canClaimFree ? (
                          <span className="text-gold-200 font-extrabold">수령!</span>
                        ) : null}
                      </div>
                      <span className="text-[10.5px] font-extrabold leading-tight line-clamp-2">
                        {def.freeLabel}
                      </span>
                    </button>

                    {/* Golden Plenary Track Cell */}
                    <button
                      type="button"
                      disabled={!canClaimGolden}
                      onClick={() => {
                        haptic.tap();
                        claimSeasonPassTier(def.tier, 'GOLDEN');
                      }}
                      className={`text-left rounded-xs border px-2 py-1 min-h-[42px] flex flex-col justify-between transition-colors ${
                        goldenClaimed
                          ? 'bg-patina-950/60 border-patina-600/50 text-patina-200'
                          : canClaimGolden
                            ? 'bg-amber-500/25 border-gold-300 text-gold-100 active:scale-[0.98]'
                            : 'bg-ink-950/80 border-gold-800/45 text-tx-md'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                        <span className="text-gold-300 inline-flex items-center gap-0.5">
                          <CrownIcon size={10} /> 골든
                        </span>
                        {goldenClaimed ? (
                          <CheckIcon size={11} />
                        ) : !pass.goldenUnlocked ? (
                          <LockIcon size={10} />
                        ) : canClaimGolden ? (
                          <span className="text-gold-200 font-extrabold">수령!</span>
                        ) : null}
                      </div>
                      <span className="text-[10.5px] font-extrabold leading-tight line-clamp-2">
                        {def.goldenLabel}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
};
