import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTER_MAP } from '../../data/characters';
import { resolveHeroCombatForm } from '../../data/dualFormCombat';
import {
  GLOBAL_TYCOON_IDS,
  KFA_TRIO_IDS,
  MEME_AVENGERS_IDS,
  SYNERGIES,
} from '../../data/synergies';
import { haptic } from '../../hooks/useHoldRepeat';
import { useBattleMode, useGame } from '../../state/gameStore';
import { getDispatchedHeroIds } from '../../systems/expedition';
import {
  FORMATION_COL_ORDER,
  FORMATION_COLUMNS,
  getColumnSlotCount,
  getFormationCellOccupant,
} from '../../systems/formation';
import {
  CharacterDef,
  FormationCol,
  FormationCoord,
  FormationRow,
  RARITY_META,
  RARITY_ORDER,
} from '../../types/game';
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
        chipLabel: `초월의회 ${n}/3`,
        ratioText: `${n} / 3명`,
        pct: Math.min(100, (n / 3) * 100),
      };
    }
    case 'global_tycoons': {
      const n = heroes.filter((h) => GLOBAL_TYCOON_IDS.has(h.id)).length;
      return {
        chipLabel: `글로벌 ${n}/2`,
        ratioText: `${n} / 2명`,
        pct: Math.min(100, (n / 2) * 100),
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
  const {
    state,
    bonuses,
    toggleDeckHero,
    autoBuildBestDeck,
    moveFormationHero,
    autoArrangeFormation,
    showToast,
  } = useGame();
  const battleMode = useBattleMode();

  const [selectedSlotHeroId, setSelectedSlotHeroId] = useState<string | null>(null);
  const [selectedEmptyCell, setSelectedEmptyCell] = useState<FormationCoord | null>(null);
  const [undoRemovedId, setUndoRemovedId] = useState<string | null>(null);
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('ALL');
  const [selectedSynergyId, setSelectedSynergyId] = useState<string | null>(null);
  const [showAllSynergies, setShowAllSynergies] = useState(false);

  const undoTimerRef = useRef<number | null>(null);
  const formationMap = bonuses.formationMap;
  const isBattleLocked = battleMode !== 'IDLE_STAGE';

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isBattleLocked) {
      setSelectedSlotHeroId(null);
      setSelectedEmptyCell(null);
    }
  }, [isBattleLocked]);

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

  const notifyBattleLocked = () => {
    haptic.error();
    showToast('특수 전투 중에는 편성과 진형을 변경할 수 없습니다.');
  };

  const removeHeroWithUndo = (heroId: string) => {
    if (isBattleLocked) {
      notifyBattleLocked();
      return;
    }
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

  const handleOccupiedCellTap = (heroId: string, coord: FormationCoord) => {
    if (isBattleLocked) {
      notifyBattleLocked();
      return;
    }
    haptic.tap();
    if (!selectedSlotHeroId) {
      setSelectedEmptyCell(null);
      setSelectedSlotHeroId(heroId);
      return;
    }
    if (selectedSlotHeroId === heroId) {
      // Re-tapping the selected hero cancels selection cleanly (use the explicit '해제' button to unequip)
      setSelectedSlotHeroId(null);
      return;
    }
    const prevName = CHARACTER_MAP[selectedSlotHeroId]
      ? getHeroDisplayName(CHARACTER_MAP[selectedSlotHeroId])
      : selectedSlotHeroId;
    const nextName = CHARACTER_MAP[heroId]
      ? getHeroDisplayName(CHARACTER_MAP[heroId])
      : heroId;
    moveFormationHero(selectedSlotHeroId, coord);
    setSelectedSlotHeroId(null);
    setSelectedEmptyCell(null);
    showToast(`${prevName} ↔ ${nextName} 진형 자리 교체!`);
  };

  const handleEmptyCellTap = (coord: FormationCoord) => {
    if (isBattleLocked) {
      notifyBattleLocked();
      return;
    }
    haptic.tap();
    if (selectedSlotHeroId) {
      const heroDef = CHARACTER_MAP[selectedSlotHeroId];
      const colLabel = FORMATION_COLUMNS[coord.col].label;
      moveFormationHero(selectedSlotHeroId, coord);
      setSelectedSlotHeroId(null);
      setSelectedEmptyCell(null);
      showToast(
        `${heroDef ? getHeroDisplayName(heroDef) : selectedSlotHeroId} → ${colLabel} 배치 완료!`
      );
      return;
    }
    if (
      selectedEmptyCell &&
      selectedEmptyCell.col === coord.col &&
      selectedEmptyCell.row === coord.row
    ) {
      setSelectedEmptyCell(null);
    } else {
      setSelectedEmptyCell(coord);
    }
  };

  const handleUndoRemove = () => {
    if (!undoRemovedId) return;
    if (isBattleLocked) {
      notifyBattleLocked();
      return;
    }
    haptic.tap();
    if (!state.deck.includes(undoRemovedId) && !dispatchedSet.has(undoRemovedId)) {
      toggleDeckHero(undoRemovedId);
    }
    setUndoRemovedId(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handlePoolHeroTap = (hero: CharacterDef) => {
    if (isBattleLocked) {
      notifyBattleLocked();
      return;
    }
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
    if (selectedEmptyCell && state.deck.length < 10) {
      const target = selectedEmptyCell;
      setSelectedEmptyCell(null);
      window.setTimeout(() => {
        moveFormationHero(hero.id, target);
      }, 0);
    }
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
          title={`3열 전술 진형 (${state.deck.length}/10)`}
          subtitle={`오라 ${bonuses.teamPassives.active.length} · 시너지 ${bonuses.synergies.active.length}${bonuses.resonanceLevel > 1 ? ` · 공명 Lv.${bonuses.resonanceLevel}` : ''}`}
          icon={<ShieldIcon size={18} />}
          right={
            <div className="flex items-center gap-1">
              <Button
                variant="ink"
                size="sm"
                hapticTap
                disabled={isBattleLocked}
                onClick={() => {
                  setSelectedSlotHeroId(null);
                  setSelectedEmptyCell(null);
                  autoArrangeFormation();
                }}
                className="!min-h-[44px] !px-2"
              >
                정렬
              </Button>
              <Button
                variant="gold"
                size="sm"
                hapticTap
                disabled={isBattleLocked}
                leftIcon={<SparkleIcon size={13} />}
                onClick={() => {
                  setSelectedSlotHeroId(null);
                  setSelectedEmptyCell(null);
                  autoBuildBestDeck();
                }}
                className="!min-h-[44px] !px-2.5"
              >
                자동편성
              </Button>
            </div>
          }
        />
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 pb-3 space-y-2.5">
        {/* Special Battle Formation Lock Banner (P0-2) */}
        {isBattleLocked && (
          <div className="ui-frame ui-frame--danger px-2.5 py-2 flex items-center gap-2">
            <LockIcon size={16} className="shrink-0 text-dan-300" />
            <div className="min-w-0">
              <div className="text-cap font-extrabold text-dan-200">
                특수 전투 진행 중 · 진형/덱 편집 잠금
              </div>
              <div className="text-badge text-tx-lo truncate">
                던전·탑·결투·월드보스 종료 후 자유롭게 편집할 수 있습니다.
              </div>
            </div>
          </div>
        )}

        {/* 3-Column Tactical Formation Grid: 후열 3칸 | 중열 4칸 | 전열 3칸 */}
        <div
          className={`ui-frame ui-frame--ornate p-2 space-y-2 ${
            isBattleLocked ? 'opacity-80' : ''
          }`}
        >
          <div className="flex items-center justify-between text-badge text-tx-lo px-0.5">
            <span>← 아군 후방</span>
            <span className="text-gold-300 font-bold">
              {isBattleLocked
                ? '특수 전투 중 진형 잠금'
                : selectedSlotDef
                  ? '이동·교체할 칸을 탭하세요'
                  : selectedEmptyCell
                    ? `${FORMATION_COLUMNS[selectedEmptyCell.col].label} 빈칸 선택됨 · 아래 대기 영웅 탭`
                    : '영웅 탭 → 자리 이동 / 교체 · 실시간 전장 반영'}
            </span>
            <span>적 전선 →</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 items-stretch">
            {FORMATION_COL_ORDER.map((col: FormationCol) => {
              const colInfo = FORMATION_COLUMNS[col];
              const slotCount = getColumnSlotCount(col);
              const colTone =
                col === 2
                  ? {
                      frame: 'border-dan-500/55 bg-dan-900/20',
                      header: 'text-dan-200 bg-dan-900/70 border-dan-500/60',
                      bonus: 'text-dan-200',
                    }
                  : col === 1
                    ? {
                        frame: 'border-gold-500/55 bg-gold-900/15',
                        header: 'text-gold-200 bg-gold-900/60 border-gold-500/60',
                        bonus: 'text-gold-200',
                      }
                    : {
                        frame: 'border-patina-500/55 bg-patina-900/20',
                        header: 'text-patina-200 bg-patina-900/70 border-patina-500/60',
                        bonus: 'text-patina-200',
                      };

              const colOccupants = Array.from({ length: slotCount }).map((_, r) =>
                getFormationCellOccupant(formationMap, { col, row: r as FormationRow })
              );
              const filledInCol = colOccupants.filter(Boolean).length;

              return (
                <div
                  key={col}
                  className={`rounded-sm border p-1.5 flex flex-col gap-1.5 ${colTone.frame}`}
                >
                  {/* Column Tactical Header & Live Role Bonus */}
                  <div className={`rounded-xs border px-1 py-1 text-center ${colTone.header}`}>
                    <div className="flex items-center justify-center gap-1 leading-none">
                      <span className="font-display text-cap font-extrabold">{colInfo.label}</span>
                      <span className="text-badge num opacity-85">
                        {filledInCol}/{slotCount}
                      </span>
                    </div>
                    <div className={`text-[10.5px] font-bold leading-tight mt-0.5 ${colTone.bonus}`}>
                      {colInfo.bonusShort}
                    </div>
                  </div>

                  {/* Tactical Cells (Vertical Stack Cards so Korean Hero Names Never Clip on 360px) */}
                  <div className="flex-1 flex flex-col justify-center gap-1.5">
                    {colOccupants.map((heroId, rIdx) => {
                      const coord: FormationCoord = { col, row: rIdx as FormationRow };
                      const def = heroId ? CHARACTER_MAP[heroId] : null;
                      const owned = heroId ? state.ownedHeroes[heroId] : null;

                      if (!heroId || !def || !owned) {
                        const isTargetHighlight =
                          !isBattleLocked &&
                          (Boolean(selectedSlotHeroId) ||
                            (selectedEmptyCell?.col === col && selectedEmptyCell?.row === rIdx));
                        return (
                          <button
                            key={`${col}-${rIdx}`}
                            type="button"
                            disabled={isBattleLocked}
                            onClick={() => handleEmptyCellTap(coord)}
                            aria-label={`${colInfo.label} ${rIdx + 1}번 빈 슬롯`}
                            className={`ui-slot min-h-[72px] px-1 border border-dashed flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                              isTargetHighlight
                                ? 'border-gold-300 bg-gold-500/20 text-gold-200 shadow-[0_0_10px_rgba(233,196,106,0.35)]'
                                : 'border-gold-700/45 text-tx-dim'
                            }`}
                          >
                            <span className="text-label font-extrabold leading-none">
                              {selectedSlotHeroId ? '⇄' : '+'}
                            </span>
                            <span className="text-[10.5px] font-bold leading-none">
                              {selectedSlotHeroId ? '여기로' : `${colInfo.label}${rIdx + 1}`}
                            </span>
                          </button>
                        );
                      }

                      const isSelected = selectedSlotHeroId === heroId;
                      const isSwapReady = Boolean(selectedSlotHeroId && !isSelected);
                      const effRole = resolveHeroCombatForm(
                        def,
                        state.heroVariants[heroId] || state.satireMode || 'ANTI'
                      ).role;

                      return (
                        <button
                          key={heroId}
                          type="button"
                          disabled={isBattleLocked}
                          aria-pressed={isSelected}
                          onClick={() => handleOccupiedCellTap(heroId, coord)}
                          data-rarity={def.rarity}
                          className={`rarity-frame min-h-[72px] px-1 pt-1 pb-1.5 flex flex-col items-center justify-between gap-0.5 relative overflow-hidden text-center transition-transform active:translate-y-[1px] ${
                            isSelected
                              ? 'ring-2 ring-gold-200 shadow-[0_0_12px_rgba(233,196,106,0.6)]'
                              : isSwapReady
                                ? 'ring-1 ring-patina-300/80'
                                : ''
                          }`}
                        >
                          {/* Top Compact Meta Row: Lv (with Resonance boost) & Role */}
                          <div className="w-full flex items-center justify-between px-0.5 leading-none">
                            <span
                              className={`text-[10.5px] font-bold num ${
                                owned.level < bonuses.resonanceLevel
                                  ? 'text-patina-300'
                                  : 'text-tx-md'
                              }`}
                            >
                              {owned.level < bonuses.resonanceLevel
                                ? `공명${bonuses.resonanceLevel}`
                                : `Lv.${owned.level}`}
                            </span>
                            <span className="w-4 h-4 rounded-xs bg-ink-950/90 flex items-center justify-center shrink-0">
                              <RoleIcon role={effRole} size={11} />
                            </span>
                          </div>

                          {/* Centered Portrait + Star Pip */}
                          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                            <HeroAvatar heroId={heroId} className="w-10 h-10" />
                            {owned.stars > 0 && (
                              <span
                                className={`absolute -bottom-0.5 -right-1 px-1 rounded-xs bg-ink-950/95 border border-ink-700/80 inline-flex items-center gap-0.5 text-[10px] font-extrabold num leading-tight ${
                                  owned.stars > 10
                                    ? 'text-sky-300'
                                    : owned.stars > 5
                                      ? 'text-dan-300'
                                      : 'text-gold-300'
                                }`}
                              >
                                <StarIcon
                                  size={8}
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
                          </div>

                          {/* Full-Width Unclipped Korean Name */}
                          <div className="w-full text-[11px] font-extrabold text-tx-hi leading-tight truncate px-0.5">
                            {getHeroDisplayName(def)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selection Confirmation Bar (prevents accidental unequip, §1.1 U11) */}
          {selectedSlotDef && (
            <div className="ui-slot px-2.5 py-1.5 flex items-center justify-between gap-2">
              <span className="text-cap text-gold-200 truncate">
                <strong>{getHeroDisplayName(selectedSlotDef)}</strong> 선택 · 다른 칸 탭 시 이동/교체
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

        {/* Active Mythic/Transcendent Battlefield Team Passives (v1.8.0) */}
        {bonuses.teamPassives.active.length > 0 && (
          <div className="ui-frame ui-frame--ornate p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <SparkleIcon size={14} className="text-gold-300" />
                <span className="font-display text-label text-gold-200">
                  신화 · 초월 전장 오라 ({bonuses.teamPassives.active.length}개 발동중)
                </span>
              </div>
              {bonuses.resonanceLevel > 1 && (
                <span className="px-1.5 py-0.5 rounded-xs bg-patina-900/90 border border-patina-400/70 text-[10px] font-extrabold text-patina-200 num">
                  국회 공명 Lv.{bonuses.resonanceLevel}
                </span>
              )}
            </div>
            <div className="space-y-1">
              {bonuses.teamPassives.active.map((p) => {
                const hero = CHARACTER_MAP[p.heroId];
                return (
                  <div
                    key={p.heroId}
                    className="ui-slot px-2 py-1.5 flex items-center justify-between gap-2 border border-gold-700/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-[10px] font-extrabold ${
                            p.rarity === 'TRANSCENDENT' ? 'text-gold-200' : 'text-rose-300'
                          }`}
                        >
                          [{p.rarity === 'TRANSCENDENT' ? '초월' : '신화'}]
                        </span>
                        <span className="text-cap font-extrabold text-tx-hi truncate">
                          {hero?.name} · {p.name}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-bold text-patina-200 truncate">
                        {p.effectText}
                      </div>
                    </div>
                    {p.starScale > 1 && (
                      <span className="shrink-0 px-1 py-0.5 rounded-xs bg-gold-900/80 border border-gold-500/60 text-[10px] font-extrabold text-gold-200 num">
                        ×{p.starScale.toFixed(2)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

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
