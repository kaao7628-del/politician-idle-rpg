import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import {
  CrownIcon,
  FlameIcon,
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
 * 5-Tab Korean Mobile RPG Bottom Navigation (§1.5.5, §2.8).
 * - Uses `badges.nav` from `gameStore` (no diamond-balance fatigue dots)
 * - Active tab pops upward with a 36px gold-rimmed circular medallion
 * - Respects `env(safe-area-inset-bottom)` and enforces >=44px hit targets
 */
export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  const { badges } = useGame();

  return (
    <nav
      aria-label="주요 메뉴"
      style={{ paddingBottom: 'var(--safe-b)' }}
      className="relative z-30 shrink-0 bg-ink-950 border-t border-gold-700/75 shadow-[0_-4px_16px_rgba(0,0,0,0.65)]"
    >
      <div className="grid grid-cols-5 h-[58px] px-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const badge = badges.nav[tab.id];
          const showCount = typeof badge === 'number' && badge > 0;
          const showDot = badge === 'dot';

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                haptic.tap();
                sound.playClick();
                onChange(active ? null : tab.id);
              }}
              className={`relative flex flex-col items-center justify-center min-h-tap transition-colors ${
                active ? 'text-gold-200' : 'text-tx-lo active:text-tx-md'
              }`}
            >
              {/* Active Top Gold Beam */}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[2px] bg-gradient-to-r from-transparent via-gold-300 to-transparent"
                />
              )}

              {/* Icon Medallion (pops 6px upward when active) */}
              <span
                className={`relative grid place-items-center transition-transform duration-150 ${
                  active
                    ? '-translate-y-1.5 w-9 h-9 rounded-full bg-gradient-to-b from-gold-600/55 via-ink-850 to-ink-950 border-2 border-gold-300 shadow-[0_3px_10px_rgba(233,196,106,0.35)]'
                    : 'w-7 h-7 opacity-80'
                }`}
              >
                {tab.renderIcon(active)}

                {showCount && (
                  <span className="count-badge -top-1 -right-1.5">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
                {showDot && <span className="dot -top-0.5 -right-0.5" />}
              </span>

              <span
                className={`text-cap leading-none tracking-tight transition-all ${
                  active ? '-mt-0.5 font-extrabold text-gold-200' : 'mt-0.5 font-semibold text-tx-lo'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
