import React, { useEffect, useState } from 'react';
import { CHARACTER_MAP } from '../data/characters';
import { HeroVariant } from '../types/game';
import { generateFallbackSvgDataUrl, getHeroAssetPath } from '../utils/sdRenderer';

export interface HeroPortraitProps {
  heroId: string;
  variant?: HeroVariant;
  className?: string;
  imgClassName?: string;
  /** Optional custom face overlay URL (passed by Game's HeroAvatar; omitted in Portal Wiki). */
  customFaceUrl?: string | null;
  /** Renders unowned hero silhouette (brightness 0, opacity 0.35). */
  silhouette?: boolean;
  /** Wraps portrait with the `.rarity-frame` ornamental border for the hero's rarity. */
  showRarityFrame?: boolean;
  loading?: 'eager' | 'lazy';
  alt?: string;
  /** Optional cache/skin reactivity marker for HeroAvatar. */
  dataSkinVersion?: number;
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

/**
 * Provider-independent hero portrait (§3.4).
 * Standalone component with zero game context or canvas engine imports
 * so it works identically in both Portal Wiki and Game.
 */
export const HeroPortrait: React.FC<HeroPortraitProps> = ({
  heroId,
  variant = 'ANTI',
  className = 'w-12 h-12',
  imgClassName = '',
  customFaceUrl = null,
  silhouette = false,
  showRarityFrame = false,
  loading = 'lazy',
  alt,
  dataSkinVersion,
}) => {
  const def = CHARACTER_MAP[heroId];
  // fallbackStage: 0 = variant asset, 1 = generic base asset, 2 = inline SVG fallback
  const [fallbackStage, setFallbackStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setFallbackStage(0);
  }, [heroId, variant]);

  if (!def) return null;

  let src: string;
  if (fallbackStage === 0) {
    src = resolvePublicAsset(getHeroAssetPath(def.id, variant));
  } else if (fallbackStage === 1) {
    src = resolvePublicAsset(`/assets/heroes/${def.id}.webp`);
  } else {
    src = generateFallbackSvgDataUrl(def);
  }

  const handleError = () => {
    setFallbackStage((prev) => {
      if (prev === 0 && def.dualForm) return 1;
      return 2;
    });
  };

  const frameClass = showRarityFrame ? 'rarity-frame overflow-hidden' : '';

  return (
    <div
      data-rarity={showRarityFrame ? def.rarity : undefined}
      data-skin-v={dataSkinVersion}
      className={`relative inline-flex items-center justify-center select-none pointer-events-none ${frameClass} ${className}`}
    >
      <img
        src={src}
        alt={alt ?? def.name}
        loading={loading}
        decoding="async"
        draggable={false}
        onError={handleError}
        className={`w-full h-full object-contain transition-[filter,opacity] duration-200 ${
          silhouette
            ? 'brightness-0 opacity-35'
            : 'drop-shadow-[0_3px_5px_rgba(0,0,0,0.72)]'
        } ${imgClassName}`}
      />
      {!silhouette && customFaceUrl && (
        <img
          src={customFaceUrl}
          alt={`${def.name} 커스텀 스킨`}
          draggable={false}
          className="absolute rounded-full object-cover border-2 border-ink-950 shadow-md"
          style={{
            width: '50%',
            height: '50%',
            top: '8%',
            left: '25%',
          }}
        />
      )}
    </div>
  );
};
