import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTER_MAP, getCharacterDialogues } from '../data/characters';
import { RELIC_MAP } from '../data/relics';
import { haptic } from '../hooks/useHoldRepeat';
import { useGame } from '../state/gameStore';
import {
  FACTION_META,
  RARITY_META,
  RARITY_ORDER,
  RelicDef,
  ROLE_META,
  SummonPullResult,
} from '../types/game';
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
import { sound } from '../utils/sound';
import { HeroAvatar } from './HeroAvatar';

export interface SummonModalProps {
  results: SummonPullResult[];
  mode: 'HERO' | 'RELIC';
  initialAutoLoop: boolean;
  useWeeklyPickup?: boolean;
  onUpdateResults: (next: SummonPullResult[]) => void;
  onClose: () => void;
}

type CutsceneStage = 'ENVELOPE' | 'DOORS' | 'SILHOUETTE' | 'REVEAL' | 'GRID';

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

const RelicArtwork: React.FC<{
  relicId: string;
  size?: number;
  className?: string;
  silhouette?: boolean;
}> = ({ relicId, size = 28, className = 'w-full h-full', silhouette = false }) => {
  const relic = RELIC_MAP[relicId];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [relicId]);

  if (imgFailed) {
    return (
      <div
        className={`flex items-center justify-center ${
          silhouette ? 'brightness-0 opacity-75' : ''
        } ${className}`}
      >
        {renderRelicSvg(relic, size)}
      </div>
    );
  }

  return (
    <img
      src={resolvePublicAsset(`/assets/relics/${relicId}.webp`)}
      alt={relic?.name ?? relicId}
      draggable={false}
      onError={() => setImgFailed(true)}
      className={`object-contain select-none pointer-events-none ${
        silhouette
          ? 'brightness-0 drop-shadow-[0_0_24px_rgba(255,243,176,0.85)]'
          : 'drop-shadow-[0_3px_6px_rgba(0,0,0,0.75)]'
      } ${className}`}
    />
  );
};

function stripRawEmojis(text?: string): string {
  if (!text) return '';
  return text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

const DOOR_SPARKLES: Array<{ top: string; dx: string; dy: string; delay: string }> = [
  { top: '20%', dx: '-46px', dy: '-38px', delay: '0s' },
  { top: '28%', dx: '52px', dy: '-42px', delay: '0.14s' },
  { top: '42%', dx: '-60px', dy: '-22px', delay: '0.28s' },
  { top: '48%', dx: '58px', dy: '-18px', delay: '0.08s' },
  { top: '60%', dx: '-48px', dy: '-34px', delay: '0.35s' },
  { top: '68%', dx: '46px', dy: '-30px', delay: '0.22s' },
  { top: '78%', dx: '-34px', dy: '-44px', delay: '0.42s' },
  { top: '82%', dx: '38px', dy: '-46px', delay: '0.18s' },
];

const AssemblyDoorReliefSvg: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 120 300"
    fill="none"
    aria-hidden="true"
    className="w-full h-full pointer-events-none"
    style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
  >
    {/* Outer Sculpted Gold Trim */}
    <rect x="8" y="10" width="104" height="280" rx="3" stroke="#fff3c4" strokeWidth="2.5" opacity="0.82" />
    <rect x="14" y="16" width="92" height="268" rx="2" stroke="#5c3e06" strokeWidth="2" opacity="0.7" />

    {/* Upper Coffered Relief Panel (Assembly Dome & Sunburst Filigree) */}
    <rect x="22" y="26" width="76" height="106" rx="2" fill="rgba(52,34,4,0.34)" stroke="#f7e2a1" strokeWidth="1.8" />
    <rect x="27" y="31" width="66" height="96" rx="1.5" stroke="#fff6d6" strokeWidth="1" opacity="0.55" />
    {/* Embossed Neoclassical Pillars & Dome Half-Arc */}
    <path d="M60 44 C78 44 90 58 92 78 L28 78 C30 58 42 44 60 44 Z" stroke="#fff1b8" strokeWidth="1.6" fill="rgba(255,241,184,0.12)" />
    <path d="M36 78 V118 M48 78 V118 M60 78 V118 M72 78 V118 M84 78 V118" stroke="#f7e2a1" strokeWidth="2" opacity="0.72" />
    <line x1="30" y1="118" x2="90" y2="118" stroke="#fff6d6" strokeWidth="2" />

    {/* Ornate Horizontal Brass Crossbar + Rivets */}
    <rect x="16" y="142" width="88" height="16" fill="rgba(42,27,3,0.48)" stroke="#f7e2a1" strokeWidth="1.5" />
    <circle cx="24" cy="150" r="2.8" fill="#fff3b0" />
    <circle cx="44" cy="150" r="2.8" fill="#fff3b0" />
    <circle cx="64" cy="150" r="2.8" fill="#fff3b0" />
    <circle cx="84" cy="150" r="2.8" fill="#fff3b0" />

    {/* Lower Coffered Relief Panel (Korean Mugunghwa Diamond Lattice) */}
    <rect x="22" y="168" width="76" height="106" rx="2" fill="rgba(52,34,4,0.34)" stroke="#f7e2a1" strokeWidth="1.8" />
    <polygon points="60,180 86,221 60,262 34,221" stroke="#fff3b0" strokeWidth="1.8" fill="rgba(247,226,161,0.12)" />
    <polygon points="60,194 76,221 60,248 44,221" stroke="#f2c94c" strokeWidth="1.4" fill="rgba(255,246,214,0.14)" />
    <circle cx="60" cy="221" r="7" fill="#fff3b0" stroke="#6b4a07" strokeWidth="1.5" />

    {/* Heavy Brass Handle / Ring Knocker near Center Seam */}
    <rect x="97" y="128" width="11" height="44" rx="4" fill="#fff1b8" stroke="#4d3304" strokeWidth="1.5" />
    <circle cx="102.5" cy="150" r="9" stroke="#fff6d6" strokeWidth="2.4" fill="rgba(42,27,3,0.55)" />

    {/* Corner Brass Studs */}
    <circle cx="19" cy="21" r="2.5" fill="#fff6d6" />
    <circle cx="101" cy="21" r="2.5" fill="#fff6d6" />
    <circle cx="19" cy="279" r="2.5" fill="#fff6d6" />
    <circle cx="101" cy="279" r="2.5" fill="#fff6d6" />
  </svg>
);

