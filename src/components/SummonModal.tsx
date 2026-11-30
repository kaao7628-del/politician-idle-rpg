import React, { useEffect, useMemo, useState } from 'react';
import { RELIC_MAP } from '../data/relics';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import { RARITY_META, RARITY_ORDER, RelicDef, SummonPullResult } from '../types/game';
import { Button, IconButton, Overlay, TitlePlate } from '../ui';
import {
  AutoIcon,
  BoltIcon,
  BookIcon,
  CloseIcon,
  CoinIcon,
  CrosshairIcon,
  CrownIcon,
  DiaIcon,
  EnvelopeIcon,
  ExpIcon,
  FlameIcon,
  GavelIcon,
  HeartIcon,
  RelicIcon,
  ScrollIcon,
  ShieldIcon,
  SparkleIcon,
} from '../ui/icons/GameIcons';
import { formatNum } from '../utils/format';
import { HeroAvatar } from './HeroAvatar';

export interface SummonModalProps {
  results: SummonPullResult[];
  mode: 'HERO' | 'RELIC';
  initialAutoLoop: boolean;
  onUpdateResults: (next: SummonPullResult[]) => void;
  onClose: () => void;
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

function renderRelicSvg(relic?: RelicDef, size = 26): React.ReactNode {
  if (!relic) return <RelicIcon size={size} />;
  switch (relic.id) {
    case 'hunmin_edition':
      return <ScrollIcon size={size} />;
    case 'presidential_seal':
      return <CrownIcon size={size} />;
    case 'secret_recording':
      return <SparkleIcon size={size} />;
    case 'immunity_clause':
      return <ShieldIcon size={size} />;
    case 'golden_corp_card':
      return <CoinIcon size={size} />;
    case 'ace_aide':
      return <BoltIcon size={size} />;
    case 'assembly_gavel':
      return <GavelIcon size={size} />;
    case 'poll_manipulator':
      return <ExpIcon size={size} />;
    case 'extra_budget_bill':
      return <BookIcon size={size} />;
    case 'whistleblower_box':
      return <CrosshairIcon size={size} />;
    case 'press_pass':
      return <FlameIcon size={size} />;
    case 'instant_coffee':
      return <HeartIcon size={size} />;
    default:
      return <RelicIcon size={size} />;
  }
}

export const SummonModal: React.FC<SummonModalProps> = ({
  results,
  mode,
  initialAutoLoop,
  onUpdateResults,
  onClose,
}) => {
  const { state, summonHeroes, summonRelics } = useGame();
  const [autoLoop, setAutoLoop] = useState(initialAutoLoop);
  const [lightningKey, setLightningKey] = useState(0);
  const [openingDrama, setOpeningDrama] = useState(!initialAutoLoop);
  const [revealedCount, setRevealedCount] = useState(
    initialAutoLoop ? results.length : 0
  );
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);

  const orderedResults = useMemo(() => {
    // Reveal ascending so higher rarities build excitement (keep original order in auto-loop)
    if (autoLoop) return results;
    return [...results].sort(
      (a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)
    );
  }, [results, autoLoop]);

