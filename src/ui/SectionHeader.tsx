import React from 'react';

export type SectionHeaderTone = 'gold' | 'patina' | 'danger';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  tone?: SectionHeaderTone;
  /** Renders diamond pip & bottom metallic hairline border (default: true). */
  bordered?: boolean;
  className?: string;
}

const PIP_COLOR: Record<SectionHeaderTone, string> = {
  gold: 'bg-gold-400 shadow-[0_0_6px_rgba(233,196,106,0.6)]',
  patina: 'bg-patina-400 shadow-[0_0_6px_rgba(63,160,138,0.6)]',
  danger: 'bg-dan-400 shadow-[0_0_6px_rgba(227,96,79,0.6)]',
};

const TITLE_COLOR: Record<SectionHeaderTone, string> = {
  gold: 'text-gold-200',
  patina: 'text-patina-200',
  danger: 'text-dan-300',
};

const BORDER_COLOR: Record<SectionHeaderTone, string> = {
  gold: 'border-gold-700/50',
  patina: 'border-patina-700/60',
  danger: 'border-dan-700/60',
};

/**
 * Ornate RPG section header with diamond pip, clear typography hierarchy, and right control slot.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  right,
  tone = 'gold',
  bordered = true,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center justify-between gap-2 ${
        bordered ? `pb-2 border-b ${BORDER_COLOR[tone]}` : ''
      } ${className}`.trim()}
    >
      <div className="flex items-center gap-2 min-w-0">
        {icon ? (
          <span className="inline-flex items-center justify-center shrink-0">{icon}</span>
        ) : (
          <span className={`w-2 h-2 rotate-45 shrink-0 ${PIP_COLOR[tone]}`} aria-hidden="true" />
        )}
        <div className="min-w-0">
          <h3
            className={`font-display text-title tracking-wide leading-tight truncate ${TITLE_COLOR[tone]}`}
          >
            {title}
          </h3>
          {subtitle && (
            <p className="text-cap text-tx-lo leading-tight truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {right && <div className="flex items-center gap-1.5 shrink-0">{right}</div>}
    </div>
  );
};
