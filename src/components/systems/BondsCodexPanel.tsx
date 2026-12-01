import React, { useMemo, useState } from 'react';
import {
  BOND_CATEGORY_META,
  BOND_STORIES,
  BondCategory,
  BondStoryDef,
  computeBondBonuses,
  isBondUnlocked,
} from '../../data/bonds';
import { CHARACTER_MAP } from '../../data/characters';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import { GameState, RewardBundle } from '../../types/game';
import {
  BookIcon,
  Button,
  CheckIcon,
  CloseIcon,
  DiaIcon,
  DiceIcon,
  IconButton,
  LockIcon,
  Overlay,
  SparkleIcon,
  TitlePlate,
} from '../../ui';
import { formatNum } from '../../utils/format';
import { sound } from '../../utils/sound';
import { HeroAvatar } from '../HeroAvatar';

type BondFilter = 'ALL' | 'CLAIMABLE' | BondCategory;

type BondAwareState = GameState & {
  claimedBonds?: string[];
};

type BondAwareGameCtx = ReturnType<typeof useGame> & {
  claimBond?: (bondId: string) => RewardBundle | null;
};

const FILTER_OPTIONS: Array<{ key: BondFilter; label: string }> = [
  { key: 'ALL', label: '전체' },
  { key: 'CLAIMABLE', label: '수령가능' },
  { key: 'HISTORY', label: '역사 비화' },
  { key: 'RIVAL', label: '정계 라이벌' },
  { key: 'MEME', label: '밈스타' },
  { key: 'ASSEMBLY', label: '국회 전설' },
  { key: 'YEOUIDO', label: '여의도 일상' },
];

const MOOD_STYLE: Record<BondStoryDef['skit'][number]['mood'], string> = {
  활짝: 'bg-gold-500/20 text-gold-200 border-gold-400/60',
  격노: 'bg-dan-500/25 text-dan-300 border-dan-400/70',
  당황: 'bg-sky-500/20 text-sky-200 border-sky-400/60',
  능글: 'bg-purple-500/20 text-purple-200 border-purple-400/60',
  진지: 'bg-patina-700/35 text-patina-200 border-patina-400/60',
  환호: 'bg-amber-500/25 text-amber-200 border-amber-300/70',
};

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

