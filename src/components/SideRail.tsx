import React from 'react';
import { DISH_UNLOCK_STAGE } from '../data/dishes';
import { haptic } from '../hooks/useHoldRepeat';
import { useBattleHud, useGame } from '../state/gameStore';
import { getFtueUnlocks } from '../systems/ftue';
import { countClaimableSeasonPassRewards, normalizeSeasonPass } from '../systems/seasonPass';
import {
  AutoIcon,
  CalendarIcon,
  CrownIcon,
  DishIcon,
  IconButton,
  MapPinIcon,
  ScrollIcon,
  SkullBossIcon,
} from '../ui';

export interface SideRailLeftProps {
  compact?: boolean;
  onOpenMissions: () => void;
  onOpenAttendance: () => void;
  onOpenDispatch: () => void;
  onOpenDish: () => void;
  onOpenSeasonPass?: () => void;
}

/**
 * Left quick-action rail inside the battle frame (§1.5.3).
 * - Full-screen arena: 44×44px vertical circular lacquer rail.
 * - Drawer-open compact mode: single 32px horizontal top pill bar clear of SkillDock (zero overlap!).
 */
export const SideRailLeft: React.FC<SideRailLeftProps> = ({
  compact = false,
  onOpenMissions,
  onOpenAttendance,
  onOpenDispatch,
  onOpenDish,
  onOpenSeasonPass,
}) => {
  const { state, badges } = useGame();
  const ftueUnlocks = getFtueUnlocks(state);
  if (!ftueUnlocks.leftRailUnlocked) return null;
  const hasActiveBuff = state.activeBuffs.some((b) => b.endsAt > Date.now());
  const dishUnlocked = state.maxStage >= DISH_UNLOCK_STAGE;
  const passClaimable = countClaimableSeasonPassRewards(normalizeSeasonPass(state.seasonPass));

  if (compact) {
    const items = [
      {
        key: 'pass',
        label: '패스',
        aria: '30일 국회 시즌 패스',
        icon: <CrownIcon size={12} />,
        badge: passClaimable > 0 ? passClaimable : null,
        highlight: passClaimable > 0 ? 'gold' : 'default',
        onClick: onOpenSeasonPass || onOpenMissions,
      },
      {
        key: 'missions',
        label: '임무',
        aria: '일일 미션 및 업적',
        icon: <ScrollIcon size={12} />,
        badge: badges.rail.missions > 0 ? badges.rail.missions : null,
        highlight: badges.rail.missions > 0 ? 'gold' : 'default',
        onClick: onOpenMissions,
      },
      {
        key: 'attendance',
        label: '출석',
        aria: '7일 출석부',
        icon: <CalendarIcon size={12} />,
        badge: badges.rail.attendance > 0 ? badges.rail.attendance : null,
        highlight: badges.rail.attendance > 0 ? 'gold' : 'default',
        onClick: onOpenAttendance,
      },
      {
        key: 'dispatch',
        label: '파견',
        aria: '지역구 파견',
        icon: <MapPinIcon size={12} />,
        badge: badges.rail.dispatch > 0 ? badges.rail.dispatch : null,
        highlight: badges.rail.dispatch > 0 ? 'patina' : 'default',
        onClick: onOpenDispatch,
      },
      {
        key: 'dish',
        label: '회식',
        aria: '여의도 회식 버프',
        icon: <DishIcon size={12} />,
        badge: dishUnlocked ? badges.rail.dish : null,
        highlight: hasActiveBuff ? 'patina' : 'default',
        onClick: onOpenDish,
      },
    ] as const;

    return (
      <aside
        aria-label="일일 시스템 빠른 메뉴"
        style={{ top: 'calc(var(--hud-h, 88px) + 5px)' }}
        className="absolute left-1 z-30 flex items-center gap-[2px] pointer-events-auto"
      >
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-label={item.aria}
            onClick={() => {
              haptic.tap();
              item.onClick();
            }}
            className={`relative h-7 px-1 rounded-xs border inline-flex items-center gap-0.5 text-[10px] font-extrabold whitespace-nowrap shadow-frame active:scale-95 transition-transform ${
              item.highlight === 'gold'
                ? 'bg-gold-900/95 border-gold-400 text-gold-100'
                : item.highlight === 'patina'
                  ? 'bg-patina-900/95 border-patina-400 text-patina-100'
                  : 'bg-ink-950/95 border-gold-700/65 text-tx-hi'
            }`}
          >
            {item.icon}
            <span className="leading-none">{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute -top-1.5 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-dan-500 border border-ink-950 text-paper-100 text-[9.5px] font-extrabold num flex items-center justify-center leading-none">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )}
            {item.badge === 'dot' && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold-300 border border-ink-950" />
            )}
          </button>
        ))}
      </aside>
    );
  }

  return (
    <aside
      aria-label="일일 시스템 빠른 메뉴"
      style={{ top: 'calc(var(--hud-h, 88px) + 6px)' }}
      className="absolute left-1 z-20 flex flex-col gap-1 pointer-events-auto"
    >
      <IconButton
        icon={<CrownIcon size={17} />}
        ariaLabel="30일 국회 시즌 패스"
        label="패스"
        tone={passClaimable > 0 ? 'gold' : 'default'}
        badge={passClaimable > 0 ? passClaimable : null}
        onClick={onOpenSeasonPass || onOpenMissions}
      />
      <IconButton
        icon={<ScrollIcon size={17} />}
        ariaLabel="일일 미션 및 업적"
        label="임무"
        tone={badges.rail.missions > 0 ? 'gold' : 'default'}
        badge={badges.rail.missions > 0 ? badges.rail.missions : null}
        onClick={onOpenMissions}
      />
      <IconButton
        icon={<CalendarIcon size={17} />}
        ariaLabel="7일 출석부"
        label="출석"
        tone={badges.rail.attendance > 0 ? 'gold' : 'default'}
        badge={badges.rail.attendance > 0 ? badges.rail.attendance : null}
        onClick={onOpenAttendance}
      />
      <IconButton
        icon={<MapPinIcon size={17} />}
        ariaLabel="지역구 파견"
        label="파견"
        tone={badges.rail.dispatch > 0 ? 'patina' : 'default'}
        badge={badges.rail.dispatch > 0 ? badges.rail.dispatch : null}
        onClick={onOpenDispatch}
      />
      <IconButton
        icon={<DishIcon size={17} />}
        ariaLabel="여의도 회식 버프"
        label="회식"
        tone={hasActiveBuff ? 'patina' : 'default'}
        active={hasActiveBuff}
        badge={dishUnlocked ? badges.rail.dish : null}
        onClick={onOpenDish}
        className={dishUnlocked ? '' : 'opacity-70'}
      />
    </aside>
  );
};

const MoonSleepIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Right battle control rail inside the battle frame (§1.5.3).
 */
export const SideRailRight: React.FC<{
  compact?: boolean;
  onOpenSleep?: () => void;
}> = ({ compact = false, onOpenSleep }) => {
  const { state, toggleAutoBoss, challengeBossNow } = useGame();
  const { hud } = useBattleHud();
  const ftueUnlocks = getFtueUnlocks(state);

  if (hud.mode !== 'IDLE_STAGE' || !ftueUnlocks.rightRailUnlocked) return null;

  if (compact) {
    return (
      <aside
        aria-label="보스 전투 제어"
        style={{ top: 'calc(var(--hud-h, 88px) + 5px)' }}
        className="absolute right-1.5 z-30 flex items-center gap-[3px] pointer-events-auto"
      >
        <button
          type="button"
          aria-label={state.autoBoss ? '자동 진군(보스 자동 돌파) 켜짐' : '자동 진군 꺼짐'}
          onClick={() => {
            haptic.tap();
            toggleAutoBoss();
          }}
          className={`h-7 px-1.5 rounded-xs border inline-flex items-center gap-0.5 text-[10.5px] font-extrabold whitespace-nowrap shadow-frame active:scale-95 transition-transform ${
            state.autoBoss
              ? 'bg-gold-900/95 border-gold-400 text-gold-100'
              : 'bg-ink-950/95 border-ink-600 text-tx-lo'
          }`}
        >
          <AutoIcon size={12} />
          <span className="leading-none">자동</span>
        </button>
        {!hud.isBossActive && (
          <button
            type="button"
            aria-label="스테이지 보스 즉시 도전"
            onClick={() => {
              haptic.tap();
              challengeBossNow();
            }}
            className="h-7 px-1.5 rounded-xs border bg-dan-700/95 border-dan-400 text-paper-100 inline-flex items-center gap-0.5 text-[10.5px] font-extrabold whitespace-nowrap shadow-frame active:scale-95 transition-transform"
          >
            <SkullBossIcon size={12} />
            <span className="leading-none">보스</span>
          </button>
        )}
      </aside>
    );
  }

  return (
    <aside
      aria-label="보스 전투 제어"
      style={{ top: 'calc(var(--hud-h, 88px) + 6px)' }}
      className="absolute right-1 z-20 flex flex-col gap-0.5 pointer-events-auto"
    >
      <IconButton
        icon={<AutoIcon size={16} />}
        ariaLabel={state.autoBoss ? '자동 진군(보스 자동 돌파) 켜짐' : '자동 진군 꺼짐'}
        label="자동진군"
        tone={state.autoBoss ? 'gold' : 'default'}
        active={state.autoBoss}
        onClick={toggleAutoBoss}
      />
      {!hud.isBossActive && (
        <IconButton
          icon={<SkullBossIcon size={17} />}
          ariaLabel="스테이지 보스 즉시 도전"
          label="보스"
          tone="danger"
          onClick={challengeBossNow}
        />
      )}
      {onOpenSleep && (
        <IconButton
          icon={<MoonSleepIcon size={16} />}
          ariaLabel="OLED 절전 방치 모드"
          label="절전방치"
          tone="patina"
          onClick={onOpenSleep}
        />
      )}
    </aside>
  );
};
