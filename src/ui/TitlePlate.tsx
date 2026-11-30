import React from 'react';

export type TitlePlateTone = 'gold' | 'patina' | 'danger' | 'ink';
export type TitlePlateSize = 'sm' | 'md' | 'lg';

export interface TitlePlateProps {
  children: React.ReactNode;
  tone?: TitlePlateTone;
  size?: TitlePlateSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Decorative flanking gold diamond studs for major banners/modals */
  ornate?: boolean;
  className?: string;
}

const TONE_CLASS: Record<TitlePlateTone, string> = {
  gold: '',
  patina: 'title-plate--patina',
  danger: 'title-plate--danger',
  ink: 'title-plate--ink',
};

const SIZE_CLASS: Record<TitlePlateSize, string> = {
  sm: 'title-plate--sm',
  md: '',
  lg: 'title-plate--lg',
};

/**
 * Hexagonal gold-trimmed RPG ribbon plate (§1.4.3 / §1.5.2).
 * Used for stage banners, BottomSheet titles, and ResultModal headers ("의결 통과" / "부결").
 */
export const TitlePlate: React.FC<TitlePlateProps> = ({
  children,
  tone = 'gold',
  size = 'md',
  leftIcon,
  rightIcon,
  ornate = false,
  className = '',
}) => {
  const plate = (
    <div
      className={`title-plate ${TONE_CLASS[tone]} ${SIZE_CLASS[size]} ${className}`.trim()}
    >
      <span>
        {leftIcon && <span className="inline-flex items-center shrink-0">{leftIcon}</span>}
        <span className="truncate">{children}</span>
        {rightIcon && <span className="inline-flex items-center shrink-0">{rightIcon}</span>}
      </span>
    </div>
  );

  if (!ornate) return plate;

  const studColor =
    tone === 'patina'
      ? 'bg-patina-300'
      : tone === 'danger'
        ? 'bg-dan-400'
        : 'bg-gold-300';
  const lineGrad =
    tone === 'patina'
      ? 'from-transparent to-patina-500/80'
      : tone === 'danger'
        ? 'from-transparent to-dan-400/80'
        : 'from-transparent to-gold-400/80';

  return (
    <div className="inline-flex items-center justify-center gap-2 max-w-full">
      <span className={`inline-block w-4 h-[1.5px] shrink-0 bg-gradient-to-r ${lineGrad}`} />
      <span className={`w-1.5 h-1.5 rotate-45 shrink-0 ${studColor}`} />
      {plate}
      <span className={`w-1.5 h-1.5 rotate-45 shrink-0 ${studColor}`} />
      <span className={`inline-block w-4 h-[1.5px] shrink-0 bg-gradient-to-l ${lineGrad}`} />
    </div>
  );
};
