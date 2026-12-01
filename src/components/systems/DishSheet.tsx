import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import {
  DISH_MAX_ACTIVE,
  DISH_MAX_STACK_MIN,
  DISH_RECIPE_MAP,
  DISH_RECIPES,
  DISH_UNLOCK_STAGE,
  INGREDIENT_META,
  INGREDIENTS_ORDER,
} from '../../data/dishes';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import { canAffordDish, pruneExpiredBuffs } from '../../systems/dishes';
import { DishRecipeDef, IngredientId } from '../../types/game';
import {
  BottomSheet,
  Button,
  ClockIcon,
  DishIcon,
  IngredientIcon,
  LockIcon,
  Overlay,
  SparkleIcon,
  TitlePlate,
} from '../../ui';
import { HeroAvatar } from '../HeroAvatar';

const DINING_CHEERS_LINES = [
  '건배! 오늘 본회의도 원팀 가즈아!',
  '불판 위에서 단결하면 보스도 컷!',
  '이 맛에 여의도 야근 버틴다~!',
  '회식 버프 풀가동! 지지율 떡상!',
];

const SteamWispSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    width="20"
    height="16"
    viewBox="0 0 20 16"
    fill="none"
    aria-hidden="true"
    className={className}
    style={style}
  >
    <path
      d="M5.5 14C4 11.4 7 9.2 5.5 6.4C4.7 4.9 5.3 3.4 6.4 2.2"
      stroke="#fff3d6"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.88"
    />
    <path
      d="M10.2 14.5C8.6 11.6 11.8 9.2 10.2 6.1C9.3 4.4 10 2.8 11.1 1.5"
      stroke="#f7e2a1"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M14.8 14C13.4 11.5 16.2 9.4 14.8 6.8C14.1 5.4 14.7 4 15.6 2.8"
      stroke="#fff3d6"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.8"
    />
  </svg>
);

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

