import React, { useEffect, useMemo, useState } from 'react';
import { ATTENDANCE_DAYS } from '../../data/missions';
import { haptic } from '../../hooks/useHoldRepeat';
import { localTodayKey } from '../../services/storageAdapter';
import { useGame } from '../../state/gameStore';
import {
  canClaimAttendanceToday,
  getAttendancePreviewBundle,
  getNextAttendanceSlot,
} from '../../systems/missions';
import {
  BottomSheet,
  Button,
  CalendarIcon,
  CoinIcon,
  CrownIcon,
  DiaIcon,
  DiceIcon,
  HanwooIcon,
  KimbapIcon,
  PartyPointIcon,
  PorkIcon,
  SojuIcon,
} from '../../ui';
import { formatNum } from '../../utils/format';
import { HeroPortrait } from '../HeroPortrait';

const CrimsonAttendStamp: React.FC<{ animate?: boolean }> = ({ animate = false }) => (
  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink-950/55 rounded-sm">
    <div
      className={`px-2.5 py-1 rounded-sm border-2 border-dan-400 bg-dan-700/85 text-gold-100 font-display text-label tracking-widest -rotate-6 shadow-[0_2px_10px_rgba(192,57,43,0.65)] ${
        animate ? 'animate-stamp-slam' : ''
      }`}
    >
      참석
    </div>
  </div>
);

