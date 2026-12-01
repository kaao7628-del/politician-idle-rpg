import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/gameStore';
import { BoltIcon } from '../ui';
import { formatNum } from '../utils/format';

interface CpDeltaToast {
  id: number;
  delta: number;
}

/**
 * Animated Combat Power delta ticker (§1.5.10).
 * Coalesces rapid changes within 300ms and floats above SkillDock on the left.
 */
export const CpDeltaTicker: React.FC = () => {
  const { bonuses } = useGame();
  const prevCpRef = useRef<number | null>(null);
  const accumDeltaRef = useRef(0);
  const lastEmitAtRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);
  const seqRef = useRef(0);

  const [toast, setToast] = useState<CpDeltaToast | null>(null);

  useEffect(() => {
    const current = Math.floor(bonuses.combatPower);
    if (prevCpRef.current === null) {
      prevCpRef.current = current;
      return;
    }

    const diff = current - prevCpRef.current;
    prevCpRef.current = current;
    if (diff === 0) return;

    const now = Date.now();
    if (now - lastEmitAtRef.current <= 300) {
      accumDeltaRef.current += diff;
    } else {
      accumDeltaRef.current = diff;
    }
    lastEmitAtRef.current = now;

    const totalDelta = accumDeltaRef.current;
    if (totalDelta === 0) return;

    seqRef.current += 1;
    setToast({ id: seqRef.current, delta: totalDelta });

    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setToast(null);
      accumDeltaRef.current = 0;
    }, 1250);
  }, [bonuses.combatPower]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  if (!toast) return null;

  const isPositive = toast.delta > 0;

  return (
    <div
      key={toast.id}
      aria-live="polite"
      className="absolute bottom-[74px] left-2.5 z-20 pointer-events-none animate-cp-rise"
    >
      <div
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border shadow-frame backdrop-blur-sm ${
          isPositive
            ? 'bg-ink-950/95 border-patina-400/80 text-patina-200'
            : 'bg-ink-950/95 border-dan-400/80 text-dan-300'
        }`}
      >
        <BoltIcon size={13} />
        <span className="text-badge text-tx-md">전투력</span>
        <span className={`num text-label ${isPositive ? 'text-patina-300' : 'text-dan-300'}`}>
          {isPositive ? '▲ +' : '▼ -'}
          {formatNum(Math.abs(toast.delta))}
        </span>
      </div>
    </div>
  );
};
