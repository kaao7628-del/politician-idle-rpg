import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import { getActiveFtueStep } from '../systems/ftue';
import { ChevronRightIcon, SparkleIcon } from '../ui';
import { sound } from '../utils/sound';

export interface FtueCoachBarProps {
  onNavigate: (target: string) => void;
}

/**
 * First-3-Minute Progressive Disclosure Coach Bar (v1.6.0).
 * Replaces the full GuideQuestBar during Stages 1~4 so new players focus on ONE action at a time,
 * with a non-blocking golden spotlight CTA and an always-accessible "건너뛰기" bypass.
 */
export const FtueCoachBar: React.FC<FtueCoachBarProps> = ({ onNavigate }) => {
  const { state, skipFtue } = useGame();
  const step = getActiveFtueStep(state);

  if (!step) return null;

  const targetRoute = step.targetSubTab
    ? `${step.targetTab}:${step.targetSubTab}`
    : step.targetTab;

  return (
    <div
      role="region"
      aria-label="입문 가이드"
      className="shrink-0 z-20 px-2 py-1.5 bg-gradient-to-r from-[#241b09] via-[#17120c] to-[#241b09] border-y border-gold-400/80 shadow-[0_2px_12px_rgba(233,196,106,0.25)]"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            haptic.tap();
            sound.playClick();
            onNavigate(targetRoute);
          }}
          className="flex-1 min-w-0 flex items-center gap-2 text-left active:scale-[0.99] transition-transform"
        >
          <span className="shrink-0 w-7 h-7 rounded-full bg-gold-500/25 border border-gold-300 grid place-items-center animate-pulse">
            <SparkleIcon size={15} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-[1px] rounded-xs bg-gold-400 text-ink-950 text-[10px] font-extrabold leading-none shrink-0">
                입문 {step.title.split('·')[0].trim()}
              </span>
              <span className="text-[11.5px] font-extrabold text-gold-100 truncate">
                {step.title.split('·')[1]?.trim() || step.title}
              </span>
            </div>
            <p className="text-[11px] text-paper-100/90 truncate mt-0.5">
              {step.instruction}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-1 rounded-xs bg-gold-400 text-ink-950 text-[11px] font-extrabold shadow-sm">
            <span>{step.ctaLabel}</span>
            <ChevronRightIcon size={12} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic.tap();
            skipFtue();
          }}
          aria-label="튜토리얼 건너뛰기"
          className="shrink-0 min-h-[32px] px-2 rounded-xs bg-ink-900/90 border border-ink-600 text-[10.5px] font-bold text-tx-lo hover:text-tx-hi active:scale-95 transition-all whitespace-nowrap"
        >
          건너뛰기
        </button>
      </div>
    </div>
  );
};
