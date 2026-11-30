import {
  DISH_MAX_ACTIVE,
  DISH_MAX_STACK_MIN,
  DISH_RECIPE_MAP,
  DISH_RECIPES,
} from '../data/dishes';
import { ActiveDishBuff, IngredientId } from '../types/game';

export interface DishBonuses {
  atkMult: number;
  hpMult: number;
  critDmgPct: number;
  goldMult: number;
  expMult: number;
  finalMult: number;
  aspdMult: number;
}

export function pruneExpiredBuffs(
  activeBuffs: ActiveDishBuff[],
  now: number
): ActiveDishBuff[] {
  return activeBuffs.filter((b) => b.endsAt > now && Boolean(DISH_RECIPE_MAP[b.recipeId]));
}

export function computeDishBonuses(
  activeBuffs: ActiveDishBuff[],
  now: number
): DishBonuses {
  const out: DishBonuses = {
    atkMult: 1,
    hpMult: 1,
    critDmgPct: 0,
    goldMult: 1,
    expMult: 1,
    finalMult: 1,
    aspdMult: 1,
  };

  for (const buff of activeBuffs) {
    if (buff.endsAt <= now) continue;
    const recipe = DISH_RECIPE_MAP[buff.recipeId];
    if (!recipe) continue;
    const e = recipe.effects;
    if (e.atkMult) out.atkMult *= e.atkMult;
    if (e.hpMult) out.hpMult *= e.hpMult;
    if (e.critDmgPct) out.critDmgPct += e.critDmgPct;
    if (e.goldMult) out.goldMult *= e.goldMult;
    if (e.expMult) out.expMult *= e.expMult;
    if (e.finalMult) out.finalMult *= e.finalMult;
    if (e.aspdMult) out.aspdMult *= e.aspdMult;
  }

  return out;
}

export function canAffordDish(
  ingredients: Record<IngredientId, number>,
  recipeId: string
): boolean {
  const recipe = DISH_RECIPE_MAP[recipeId];
  if (!recipe) return false;
  for (const [id, need] of Object.entries(recipe.cost) as Array<[IngredientId, number]>) {
    if ((ingredients[id] || 0) < need) return false;
  }
  return true;
}

export function hasAnyCookableDish(ingredients: Record<IngredientId, number>): boolean {
  return DISH_RECIPES.some((r) => canAffordDish(ingredients, r.id));
}

export function deductDishIngredients(
  ingredients: Record<IngredientId, number>,
  recipeId: string
): Record<IngredientId, number> {
  const recipe = DISH_RECIPE_MAP[recipeId];
  if (!recipe) return ingredients;
  const next = { ...ingredients };
  for (const [id, need] of Object.entries(recipe.cost) as Array<[IngredientId, number]>) {
    next[id] = Math.max(0, (next[id] || 0) - need);
  }
  return next;
}

export function computeCookResult(
  activeBuffs: ActiveDishBuff[],
  recipeId: string,
  now: number,
  replaceOldest = false
): {
  ok: boolean;
  needsConfirmReplace?: boolean;
  replacedRecipeId?: string;
  nextBuffs?: ActiveDishBuff[];
} {
  const recipe = DISH_RECIPE_MAP[recipeId];
  if (!recipe) return { ok: false };

  const active = pruneExpiredBuffs(activeBuffs, now);
  const addMs = recipe.durationMin * 60_000;
  const maxEndsAt = now + DISH_MAX_STACK_MIN * 60_000;

  const existingIdx = active.findIndex((b) => b.recipeId === recipeId);
  if (existingIdx >= 0) {
    const nextBuffs = active.map((b, idx) =>
      idx === existingIdx
        ? { ...b, endsAt: Math.min(maxEndsAt, b.endsAt + addMs) }
        : b
    );
    return { ok: true, nextBuffs };
  }

  if (active.length < DISH_MAX_ACTIVE) {
    return {
      ok: true,
      nextBuffs: [...active, { recipeId, endsAt: now + addMs }],
    };
  }

  // Find the buff expiring soonest
  let oldestIdx = 0;
  for (let i = 1; i < active.length; i++) {
    if (active[i].endsAt < active[oldestIdx].endsAt) {
      oldestIdx = i;
    }
  }
  const oldest = active[oldestIdx];

  if (!replaceOldest) {
    return {
      ok: false,
      needsConfirmReplace: true,
      replacedRecipeId: oldest.recipeId,
    };
  }

  const nextBuffs = active.map((b, idx) =>
    idx === oldestIdx ? { recipeId, endsAt: now + addMs } : b
  );
  return { ok: true, replacedRecipeId: oldest.recipeId, nextBuffs };
}

/**
 * Computes offline gold/exp multipliers for active dish buffs proportional to
 * the overlap ratio: min(elapsed, remaining) / elapsed (§2.4.2).
 */
export function computeOfflineDishOverlap(
  activeBuffs: ActiveDishBuff[],
  lastSavedAt: number,
  cappedSec: number
): { goldMult: number; expMult: number } {
  let goldMult = 1;
  let expMult = 1;
  if (cappedSec <= 0) return { goldMult, expMult };

  for (const buff of activeBuffs) {
    if (buff.endsAt <= lastSavedAt) continue;
    const recipe = DISH_RECIPE_MAP[buff.recipeId];
    if (!recipe) continue;
    const remainingSec = Math.max(0, (buff.endsAt - lastSavedAt) / 1000);
    const overlapRatio = Math.min(cappedSec, remainingSec) / cappedSec;
    if (recipe.effects.goldMult && recipe.effects.goldMult > 1) {
      goldMult *= 1 + (recipe.effects.goldMult - 1) * overlapRatio;
    }
    if (recipe.effects.expMult && recipe.effects.expMult > 1) {
      expMult *= 1 + (recipe.effects.expMult - 1) * overlapRatio;
    }
  }

  return { goldMult, expMult };
}
