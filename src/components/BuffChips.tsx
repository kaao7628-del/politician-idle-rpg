import React, { useEffect, useState } from 'react';
import { DISH_RECIPE_MAP } from '../data/dishes';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import { IngredientId } from '../types/game';
import { DishIcon, IngredientIcon } from '../ui';

export interface BuffChipsProps {
  compact?: boolean;
  onOpenDish: () => void;
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getPrimaryIngredient(recipeId: string): IngredientId | null {
  const recipe = DISH_RECIPE_MAP[recipeId];
  if (!recipe) return null;
  if (recipe.cost.hanwoo) return 'hanwoo';
  if (recipe.cost.pork) return 'pork';
  if (recipe.cost.soju) return 'soju';
  if (recipe.cost.kimbap) return 'kimbap';
  return null;
}

/**
 * Active Yeouido Dish Buff chips displayed cleanly below TopHud (§2.4.4).
 * Runs a local 1s timer ONLY while at least one buff is active.
 */
export const BuffChips: React.FC<BuffChipsProps> = ({ compact = false, onOpenDish }) => {
  const { state } = useGame();
  const [now, setNow] = useState(() => Date.now());

  const hasBuffs = state.activeBuffs.length > 0;

  useEffect(() => {
    if (!hasBuffs) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasBuffs]);

  const active = state.activeBuffs.filter((b) => b.endsAt > now);
  if (active.length === 0) return null;

  return (
    <div
      style={{
        top: compact
          ? 'calc(var(--hud-h, 88px) + 39px)'
          : 'calc(var(--hud-h, 88px) + 4px)',
      }}
      className={`absolute z-20 flex flex-wrap items-center gap-1 pointer-events-auto ${
        compact ? 'left-1.5 max-w-[180px]' : 'left-[54px] max-w-[148px]'
      }`}
    >
      {active.map((buff) => {
        const recipe = DISH_RECIPE_MAP[buff.recipeId];
        const primaryIng = getPrimaryIngredient(buff.recipeId);
        const remMs = buff.endsAt - now;

        return (
          <button
            key={buff.recipeId}
            type="button"
            onClick={() => {
              haptic.tap();
              onOpenDish();
            }}
            aria-label={`${recipe?.name || '회식 버프'} 남은 시간 ${formatRemaining(remMs)}`}
            className="min-h-tap py-1.5 flex items-center"
          >
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-ink-950/90 border border-patina-500/70 shadow-frame">
              {primaryIng ? (
                <IngredientIcon id={primaryIng} size={15} />
              ) : (
                <DishIcon size={15} />
              )}
              <span className="num text-badge text-patina-200 leading-none">
                {formatRemaining(remMs)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
