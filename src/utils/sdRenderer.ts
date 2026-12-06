import { CHARACTER_MAP } from '../data/characters';
import { resolvePublicAsset } from '../router';
import { CharacterDef, HeroVariant, RARITY_META } from '../types/game';
import { skinService } from '../services/skinService';

export function getHeroAssetPath(heroId: string, variant: HeroVariant = 'ANTI'): string {
  const def = CHARACTER_MAP[heroId];
  if (def?.dualForm) {
    return resolvePublicAsset(variant === 'PRO' ? def.dualForm.proAsset : def.dualForm.antiAsset);
  }
  return resolvePublicAsset(`/assets/heroes/${heroId}.webp`);
}

export function getHeroTextureKey(heroId: string, variant: HeroVariant = 'ANTI'): string {
  const def = CHARACTER_MAP[heroId];
  if (def?.dualForm) {
    return `hero_${heroId}_${variant}`;
  }
  return `hero_${heroId}`;
}

export function getHeroDisplayName(hero: CharacterDef): string {
  return skinService.getCustomName(hero.id)?.name || hero.name;
}

export function getHeroDisplayTitle(hero: CharacterDef, variant: HeroVariant = 'ANTI'): string {
  const custom = skinService.getCustomName(hero.id)?.title;
  if (custom) return custom;
  if (hero.dualForm) {
    return variant === 'PRO' ? hero.dualForm.proTitle : hero.dualForm.antiTitle;
  }
  return hero.title;
}

export function generateFallbackSvgDataUrl(hero: CharacterDef): string {
  const rarityHex = RARITY_META[hero.rarity].cssHex;
  const v = hero.visual;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 140" width="128" height="140">
  <ellipse cx="64" cy="126" rx="34" ry="8" fill="${v.auraColor}" opacity="0.4"/>
  <rect x="38" y="80" width="52" height="42" rx="12" fill="${v.outfitColor}" stroke="#0f172a" stroke-width="3.5"/>
  <circle cx="64" cy="50" r="32" fill="${v.skinTone}" stroke="${rarityHex}" stroke-width="4"/>
</svg>`.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SD_HERO_CANVAS_SIZE = 256;

let ecoRenderMode = false;

export function setEcoRenderMode(enabled: boolean): void {
  ecoRenderMode = Boolean(enabled);
}

export function isEcoRenderMode(): boolean {
  return ecoRenderMode;
}

/**
 * Thermal-safe DPR cap (v1.9.0):
 * - Capping mobile WebGL DPR from 3.0 -> 1.5 cuts GPU fragment fill-rate by 75% (4x fewer pixels)
 * - Eco mode caps DPR to 1.15 (~6.8x fewer GPU pixels vs 3x Retina) for cool multi-hour sessions.
 */
export function getRenderDpr(): number {
  if (typeof window === 'undefined') return 1;
  const raw = Math.max(1, window.devicePixelRatio || 1);
  if (ecoRenderMode) return Math.min(raw, 1.15);
  const isMobileViewport =
    window.innerWidth <= 520 ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
  return Math.min(raw, isMobileViewport ? 1.5 : 1.75);
}

export async function renderHeroToCanvas(
  hero: CharacterDef,
  variant: HeroVariant = 'ANTI',
  customFaceUrl?: string | null
): Promise<HTMLCanvasElement> {
  const size = SD_HERO_CANVAS_SIZE;
  const ratio = size / 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const loadImage = (url: string) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  let baseImg = await loadImage(getHeroAssetPath(hero.id, variant));
  if (!baseImg) {
    baseImg = await loadImage(resolvePublicAsset(`/assets/heroes/${hero.id}.webp`));
  }
  if (!baseImg) {
    baseImg = await loadImage(generateFallbackSvgDataUrl(hero));
  }

  if (baseImg) {
    const aspect = baseImg.width / Math.max(1, baseImg.height);
    let drawW = size;
    let drawH = size;
    if (aspect > 1) {
      drawH = size / aspect;
    } else {
      drawW = size * aspect;
    }
    ctx.drawImage(baseImg, (size - drawW) / 2, size - drawH, drawW, drawH);
  }

  const faceImgUrl = customFaceUrl ?? skinService.getSkinUrl(hero.id);
  if (faceImgUrl) {
    const face = await loadImage(faceImgUrl);
    if (face) {
      const headRadius = 60 * ratio;
      const hx = size * 0.5;
      const hy = size * 0.34;
      ctx.save();
      ctx.beginPath();
      ctx.arc(hx, hy, headRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(face, hx - headRadius, hy - headRadius, headRadius * 2, headRadius * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(hx, hy, headRadius, 0, Math.PI * 2);
      ctx.lineWidth = 5 * ratio;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();
    }
  }

  return canvas;
}
