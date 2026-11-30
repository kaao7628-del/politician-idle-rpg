import React from 'react';
import { DISH_UNLOCK_STAGE } from '../data/dishes';
import { useGame } from '../state/gameStore';
import {
  AutoIcon,
  CalendarIcon,
  DishIcon,
  IconButton,
  MapPinIcon,
  ScrollIcon,
  SkullBossIcon,
} from '../ui';

export interface SideRailLeftProps {
  onOpenMissions: () => void;
  onOpenAttendance: () => void;
  onOpenDispatch: () => void;
  onOpenDish: () => void;
}

/**
 * Left vertical quick-action rail inside the battle frame (§1.5.3).
 * Enforces 44×44px touch hit targets with 34px ornate circular lacquer discs.
 */
export const SideRailLeft: React.FC<SideRailLeftProps> = ({
  onOpenMissions,
  onOpenAttendance,
  onOpenDispatch,
  onOpenDish,
}) => {
  const { state, badges } = useGame();
  const hasActiveBuff = state.activeBuffs.some((b) => b.endsAt > Date.now());
  const dishUnlocked = state.maxStage >= DISH_UNLOCK_STAGE;

  return (
    <aside
      aria-label="일일 시스템 빠른 메뉴"
      style={{ top: 'calc(var(--hud-h, 88px) + 2px)' }}
      className="absolute left-1 z-20 flex flex-col -space-y-1 pointer-events-auto"
    >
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

/**
 * Right vertical battle control rail inside the battle frame (§1.5.3).
 * Replaces the cramped 18px Auto-Boss / Boss Challenge buttons from v0 TopHud.
 */
export const SideRailRight: React.FC = () => {
  const { state, hud, toggleAutoBoss, challengeBossNow } = useGame();

  if (hud.mode !== 'IDLE_STAGE') return null;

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
    </aside>
  );
};