function pickSpotlightPull(results: SummonPullResult[]): SummonPullResult | null {
  const candidates = results.filter(
    (r) =>
      r.rarity === 'TRANSCENDENT' ||
      r.rarity === 'MYTHIC' ||
      (r.rarity === 'LEGEND' && r.isNew)
  );
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => {
    const rDiff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
    if (rDiff !== 0) return rDiff;
    return Number(b.isNew) - Number(a.isNew);
  })[0];
}

export const SummonModal: React.FC<SummonModalProps> = ({
  results,
  mode,
  initialAutoLoop,
  useWeeklyPickup = false,
  onUpdateResults,
  onClose,
}) => {
  const { state, summonHeroes, summonRelics, getHeroVariant, showToast } = useGame();
  const [autoLoop, setAutoLoop] = useState(initialAutoLoop);
  const autoLoopRef = useRef(autoLoop);
  autoLoopRef.current = autoLoop;
  const onUpdateResultsRef = useRef(onUpdateResults);
  onUpdateResultsRef.current = onUpdateResults;
  const summonHeroesRef = useRef(summonHeroes);
  summonHeroesRef.current = summonHeroes;
  const summonRelicsRef = useRef(summonRelics);
  summonRelicsRef.current = summonRelics;
  const diamondsRef = useRef(state.diamonds);
  diamondsRef.current = state.diamonds;
  const vipPassRef = useRef(state.vipPassActive);
  vipPassRef.current = state.vipPassActive;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [lightningKey, setLightningKey] = useState(0);
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);

  const spotlightItem = useMemo(() => pickSpotlightPull(results), [results]);

  const [cutsceneStage, setCutsceneStage] = useState<CutsceneStage>(() => {
    if (initialAutoLoop) return 'GRID';
    return pickSpotlightPull(results) ? 'DOORS' : 'ENVELOPE';
  });

  const [revealedCount, setRevealedCount] = useState(
    initialAutoLoop ? results.length : 0
  );

  const orderedResults = useMemo(() => {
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

  // Trigger proper cutscene stage whenever a fresh batch of results arrives
  useEffect(() => {
    setInspectedIdx(null);
    if (autoLoopRef.current) {
      setCutsceneStage('GRID');
      setRevealedCount(results.length);
      return;
    }

    const spot = pickSpotlightPull(results);
    setRevealedCount(0);
    if (spot) {
      setCutsceneStage('DOORS');
      haptic.celebrate();
      sound.playSummonFanfare(true, spot.rarity === 'MYTHIC' || spot.rarity === 'TRANSCENDENT');
    } else {
      setCutsceneStage('ENVELOPE');
    }
  }, [results]);

  // If user toggles auto-loop ON mid-cutscene, bypass immediately
  useEffect(() => {
    if (autoLoop) {
      setCutsceneStage('GRID');
      setRevealedCount(results.length);
    }
  }, [autoLoop, results.length]);

  // Stage transitions for automatic cinematic progression
  useEffect(() => {
    if (cutsceneStage === 'ENVELOPE') {
      const t = window.setTimeout(() => setCutsceneStage('GRID'), 500);
      return () => window.clearTimeout(t);
    }
    if (cutsceneStage === 'DOORS') {
      const t = window.setTimeout(() => setCutsceneStage('SILHOUETTE'), 1120);
      return () => window.clearTimeout(t);
    }
    if (cutsceneStage === 'SILHOUETTE') {
      const t = window.setTimeout(() => {
        haptic.celebrate();
        setCutsceneStage('REVEAL');
      }, 1020);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [cutsceneStage, results]);

  // Sequential card reveal once we enter the GRID stage
  useEffect(() => {
    if (cutsceneStage !== 'GRID') return;
    if (revealedCount >= orderedResults.length) return;
    const nextItem = orderedResults[revealedCount];
    const isHigh =
      nextItem &&
      (nextItem.rarity === 'LEGEND' ||
        nextItem.rarity === 'MYTHIC' ||
        nextItem.rarity === 'TRANSCENDENT');
    const stepMs = isHigh ? 130 : 28;
    const t = window.setTimeout(() => {
      setRevealedCount((c) => Math.min(orderedResults.length, c + 1));
    }, stepMs);
    return () => window.clearTimeout(t);
  }, [cutsceneStage, revealedCount, orderedResults]);

  // Golden lightning flash on Legend+ drop
  useEffect(() => {
    if (hasLegendPlus) {
      setLightningKey((k) => k + 1);
    }
  }, [results, hasLegendPlus]);

  // Auto-continuous summon loop (supports BOTH Hero 30->10 smart fallback & Relic 10-pull auto-summon!)
  useEffect(() => {
    if (!autoLoop) return;
    const delay = vipPassRef.current ? 550 : 900;
    const timer = window.setTimeout(() => {
      if (!autoLoopRef.current) return;
      const curDia = diamondsRef.current;
      if (mode === 'RELIC') {
        if (curDia < 1500) {
          setAutoLoop(false);
          showToastRef.current('특활비가 소진되어 유물 자동 소환을 종료했습니다.');
          return;
        }
        const nextRelic = summonRelicsRef.current(10);
        if (nextRelic) {
          onUpdateResultsRef.current(nextRelic);
        } else {
          setAutoLoop(false);
        }
        return;
      }
      const pullCount: 10 | 30 | null =
        curDia >= 2700 ? 30 : curDia >= 1000 ? 10 : null;
      if (!pullCount) {
        setAutoLoop(false);
        showToastRef.current('특활비가 소진되어 자동 소환을 종료했습니다.');
        return;
      }
      const next = summonHeroesRef.current(pullCount, useWeeklyPickup);
      if (next) {
        onUpdateResultsRef.current(next);
      } else {
        setAutoLoop(false);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [autoLoop, mode, results, useWeeklyPickup]);

  const handleClose = () => {
    setAutoLoop(false);
    onClose();
  };

  const handlePullAgain = (count: 10 | 30) => {
    setAutoLoop(false);
    autoLoopRef.current = false;
    const next = mode === 'HERO' ? summonHeroes(count, useWeeklyPickup) : summonRelics(10);
    if (next) onUpdateResults(next);
  };

  const skipCutsceneToGrid = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    haptic.tap();
    setCutsceneStage('GRID');
    setRevealedCount(orderedResults.length);
  };

  const advanceCutscene = () => {
    haptic.tap();
    if (cutsceneStage === 'DOORS') {
      setCutsceneStage('SILHOUETTE');
    } else if (cutsceneStage === 'SILHOUETTE') {
      haptic.celebrate();
      setCutsceneStage('REVEAL');
    } else if (cutsceneStage === 'REVEAL') {
      if (results.length === 1) {
        handleClose();
      } else {
        setCutsceneStage('GRID');
        setRevealedCount(orderedResults.length);
      }
    } else if (cutsceneStage === 'ENVELOPE') {
      setCutsceneStage('GRID');
      setRevealedCount(orderedResults.length);
    }
  };

  const allRevealed = cutsceneStage === 'GRID' && revealedCount >= orderedResults.length;
  const inspectedItem =
    inspectedIdx !== null ? orderedResults[inspectedIdx] : null;

  const spotlightHeroDef =
    spotlightItem?.kind === 'HERO' ? CHARACTER_MAP[spotlightItem.id] : undefined;
  const spotlightRelicDef =
    spotlightItem?.kind === 'RELIC' ? RELIC_MAP[spotlightItem.id] : undefined;
  const spotlightQuote = useMemo(() => {
    if (!spotlightItem) return '';
    if (spotlightItem.quote) return stripRawEmojis(spotlightItem.quote);
    if (spotlightItem.kind === 'HERO') {
      const dlg = getCharacterDialogues(
        spotlightItem.id,
        getHeroVariant(spotlightItem.id)
      );
      return stripRawEmojis(dlg.summonLine || dlg.ultLine || '여의도 공천 확정!');
    }
    return stripRawEmojis(spotlightRelicDef?.flavorText ?? '전설의 유물이 깨어났습니다!');
  }, [spotlightItem, getHeroVariant, spotlightRelicDef]);

  const spotlightRarity = spotlightItem?.rarity ?? 'LEGEND';
  const spotlightIsTrans = spotlightRarity === 'TRANSCENDENT';
  const spotlightIsMythic = spotlightRarity === 'MYTHIC';

  const rayGradient = spotlightIsTrans
    ? 'conic-gradient(from 0deg, rgba(255,243,176,0.52) 0deg, transparent 22deg, rgba(127,209,189,0.46) 45deg, transparent 68deg, rgba(192,132,252,0.48) 90deg, transparent 115deg, rgba(255,143,163,0.48) 140deg, transparent 168deg, rgba(255,243,176,0.54) 195deg, transparent 225deg, rgba(127,209,189,0.45) 265deg, transparent 295deg, rgba(255,243,176,0.52) 330deg, transparent 360deg)'
    : spotlightIsMythic
      ? 'conic-gradient(from 0deg, rgba(255,226,158,0.52) 0deg, transparent 24deg, rgba(227,96,79,0.5) 48deg, transparent 74deg, rgba(242,201,76,0.45) 110deg, transparent 142deg, rgba(192,57,43,0.52) 185deg, transparent 220deg, rgba(255,226,158,0.5) 265deg, transparent 305deg, rgba(227,96,79,0.48) 335deg, transparent 360deg)'
      : 'conic-gradient(from 0deg, rgba(255,241,184,0.48) 0deg, transparent 26deg, rgba(233,196,106,0.44) 58deg, transparent 90deg, rgba(255,246,214,0.46) 135deg, transparent 170deg, rgba(201,162,39,0.42) 220deg, transparent 260deg, rgba(255,241,184,0.48) 305deg, transparent 360deg)';

  const sealGlowColor = hasTranscendent
    ? 'rgba(255, 243, 176, 0.92)'
    : hasMythicPlus
      ? 'rgba(226, 84, 58, 0.88)'
      : hasLegendPlus
        ? 'rgba(233, 196, 106, 0.86)'
        : 'rgba(63, 160, 138, 0.72)';

  const stampText = spotlightIsTrans
    ? '초월 공천 확정!'
    : spotlightIsMythic
      ? '신화 공천 확정!'
      : '전설 공천 확정!';

  const inCinema =
    cutsceneStage === 'DOORS' ||
    cutsceneStage === 'SILHOUETTE' ||
    cutsceneStage === 'REVEAL';

  return (
    <Overlay
      open
      onClose={handleClose}
      id="summon-result-modal"
      align="center"
      zIndexClass="z-50"
      ariaLabel="소환 결과"
    >
      {/* Golden Lightning Flash Overlay on Grid */}
      {cutsceneStage === 'GRID' && hasLegendPlus && (
        <div
          key={lightningKey}
          className="absolute inset-0 z-40 pointer-events-none animate-lightning flex items-center justify-center"
          style={{
            background: hasMythicPlus
              ? 'radial-gradient(circle, rgba(255,246,214,0.88) 0%, rgba(192,57,43,0.58) 48%, transparent 80%)'
              : 'radial-gradient(circle, rgba(247,226,161,0.82) 0%, rgba(201,162,39,0.4) 50%, transparent 80%)',
          }}
        >
          <BoltIcon
            size={112}
            className="drop-shadow-[0_0_28px_rgba(255,246,214,0.95)]"
          />
        </div>
      )}

      {/* =================================================================
       * FULL-SCREEN DRAMATIC GACHA CUTSCENE (MYTHIC / TRANSCENDENT / NEW LEGEND+)
       * ================================================================= */}
      {inCinema && spotlightItem && (
        <div
          id="gacha-cutscene-stage"
          data-stage={cutsceneStage}
          onClick={(e) => {
            e.stopPropagation();
            advanceCutscene();
          }}
          className="relative w-full h-full max-w-[440px] max-h-[820px] flex flex-col items-center justify-between overflow-hidden bg-ink-950 border border-gold-500/60 rounded-md shadow-[0_0_50px_rgba(0,0,0,0.92)] cursor-pointer select-none"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5,7,13,0.72) 0%, rgba(10,14,26,0.86) 55%, rgba(5,7,13,0.97) 100%), url(${resolvePublicAsset('/assets/bg/bg_plenary.webp')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Rotating Celestial Starburst Rays */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] opacity-80"
          >
            <div
              className="w-full h-full rounded-full animate-sunray-spin"
              style={{ background: rayGradient }}
            />
          </div>

          {/* Radial Glow Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: spotlightIsTrans
                ? 'radial-gradient(circle at 50% 44%, rgba(255,243,176,0.42) 0%, rgba(127,209,189,0.18) 38%, rgba(5,7,13,0.84) 78%)'
                : spotlightIsMythic
                  ? 'radial-gradient(circle at 50% 44%, rgba(227,96,79,0.44) 0%, rgba(201,162,39,0.22) 38%, rgba(5,7,13,0.86) 78%)'
                  : 'radial-gradient(circle at 50% 44%, rgba(242,201,76,0.38) 0%, rgba(156,122,23,0.16) 40%, rgba(5,7,13,0.86) 78%)',
            }}
          />

          {/* Always-Visible Top-Right SKIP Button (Never traps grinders!) */}
          <div className="relative z-40 w-full flex items-center justify-between px-3.5 pt-3">
            <span className="px-2 py-1 rounded-xs bg-ink-950/80 border border-gold-600/55 text-badge text-gold-200 tracking-wide">
              {cutsceneStage === 'DOORS'
                ? '본회의장 개문'
                : cutsceneStage === 'SILHOUETTE'
                  ? '실루엣 감지'
                  : '공천 확정'}
            </span>
            <button
              id="gacha-cutscene-skip"
              type="button"
              onClick={skipCutsceneToGrid}
              className="min-h-[44px] px-3.5 rounded-sm bg-ink-950/90 border border-gold-400/80 text-cap font-extrabold text-gold-100 shadow-lg active:scale-95 transition-transform"
            >
              스킵 (Skip) ›
            </button>
          </div>

          {/* STAGE 1: ORNATE BRONZE & GOLD NATIONAL ASSEMBLY DOORS BURST OPEN */}
          {cutsceneStage === 'DOORS' && (
            <div className="relative z-20 flex-1 w-full flex flex-col items-center justify-center px-4 pb-6">
              {/* Top Neoclassical Assembly Pediment Lintel */}
              <div className="w-full max-w-[320px] mb-1 px-3 py-1 rounded-t-md bg-gradient-to-r from-[#3a2604] via-[#b78618] to-[#3a2604] border-2 border-b-0 border-gold-200/90 text-center shadow-[0_0_24px_rgba(242,201,76,0.45)]">
                <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#fff6d6] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  대한민국 국회 본회의장
                </span>
              </div>

              <div className="relative w-full max-w-[320px] aspect-[4/5] rounded-b-sm overflow-hidden border-2 border-gold-200 shadow-[0_0_48px_rgba(233,196,106,0.6)] animate-door-shake">
                {/* Blazing Inner Portal Light Revealed Behind Opening Doors */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: spotlightIsTrans
                      ? 'radial-gradient(circle, #ffffff 0%, #fff3b0 26%, #7fd1bd 54%, #9b6bdf 86%)'
                      : spotlightIsMythic
                        ? 'radial-gradient(circle, #ffffff 0%, #fff1b8 24%, #f2c94c 46%, #d93f2b 74%, #4d0f0a 98%)'
                        : 'radial-gradient(circle, #ffffff 0%, #fff6d6 30%, #f2c94c 58%, #9c7a17 92%)',
                  }}
                />

                {/* Diagonal Inner God-Rays Bursting Through Opening Doors */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-20%] animate-sunray-spin opacity-85"
                  style={{ background: rayGradient }}
                />

                {/* Left Ornate Embossed Golden Assembly Door */}
                <div className="assembly-door-panel animate-door-left-open absolute inset-y-0 left-0 w-1/2 border-r-2 border-gold-100 overflow-hidden">
                  <AssemblyDoorReliefSvg side="left" />
                </div>

                {/* Right Ornate Embossed Golden Assembly Door */}
                <div className="assembly-door-panel animate-door-right-open absolute inset-y-0 right-0 w-1/2 border-l-2 border-gold-100 overflow-hidden">
                  <AssemblyDoorReliefSvg side="right" />
                </div>

                {/* Incandescent Central Light Crack Seam & Radiant Flares */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-5 animate-door-seam"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,246,214,0.85) 32%, #ffffff 50%, rgba(255,246,214,0.85) 68%, transparent 100%)',
                    filter: 'blur(2px)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-white shadow-[0_0_24px_8px_rgba(255,246,214,0.95)]"
                />

                {/* Bursting Golden Diamond Sparkle Particles from Door Seam */}
                {DOOR_SPARKLES.map((sp, idx) => (
                  <span
                    key={`dspark_${idx}`}
                    aria-hidden="true"
                    style={
                      {
                        top: sp.top,
                        left: '50%',
                        animationDelay: sp.delay,
                        '--dx': sp.dx,
                        '--dy': sp.dy,
                      } as React.CSSProperties
                    }
                    className="pointer-events-none absolute z-20 w-2.5 h-2.5 rotate-45 bg-[#fff6d6] shadow-[0_0_12px_rgba(255,241,184,0.95)] animate-door-spark"
                  />
                ))}

                {/* Center Imperial Assembly Seal Medallion */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-24 h-24 rounded-full bg-gradient-to-b from-[#2b1b05] via-[#130c03] to-[#2b1b05] border-[3px] border-gold-200 flex items-center justify-center shadow-[0_0_40px_rgba(255,246,214,0.98)]">
                  <div className="w-[74px] h-[74px] rounded-full border border-gold-400/80 p-3 flex items-center justify-center">
                    <CrownIcon size={42} />
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center space-y-1.5">
                <TitlePlate
                  size="lg"
                  tone={spotlightIsMythic ? 'danger' : 'gold'}
                  ornate
                >
                  {spotlightIsTrans
                    ? '초월의 본회의장 개문!'
                    : spotlightIsMythic
                      ? '신화 공천 황금 대문!'
                      : '전설 신규 영입 감지!'}
                </TitlePlate>
                <p className="text-cap text-gold-100/90">
                  화면을 터치하면 다음 단계로 넘어갑니다
                </p>
              </div>
            </div>
          )}

          {/* STAGE 2: DRAMATIC DARK SILHOUETTE TEASER */}
          {cutsceneStage === 'SILHOUETTE' && (
            <div className="relative z-20 flex-1 w-full flex flex-col items-center justify-center px-5 pb-8 text-center">
              <div className="flex items-center gap-2 mb-3">
                <TitlePlate
                  size="sm"
                  tone={spotlightIsMythic ? 'danger' : 'gold'}
                >
                  {RARITY_META[spotlightRarity].label}
                  {spotlightItem.isNew ? ' · NEW' : ''}
                </TitlePlate>
                {spotlightHeroDef && (
                  <span
                    className={`px-2 py-0.5 rounded-xs text-badge font-extrabold ${
                      FACTION_META[spotlightHeroDef.faction].colorClass
                    }`}
                  >
                    {FACTION_META[spotlightHeroDef.faction].label}
                  </span>
                )}
              </div>

              {/* Glowing Silhouette Teaser Frame */}
              <div className="relative w-52 h-52 flex items-center justify-center animate-hero-reveal">
                <div
                  aria-hidden="true"
                  className="absolute inset-3 rounded-full blur-2xl opacity-75"
                  style={{
                    background: spotlightIsTrans
                      ? 'radial-gradient(circle, #fff3b0 0%, #7fd1bd 48%, transparent 74%)'
                      : spotlightIsMythic
                        ? 'radial-gradient(circle, #fb7185 0%, #f2c94c 48%, transparent 74%)'
                        : 'radial-gradient(circle, #f2c94c 0%, transparent 72%)',
                  }}
                />
                {spotlightItem.kind === 'HERO' ? (
                  <HeroAvatar
                    heroId={spotlightItem.id}
                    silhouette
                    className="relative z-10 w-44 h-44"
                    imgClassName="!opacity-90 drop-shadow-[0_0_24px_rgba(255,243,176,0.95)]"
                  />
                ) : (
                  <div className="relative z-10 w-36 h-36 flex items-center justify-center">
                    <RelicArtwork
                      relicId={spotlightItem.id}
                      size={88}
                      silhouette
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="font-display text-2xl text-gold-100 tracking-widest">
                  ? ? ?
                </div>
                <p className="text-body font-extrabold text-gold-200">
                  {spotlightHeroDef?.title ?? spotlightRelicDef?.subtitle ?? '특급 공천 후보'}
                </p>
                <p className="text-cap text-tx-md pt-1">
                  터치하여 공천 대상 공개!
                </p>
              </div>
            </div>
          )}

          {/* STAGE 3: FLASH REVEAL + STAMP SLAM + FULL PORTRAIT + ICONIC QUOTE */}
          {cutsceneStage === 'REVEAL' && (
            <>
              {/* Camera Flash Burst */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 bg-white animate-cutscene-flash"
              />

              <div className="relative z-20 flex-1 w-full flex flex-col items-center justify-center px-5 pb-4 text-center">
                {/* Iconic Crimson/Gold Nomination Stamp Slam */}
                <div className="animate-stamp-heavy mb-2">
                  <div
                    className={`px-4 py-1.5 rounded-sm border-2 font-display text-lg tracking-wide shadow-[0_6px_22px_rgba(0,0,0,0.7)] ${
                      spotlightIsTrans
                        ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-teal-300 text-ink-950 border-white'
                        : spotlightIsMythic
                          ? 'bg-gradient-to-r from-[#8b1a12] via-[#c0392b] to-[#8b1a12] text-gold-100 border-gold-300'
                          : 'bg-gradient-to-r from-[#6b4a07] via-[#c9a227] to-[#6b4a07] text-ink-950 border-gold-100'
                    }`}
                  >
                    「{stampText}」
                  </div>
                </div>

                {/* Full Hero Sticker Portrait / Illustrated Relic */}
                <div className="relative w-52 h-52 flex items-center justify-center animate-hero-reveal">
                  <div
                    data-rarity={spotlightRarity}
                    className={`rarity-frame w-48 h-48 p-2 flex items-center justify-center overflow-hidden shadow-[0_0_38px_rgba(233,196,106,0.5)] ${
                      spotlightIsTrans ? 'shimmer-rainbow' : 'shimmer-gold'
                    }`}
                  >
                    {spotlightItem.kind === 'HERO' ? (
                      <HeroAvatar
                        heroId={spotlightItem.id}
                        className="w-full h-full"
                      />
                    ) : (
                      <RelicArtwork
                        relicId={spotlightItem.id}
                        size={96}
                        className="w-full h-full p-2"
                      />
                    )}
                  </div>
                  {spotlightItem.isNew && (
                    <span className="absolute -top-1 -right-1 px-2 py-0.5 rounded-xs bg-dan-500 border border-gold-200 text-badge font-extrabold text-tx-hi shadow-md">
                      NEW!
                    </span>
                  )}
                </div>

                {/* Name + Faction & Role Meta */}
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-xs text-badge font-extrabold border bg-ink-950/90 ${RARITY_META[spotlightRarity].borderColor} ${RARITY_META[spotlightRarity].textColor}`}
                    >
                      {RARITY_META[spotlightRarity].label}
                    </span>
                    {spotlightHeroDef && (
                      <>
                        <span
                          className={`px-2 py-0.5 rounded-xs text-badge font-extrabold ${
                            FACTION_META[spotlightHeroDef.faction].colorClass
                          }`}
                        >
                          {FACTION_META[spotlightHeroDef.faction].label}
                        </span>
                        <span className="px-2 py-0.5 rounded-xs text-badge font-bold bg-ink-900 border border-gold-700/50 text-gold-200">
                          {ROLE_META[spotlightHeroDef.role].label}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-2xl text-gold-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                    {spotlightItem.name}
                  </h2>
                  <p className="text-cap text-tx-md">
                    {spotlightHeroDef?.title ?? spotlightRelicDef?.subtitle}
                  </p>
                </div>

                {/* Iconic Summon Quote Box */}
                {spotlightQuote && (
                  <div className="mt-3 w-full max-w-[330px] ui-frame ui-frame--hanji px-3.5 py-2.5 text-center shadow-lg">
                    <p className="text-[12.5px] font-extrabold text-[#22170a] leading-snug break-keep">
                      “{spotlightQuote}”
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Continue Button */}
              <div
                className="relative z-30 w-full px-4 pb-4"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  variant="gold"
                  size="lg"
                  fullWidth
                  onClick={advanceCutscene}
                >
                  {results.length === 1 ? '영입 확인' : `결과 전체 보기 (${results.length}장)`}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* =================================================================
       * COMPACT STAGE 1: Wax-Sealed Nomination Envelope (Standard Non-Mythic Pull)
       * ================================================================= */}
      {cutsceneStage === 'ENVELOPE' && (
        <button
          type="button"
          onClick={skipCutsceneToGrid}
          className="ui-frame ui-frame--ornate relative w-full max-w-[380px] aspect-[3/4] overflow-hidden flex flex-col items-center justify-center p-6 animate-modal-pop"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(7,9,15,0.45) 0%, rgba(13,17,28,0.84) 65%, rgba(7,9,15,0.96) 100%), url(${resolvePublicAsset('/assets/bg/bg_plenary.webp')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <span
            onClick={skipCutsceneToGrid}
            className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-sm bg-ink-950/85 border border-gold-500/70 text-cap font-extrabold text-gold-100"
          >
            스킵 ›
          </span>

          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${sealGlowColor} 0%, transparent 62%)`,
              opacity: 0.48,
            }}
          />

          <div className="relative z-10 w-28 h-28 rounded-full border-2 border-gold-300 bg-ink-950/85 flex items-center justify-center shadow-[0_0_36px_rgba(233,196,106,0.55)] animate-stamp-slam">
            <EnvelopeIcon size={64} />
          </div>

          <div className="relative z-10 mt-5 text-center space-y-2">
            <TitlePlate
              size="lg"
              tone={hasLegendPlus ? 'gold' : 'patina'}
              ornate
            >
              {hasLegendPlus ? '황금 본회의 개문' : '공천장 개봉'}
            </TitlePlate>
            <p className="text-cap text-tx-md">화면을 탭하여 결과 즉시 확인</p>
          </div>
        </button>
      )}

      {/* =================================================================
       * STAGE 4: ORNATE 5-COLUMN RESULTS GRID
       * ================================================================= */}
      {cutsceneStage === 'GRID' && (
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
                className="rarity-frame w-16 h-16 shrink-0 overflow-hidden flex items-center justify-center p-0.5"
              >
                {bestPull.kind === 'HERO' ? (
                  <HeroAvatar heroId={bestPull.id} className="w-full h-full" />
                ) : (
                  <RelicArtwork
                    relicId={bestPull.id}
                    size={36}
                    className="w-full h-full p-0.5"
                  />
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
                    “{stripRawEmojis(bestPull.quote)}”
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 5-Column Full-Name Card Grid (zero ... truncation, 2-line wrap) */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll py-2.5">
            <div
              className={`grid gap-1.5 ${
                orderedResults.length === 1
                  ? 'grid-cols-1 max-w-[140px] mx-auto'
                  : 'grid-cols-5'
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

                if (!revealed) {
                  return (
                    <div
                      key={`back_${idx}`}
                      className="aspect-[4/5] rounded-sm border border-gold-700/60 bg-ink-950 flex items-center justify-center"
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
                    className={`rarity-frame relative aspect-[4/5] p-0.5 flex flex-col items-center justify-between overflow-hidden transition-transform active:scale-95 ${
                      item.rarity === 'TRANSCENDENT'
                        ? 'shimmer-rainbow'
                        : isHigh
                          ? 'shimmer-gold'
                          : ''
                    } ${isInspected ? 'ring-2 ring-gold-200' : ''}`}
                  >
                    {item.isNew && (
                      <span className="absolute top-0 left-0 px-1 py-[1px] rounded-br-xs bg-dan-500 text-tx-hi text-[10px] font-extrabold leading-none z-10">
                        NEW
                      </span>
                    )}

                    <span
                      className={`absolute top-0 right-0 px-1 py-[1px] rounded-bl-xs bg-ink-950/90 text-[10px] font-extrabold leading-none z-10 ${meta.textColor}`}
                    >
                      {meta.label}
                    </span>

                    {item.kind === 'HERO' ? (
                      <HeroAvatar
                        heroId={item.id}
                        className="w-full flex-1 min-h-0 pt-3.5 pb-0.5 px-0.5"
                      />
                    ) : (
                      <div className="w-full flex-1 min-h-0 flex items-center justify-center pt-3.5 pb-0.5 px-1">
                        <RelicArtwork
                          relicId={item.id}
                          size={24}
                          className="w-full h-full"
                        />
                      </div>
                    )}

                    <div className="w-full h-[26px] bg-ink-950/95 px-0.5 py-[1px] flex items-center justify-center overflow-hidden shrink-0">
                      <span className="block max-h-[24px] overflow-hidden text-[10.5px] font-bold text-tx-hi break-keep line-clamp-2 text-center leading-[12px]">
                        {item.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Card Inspection Strip */}
          {inspectedItem && (
            <div className="shrink-0 ui-slot px-2.5 py-2 mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-badge ${RARITY_META[inspectedItem.rarity].textColor}`}
                  >
                    [{RARITY_META[inspectedItem.rarity].label}]
                  </span>
                  <span className="text-body font-extrabold text-tx-hi break-keep">
                    {inspectedItem.name}
                  </span>
                </div>
                {inspectedItem.quote && (
                  <p className="text-cap text-gold-100/90 break-keep leading-snug mt-0.5">
                    “{stripRawEmojis(inspectedItem.quote)}”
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
              <Button variant="gold" fullWidth onClick={skipCutsceneToGrid}>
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
                    <Button
                      variant={autoLoop ? 'red' : 'patina'}
                      hapticTap
                      leftIcon={<AutoIcon size={15} />}
                      onClick={() => setAutoLoop((v) => !v)}
                    >
                      {autoLoop ? '자동 소환 중지' : '연속 자동 소환'}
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
