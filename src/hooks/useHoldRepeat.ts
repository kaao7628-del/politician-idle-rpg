import { useCallback, useEffect, useRef } from 'react';
import type React from 'react';

/**
 * Standard haptic feedback patterns (§1.5.10).
 * Silently no-ops on platforms without navigator.vibrate.
 */
export const haptic = {
  tap(): void {
    try {
      navigator.vibrate?.(6);
    } catch {
      // Ignore vibration permission errors
    }
  },
  upgrade(): void {
    try {
      navigator.vibrate?.(8);
    } catch {
      // Ignore vibration permission errors
    }
  },
  celebrate(): void {
    try {
      navigator.vibrate?.([30, 40, 60]);
    } catch {
      // Ignore vibration permission errors
    }
  },
  error(): void {
    try {
      navigator.vibrate?.([12, 30, 12]);
    } catch {
      // Ignore vibration permission errors
    }
  },
};

export interface UseHoldRepeatOptions {
  /** Initial delay before repeating starts (ms). Default: 320 */
  delay?: number;
  /** Starting interval between ticks (ms). Default: 140 */
  start?: number;
  /** Minimum accelerated interval (ms). Default: 35 */
  min?: number;
  /** Acceleration multiplier applied per tick. Default: 0.86 */
  accel?: number;
  /** Disables interaction & stops active hold if toggled true. */
  disabled?: boolean;
  /** Vibrate 6ms every 5 repeat ticks. Default: true */
  enableHaptic?: boolean;
}

export interface HoldRepeatBindings {
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
  onBlur: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

/**
 * Press-and-hold accelerating repeat hook (§1.5.6) for UpgradeTab, HeroesTab level-up & TraitTree.
 * Always calls the latest `onTick` via ref; stops immediately when `onTick()` returns `false`.
 */
export function useHoldRepeat(
  onTick: () => boolean | void,
  opts: UseHoldRepeatOptions = {}
): HoldRepeatBindings {
  const {
    delay = 320,
    start = 140,
    min = 35,
    accel = 0.86,
    disabled = false,
    enableHaptic = true,
  } = opts;

  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  const timerRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const ticksRef = useRef(0);
  const intervalRef = useRef(start);

  const stop = useCallback(() => {
    activeRef.current = false;
    ticksRef.current = 0;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (disabled) stop();
  }, [disabled, stop]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) stop();
    };
    const handleWindowRelease = () => {
      if (activeRef.current) stop();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointerup', handleWindowRelease);
    window.addEventListener('pointercancel', handleWindowRelease);
    window.addEventListener('blur', handleWindowRelease);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointerup', handleWindowRelease);
      window.removeEventListener('pointercancel', handleWindowRelease);
      window.removeEventListener('blur', handleWindowRelease);
    };
  }, [stop]);

  const scheduleNext = useCallback(() => {
    if (!activeRef.current) return;

    timerRef.current = window.setTimeout(() => {
      if (!activeRef.current) return;
      const result = onTickRef.current();
      if (result === false) {
        stop();
        return;
      }

      ticksRef.current += 1;
      if (enableHaptic && ticksRef.current % 5 === 0) {
        haptic.tap();
      }

      intervalRef.current = Math.max(min, Math.round(intervalRef.current * accel));
      scheduleNext();
    }, intervalRef.current);
  }, [accel, enableHaptic, min, stop]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      stop();

      const firstOk = onTickRef.current();
      if (firstOk === false) {
        return;
      }

      if (enableHaptic) {
        haptic.upgrade();
      }

      activeRef.current = true;
      ticksRef.current = 1;
      intervalRef.current = start;

      timerRef.current = window.setTimeout(() => {
        if (!activeRef.current) return;
        const nextOk = onTickRef.current();
        if (nextOk === false) {
          stop();
          return;
        }
        ticksRef.current += 1;
        intervalRef.current = Math.max(min, Math.round(start * accel));
        scheduleNext();
      }, delay);
    },
    [accel, delay, disabled, enableHaptic, min, scheduleNext, start, stop]
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const ok = onTickRef.current();
        if (ok !== false && enableHaptic) {
          haptic.upgrade();
        }
      }
    },
    [disabled, enableHaptic]
  );

  const onContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  return {
    onPointerDown,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onBlur: stop,
    onContextMenu,
    onKeyDown,
  };
}
