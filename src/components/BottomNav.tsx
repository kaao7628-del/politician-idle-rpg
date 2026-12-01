import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import { getActiveFtueStep, getFtueUnlocks } from '../systems/ftue';
import {
  CrownIcon,
  FlameIcon,
  LockIcon,
  ShieldIcon,
  SparkleIcon,
  SwordIcon,
} from '../ui';
import { sound } from '../utils/sound';

export type BottomTabId = 'GROW' | 'HEROES' | 'DECK' | 'ADVENTURE' | 'SUMMON';

export interface BottomNavProps {
  activeTab: BottomTabId | null;
  onChange: (tab: BottomTabId | null) => void;
}

const TABS: Array<{
  id: BottomTabId;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}> = [
  {
    id: 'GROW',
    label: '성장',
    renderIcon: (active) => <FlameIcon size={active ? 20 : 18} />,
  },
  {
    id: 'HEROES',
    label: '영웅',
    renderIcon: (active) => <CrownIcon size={active ? 20 : 18} />,
  },
  {
    id: 'DECK',
    label: '편성',
    renderIcon: (active) => <ShieldIcon size={active ? 20 : 18} />,
  },
  {
    id: 'ADVENTURE',
    label: '모험',
    renderIcon: (active) => <SwordIcon size={active ? 20 : 18} />,
  },
  {
    id: 'SUMMON',
    label: '소환·상점',
    renderIcon: (active) => <SparkleIcon size={active ? 20 : 18} />,
  },
];

/**
 * 5-Tab Korean Mobile RPG Bottom Navigation (§1.5.5, §2.8, v1.6.0 FTUE Progressive Unlock).
 * - Progressive disclosure locks tabs across Stages 1->5 so new players aren't overwhelmed
 * - Highlights the current FTUE spotlight target tab with a pulsing golden ring
 */
export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  const { state, badges, showToast } = useGame();
  const ftueUnlocks = getFtueUnlocks(state);
  const activeStep = getActiveFtueStep(state);

  return (
    <nav
      aria-label="주요 메뉴"
      style={{ paddingBottom: 'var(--safe-b)' }}
      className="relative z-30 shrink-0 bg-ink-950 border-t border-gold-700/75 shadow-[0_-4px_16px_rgba(0,0,0,0.65)]"
    >
      <div className="grid grid-cols-5 h-[58px] px-1">
        {TABS.map((tab) => {
          const unlocked = ftueUnlocks.tabs[tab.id];
          const unlockStage = ftueUnlocks.tabUnlockStage[tab.id];
          const active = unlocked && activeTab === tab.id;
          const isSpotlight = Boolean(unlocked && activeStep && activeStep.targetTab === tab.id && !active);
          const badge = unlocked ? badges.nav[tab.id] : 0;
          const showCount = typeof badge === 'number' && badge > 0;
          const showDot = badge === 'dot';

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-disabled={!unlocked}
              onClick={() => {
                haptic.tap();
                if (!unlocked) {
                  sound.playClick();
                  showToast(
                    `[${tab.label}]은(는) 스테이지 ${unlockStage} 돌파 시 해금됩니다! (상단 건너뛰기로 즉시 개방 가능)`
                  );
                  return;
                }
                sound.playClick();
                onChange(active ? null : tab.id);
              }}
              className={`relative flex flex-col items-center justify-center min-h-tap transition-colors ${
                !unlocked
                  ? 'text-tx-lo/50 opacity-55'
                  : active
                    ? 'text-gold-200'
                    : isSpotlight
                      ? 'text-gold-100'
                      : 'text-tx-lo active:text-tx-md'
              }`}
            >
              {/* Active Top Gold Beam */}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[2px] bg-gradient-to-r from-transparent via-gold-300 to-transparent"
                />
              )}

              {/* Icon Medallion (pops 6px upward when active; glows golden during FTUE spotlight) */}
              <span
                className={`relative grid place-items-center transition-transform duration-150 ${
                  active
                    ? '-translate-y-1.5 w-9 h-9 rounded-full bg-gradient-to-b from-gold-600/55 via-ink-850 to-ink-950 border-2 border-gold-300 shadow-[0_3px_10px_rgba(233,196,106,0.35)]'
                    : isSpotlight
                      ? 'w-8 h-8 rounded-full bg-gold-500/20 border-2 border-gold-300 shadow-[0_0_12px_rgba(233,196,106,0.55)] animate-pulse'
                      : 'w-7 h-7 opacity-80'
                }`}
              >
                {unlocked ? tab.renderIcon(active) : <LockIcon size={15} />}

                {showCount && (
                  <span className="count-badge -top-1 -right-1.5">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
                {showDot && <span className="dot -top-0.5 -right-0.5" />}
              </span>

              <span
                className={`text-cap leading-none tracking-tight transition-all ${
                  !unlocked
                    ? 'mt-0.5 font-semibold text-tx-lo/70'
                    : active
                      ? '-mt-0.5 font-extrabold text-gold-200'
                      : isSpotlight
                        ? 'mt-0.5 font-extrabold text-gold-200'
                        : 'mt-0.5 font-semibold text-tx-lo'
                }`}
              >
                {unlocked ? tab.label : `St.${unlockStage}`}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
