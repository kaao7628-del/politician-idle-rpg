import React from 'react';
import { haptic } from '../hooks/useHoldRepeat';

export type ButtonVariant = 'gold' | 'patina' | 'red' | 'ink';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Fire subtle 6ms mobile haptic tap on press (default: false) */
  hapticTap?: boolean;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  gold: 'btn-gold',
  patina: 'btn-patina',
  red: 'btn-red',
  ink: 'btn-ink',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

/**
 * 3D beveled Korean RPG button ("여의도 옻칠 금박" grammar).
 * Minimum 44px touch height by default (`size="md"`).
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'gold',
      size = 'md',
      fullWidth = false,
      leftIcon,
      rightIcon,
      hapticTap = false,
      type = 'button',
      className = '',
      onClick,
      disabled,
      children,
      ...rest
    },
    ref
  ) => {
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      if (disabled) return;
      if (hapticTap) haptic.tap();
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        className={`btn ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${
          fullWidth ? 'w-full' : ''
        } ${className}`.trim()}
        {...rest}
      >
        {leftIcon && <span className="inline-flex items-center shrink-0">{leftIcon}</span>}
        <span className="inline-flex items-center justify-center gap-1 truncate">{children}</span>
        {rightIcon && <span className="inline-flex items-center shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);
Button.displayName = 'Button';

export type IconButtonTone = 'default' | 'patina' | 'danger' | 'gold';

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: React.ReactNode;
  /** Accessible name (required for icon-only buttons). */
  ariaLabel: string;
  /** Optional concise 10px label rendered under the 34px disc (used in SideRail). */
  label?: string;
  tone?: IconButtonTone;
  active?: boolean;
  /** Notification badge: positive count or static dot. */
  badge?: number | 'dot' | null;
  hapticTap?: boolean;
}

const ICON_TONE_CLASS: Record<IconButtonTone, string> = {
  default: '',
  patina: 'icon-btn--patina',
  danger: 'icon-btn--danger',
  gold: 'icon-btn--gold',
};

/**
 * Circular HUD / SideRail icon button enforcing 44×44px touch hit target with 34px visual disc (§1.5.2–1.5.3).
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      ariaLabel,
      label,
      tone = 'default',
      active = false,
      badge = null,
      hapticTap = true,
      type = 'button',
      className = '',
      onClick,
      disabled,
      ...rest
    },
    ref
  ) => {
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      if (disabled) return;
      if (hapticTap) haptic.tap();
      onClick?.(e);
    };

    const showCount = typeof badge === 'number' && badge > 0;
    const showDot = badge === 'dot';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-pressed={active || undefined}
        onClick={handleClick}
        className={`icon-btn ${ICON_TONE_CLASS[tone]} ${active ? 'icon-btn--active' : ''} ${className}`.trim()}
        {...rest}
      >
        <span className="disc">
          {icon}
          {showCount && (
            <span className="count-badge">{badge > 99 ? '99+' : badge}</span>
          )}
          {showDot && <span className="dot" />}
        </span>
        {label && (
          <span className="text-badge font-bold text-tx-hi leading-[1.2] pt-[1px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap">
            {label}
          </span>
        )}
      </button>
    );
  }
);
IconButton.displayName = 'IconButton';
