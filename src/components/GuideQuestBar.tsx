import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { GUIDE_QUESTS, useGame } from '../state/gameStore';
import { CheckIcon, ChevronRightIcon, DiaGem, PollDice } from '../ui';
import { formatNum } from '../utils/format';

export interface GuideQuestBarProps {
  onNavigate: (target: string) => void;
}

const QUEST_NAV_TARGETS: string[] = [
  'GROW:upgrade',        // 0: 언변력 Lv.10
  'SUMMON',              // 1: 정치인 소환 30회
  'DECK',                // 2: 출전 덱 8명
  'BATTLE',              // 3: 스테이지 3 돌파
  'SUMMON',              // 4: 긴급 추경 1회
  'SUMMON',              // 5: 소환 Lv.6
  'SUMMON',              // 6: 소환 Lv.8
  'ADVENTURE:dungeon',   // 7: 무한의 탑 5층
  'BATTLE',              // 8: 스테이지 15 돌파
  'HEROES',              // 9: 잠재력 리롤 1회
  'GROW:trait',          // 10: 당헌 특성 1포인트
  'SHEET:dish',          // 11: 여의도 회식 1회
  'ADVENTURE:worldboss', // 12: 월드보스 1회
];

/**
 * Compact clickable Guide Quest bar sitting directly between Battle Arena and Tabs (§1.5.1, §2.7).
 * Enforces >=44px touch height while remaining sleek (single-line lacquer bar).
 */
export const GuideQuestBar: React.FC<GuideQuestBarProps> = ({ onNavigate }) => {
  const { state, claimGuideQuest } = useGame();
  const quest = GUIDE_QUESTS[state.questStep];
  if (!quest) return null;

  const current = quest.progress(state);
  const done = current >= quest.target;
  const pct = Math.min(100, Math.round((current / Math.max(1, quest.target)) * 100));

  const handleClick = () => {
    if (done) {
      haptic.celebrate();
      claimGuideQuest();
    } else {
      haptic.tap();
      const target = QUEST_NAV_TARGETS[state.questStep] || 'GROW';
      onNavigate(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={
        done
          ? `가이드 ${state.questStep + 1} 완료 보상 수령: ${quest.title}`
          : `가이드 ${state.questStep + 1} 이동: ${quest.title}`
      }
      className={`relative w-full min-h-tap shrink-0 px-2.5 py-1.5 flex items-center justify-between gap-2 border-b text-left transition-colors active:brightness-110 ${
        done
          ? 'bg-gradient-to-r from-patina-900/95 via-ink-850 to-gold-900/75 border-gold-400/80'
          : 'bg-ink-900/95 border-gold-700/50'
      }`}
    >
      {/* Subtle bottom progress hairline */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ${
          done ? 'bg-gold-300' : 'bg-patina-400'
        }`}
        style={{ width: `${pct}%` }}
      />

      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <span
          className={`px-1.5 py-0.5 rounded-xs text-badge shrink-0 ${
            done
              ? 'bg-gold-400 text-ink-950'
              : 'bg-ink-800 border border-gold-700/60 text-gold-200'
          }`}
        >
          가이드 {state.questStep + 1}
        </span>
        <span className="text-body font-bold text-tx-hi truncate">{quest.title}</span>
        <span className="num text-cap text-tx-lo shrink-0">
          {Math.min(current, quest.target)}/{quest.target}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {done ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xs bg-gold-400 text-ink-950 text-badge shadow">
            <CheckIcon size={12} />
            <span>보상 받기</span>
          </span>
        ) : (
          <div className="inline-flex items-center gap-1.5 text-badge num text-cur-dia">
            <span className="inline-flex items-center gap-0.5">
              <DiaGem size={13} />
              {formatNum(quest.rewardDia)}
            </span>
            {quest.rewardDice ? (
              <span className="inline-flex items-center gap-0.5 text-gold-200">
                <PollDice size={13} />
                {quest.rewardDice}
              </span>
            ) : null}
            <ChevronRightIcon size={14} className="text-tx-lo" />
          </div>
        )}
      </div>
    </button>
  );
};
