import React from 'react';
import { skinService } from '../services/skinService';
import { useHeroVisual } from '../state/gameStore';
import { HeroVariant } from '../types/game';
import { HeroPortrait } from './HeroPortrait';

export interface HeroAvatarProps {
  heroId: string;
  variant?: HeroVariant;
  className?: string;
  imgClassName?: string;
  silhouette?: boolean;
  showRarityFrame?: boolean;
  loading?: 'eager' | 'lazy';
  alt?: string;
}

/**
 * Game-aware thin wrapper around provider-independent `HeroPortrait` (§3.4).
 * Subscribes ONLY to `useHeroVisual()` + `React.memo` so 117+ avatars never re-render on gold/HUD ticks.
 */
export const HeroAvatar: React.FC<HeroAvatarProps> = React.memo(({
  heroId,
  variant,
  className = 'w-12 h-12',
  imgClassName,
  silhouette = false,
  showRarityFrame = false,
  loading = 'lazy',
  alt,
}) => {
  const { skinVersion, getHeroVariant } = useHeroVisual();
  const resolvedVariant = variant ?? getHeroVariant(heroId);
  const customFaceUrl = skinService.getSkinUrl(heroId);

  return (
    <HeroPortrait
      heroId={heroId}
      variant={resolvedVariant}
      className={className}
      imgClassName={imgClassName}
      customFaceUrl={customFaceUrl}
      silhouette={silhouette}
      showRarityFrame={showRarityFrame}
      loading={loading}
      alt={alt}
      dataSkinVersion={skinVersion}
    />
  );
});
HeroAvatar.displayName = 'HeroAvatar';
