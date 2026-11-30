import React, { useRef, useState } from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { CloseIcon } from './icons/GameIcons';
import { Overlay } from './Overlay';
import { TitlePlate, TitlePlateTone } from './TitlePlate';

export type BottomSheetHeight = 'auto' | 'half' | 'tall' | 'full';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  id?: string;
  /** Displayed inside the ornate hexagonal TitlePlate in the header. */
  title?: React.ReactNode;
  subtitle?: string;
  tone?: TitlePlateTone;
  /** Optional custom header node replacing the default TitlePlate row. */
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  /** Sticky bottom bar inside the sheet (respects safe-area-inset-bottom). */
  footer?: React.ReactNode;
  /** Sheet vertical sizing inside the game frame (default: 'tall'). */
  height?: BottomSheetHeight;
  /** Disable default inner body padding for edge-to-edge layouts (e.g. HeroDetailSheet). */
  noPadding?: boolean;
  closeOnBackdrop?: boolean;
  closeOnBack?: boolean;
  /** Hide top drag handle & disable header swipe-down gesture (default: false). */
  disableSwipeClose?: boolean;
  zIndexClass?: string;
  className?: string;
  bodyClassName?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

const HEIGHT_CLASS: Record<BottomSheetHeight, string> = {
  auto: 'max-h-[88%]',
  half: 'h-[58%] max-h-[88%]',
  tall: 'h-[82%] max-h-[92%]',
  full: 'h-full max-h-full !rounded-none !border-t-0',
};

/**
 * Korean mobile RPG BottomSheet ("여의도 옻칠 금박" grammar).
 * - Strictly renders inside the game frame (`absolute inset-0` via `<Overlay>`).
 * - Handles Escape, browser Back (`popstate`), Android hardware Back, backdrop tap,
 *   and downward swipe on the handle/header.
 * - Enforces 44×44px close hit target and `env(safe-area-inset-*)` padding.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  id,
  title,
  subtitle,
  tone = 'gold',
  headerLeft,
  headerRight,
  footer,
  height = 'tall',
  noPadding = false,
  closeOnBackdrop = true,
  closeOnBack = true,
  disableSwipeClose = false,
  zIndexClass = 'z-50',
  className = '',
  bodyClassName = '',
  ariaLabel,
  children,
}) => {
  const dragStartYRef = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  const isFull = height === 'full';

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disableSwipeClose || !closeOnBack) return;
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    dragStartYRef.current = e.clientY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = e.clientY - dragStartYRef.current;
    setDragY(delta > 0 ? Math.min(delta, 240) : 0);
  };

  const handleHeaderPointerUp = () => {
    if (dragStartYRef.current === null) return;
    const pulled = dragY;
    dragStartYRef.current = null;
    setDragY(0);
    if (pulled >= 72) {
      haptic.tap();
      onClose();
    }
  };

  const handleCloseClick = () => {
    haptic.tap();
    onClose();
  };

  const computedAriaLabel =
    ariaLabel ?? (typeof title === 'string' ? title : '시트');

  return (
    <Overlay
      open={open}
      onClose={onClose}
      id={id}
      align="bottom"
      closeOnBackdrop={closeOnBackdrop}
      closeOnBack={closeOnBack}
      zIndexClass={zIndexClass}
      ariaLabel={computedAriaLabel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          paddingTop: isFull ? 'var(--safe-t)' : undefined,
          paddingBottom: footer ? undefined : 'var(--safe-b)',
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragY > 0 ? 'none' : 'transform 180ms var(--ease-out)',
        }}
        className={`sheet-panel animate-sheet-up ${HEIGHT_CLASS[height]} ${className}`.trim()}
      >
        {/* Top ornamental gold sheen & grab handle */}
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onPointerCancel={handleHeaderPointerUp}
          className="shrink-0 select-none touch-none"
        >
          {!isFull && !disableSwipeClose && (
            <div className="flex justify-center pt-2 pb-1">
              <div className="w-9 h-1 rounded-full bg-gold-400/50" />
            </div>
          )}

          {/* Sheet Header */}
          <div className="relative flex items-center justify-between gap-2 px-3 pb-2 pt-1 border-b border-gold-700/50">
            <div className="flex items-center gap-1 min-w-[44px] shrink-0">
              {headerLeft}
            </div>

            <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center">
              {title && (
                <TitlePlate tone={tone} size="md">
                  {title}
                </TitlePlate>
              )}
              {subtitle && (
                <p className="text-cap text-tx-lo truncate max-w-full mt-1">{subtitle}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-1 min-w-[44px] shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={handleCloseClick}
                aria-label="닫기"
                className="icon-btn"
              >
                <span className="disc">
                  <CloseIcon size={16} />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll ${
            noPadding ? '' : 'px-3.5 py-3'
          } ${bodyClassName}`.trim()}
        >
          {children}
        </div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div
            style={{ paddingBottom: 'max(12px, var(--safe-b))' }}
            className="shrink-0 px-3.5 pt-2.5 border-t border-gold-700/50 bg-ink-950/95"
          >
            {footer}
          </div>
        )}
      </div>
    </Overlay>
  );
};