export const AttendanceSheet: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { state, getHeroVariant, claimAttendance } = useGame();
  const [justClaimedDay, setJustClaimedDay] = useState<number | null>(null);

  useEffect(() => {
    if (!open) setJustClaimedDay(null);
  }, [open]);

  const today = localTodayKey();
  const canClaim = canClaimAttendanceToday(state, today);

  const { displayCycle, claimedCount, todayTargetDay } = useMemo(() => {
    if (canClaim) {
      const next = getNextAttendanceSlot(state.attendance);
      // Starting a fresh cycle after completing previous 7th day
      if (state.attendance.day >= 7) {
        return {
          displayCycle: next.cycle,
          claimedCount: 0,
          todayTargetDay: 1 as number | null,
        };
      }
      return {
        displayCycle: next.cycle,
        claimedCount: state.attendance.day,
        todayTargetDay: next.dayIndex as number | null,
      };
    }
    return {
      displayCycle: Math.max(1, state.attendance.cycle),
      claimedCount: state.attendance.day,
      todayTargetDay: null as number | null,
    };
  }, [canClaim, state.attendance]);

  const dayPreviews = useMemo(() => {
    const map: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, ReturnType<typeof getAttendancePreviewBundle>> = {
      1: getAttendancePreviewBundle(displayCycle, 1, state.maxStage),
      2: getAttendancePreviewBundle(displayCycle, 2, state.maxStage),
      3: getAttendancePreviewBundle(displayCycle, 3, state.maxStage),
      4: getAttendancePreviewBundle(displayCycle, 4, state.maxStage),
      5: getAttendancePreviewBundle(displayCycle, 5, state.maxStage),
      6: getAttendancePreviewBundle(displayCycle, 6, state.maxStage),
      7: getAttendancePreviewBundle(displayCycle, 7, state.maxStage),
    };
    return map;
  }, [displayCycle, state.maxStage]);

  const isSejongCycle = displayCycle >= 2 && displayCycle % 2 === 0;

  const handleClaim = () => {
    const targetDay = todayTargetDay;
    const res = claimAttendance();
    if (res && targetDay !== null) {
      haptic.celebrate();
      setJustClaimedDay(targetDay);
    }
  };

  const renderDayVisual = (day: 1 | 2 | 3 | 4 | 5 | 6) => {
    const bundle = dayPreviews[day];
    switch (day) {
      case 1:
        return (
          <>
            <DiaIcon size={24} />
            <span className="num text-body text-cur-dia">
              {(bundle.dia || 0).toLocaleString()}
            </span>
          </>
        );
      case 2:
        return (
          <>
            <DiceIcon size={24} />
            <span className="num text-body text-gold-100">{bundle.dice || 0}개</span>
          </>
        );
      case 3:
        return (
          <>
            <div className="flex items-center gap-0.5">
              <SojuIcon size={17} />
              <PorkIcon size={17} />
              <KimbapIcon size={17} />
            </div>
            <span className="num text-cap text-tx-hi">
              각 {bundle.ingredients?.soju || 0}개
            </span>
          </>
        );
      case 4:
        return (
          <>
            <DiceIcon size={24} />
            <span className="num text-body text-gold-100">{bundle.dice || 0}개</span>
          </>
        );
      case 5:
        return (
          <>
            <div className="flex items-center gap-1">
              <CoinIcon size={18} />
              <DiaIcon size={18} />
            </div>
            <span className="num text-badge text-gold-200 leading-tight">
              {formatNum(bundle.gold || 0)} · {formatNum(bundle.dia || 0)}
            </span>
          </>
        );
      case 6:
        return (
          <>
            <div className="flex items-center gap-1">
              <HanwooIcon size={20} />
              <DiceIcon size={18} />
            </div>
            <span className="num text-badge text-gold-200">
              한우 {bundle.ingredients?.hanwoo || 0} · 주사위 {bundle.dice || 0}
            </span>
          </>
        );
    }
  };

  const day7Def = ATTENDANCE_DAYS[6];
  const day7Bundle = dayPreviews[7];
  const day7Copies = day7Bundle.heroCopies?.[0]?.n || 1;
  const day7Claimed = claimedCount >= 7;
  const day7IsToday = todayTargetDay === 7;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      id="attendance-sheet"
      title="7일 출석부"
      subtitle={`${displayCycle}회차 · 하루 1칸 누적 출석 (놓쳐도 이어서 진행)`}
      tone="gold"
      height="auto"
      footer={
        canClaim ? (
          <Button
            variant="gold"
            size="lg"
            fullWidth
            onClick={handleClaim}
            leftIcon={<CalendarIcon size={18} />}
            className="shadow-[0_0_18px_rgba(233,196,106,0.35)]"
          >
            {todayTargetDay}일차 출석 보상 받기
          </Button>
        ) : (
          <Button variant="ink" size="md" fullWidth disabled>
            오늘 출석 완료 · 내일 자정에 초기화
          </Button>
        )
      }
    >
      <div className="space-y-2.5">
        {/* Days 1~6 Grid */}
        <div className="grid grid-cols-3 gap-2">
          {ATTENDANCE_DAYS.slice(0, 6).map((item) => {
            const claimed = item.day <= claimedCount;
            const isToday = item.day === todayTargetDay;
            const animateStamp = justClaimedDay === item.day && claimed;

            return (
              <div
                key={item.day}
                className={`relative rounded-sm p-2.5 min-h-[96px] flex flex-col items-center justify-between text-center border transition-all ${
                  isToday
                    ? 'ui-frame ui-frame--ornate border-gold-300 shadow-[0_0_16px_rgba(233,196,106,0.32)]'
                    : claimed
                      ? 'bg-ink-900/75 border-ink-700'
                      : 'ui-frame border-ink-600/80'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs text-badge num leading-none ${
                      isToday
                        ? 'bg-gold-400 text-ink-950'
                        : claimed
                          ? 'bg-ink-800 text-tx-lo'
                          : 'bg-ink-800 text-gold-200'
                    }`}
                  >
                    {item.label}
                  </span>
                  {isToday && (
                    <span className="text-badge text-gold-200 font-extrabold leading-none">
                      오늘
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center gap-1 py-1">
                  {renderDayVisual(item.day as 1 | 2 | 3 | 4 | 5 | 6)}
                </div>

                {claimed && <CrimsonAttendStamp animate={animateStamp} />}
              </div>
            );
          })}
        </div>

        {/* Day 7 Highlighted Mythic / Transcendent Reward Banner */}
        <div
          data-rarity={isSejongCycle ? 'TRANSCENDENT' : 'MYTHIC'}
          className={`relative rarity-frame rounded-sm p-3 overflow-hidden ${
            day7IsToday ? 'shadow-[0_0_22px_rgba(233,196,106,0.45)]' : ''
          }`}
        >
          <div className="pointer-events-none absolute inset-0 shimmer-gold opacity-25" />

          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {isSejongCycle ? (
                <HeroPortrait
                  heroId="sejong"
                  variant={getHeroVariant('sejong')}
                  showRarityFrame
                  className="w-14 h-14 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-sm bg-gradient-to-b from-dan-500/35 to-ink-950 border-2 border-rr-mythic flex flex-col items-center justify-center shrink-0">
                  <CrownIcon size={26} />
                  <span className="text-badge text-gold-200 leading-none mt-0.5">신화</span>
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded-xs bg-dan-500 text-tx-hi text-badge font-extrabold leading-none">
                    {day7Def.label} 대보상
                  </span>
                  {day7IsToday && (
                    <span className="px-1.5 py-0.5 rounded-xs bg-gold-400 text-ink-950 text-badge font-extrabold leading-none">
                      오늘 수령
                    </span>
                  )}
                </div>

                <div className="font-display text-title text-gold-100 truncate">
                  {isSejongCycle
                    ? `초월 세종대왕 조각 ×${day7Copies}`
                    : `무작위 신화 영웅 조각 ×${day7Copies}`}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-100">
                    <DiceIcon size={12} />
                    <span className="num">주사위 {day7Bundle.dice || 0}</span>
                  </span>
                  <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-200">
                    <PartyPointIcon size={12} />
                    <span className="num">당원P {day7Bundle.partyPoints || 0}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {day7Claimed && <CrimsonAttendStamp animate={justClaimedDay === 7} />}
        </div>
      </div>
    </BottomSheet>
  );
};