  const bestPull = useMemo(() => {
    return [...results].sort(
      (a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
    )[0];
  }, [results]);

  const hasLegendPlus = useMemo(
    () =>
      results.some(
        (r) =>
          r.rarity === 'LEGEND' ||
          r.rarity === 'MYTHIC' ||
          r.rarity === 'TRANSCENDENT'
      ),
    [results]
  );

  const hasMythicPlus = useMemo(
    () =>
      results.some(
        (r) => r.rarity === 'MYTHIC' || r.rarity === 'TRANSCENDENT'
      ),
    [results]
  );

  const hasTranscendent = useMemo(
    () => results.some((r) => r.rarity === 'TRANSCENDENT'),
    [results]
  );

  // Reset inspect selection when a new batch arrives
  useEffect(() => {
    setInspectedIdx(null);
    if (autoLoop) {
      setOpeningDrama(false);
      setRevealedCount(results.length);
    } else {
      setRevealedCount(0);
    }
  }, [results, autoLoop]);

  // Brief 0.55s dramatic assembly gate / wax-sealed nomination envelope burst on manual pull
  useEffect(() => {
    if (!openingDrama) return;
    const t = window.setTimeout(() => setOpeningDrama(false), 550);
    return () => window.clearTimeout(t);
  }, [openingDrama, results]);

  // Sequential card reveal after envelope opens
  useEffect(() => {
    if (openingDrama) return;
    if (revealedCount >= orderedResults.length) return;
    const nextItem = orderedResults[revealedCount];
    const isHigh =
      nextItem &&
      (nextItem.rarity === 'LEGEND' ||
        nextItem.rarity === 'MYTHIC' ||
        nextItem.rarity === 'TRANSCENDENT');
    const stepMs = isHigh ? 140 : 32;
    const t = window.setTimeout(() => {
      setRevealedCount((c) => Math.min(orderedResults.length, c + 1));
    }, stepMs);
    return () => window.clearTimeout(t);
  }, [openingDrama, revealedCount, orderedResults]);

  // Golden lightning flash on Legend+ drop
  useEffect(() => {
    if (hasLegendPlus) {
      setLightningKey((k) => k + 1);
    }
  }, [results, hasLegendPlus]);

  // Auto-continuous 30-pull loop
  useEffect(() => {
    if (!autoLoop || mode !== 'HERO') return;
    const delay = state.vipPassActive ? 650 : 1050;
    const timer = window.setTimeout(() => {
      const next = summonHeroes(30);
      if (next) {
        onUpdateResults(next);
      } else {
        setAutoLoop(false);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    autoLoop,
    mode,
    results,
    state.vipPassActive,
    summonHeroes,
    onUpdateResults,
  ]);

  const handleClose = () => {
    setAutoLoop(false);
    onClose();
  };

  const handlePullAgain = (count: 10 | 30) => {
    setAutoLoop(false);
    setOpeningDrama(true);
    setRevealedCount(0);
    const next = mode === 'HERO' ? summonHeroes(count) : summonRelics(10);
    if (next) onUpdateResults(next);
  };

  const revealAllNow = () => {
    haptic.tap();
    setOpeningDrama(false);
    setRevealedCount(orderedResults.length);
  };

  const allRevealed = !openingDrama && revealedCount >= orderedResults.length;
  const inspectedItem =
    inspectedIdx !== null ? orderedResults[inspectedIdx] : null;
  const sealGlowColor = hasTranscendent
    ? 'rgba(255, 243, 176, 0.9)'
    : hasMythicPlus
      ? 'rgba(226, 84, 58, 0.85)'
      : hasLegendPlus
        ? 'rgba(233, 196, 106, 0.85)'
        : 'rgba(63, 160, 138, 0.72)';

  return (
    <Overlay
      open
      onClose={handleClose}
      id="summon-result-modal"
      align="center"
      zIndexClass="z-50"
      ariaLabel="소환 결과"
    >
      {/* Golden Lightning Flash Overlay contained strictly inside Overlay frame */}
      {hasLegendPlus && (
        <div
          key={lightningKey}
          className="absolute inset-0 z-40 pointer-events-none animate-lightning flex items-center justify-center"
          style={{
            background: hasMythicPlus
              ? 'radial-gradient(circle, rgba(255,246,214,0.92) 0%, rgba(192,57,43,0.62) 48%, transparent 80%)'
              : 'radial-gradient(circle, rgba(247,226,161,0.85) 0%, rgba(201,162,39,0.42) 50%, transparent 80%)',
          }}
        >
          <BoltIcon
            size={120}
            className="drop-shadow-[0_0_28px_rgba(255,246,214,0.95)]"
          />
        </div>
      )}

      {/* Stage 1: Assembly Gate & Wax-Sealed Nomination Envelope Burst */}
      {openingDrama ? (
        <button
          type="button"
          onClick={revealAllNow}
          className="ui-frame ui-frame--ornate relative w-full max-w-[380px] aspect-[3/4] overflow-hidden flex flex-col items-center justify-center p-6 animate-modal-pop"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(7,9,15,0.45) 0%, rgba(13,17,28,0.84) 65%, rgba(7,9,15,0.96) 100%), url(${resolvePublicAsset('/assets/bg/bg_plenary.jpg')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Rarity Aura Radial */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${sealGlowColor} 0%, transparent 62%)`,
              opacity: 0.48,
            }}
          />

          {/* Wax-Sealed Envelope Crest */}
          <div
            className="relative z-10 w-28 h-28 rounded-full border-2 border-gold-300 bg-ink-950/85 flex items-center justify-center shadow-[0_0_36px_rgba(233,196,106,0.55)] animate-stamp-slam"
          >
            <EnvelopeIcon size={64} />
          </div>

          <div className="relative z-10 mt-5 text-center space-y-2">
            <TitlePlate
              size="lg"
              tone={hasMythicPlus ? 'danger' : hasLegendPlus ? 'gold' : 'patina'}
              ornate
            >
              {hasTranscendent
                ? '초월 공천 강림'
                : hasMythicPlus
                  ? '신화 공천장 도착'
                  : hasLegendPlus
                    ? '황금 본회의 개문'
                    : '공천장 개봉'}
            </TitlePlate>
            <p className="text-cap text-tx-md">화면을 탭하여 결과 즉시 확인</p>
          </div>
        </button>
      ) : (
        /* Stage 2: Ornate Results Panel */
        <div
          onClick={(e) => e.stopPropagation()}
          className="ui-frame ui-frame--ornate w-full max-w-[420px] max-h-[90%] flex flex-col p-3.5 overflow-hidden animate-modal-pop bg-ink-900"
        >
          {/* Header */}
          <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-gold-700/45">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <SparkleIcon size={16} />
                <h3 className="font-display text-title text-gold-200 truncate">
                  {mode === 'HERO'
                    ? results.length === 1
                      ? '확정 영입 공천 결과'
                      : `정치인 ${results.length}연차 공천 결과`
                    : '유물 10연차 소환 결과'}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-cap text-tx-lo num mt-0.5">
                <span>소환 Lv.{state.summonLevel}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-tx-hi">
                  <DiaIcon size={12} /> {formatNum(state.diamonds)}
                </span>
              </div>
            </div>

            <IconButton
              ariaLabel="닫기"
              icon={<CloseIcon size={16} />}
              onClick={handleClose}
            />
          </div>

          {/* Best Pull Full-Art Spotlight (Legend+) */}
          {bestPull && hasLegendPlus && allRevealed && (
            <div
              className={`shrink-0 mt-2.5 p-2.5 ui-frame flex items-center gap-3 overflow-hidden ${
                bestPull.rarity === 'TRANSCENDENT'
                  ? 'ui-frame--ornate shimmer-rainbow border-gold-200'
                  : bestPull.rarity === 'MYTHIC'
                    ? 'ui-frame--danger ui-frame--ornate shimmer-gold'
                    : 'ui-frame--ornate shimmer-gold'
              }`}
            >
              <div
                data-rarity={bestPull.rarity}
                className="rarity-frame w-16 h-16 shrink-0 overflow-hidden flex items-center justify-center"
              >
                {bestPull.kind === 'HERO' ? (
                  <HeroAvatar heroId={bestPull.id} className="w-full h-full p-0.5" />
                ) : (
                  renderRelicSvg(RELIC_MAP[bestPull.id], 34)
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <TitlePlate
                    size="sm"
                    tone={bestPull.rarity === 'MYTHIC' ? 'danger' : 'gold'}
                  >
                    {RARITY_META[bestPull.rarity].label}
                  </TitlePlate>
                  <span className="font-display text-title text-tx-hi truncate">
                    {bestPull.name}
                  </span>
                </div>
                {bestPull.quote && (
                  <p className="text-cap text-gold-100/95 line-clamp-2 leading-snug">
                    “{bestPull.quote}”
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 6-Column Card Grid (fits 30 pulls crisply with >=10px typography) */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll py-2.5">
            <div
              className={`grid gap-1.5 ${
                orderedResults.length === 1
                  ? 'grid-cols-1 max-w-[132px] mx-auto'
                  : orderedResults.length <= 10
                    ? 'grid-cols-5'
                    : 'grid-cols-6'
              }`}
            >
              {orderedResults.map((item, idx) => {
                const revealed = idx < revealedCount;
                const meta = RARITY_META[item.rarity];
                const isHigh =
                  item.rarity === 'LEGEND' ||
                  item.rarity === 'MYTHIC' ||
                  item.rarity === 'TRANSCENDENT';
                const isInspected = inspectedIdx === idx;
                const showName = isHigh || orderedResults.length <= 10;

                if (!revealed) {
                  return (
                    <div
                      key={`back_${idx}`}
                      className="aspect-square rounded-sm border border-gold-700/60 bg-ink-950 flex items-center justify-center"
                    >
                      <EnvelopeIcon size={20} className="opacity-55" />
                    </div>
                  );
                }

                return (
                  <button
                    key={`${item.id}_${idx}`}
                    type="button"
                    onClick={() => {
                      haptic.tap();
                      setInspectedIdx((prev) => (prev === idx ? null : idx));
                    }}
                    data-rarity={item.rarity}
                    className={`rarity-frame relative aspect-square p-0.5 flex flex-col items-center justify-center overflow-hidden transition-transform active:scale-95 ${
                      item.rarity === 'TRANSCENDENT'
                        ? 'shimmer-rainbow'
                        : isHigh
                          ? 'shimmer-gold'
                          : ''
                    } ${isInspected ? 'ring-2 ring-gold-200' : ''}`}
                  >
                    {item.isNew && (
                      <span className="absolute top-0 left-0 px-1 rounded-br-xs bg-dan-500 text-tx-hi text-badge leading-tight z-10">
                        NEW
                      </span>
                    )}

                    <span
                      className={`absolute top-0 right-0.5 text-badge leading-tight z-10 ${meta.textColor}`}
                    >
                      {meta.short}
                    </span>

                    {item.kind === 'HERO' ? (
                      <HeroAvatar
                        heroId={item.id}
                        className="w-full h-full pt-3 pb-2.5 px-1"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {renderRelicSvg(RELIC_MAP[item.id], 26)}
                      </div>
                    )}

                    {showName && (
                      <span className="absolute inset-x-0 bottom-0 bg-ink-950/90 px-0.5 text-badge text-tx-hi truncate text-center leading-tight">
                        {item.name}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Card Inspection Strip */}
          {inspectedItem && (
            <div className="shrink-0 ui-slot px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-badge ${RARITY_META[inspectedItem.rarity].textColor}`}
                  >
                    [{RARITY_META[inspectedItem.rarity].label}]
                  </span>
                  <span className="text-body font-extrabold text-tx-hi truncate">
                    {inspectedItem.name}
                  </span>
                </div>
                {inspectedItem.quote && (
                  <p className="text-cap text-tx-lo truncate">
                    “{inspectedItem.quote}”
                  </p>
                )}
              </div>
              {inspectedItem.isNew && (
                <span className="px-1.5 py-0.5 rounded-xs bg-dan-500 text-tx-hi text-badge shrink-0">
                  신규 획득
                </span>
              )}
            </div>
          )}

          {/* Footer Action Controls (>=44px beveled buttons) */}
          <div className="shrink-0 pt-2 border-t border-gold-700/45 space-y-2">
            {!allRevealed && (
              <Button variant="gold" fullWidth onClick={revealAllNow}>
                전체 공개
              </Button>
            )}

            {orderedResults.length === 1 ? (
              <Button variant="gold" fullWidth hapticTap onClick={handleClose}>
                확인
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {mode === 'HERO' ? (
                  <>
                    <Button
                      variant="gold"
                      hapticTap
                      onClick={() => handlePullAgain(30)}
                      leftIcon={<SparkleIcon size={15} />}
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>30회 다시</span>
                        <DiaIcon size={13} />
                        <span className="num">2.7K</span>
                      </span>
                    </Button>

                    <Button
                      variant={autoLoop ? 'red' : 'patina'}
                      hapticTap
                      leftIcon={<AutoIcon size={15} />}
                      onClick={() => setAutoLoop((v) => !v)}
                    >
                      {autoLoop ? '자동 소환 중지' : '연속 자동 소환'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="gold"
                      hapticTap
                      onClick={() => handlePullAgain(10)}
                      leftIcon={<RelicIcon size={15} />}
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>10회 다시</span>
                        <DiaIcon size={13} />
                        <span className="num">1.5K</span>
                      </span>
                    </Button>
                    <Button variant="ink" hapticTap onClick={handleClose}>
                      확인
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Overlay>
  );
};
