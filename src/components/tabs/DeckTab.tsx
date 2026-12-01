import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import { resolveHeroCombatForm } from '../../data/dualFormCombat';
import { KFA_TRIO_IDS, MEME_AVENGERS_IDS, SYNERGIES } from '../../data/synergies';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import { getDispatchedHeroIds } from '../../systems/expedition';
import { CharacterDef, RARITY_META, RARITY_ORDER } from '../../types/game';
import { Button, SectionHeader } from '../../ui';
import {
  CheckIcon,
  LockIcon,
  RoleIcon,
  ShieldIcon,
  SparkleIcon,
  StarIcon,
} from '../../ui/icons/GameIcons';
import { getHeroDisplayName } from '../../utils/sdRenderer';
import { HeroAvatar } from '../HeroAvatar';

type PoolFilter = 'ALL' | 'BENCH' | 'IN_DECK' | 'DISPATCHED';

const hasFaction = (hero: CharacterDef, f: CharacterDef['faction']) =>
  hero.faction === f || hero.subFaction === f;

function getSynergyProgress(
  synId: string,
  heroes: CharacterDef[]
): { chipLabel: string; ratioText: string; pct: number } {
  switch (synId) {
    case 'grand_coalition': {
      const con = heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length;
      const prog = heroes.filter((h) => hasFaction(h, 'PROGRESSIVE')).length;
      const matched = Math.min(2, con) + Math.min(2, prog);
      const pct = Math.min(100, (matched / 4) * 100);
      return {
        chipLabel: `대연정 ${matched}/4`,
        ratioText: `보수 ${con}/2 · 진보 ${prog}/2`,
        pct,
      };
    }
    case 'timeless_summit': {
      const hasS = heroes.some((h) => h.isSejong) ? 1 : 0;
      const hasP = heroes.some((h) => h.isPresident) ? 1 : 0;
      return {
        chipLabel: `정상회담 ${hasS + hasP}/2`,
        ratioText: `세종 ${hasS}/1 · 대통령 ${hasP}/1`,
        pct: ((hasS + hasP) / 2) * 100,
      };
    }
    case 'hearing_allstars': {
      const n = heroes.filter((h) => h.role === 'RANGED').length;
      return {
        chipLabel: `원딜 ${n}/4`,
        ratioText: `${n} / 4명`,
        pct: Math.min(100, (n / 4) * 100),
      };
    }
    case 'plenary_quorum': {
      const n = heroes.length;
      return {
        chipLabel: `10인 ${n}/10`,
        ratioText: `${n} / 10명`,
        pct: Math.min(100, (n / 10) * 100),
      };
    }
    case 'historical_legends': {
      const n = heroes.filter((h) => h.faction === 'HISTORICAL').length;
      return {
        chipLabel: `역사 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'conservative_oneteam': {
      const n = heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length;
      return {
        chipLabel: `보수 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'progressive_scrum': {
      const n = heroes.filter((h) => hasFaction(h, 'PROGRESSIVE')).length;
      return {
        chipLabel: `진보 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'casting_vote': {
      const n = heroes.filter((h) => h.faction === 'THIRD_PARTY').length;
      return {
        chipLabel: `제3 ${n}/2`,
        ratioText: `${n} / 2명`,
        pct: Math.min(100, (n / 2) * 100),
      };
    }
    case 'kfa_reform_committee': {
      const n = heroes.filter((h) => KFA_TRIO_IDS.has(h.id)).length;
      return {
        chipLabel: `축협특위 ${n}/2`,
        ratioText: `${n} / 2명`,
        pct: Math.min(100, (n / 2) * 100),
      };
    }
    case 'meme_avengers': {
      const n = heroes.filter((h) => MEME_AVENGERS_IDS.has(h.id)).length;
      return {
        chipLabel: `밈스타 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'transcendent_four': {
      const n = heroes.filter((h) => h.rarity === 'TRANSCENDENT').length;
      return {
        chipLabel: `4대초월 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'yeouido_underdog_strike': {
      const n = heroes.filter((h) => h.rarity === 'NORMAL' || h.rarity === 'RARE').length;
      return {
        chipLabel: `총파업 ${n}/4`,
        ratioText: `${n} / 4명`,
        pct: Math.min(100, (n / 4) * 100),
      };
    }
    default: {
      const found = SYNERGIES.find((s) => s.id === synId);
      return { chipLabel: found ? found.name : '시너지', ratioText: '', pct: 0 };
    }
  }
}

export const DeckTab: React.FC = () => {
  const { state, bonuses, toggleDeckHero, autoBuildBestDeck, showToast } = useGame();

  const [selectedSlotHeroId, setSelectedSlotHeroId] = useState<string | null>(null);
  const [undoRemovedId, setUndoRemovedId] = useState<string | null>(null);
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('ALL');
  const [selectedSynergyId, setSelectedSynergyId] = useState<string | null>(null);
  const [showAllSynergies, setShowAllSynergies] = useState(false);

  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  // Clear selection if hero is no longer in deck
  useEffect(() => {
    if (selectedSlotHeroId && !state.deck.includes(selectedSlotHeroId)) {
      setSelectedSlotHeroId(null);
    }
  }, [state.deck, selectedSlotHeroId]);

  const dispatchedSet = useMemo(
    () => getDispatchedHeroIds(state.expeditions),
    [state.expeditions]
  );

  const deckDefs = useMemo(
    () =>
      state.deck
        .map((id) => {
          const def = CHARACTER_MAP[id];
          if (!def) return null;
          const variant = state.heroVariants[id] || state.satireMode || 'ANTI';
          const form = resolveHeroCombatForm(def, variant);
          return form.roleChanged ? { ...def, role: form.role } : def;
        })
        .filter((c): c is CharacterDef => Boolean(c)),
    [state.deck, state.heroVariants, state.satireMode]
  );

  const activeSynergyIds = useMemo(
    () => new Set(bonuses.synergies.active.map((s) => s.id)),
    [bonuses.synergies.active]
  );

  const ownedSorted = useMemo(() => {
    return Object.keys(state.ownedHeroes)
      .map((id) => CHARACTER_MAP[id])
      .filter((c): c is CharacterDef => Boolean(c))
      .sort((a, b) => {
        const aDisp = dispatchedSet.has(a.id) ? 1 : 0;
        const bDisp = dispatchedSet.has(b.id) ? 1 : 0;
        if (aDisp !== bDisp) return aDisp - bDisp;
        const rDiff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
        if (rDiff !== 0) return rDiff;
        const ao = state.ownedHeroes[a.id];
        const bo = state.ownedHeroes[b.id];
        if ((bo?.stars || 0) !== (ao?.stars || 0)) {
          return (bo?.stars || 0) - (ao?.stars || 0);
        }
        return (bo?.breakthrough || 0) - (ao?.breakthrough || 0);
      });
  }, [state.ownedHeroes, dispatchedSet]);

  const filteredPool = useMemo(() => {
    return ownedSorted.filter((hero) => {
      const inDeck = state.deck.includes(hero.id);
      const disp = dispatchedSet.has(hero.id);
      if (poolFilter === 'IN_DECK') return inDeck;
      if (poolFilter === 'DISPATCHED') return disp;
      if (poolFilter === 'BENCH') return !inDeck && !disp;
      return true;
    });
  }, [ownedSorted, poolFilter, state.deck, dispatchedSet]);

  const removeHeroWithUndo = (heroId: string) => {
    if (state.deck.length <= 1) {
      haptic.error();
      showToast('최소 1명의 정치인은 출전해야 합니다.');
      return;
    }
    toggleDeckHero(heroId);
    setSelectedSlotHeroId(null);
    setUndoRemovedId(heroId);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoRemovedId(null), 3200);
  };

  const handleSlotTap = (heroId: string) => {
    haptic.tap();
    if (selectedSlotHeroId === heroId) {
      removeHeroWithUndo(heroId);
    } else {
      setSelectedSlotHeroId(heroId);
    }
  };

  const handleUndoRemove = () => {
    if (!undoRemovedId) return;
    haptic.tap();
    if (!state.deck.includes(undoRemovedId) && !dispatchedSet.has(undoRemovedId)) {
      toggleDeckHero(undoRemovedId);
    }
    setUndoRemovedId(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handlePoolHeroTap = (hero: CharacterDef) => {
    const isDispatched = dispatchedSet.has(hero.id);
    if (isDispatched) {
      haptic.error();
      showToast(`${getHeroDisplayName(hero)}: 지역구 파견 중이라 편성할 수 없습니다.`);
      return;
    }
    const inDeck = state.deck.includes(hero.id);
    if (inDeck) {
      removeHeroWithUndo(hero.id);
      return;
    }
    haptic.tap();
    toggleDeckHero(hero.id);
  };

  const visibleSynergies = useMemo(() => {
    if (showAllSynergies) return SYNERGIES;
    if (selectedSynergyId) {
      const found = SYNERGIES.find((s) => s.id === selectedSynergyId);
      return found ? [found] : bonuses.synergies.active;
    }
    return bonuses.synergies.active.length > 0
      ? bonuses.synergies.active
      : SYNERGIES.slice(0, 2);
  }, [showAllSynergies, selectedSynergyId, bonuses.synergies.active]);

  const selectedSlotDef = selectedSlotHeroId ? CHARACTER_MAP[selectedSlotHeroId] : null;
  const undoRemovedDef = undoRemovedId ? CHARACTER_MAP[undoRemovedId] : null;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-2.5 pt-2 pb-1.5">
        <SectionHeader
          title={`10인 군중 편성 (${state.deck.length}/10)`}
          subtitle={`발동 시너지 ${bonuses.synergies.active.length}개 · 파견 중 ${dispatchedSet.size}명`}
          icon={<ShieldIcon size={18} />}
          right={
            <Button
              variant="gold"
              size="sm"
              hapticTap
              leftIcon={<SparkleIcon size={14} />}
              onClick={() => {
                setSelectedSlotHeroId(null);
                autoBuildBestDeck();
              }}
              className="!min-h-[44px]"
            >
              스마트 자동편성
            </Button>
          }
        />
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 pb-3 space-y-2.5">
        {/* 10-Slot Formation Grid (2x5) */}
        <div className="ui-frame ui-frame--ornate p-2 space-y-1.5">
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: 10 }).map((_, idx) => {
              const heroId = state.deck[idx];
              const def = heroId ? CHARACTER_MAP[heroId] : null;
              const owned = heroId ? state.ownedHeroes[heroId] : null;

              if (!def || !owned) {
                return (
                  <div
                    key={idx}
                    className="ui-slot min-h-[66px] border border-dashed border-gold-700/45 flex flex-col items-center justify-center gap-0.5 text-tx-dim"
                  >
                    <span className="text-label font-extrabold leading-none">+</span>
                    <span className="text-badge num leading-none">{idx + 1}</span>
                  </div>
                );
              }

              const isSelected = selectedSlotHeroId === heroId;
              return (
                <button
                  key={heroId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSlotTap(heroId)}
                  data-rarity={def.rarity}
                  className={`rarity-frame min-h-[66px] p-1 flex flex-col items-center justify-between relative overflow-hidden transition-transform active:translate-y-[1px] ${
                    isSelected
                      ? 'ring-2 ring-gold-200 shadow-[0_0_12px_rgba(233,196,106,0.55)]'
                      : ''
                  }`}
                >
                  <span className="absolute top-0.5 left-0.5 px-1 rounded-xs bg-ink-950/85 text-badge num leading-none text-tx-hi">
                    {owned.level}
                  </span>
                  {owned.stars > 0 && (
                    <span
                      className={`absolute top-0.5 right-0.5 inline-flex items-center text-badge num leading-none ${
                        owned.stars > 10
                          ? 'text-sky-300'
                          : owned.stars > 5
                            ? 'text-dan-300'
                            : 'text-gold-300'
                      }`}
                    >
                      <StarIcon
                        size={9}
                        crimson={owned.stars > 5 && owned.stars <= 10}
                        moon={owned.stars > 10}
                      />
                      {owned.stars > 10
                        ? owned.stars - 10
                        : owned.stars > 5
                          ? owned.stars - 5
                          : owned.stars}
                    </span>
                  )}
                  {(owned.breakthrough || 0) > 0 && (
                    <span className="absolute bottom-[18px] right-0.5 px-1 py-[1px] rounded-xs bg-patina-900/95 border border-patina-400/80 text-[9.5px] font-extrabold num leading-none text-patina-200 z-10">
                      +{owned.breakthrough}
                    </span>
                  )}

                  <HeroAvatar heroId={heroId} className="w-10 h-10 mt-2.5" />

                  <span className="text-badge font-bold text-tx-hi truncate w-full text-center leading-tight">
                    {getHeroDisplayName(def)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selection Confirmation Bar (prevents accidental unequip, §1.1 U11) */}
          {selectedSlotDef && (
            <div className="ui-slot px-2.5 py-1.5 flex items-center justify-between gap-2">
              <span className="text-cap text-gold-200 truncate">
                <strong>{getHeroDisplayName(selectedSlotDef)}</strong> 선택됨 · 다시 탭하면 해제
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedSlotHeroId(null)}
                  className="min-h-[44px] px-2.5 text-cap font-bold text-tx-lo"
                >
                  취소
                </button>
                <Button
                  variant="red"
                  size="sm"
                  onClick={() => removeHeroWithUndo(selectedSlotDef.id)}
                  className="!min-h-[44px]"
                >
                  해제
                </Button>
              </div>
            </div>
          )}

          {/* 3-second Undo Bar after unequip */}
          {!selectedSlotDef && undoRemovedDef && (
            <div className="ui-slot px-2.5 py-1.5 flex items-center justify-between gap-2 border border-patina-600/60">
              <span className="text-cap text-tx-md truncate">
                {getHeroDisplayName(undoRemovedDef)} 편성 해제됨
              </span>
              <Button
                variant="patina"
                size="sm"
                onClick={handleUndoRemove}
                className="!min-h-[44px] shrink-0"
              >
                되돌리기
              </Button>
            </div>
          )}
        </div>

        {/* Synergy Progress Strip + Ornate Synergy Cards */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <SparkleIcon size={15} />
              <span className="font-display text-label text-gold-200">
                진영 · 조합 시너지
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                setSelectedSynergyId(null);
                setShowAllSynergies((v) => !v);
              }}
              className="min-h-[44px] px-2 text-cap font-bold text-gold-300"
            >
              {showAllSynergies ? '요약 보기' : `전체 ${SYNERGIES.length}종 보기`}
            </button>
          </div>

          {/* Horizontal Live Progress Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto game-scroll">
            {SYNERGIES.map((syn) => {
              const active = activeSynergyIds.has(syn.id);
              const prog = getSynergyProgress(syn.id, deckDefs);
              const selected = selectedSynergyId === syn.id && !showAllSynergies;

              return (
                <button
                  key={syn.id}
                  type="button"
                  onClick={() => {
                    haptic.tap();
                    setShowAllSynergies(false);
                    setSelectedSynergyId((prev) => (prev === syn.id ? null : syn.id));
                  }}
                  className="shrink-0 min-h-[44px] flex items-center"
                >
                  <span
                    className={`h-8 px-2.5 rounded-xs border inline-flex items-center gap-1 text-cap font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-patina-900/95 border-patina-400 text-patina-200'
                        : selected
                          ? 'bg-gold-900/70 border-gold-400 text-gold-200'
                          : 'bg-ink-900 border-ink-600 text-tx-lo'
                    }`}
                  >
                    {active && <CheckIcon size={12} className="text-patina-300" />}
                    <span>{prog.chipLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ornate Synergy Detail Cards */}
          <div className="space-y-1.5">
            {visibleSynergies.map((syn) => {
              const active = activeSynergyIds.has(syn.id);
              const prog = getSynergyProgress(syn.id, deckDefs);
              return (
                <div
                  key={syn.id}
                  className={`ui-frame p-2.5 ${
                    active ? 'ui-frame--patina ui-frame--ornate' : 'border-ink-600/80 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-label text-tx-hi truncate">
                          {syn.name}
                        </span>
                        <span className="text-badge num text-tx-lo shrink-0">
                          {prog.ratioText}
                        </span>
                      </div>
                      <div className="text-cap text-tx-lo mt-0.5">{syn.conditionText}</div>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-xs text-badge border ${
                        active
                          ? 'bg-patina-900 border-patina-400 text-patina-200'
                          : 'bg-ink-950 border-ink-600 text-tx-lo'
                      }`}
                    >
                      {active ? '발동 중' : '미발동'}
                    </span>
                  </div>
                  <div className="ui-bar h-1.5 mt-1.5">
                    <div
                      className={`ui-bar__fill ${
                        active
                          ? 'bg-gradient-to-r from-patina-500 to-patina-300'
                          : 'bg-gold-600/80'
                      }`}
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                  <div className="text-cap font-extrabold text-gold-200 mt-1.5">
                    {syn.effectText}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Owned Pool Picker (4-col grid with clear "파견중" lock state) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-label text-gold-200">
              보유 정치인 ({ownedSorted.length})
            </span>
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'ALL', label: '전체' },
                  { id: 'BENCH', label: '대기' },
                  { id: 'IN_DECK', label: '출전' },
                  { id: 'DISPATCHED', label: '파견중' },
                ] as const
              ).map((f) => {
                const active = poolFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      haptic.tap();
                      setPoolFilter(f.id);
                    }}
                    className="min-h-[44px] flex items-center"
                  >
                    <span
                      className={`h-7 px-2 rounded-xs border text-badge inline-flex items-center whitespace-nowrap ${
                        active
                          ? 'bg-gold-500/20 border-gold-400 text-gold-200'
                          : 'bg-ink-900 border-ink-600 text-tx-lo'
                      }`}
                    >
                      {f.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPool.length === 0 ? (
            <div className="ui-frame p-4 text-center text-cap text-tx-lo">
              해당 상태의 정치인이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {filteredPool.map((hero) => {
                const owned = state.ownedHeroes[hero.id];
                const inDeck = state.deck.includes(hero.id);
                const isDispatched = dispatchedSet.has(hero.id);

                return (
                  <button
                    key={hero.id}
                    type="button"
                    aria-disabled={isDispatched}
                    onClick={() => handlePoolHeroTap(hero)}
                    className={`flex flex-col text-left transition-transform ${
                      isDispatched ? 'opacity-80 cursor-not-allowed' : 'active:translate-y-[1px]'
                    }`}
                  >
                    <div
                      data-rarity={hero.rarity}
                      className={`rarity-frame relative aspect-square w-full overflow-hidden flex items-center justify-center ${
                        inDeck ? 'ring-2 ring-patina-400' : ''
                      }`}
                    >
                      <HeroAvatar
                        heroId={hero.id}
                        className={`w-full h-full pt-3.5 pb-3 px-1.5 ${
                          isDispatched ? 'grayscale brightness-50' : inDeck ? 'brightness-75' : ''
                        }`}
                      />

                      <span className="absolute top-0.5 left-0.5 px-1 rounded-xs bg-ink-950/85 text-badge num leading-none text-tx-hi">
                        Lv.{owned?.level || 1}
                      </span>

                      <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-xs bg-ink-950/85 flex items-center justify-center">
                        <RoleIcon
                          role={
                            resolveHeroCombatForm(
                              hero,
                              state.heroVariants[hero.id] || state.satireMode || 'ANTI'
                            ).role
                          }
                          size={11}
                        />
                      </span>

                      {/* Clear Dispatched Lock Overlay */}
                      {isDispatched && (
                        <div className="absolute inset-0 bg-ink-950/55 flex flex-col items-center justify-center gap-0.5 p-1">
                          <LockIcon size={16} />
                          <span className="px-1.5 py-0.5 rounded-xs bg-dan-500/95 border border-gold-300/70 text-badge text-tx-hi leading-none shadow">
                            파견중
                          </span>
                        </div>
                      )}

                      {/* In-Deck Check Ribbon */}
                      {!isDispatched && inDeck && (
                        <div className="absolute inset-x-0 bottom-0 py-0.5 bg-patina-700/95 flex items-center justify-center gap-0.5 text-badge text-tx-hi leading-none">
                          <CheckIcon size={11} />
                          <span>출전중</span>
                        </div>
                      )}

                      {/* Bench Rarity + Stars */}
                      {!isDispatched && !inDeck && (
                        <div className="absolute inset-x-0 bottom-0 px-1 py-0.5 bg-gradient-to-t from-ink-950/95 to-transparent flex items-center justify-between text-badge leading-none">
                          <span className={RARITY_META[hero.rarity].textColor}>
                            {RARITY_META[hero.rarity].short}
                          </span>
                          {owned && owned.stars > 0 && (
                            <span
                              className={`inline-flex items-center gap-0.5 num ${
                                owned.stars > 10
                                  ? 'text-sky-300'
                                  : owned.stars > 5
                                    ? 'text-dan-300'
                                    : 'text-gold-300'
                              }`}
                            >
                              <StarIcon
                                size={9}
                                crimson={owned.stars > 5 && owned.stars <= 10}
                                moon={owned.stars > 10}
                              />
                              {owned.stars > 10
                                ? owned.stars - 10
                                : owned.stars > 5
                                  ? owned.stars - 5
                                  : owned.stars}
                              {owned.breakthrough ? `+${owned.breakthrough}` : ''}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <span
                      className={`text-[10.5px] font-bold text-center break-keep line-clamp-2 w-full mt-0.5 leading-[1.15] ${
                        isDispatched ? 'text-tx-lo' : 'text-tx-hi'
                      }`}
                    >
                      {getHeroDisplayName(hero)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