export const BondsCodexPanel: React.FC = () => {
  const ctx = useGame() as BondAwareGameCtx;
  const state = ctx.state as BondAwareState;
  const [filter, setFilter] = useState<BondFilter>('ALL');
  const [activeSkitId, setActiveSkitId] = useState<string | null>(null);
  const [localClaimed, setLocalClaimed] = useState<string[]>([]);
  const [celebrateBondTitle, setCelebrateBondTitle] = useState<string | null>(null);

  const claimedBonds = useMemo(() => {
    const fromStore = Array.isArray(state.claimedBonds) ? state.claimedBonds : [];
    if (localClaimed.length === 0) return fromStore;
    return Array.from(new Set([...fromStore, ...localClaimed]));
  }, [state.claimedBonds, localClaimed]);

  const claimedSet = useMemo(() => new Set(claimedBonds), [claimedBonds]);

  const statsSummary = useMemo(() => {
    let unlocked = 0;
    let claimable = 0;
    for (const bond of BOND_STORIES) {
      const ok = isBondUnlocked(bond, state.ownedHeroes);
      if (ok) {
        unlocked += 1;
        if (!claimedSet.has(bond.id)) claimable += 1;
      }
    }
    return {
      total: BOND_STORIES.length,
      unlocked,
      claimed: claimedSet.size,
      claimable,
    };
  }, [state.ownedHeroes, claimedSet]);

  const activeBonuses = useMemo(
    () => computeBondBonuses(claimedBonds),
    [claimedBonds]
  );

  const bonusSummaryChips = useMemo(() => {
    const chips: string[] = [];
    if (activeBonuses.atkPct > 0) chips.push(`공격력 +${activeBonuses.atkPct}%`);
    if (activeBonuses.hpPct > 0) chips.push(`체력 +${activeBonuses.hpPct}%`);
    if (activeBonuses.critRatePct > 0) chips.push(`치명확률 +${activeBonuses.critRatePct}%`);
    if (activeBonuses.critDmgPct > 0) chips.push(`치명피해 +${activeBonuses.critDmgPct}%`);
    if (activeBonuses.skillDmgPct > 0) chips.push(`궁극기 +${activeBonuses.skillDmgPct}%`);
    if (activeBonuses.aspdPct > 0) chips.push(`공속 +${activeBonuses.aspdPct}%`);
    if (activeBonuses.goldPct > 0) chips.push(`세비 +${activeBonuses.goldPct}%`);
    if (activeBonuses.expPct > 0) chips.push(`지지율 +${activeBonuses.expPct}%`);
    return chips;
  }, [activeBonuses]);

  const filteredBonds = useMemo(() => {
    const list = BOND_STORIES.filter((bond) => {
      if (filter === 'ALL') return true;
      if (filter === 'CLAIMABLE') {
        return isBondUnlocked(bond, state.ownedHeroes) && !claimedSet.has(bond.id);
      }
      return bond.category === filter;
    });

    return [...list].sort((a, b) => {
      const aUnlocked = isBondUnlocked(a, state.ownedHeroes);
      const bUnlocked = isBondUnlocked(b, state.ownedHeroes);
      const aClaimed = claimedSet.has(a.id);
      const bClaimed = claimedSet.has(b.id);
      const aRank = aUnlocked && !aClaimed ? 0 : aClaimed ? 1 : 2;
      const bRank = bUnlocked && !bClaimed ? 0 : bClaimed ? 1 : 2;
      if (aRank !== bRank) return aRank - bRank;

      const aRatio =
        a.heroIds.filter((id) => Boolean(state.ownedHeroes[id])).length / a.heroIds.length;
      const bRatio =
        b.heroIds.filter((id) => Boolean(state.ownedHeroes[id])).length / b.heroIds.length;
      return bRatio - aRatio;
    });
  }, [filter, state.ownedHeroes, claimedSet]);

  const handleClaimBond = (bond: BondStoryDef) => {
    if (!isBondUnlocked(bond, state.ownedHeroes) || claimedSet.has(bond.id)) return;
    haptic.celebrate();
    sound.playSummonFanfare(true, false);

    if (typeof ctx.claimBond === 'function') {
      ctx.claimBond(bond.id);
    } else {
      // Safe fallback while store hook finishes syncing
      ctx.grantRewards(
        { dia: bond.reward.dia, dice: bond.reward.dice },
        `인연 완성: ${bond.title}`
      );
      setLocalClaimed((prev) => (prev.includes(bond.id) ? prev : [...prev, bond.id]));
    }

    setCelebrateBondTitle(bond.title);
    window.setTimeout(() => {
      setCelebrateBondTitle((cur) => (cur === bond.title ? null : cur));
    }, 1600);
  };

  const activeSkitBond = useMemo(
    () => (activeSkitId ? BOND_STORIES.find((b) => b.id === activeSkitId) ?? null : null),
    [activeSkitId]
  );

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Compact Permanent Account Bond Bonus Summary */}
      <div className="shrink-0 px-2.5 pt-1.5 pb-1 space-y-1.5">
        <div className="ui-frame ui-frame--ornate px-2.5 py-1.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <BookIcon size={15} />
              <span className="font-display text-label text-gold-200 truncate">
                여의도 인연 도감
              </span>
              {statsSummary.claimable > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-[11px] font-extrabold num leading-none shrink-0">
                  +{statsSummary.claimable} 수령
                </span>
              )}
            </div>
            <span className="text-[11px] num text-tx-md shrink-0">
              완성 <strong className="text-gold-200">{statsSummary.claimed}</strong>/
              {statsSummary.total}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="ui-bar h-1.5 flex-1">
              <div
                className="ui-bar__fill bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200"
                style={{
                  width: `${Math.max(
                    4,
                    Math.round((statsSummary.claimed / Math.max(1, statsSummary.total)) * 100)
                  )}%`,
                }}
              />
            </div>
            {bonusSummaryChips.length > 0 ? (
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[66%]">
                {bonusSummaryChips.map((chip) => (
                  <span
                    key={chip}
                    className="shrink-0 px-1.5 py-0.5 rounded-xs bg-patina-900/80 border border-patina-500/55 text-[11px] font-bold text-patina-200 num leading-none"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-tx-lo shrink-0">
                영입 시 영구 버프 해금
              </span>
            )}
          </div>
        </div>

        {/* Category Filter Strip (>=11px) */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="인연 카테고리 필터"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.key;
            const showDot = opt.key === 'CLAIMABLE' && statsSummary.claimable > 0;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  haptic.tap();
                  setFilter(opt.key);
                }}
                className={`shrink-0 h-7 px-2.5 rounded-xs border text-[11px] font-extrabold transition-colors flex items-center gap-1 ${
                  active
                    ? 'btn-gold border-gold-200 text-[#2a1a00]'
                    : 'bg-ink-900/90 border-gold-700/40 text-tx-md'
                }`}
              >
                <span>{opt.label}</span>
                {showDot && (
                  <span className="px-1 rounded-full bg-dan-500 text-tx-hi text-[11px] num leading-tight">
                    {statsSummary.claimable}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Celebration Toast Strip */}
      {celebrateBondTitle && (
        <div className="shrink-0 mx-2.5 mb-1 px-2.5 py-1 rounded-sm bg-gold-500/20 border border-gold-300 text-center text-[11.5px] font-extrabold text-gold-100 animate-speech-pop">
          「{celebrateBondTitle}」 인연 활성화! 영구 계정 스탯이 상승했습니다!
        </div>
      )}

      {/* Bond Story Cards List (Compact Inline Cast Row -> Full Card + CTAs Visible on 360x740!) */}
      <div className="flex-1 min-h-0 overflow-y-auto game-scroll px-2.5 pb-2.5 space-y-2">
        {filteredBonds.length === 0 ? (
          <div className="ui-slot p-4 text-center space-y-1">
            <p className="text-label text-tx-md">해당 조건의 인연이 없습니다.</p>
            <p className="text-cap text-tx-lo">
              공천 소환으로 정치인을 영입해 새로운 4컷 단막극을 해금해 보세요!
            </p>
          </div>
        ) : (
          filteredBonds.map((bond) => {
            const ownedCount = bond.heroIds.filter((id) =>
              Boolean(state.ownedHeroes[id])
            ).length;
            const unlocked = ownedCount === bond.heroIds.length;
            const claimed = claimedSet.has(bond.id);
            const claimable = unlocked && !claimed;
            const catMeta = BOND_CATEGORY_META[bond.category];

            return (
              <article
                key={bond.id}
                className={`ui-frame px-2.5 py-2 space-y-1.5 transition-colors ${
                  claimable
                    ? 'ui-frame--ornate border-gold-300'
                    : claimed
                      ? 'ui-frame--patina'
                      : 'border-ink-600/80'
                }`}
              >
                {/* Header + Permanent Stat Bonus */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-1.5 py-0.5 rounded-xs border text-[11px] font-extrabold leading-none ${catMeta.badgeClass}`}
                      >
                        {catMeta.label}
                      </span>
                      <h4 className="font-display text-label text-tx-hi leading-tight">
                        {bond.title}
                      </h4>
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] text-gold-200 font-bold leading-snug">
                      <SparkleIcon size={12} />
                      <span>{bond.bonusLabel}</span>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-xs text-[11px] font-extrabold num leading-tight border ${
                      claimable
                        ? 'bg-gold-500/25 border-gold-300 text-gold-100'
                        : claimed
                          ? 'bg-patina-800/80 border-patina-400 text-patina-200'
                          : 'bg-ink-950 border-ink-600 text-tx-lo'
                    }`}
                  >
                    {claimed
                      ? '활성화됨'
                      : claimable
                        ? '수령 가능!'
                        : `${ownedCount}/${bond.heroIds.length}`}
                  </span>
                </div>

                {/* Compact Inline Sticker Portrait Cast Row (Zero Giant Empty Boxes!) */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {bond.heroIds.map((hid) => {
                    const def = CHARACTER_MAP[hid];
                    const owned = Boolean(state.ownedHeroes[hid]);
                    return (
                      <div
                        key={hid}
                        className={`shrink-0 rounded-xs pl-1 pr-2 py-0.5 flex items-center gap-1.5 border ${
                          owned
                            ? 'bg-ink-950/85 border-gold-700/55'
                            : 'bg-ink-950/45 border-ink-800 opacity-75'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <HeroAvatar
                            heroId={hid}
                            showRarityFrame={owned}
                            silhouette={!owned}
                            className="w-8 h-8 p-[1px]"
                          />
                          {owned ? (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-patina-500 text-ink-950 border border-patina-200 grid place-items-center">
                              <CheckIcon size={9} />
                            </span>
                          ) : (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-ink-900 border border-ink-600 grid place-items-center">
                              <LockIcon size={9} />
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-bold whitespace-nowrap leading-none ${
                            owned ? 'text-tx-hi' : 'text-tx-lo'
                          }`}
                        >
                          {def?.name ?? hid}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Reward Chips + Skit & Claim CTAs */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-ink-700/60">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {bond.reward.dia ? (
                      <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-cur-dia">
                        <DiaIcon size={12} />
                        <span className="num">{formatNum(bond.reward.dia)}</span>
                      </span>
                    ) : null}
                    {bond.reward.dice ? (
                      <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-gold-200">
                        <DiceIcon size={12} />
                        <span className="num">+{bond.reward.dice}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant={unlocked ? 'patina' : 'ink'}
                      size="sm"
                      disabled={!unlocked}
                      onClick={() => {
                        haptic.tap();
                        sound.playClick();
                        setActiveSkitId(bond.id);
                      }}
                      className="min-h-[36px] px-2.5"
                    >
                      {unlocked ? '4컷 단막극' : '미해금'}
                    </Button>

                    {claimable && (
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => handleClaimBond(bond)}
                        className="min-h-[36px] px-3"
                      >
                        보상 수령
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* 4-Line Comic Skit Reader Overlay */}
      <Overlay
        open={Boolean(activeSkitBond)}
        onClose={() => setActiveSkitId(null)}
        id="bond-skit-modal"
        align="center"
        zIndexClass="z-[55]"
        ariaLabel="인연 4컷 단막극"
      >
        {activeSkitBond && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="ui-frame ui-frame--ornate w-full max-w-[400px] max-h-[88%] flex flex-col overflow-hidden animate-modal-pop bg-ink-950"
          >
            {/* Stage Header */}
            <div
              className="shrink-0 px-3.5 py-3 border-b border-gold-700/55 flex items-center justify-between gap-2"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(13,17,28,0.68) 0%, rgba(7,9,15,0.92) 100%), url(${resolvePublicAsset('/assets/bg/bg_yeouido.webp')})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="min-w-0">
                <TitlePlate size="sm" tone="gold">
                  {BOND_CATEGORY_META[activeSkitBond.category].label} · 4컷 단막극
                </TitlePlate>
                <h3 className="font-display text-title text-gold-100 mt-1 truncate">
                  「{activeSkitBond.title}」
                </h3>
              </div>
              <IconButton
                ariaLabel="단막극 닫기"
                icon={<CloseIcon size={16} />}
                onClick={() => setActiveSkitId(null)}
              />
            </div>

            {/* 4 Comic Dialogue Panels */}
            <div className="flex-1 min-h-0 overflow-y-auto game-scroll p-3 space-y-2.5">
              {activeSkitBond.skit.map((line, idx) => {
                const speaker = CHARACTER_MAP[line.speakerId];
                const isRight = idx % 2 === 1;
                return (
                  <div
                    key={`${activeSkitBond.id}_line_${idx}`}
                    className={`flex items-end gap-2 animate-speech-pop ${
                      isRight ? 'flex-row-reverse' : 'flex-row'
                    }`}
                    style={{ animationDelay: `${idx * 90}ms` }}
                  >
                    <div className="shrink-0 flex flex-col items-center gap-0.5">
                      <HeroAvatar
                        heroId={line.speakerId}
                        showRarityFrame
                        className="w-14 h-14 p-0.5"
                      />
                    </div>

                    <div
                      className={`flex-1 min-w-0 rounded-md p-2.5 border shadow-md ${
                        isRight
                          ? 'bg-ink-850/95 border-patina-500/55 rounded-br-none'
                          : 'bg-ink-900/95 border-gold-500/55 rounded-bl-none'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 mb-1 ${
                          isRight ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span className="text-cap font-extrabold text-gold-200">
                          {speaker?.name ?? line.speakerId}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-xs border text-[11px] font-bold leading-none ${
                            MOOD_STYLE[line.mood]
                          }`}
                        >
                          「{line.mood}」
                        </span>
                      </div>
                      <p className="text-[12.5px] text-tx-hi leading-[1.45] break-keep">
                        “{line.text}”
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Skit Footer */}
            <div className="shrink-0 p-3 border-t border-gold-700/45 bg-ink-900/95 space-y-2">
              <div className="flex items-center justify-between gap-2 text-cap">
                <span className="text-patina-200 font-bold">
                  영구 효과: {activeSkitBond.bonusLabel}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {activeSkitBond.reward.dia ? (
                    <span className="inline-flex items-center gap-0.5 text-cur-dia num">
                      <DiaIcon size={12} /> {formatNum(activeSkitBond.reward.dia)}
                    </span>
                  ) : null}
                  {activeSkitBond.reward.dice ? (
                    <span className="inline-flex items-center gap-0.5 text-gold-200 num">
                      <DiceIcon size={12} /> +{activeSkitBond.reward.dice}
                    </span>
                  ) : null}
                </div>
              </div>

              {isBondUnlocked(activeSkitBond, state.ownedHeroes) &&
              !claimedSet.has(activeSkitBond.id) ? (
                <Button
                  variant="gold"
                  fullWidth
                  onClick={() => handleClaimBond(activeSkitBond)}
                >
                  인연 보상 수령 & 영구 버프 활성화
                </Button>
              ) : (
                <Button
                  variant="ink"
                  fullWidth
                  onClick={() => setActiveSkitId(null)}
                >
                  닫기
                </Button>
              )}
            </div>
          </div>
        )}
      </Overlay>
    </div>
  );
};