function formatEffectTags(recipe: DishRecipeDef): string[] {
  const e = recipe.effects;
  const tags: string[] = [];
  if (e.atkMult) tags.push(`공격력 ×${e.atkMult.toFixed(2)}`);
  if (e.hpMult) tags.push(`체력 ×${e.hpMult.toFixed(2)}`);
  if (e.critDmgPct) tags.push(`치명 피해 +${e.critDmgPct}%p`);
  if (e.goldMult) tags.push(`세비 ×${e.goldMult.toFixed(1)}`);
  if (e.expMult) tags.push(`지지율 ×${e.expMult.toFixed(1)}`);
  if (e.finalMult) tags.push(`최종 피해 ×${e.finalMult.toFixed(1)}`);
  if (e.aspdMult) tags.push(`공격 속도 ×${e.aspdMult.toFixed(2)}`);
  return tags;
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export const DishSheet: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { state, cookDish } = useGame();
  const [now, setNow] = useState(() => Date.now());
  const [pendingReplace, setPendingReplace] = useState<{
    recipeId: string;
    replacedRecipeId: string;
  } | null>(null);
  const [cheersBanner, setCheersBanner] = useState<{
    name: string;
    effects: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [open]);

  useEffect(() => {
    if (!cheersBanner) return;
    const t = window.setTimeout(() => setCheersBanner(null), 1050);
    return () => window.clearTimeout(t);
  }, [cheersBanner]);

  const isUnlocked = state.maxStage >= DISH_UNLOCK_STAGE;
  const activeBuffs = useMemo(
    () => pruneExpiredBuffs(state.activeBuffs, now),
    [state.activeBuffs, now]
  );
  const activeMap = useMemo(
    () => new Map(activeBuffs.map((b) => [b.recipeId, b])),
    [activeBuffs]
  );

  // Pick 3 deployed heroes (fallback to owned heroes) for the cozy Pojangmacha dining table
  const diningHeroes = useMemo(() => {
    const validDeck = state.deck.filter((id) => Boolean(CHARACTER_MAP[id]));
    if (validDeck.length >= 3) return validDeck.slice(0, 3);
    const owned = Object.keys(state.ownedHeroes).filter(
      (id) => Boolean(CHARACTER_MAP[id]) && !validDeck.includes(id)
    );
    return [...validDeck, ...owned].slice(0, 3);
  }, [state.deck, state.ownedHeroes]);

  const cheersLine =
    DINING_CHEERS_LINES[Math.floor(now / 6000) % DINING_CHEERS_LINES.length];
  const primaryActiveRecipe =
    activeBuffs.length > 0 ? DISH_RECIPE_MAP[activeBuffs[0].recipeId] : null;

  const triggerCheers = (recipeId: string) => {
    const recipe = DISH_RECIPE_MAP[recipeId];
    if (!recipe) return;
    haptic.celebrate();
    setCheersBanner({
      name: recipe.name,
      effects: formatEffectTags(recipe).join(' · '),
    });
  };

  const handleCook = (recipeId: string) => {
    const res = cookDish(recipeId, false);
    if (res.needsConfirmReplace && res.replacedRecipeId) {
      haptic.tap();
      setPendingReplace({
        recipeId,
        replacedRecipeId: res.replacedRecipeId,
      });
      return;
    }
    if (res.ok) {
      triggerCheers(recipeId);
    }
  };

  const handleConfirmReplace = () => {
    if (!pendingReplace) return;
    const targetId = pendingReplace.recipeId;
    const res = cookDish(targetId, true);
    setPendingReplace(null);
    if (res.ok) {
      triggerCheers(targetId);
    }
  };

  const replacedRecipe = pendingReplace
    ? DISH_RECIPE_MAP[pendingReplace.replacedRecipeId]
    : null;
  const targetRecipe = pendingReplace ? DISH_RECIPE_MAP[pendingReplace.recipeId] : null;

  return (
    <>
      <BottomSheet
        open={open}
        onClose={onClose}
        id="dish-sheet"
        title="여의도 회식"
        subtitle={`동시 최대 ${DISH_MAX_ACTIVE}종 적용 · 동일 메뉴 최대 ${DISH_MAX_STACK_MIN / 60}시간 누적`}
        tone="gold"
        height="tall"
      >
      <div className="relative space-y-3">
        {/* Celebratory "건배!" Stamp Overlay (§2.4.4) */}
        {cheersBanner && (
          <div className="pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center px-4">
            <div className="ui-frame ui-frame--ornate bg-ink-950/95 px-5 py-3 flex flex-col items-center text-center gap-1 animate-stamp-slam shadow-[0_0_28px_rgba(233,196,106,0.45)]">
              <div className="inline-flex items-center gap-1.5">
                <DishIcon size={24} />
                <span className="font-display text-h1 num-gold">건배!</span>
              </div>
              <div className="text-label text-tx-hi">{cheersBanner.name}</div>
              <div className="text-badge text-patina-300">{cheersBanner.effects}</div>
            </div>
          </div>
        )}

        {/* Lock Banner if maxStage < 15 */}
        {!isUnlocked && (
          <div className="ui-frame ui-frame--danger p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <LockIcon size={20} />
              <div className="min-w-0">
                <div className="text-label text-dan-300">
                  스테이지 {DISH_UNLOCK_STAGE} 돌파 시 해금
                </div>
                <div className="text-cap text-tx-lo">
                  파견과 임무에서 회식 재료를 미리 모아두세요.
                </div>
              </div>
            </div>
            <span className="num text-label text-gold-200 shrink-0">
              {state.maxStage}/{DISH_UNLOCK_STAGE}
            </span>
          </div>
        )}

        {/* Lively Mini "여의도 회식 테이블" Pojangmacha Banner */}
        <div
          id="dish-dining-table"
          className={`ui-frame overflow-hidden ${
            primaryActiveRecipe ? 'ui-frame--ornate border-gold-400' : 'border-gold-700/60'
          }`}
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(22,12,8,0.68) 0%, rgba(16,10,8,0.88) 100%), url(${resolvePublicAsset('/assets/bg/bg_yeouido.webp')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
          }}
        >
          {/* Red & Cream Pojangmacha Awning Strip */}
          <div className="pojangmacha-awning h-3 w-full" />

          <div className="relative px-3 pt-2 pb-2.5">
            {/* Warm Tavern Lantern Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: primaryActiveRecipe
                  ? 'radial-gradient(65% 80% at 50% 60%, rgba(242,169,76,0.28), transparent 72%)'
                  : 'radial-gradient(60% 70% at 50% 70%, rgba(201,162,39,0.12), transparent 70%)',
              }}
            />

            <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <DishIcon size={15} />
                <span className="text-cap font-extrabold text-gold-200 truncate">
                  {primaryActiveRecipe
                    ? `여의도 회식 테이블 · ${primaryActiveRecipe.name}`
                    : '여의도 포장마차 대기석'}
                </span>
              </div>
              {primaryActiveRecipe ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-500/20 border border-gold-300/70 text-[11px] font-extrabold text-gold-100 leading-none shrink-0 animate-float">
                  <SparkleIcon size={11} />
                  건배 중!
                </span>
              ) : (
                <span className="text-[11px] font-bold text-tx-lo leading-none shrink-0">
                  메뉴 선택 대기
                </span>
              )}
            </div>

            {/* 3 Deployed Heroes Seated Around the Table */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="relative flex items-end justify-center gap-3 pt-1">
                {primaryActiveRecipe && (
                  <>
                    <SteamWispSvg className="pointer-events-none absolute -top-2 left-[24%] animate-steam-rise" />
                    <SteamWispSvg
                      className="pointer-events-none absolute -top-2.5 left-[50%] -translate-x-1/2 animate-steam-rise"
                      style={{ animationDelay: '0.65s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 left-[74%] animate-steam-rise"
                      style={{ animationDelay: '1.1s' }}
                    >
                      <SparkleIcon size={12} />
                    </span>
                  </>
                )}

                {diningHeroes.map((hid, idx) => {
                  const def = CHARACTER_MAP[hid];
                  return (
                    <div
                      key={`dine_${hid}`}
                      className="flex flex-col items-center gap-0.5"
                    >
                      <div
                        className={primaryActiveRecipe ? 'animate-dine-bob' : 'animate-town-idle'}
                        style={{ animationDelay: `${idx * 220}ms` }}
                      >
                        <HeroAvatar
                          heroId={hid}
                          showRarityFrame={Boolean(primaryActiveRecipe)}
                          className="w-12 h-12 p-0.5"
                        />
                      </div>
                      <span className="px-1.5 py-[1px] rounded-full bg-ink-950/90 border border-gold-700/45 text-[11px] font-bold text-tx-hi whitespace-nowrap leading-tight">
                        {def?.name ?? hid}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Wooden Table Surface */}
              <div className="mt-1.5 w-full rounded-sm bg-gradient-to-r from-[#4b2a12] via-[#75431c] to-[#4b2a12] border border-gold-500/60 px-2.5 py-1 flex items-center justify-between gap-2 shadow-inner">
                <span className="text-[11.5px] font-extrabold text-gold-100 truncate">
                  {primaryActiveRecipe
                    ? `“${cheersLine}”`
                    : '회식 메뉴를 열면 출전 영웅들이 모여 버프를 가동합니다!'}
                </span>
                {activeBuffs.length > 1 && (
                  <span className="shrink-0 px-1.5 py-0.5 rounded-xs bg-patina-800/90 text-[11px] font-extrabold text-patina-200 leading-none">
                    +{activeBuffs.length - 1}종 동시
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 1. Four Ingredient Counts */}
        <div className="grid grid-cols-4 gap-1.5">
          {INGREDIENTS_ORDER.map((ingId) => {
            const meta = INGREDIENT_META[ingId];
            const qty = state.ingredients[ingId] || 0;
            return (
              <div
                key={ingId}
                className={`ui-slot p-2 flex flex-col items-center text-center gap-1 ${
                  meta.rare ? 'border border-gold-500/50' : ''
                }`}
              >
                <IngredientIcon id={ingId} size={22} />
                <span
                  className={`text-badge leading-none ${
                    meta.rare ? 'text-gold-300' : 'text-tx-md'
                  }`}
                >
                  {meta.name}
                </span>
                <span className="num text-label text-tx-hi leading-none">{qty}</span>
              </div>
            );
          })}
        </div>

        {/* 2. Active Buffs (max 2) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-cap">
            <span className="font-bold text-patina-300">진행 중인 회식 버프</span>
            <span className="num text-tx-lo">
              {activeBuffs.length} / {DISH_MAX_ACTIVE}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1].map((slotIdx) => {
              const buff = activeBuffs[slotIdx];
              const recipe = buff ? DISH_RECIPE_MAP[buff.recipeId] : null;
              if (!buff || !recipe) {
                return (
                  <div
                    key={slotIdx}
                    className="ui-slot min-h-[62px] px-2.5 py-2 flex flex-col items-center justify-center text-center text-cap text-tx-dim"
                  >
                    <span>빈 버프 슬롯</span>
                  </div>
                );
              }
              const remainMs = Math.max(0, buff.endsAt - now);
              const pct = Math.min(
                100,
                Math.round((remainMs / (DISH_MAX_STACK_MIN * 60_000)) * 100)
              );
              return (
                <div
                  key={buff.recipeId}
                  className="ui-frame ui-frame--patina p-2 space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-cap font-bold text-tx-hi truncate">
                      {recipe.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 num text-badge text-patina-200 shrink-0">
                      <ClockIcon size={11} />
                      {formatRemaining(remainMs)}
                    </span>
                  </div>
                  <div className="text-badge text-gold-200 truncate">
                    {formatEffectTags(recipe).join(' · ')}
                  </div>
                  <div className="ui-bar h-1">
                    <div
                      className="ui-bar__fill bg-gradient-to-r from-patina-600 to-patina-300"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Six Dish Recipe Cards */}
        <div className="space-y-2">
          <div className="text-cap font-bold text-gold-200">회식 메뉴 (6종)</div>
          {DISH_RECIPES.map((recipe) => {
            const affordable = canAffordDish(state.ingredients, recipe.id);
            const activeEntry = activeMap.get(recipe.id);
            const costEntries = Object.entries(recipe.cost) as Array<[IngredientId, number]>;
            const effectTags = formatEffectTags(recipe);

            return (
              <div
                key={recipe.id}
                className={`ui-frame p-2.5 space-y-2 ${
                  activeEntry ? 'ui-frame--patina' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-label text-tx-hi">{recipe.name}</span>
                      <span className="px-1.5 py-0.5 rounded-xs bg-ink-950 text-badge text-gold-300 num">
                        {recipe.durationMin}분
                      </span>
                      {activeEntry && (
                        <span className="px-1.5 py-0.5 rounded-xs bg-patina-700/80 text-badge text-patina-200">
                          적용 중
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {effectTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded-xs bg-patina-900/70 border border-patina-600/60 text-badge text-patina-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p className="text-cap text-tx-lo">{recipe.flavor}</p>
                  </div>
                </div>

                {/* Cost chips + Cook CTA */}
                <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-ink-700/60">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {costEntries.map(([ingId, need]) => {
                      const have = state.ingredients[ingId] || 0;
                      const enough = have >= need;
                      return (
                        <span
                          key={ingId}
                          className={`ui-slot px-2 py-1 inline-flex items-center gap-1 text-badge ${
                            enough ? 'text-tx-hi' : 'text-dan-300 border border-dan-700/70'
                          }`}
                        >
                          <IngredientIcon id={ingId} size={14} />
                          <span className="num">
                            {have}/{need}
                          </span>
                        </span>
                      );
                    })}
                  </div>

                  <Button
                    variant={activeEntry ? 'patina' : 'gold'}
                    size="sm"
                    disabled={!isUnlocked || !affordable}
                    onClick={() => handleCook(recipe.id)}
                    className="min-h-[44px] px-3.5 shrink-0"
                  >
                    {activeEntry ? '시간 연장' : '회식 열기'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>

      {/* Replacement Confirmation Overlay (strictly inside frame above sheet) */}
      <Overlay
        open={Boolean(pendingReplace)}
        onClose={() => setPendingReplace(null)}
        align="center"
        zIndexClass="z-[60]"
        ariaLabel="회식 버프 교체 확인"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="ui-frame ui-frame--ornate w-full max-w-[340px] p-4 space-y-3 animate-modal-pop"
        >
          <div className="flex justify-center">
            <TitlePlate size="sm" tone="gold">
              회식 버프 교체
            </TitlePlate>
          </div>
          <p className="text-body text-tx-md text-center">
            이미 2종의 회식 버프가 적용 중입니다. 가장 먼저 끝나는{' '}
            <span className="text-dan-300 font-bold">
              {replacedRecipe?.name ?? '기존 버프'}
            </span>
            을(를){' '}
            <span className="text-gold-200 font-bold">
              {targetRecipe?.name ?? '새 회식'}
            </span>
            (으)로 교체할까요?
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="ink"
              fullWidth
              onClick={() => setPendingReplace(null)}
              hapticTap
            >
              취소
            </Button>
            <Button variant="gold" fullWidth onClick={handleConfirmReplace}>
              교체하고 열기
            </Button>
          </div>
        </div>
      </Overlay>
    </>
  );
};
