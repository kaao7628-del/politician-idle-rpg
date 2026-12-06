import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TOWN_TAP_DAILY_CAP } from '../../data/bonds';
import { CHARACTER_MAP, getCharacterDialogues } from '../../data/characters';
import { DISH_RECIPE_MAP } from '../../data/dishes';
import { EXPEDITION_REGION_MAP } from '../../data/expeditions';
import { haptic } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import { pruneExpiredBuffs } from '../../systems/dishes';
import { getDispatchedHeroIds, isExpeditionComplete } from '../../systems/expedition';
import {
  computeBuildingPendingHarvest,
  computeTownBonuses,
  getTownBuildingUpgradeCost,
  getWorkerSpeedBonusPct,
  normalizeTownState,
  TOWN_BUILDING_MAX_LEVEL,
  TOWN_BUILDINGS,
  TOWN_DECOS,
} from '../../systems/town';
import { GameState, RARITY_ORDER, TownBuildingId } from '../../types/game';
import {
  Button,
  CoinIcon,
  DiaIcon,
  DishIcon,
  ExpIcon,
  GavelIcon,
  HeartIcon,
  MapPinIcon,
  SparkleIcon,
  TruckIcon,
} from '../../ui';
import { formatNum } from '../../utils/format';
import { sound } from '../../utils/sound';
import { HeroAvatar } from '../HeroAvatar';

type TownAwareState = GameState & {
  daily: GameState['daily'] & {
    townTaps?: number;
  };
};

type TownTapResult = {
  ok: boolean;
  gold: number;
  exp: number;
  remaining: number;
  capped: boolean;
};

type TownAwareCtx = ReturnType<typeof useGame> & {
  tapTownHero?: (heroId: string) => TownTapResult;
};

interface PlazaActor {
  heroId: string;
  x: number; // % of lower plaza width
  y: number; // % of lower plaza height (strictly below boulevard)
  targetX: number;
  targetY: number;
  facingLeft: boolean;
  walking: boolean;
  pauseMs: number;
  speed: number; // % per second
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  kind: 'HEART' | 'SPARKLE' | 'REWARD';
  label?: string;
}

interface ActiveBanter {
  heroId: string;
  name: string;
  line: string;
  rewardText?: string;
  key: number;
}

const DINING_BANTER = [
  '건배! 여의도 포차 이 맛에 야근 버틴다!',
  '삼겹살에 한 잔 돌리면 원팀 결속력 200%!',
  '영수증은 내일 생각하고 오늘은 한 잔!',
  '회식 버프 받고 스테이지 쭉 밀어버립시다!',
  '이 집 국물 끝내주네~ 지지율 절로 오른다!',
];

const PLAZA_EXTRA_BANTER = [
  '여의도 벚꽃 바람이 참 좋구만! 민심 순찰 중!',
  '오늘 점심은 국회 구내식당? 아니면 포차?',
  '9호선 급행 뚫고 출근했더니 전투력 상승!',
  '카메라 불 켜졌나? 일단 환하게 웃어야지!',
  '유권자 여러분, 터치 한 번이 큰 힘이 됩니다!',
];

// Elliptical pairwise separation thresholds (% of plaza container) to guarantee zero hero/nameplate overlap on 360px
const SEP_X = 22;
const SEP_Y = 32;
const WALK_MIN_Y = 49;
const WALK_MAX_Y = 83;

const PETAL_SEEDS = [
  { left: '12%', delay: '0s', duration: '6.2s' },
  { left: '28%', delay: '1.4s', duration: '7.1s' },
  { left: '46%', delay: '2.8s', duration: '5.9s' },
  { left: '64%', delay: '0.7s', duration: '6.8s' },
  { left: '80%', delay: '2.1s', duration: '6.4s' },
  { left: '91%', delay: '3.6s', duration: '7.3s' },
];

const SteamWispSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="20"
    height="16"
    viewBox="0 0 20 16"
    fill="none"
    aria-hidden="true"
    className={className}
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

const StreetLampOrb: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute top-[18%] z-[6] flex flex-col items-center ${
      side === 'left' ? 'left-3' : 'right-3'
    }`}
  >
    <div className="relative w-3.5 h-3.5 rounded-full bg-[#ffe6a3] shadow-[0_0_16px_6px_rgba(255,216,125,0.65)] animate-lantern-glow" />
    <div className="w-[2.5px] h-7 bg-gradient-to-b from-[#6f5732] to-[#2e2318]" />
  </div>
);

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

function stripRawEmojis(text: string): string {
  return text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clampActorToWalkZone(actor: PlazaActor, hasDiningTable: boolean) {
  const minX = hasDiningTable ? 50 : 12;
  const maxX = 88;
  actor.x = Math.max(minX, Math.min(maxX, actor.x));
  actor.y = Math.max(WALK_MIN_Y, Math.min(WALK_MAX_Y, actor.y));
}

function pickSpacedTarget(
  selfIdx: number,
  actors: PlazaActor[],
  hasDiningTable: boolean
): { x: number; y: number } {
  const minX = hasDiningTable ? 50 : 12;
  const maxX = 88;
  let bestX = minX + Math.random() * (maxX - minX);
  let bestY = WALK_MIN_Y + Math.random() * (WALK_MAX_Y - WALK_MIN_Y);
  let bestMinDist = -1;

  for (let attempt = 0; attempt < 14; attempt++) {
    const cx = minX + Math.random() * (maxX - minX);
    const cy = WALK_MIN_Y + Math.random() * (WALK_MAX_Y - WALK_MIN_Y);
    let nearest = Number.POSITIVE_INFINITY;
    for (let j = 0; j < actors.length; j++) {
      if (j === selfIdx) continue;
      const o = actors[j];
      const dCur = Math.hypot((cx - o.x) / SEP_X, (cy - o.y) / SEP_Y);
      const dTgt = Math.hypot((cx - o.targetX) / SEP_X, (cy - o.targetY) / SEP_Y);
      nearest = Math.min(nearest, dCur, dTgt);
    }
    if (nearest > bestMinDist) {
      bestMinDist = nearest;
      bestX = cx;
      bestY = cy;
    }
  }
  return { x: bestX, y: bestY };
}

function createInitialActors(heroIds: string[], hasDiningTable: boolean): PlazaActor[] {
  // Staggered checkerboard/triangle slots guarantee zero sprite or nameplate overlap even on 360px width
  const openSlots: Array<[number, number]> = [
    [15, 50],
    [50, 50],
    [85, 50],
    [32, 82],
    [68, 82],
  ];
  const diningSlots: Array<[number, number]> = [
    [55, 50],
    [85, 52],
    [70, 82],
  ];
  const slots = hasDiningTable ? diningSlots : openSlots;

  return heroIds.map((heroId, idx) => {
    const seed = hashSeed(heroId);
    const [sx, sy] = slots[idx % slots.length];
    return {
      heroId,
      x: sx,
      y: sy,
      targetX: sx,
      targetY: sy,
      facingLeft: seed % 2 === 0,
      walking: false,
      pauseMs: 800 + (seed % 1900),
      speed: 6.2 + (seed % 4),
    };
  });
}

export const YeouidoTownPanel: React.FC = () => {
  const ctx = useGame() as TownAwareCtx;
  const state = ctx.state as TownAwareState;

  const [now, setNow] = useState(() => Date.now());
  const [townView, setTownView] = useState<'PLAZA' | 'BUILDINGS' | 'DECOS'>('PLAZA');
  const [localTapCount, setLocalTapCount] = useState(0);
  const [hopMap, setHopMap] = useState<Record<string, number>>({});
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [banter, setBanter] = useState<ActiveBanter | null>(null);
  const particleIdRef = useRef(1);
  const banterTimerRef = useRef<number | null>(null);

  // Switch to cozy Yeouido Plaza lounge BGM while managing town, restore on exit
  useEffect(() => {
    sound.setBgmTrack('PLAZA_TOWN');
    return () => {
      sound.setBgmTrack('FIELD_DAY');
    };
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, []);

  const townState = useMemo(() => normalizeTownState(state.town, now), [state.town, now]);
  const townBonuses = useMemo(() => computeTownBonuses(townState), [townState]);
  const buildingHarvests = useMemo(
    () =>
      TOWN_BUILDINGS.map((def) => ({
        def,
        state: townState.buildings[def.id],
        pending: computeBuildingPendingHarvest(
          townState,
          def.id,
          state.maxStage,
          state.ownedHeroes,
          now,
          false
        ),
      })),
    [townState, state.maxStage, state.ownedHeroes, now]
  );
  const readyBuildingCount = useMemo(
    () => buildingHarvests.filter((b) => b.pending.ready).length,
    [buildingHarvests]
  );

  // Owned hero list sorted by rarity for 1-tap worker assignment
  const assignableHeroIds = useMemo(() => {
    return Object.keys(state.ownedHeroes)
      .filter((id) => Boolean(CHARACTER_MAP[id]))
      .sort((a, b) => {
        const ra = RARITY_ORDER.indexOf(CHARACTER_MAP[a].rarity);
        const rb = RARITY_ORDER.indexOf(CHARACTER_MAP[b].rarity);
        return rb - ra;
      });
  }, [state.ownedHeroes]);

  const handleCycleWorker = (buildingId: TownBuildingId) => {
    const current = townState.buildings[buildingId].workerHeroId;
    const assignedElsewhere = new Set(
      TOWN_BUILDINGS.filter((b) => b.id !== buildingId)
        .map((b) => townState.buildings[b.id].workerHeroId)
        .filter((x): x is string => Boolean(x))
    );
    const pool = assignableHeroIds.filter((id) => !assignedElsewhere.has(id) || id === current);
    if (pool.length === 0) return;
    if (!current) {
      ctx.assignTownWorker(buildingId, pool[0]);
      return;
    }
    const idx = pool.indexOf(current);
    const next = idx >= 0 && idx + 1 < pool.length ? pool[idx + 1] : null;
    ctx.assignTownWorker(buildingId, next);
  };

  const activeBuffs = useMemo(
    () => pruneExpiredBuffs(state.activeBuffs, now),
    [state.activeBuffs, now]
  );
  const primaryDish = activeBuffs.length > 0 ? DISH_RECIPE_MAP[activeBuffs[0].recipeId] : null;
  const isDiningActive = Boolean(primaryDish);

  const activeExpeditions = useMemo(
    () =>
      state.expeditions.filter(
        (slot) => Boolean(slot.regionId) && !isExpeditionComplete(slot, now)
      ),
    [state.expeditions, now]
  );

  // Pick up to 8 owned heroes for the resident roster (bench heroes prioritized first!)
  const residentHeroIds = useMemo(() => {
    const deckSet = new Set(state.deck);
    const dispatchedSet = getDispatchedHeroIds(state.expeditions);
    const owned = Object.values(state.ownedHeroes).filter((h) => Boolean(CHARACTER_MAP[h.id]));

    const sortByPrestige = (a: (typeof owned)[number], b: (typeof owned)[number]) => {
      const defA = CHARACTER_MAP[a.id];
      const defB = CHARACTER_MAP[b.id];
      const rDiff = RARITY_ORDER.indexOf(defB.rarity) - RARITY_ORDER.indexOf(defA.rarity);
      if (rDiff !== 0) return rDiff;
      if (b.stars !== a.stars) return b.stars - a.stars;
      return b.level - a.level;
    };

    const bench = owned
      .filter((h) => !deckSet.has(h.id) && !dispatchedSet.has(h.id))
      .sort(sortByPrestige);
    const activeDeck = owned
      .filter((h) => deckSet.has(h.id))
      .sort(sortByPrestige);

    return [...bench, ...activeDeck].slice(0, 8).map((h) => h.id);
  }, [state.ownedHeroes, state.deck, state.expeditions]);

  // Dining active -> 3 heroes seated at Pojangmacha + up to 3 spaciously strolling (= 6 visible, zero crowding)
  // No dining -> up to 5 spaciously strolling in staggered checkerboard across full promenade
  const diningHeroIds = useMemo(() => {
    if (!isDiningActive) return [] as string[];
    const count = Math.min(3, Math.max(2, residentHeroIds.length >= 4 ? 3 : 2));
    return residentHeroIds.slice(0, Math.min(count, residentHeroIds.length));
  }, [isDiningActive, residentHeroIds]);

  const wanderingHeroIds = useMemo(() => {
    if (isDiningActive) {
      const diningSet = new Set(diningHeroIds);
      return residentHeroIds.filter((id) => !diningSet.has(id)).slice(0, 3);
    }
    return residentHeroIds.slice(0, 5);
  }, [isDiningActive, diningHeroIds, residentHeroIds]);

  const visibleCount = diningHeroIds.length + wanderingHeroIds.length;
  const wanderingKey = wanderingHeroIds.join(',');

  const [actors, setActors] = useState<PlazaActor[]>(() =>
    createInitialActors(wanderingHeroIds, isDiningActive)
  );
  const actorsRef = useRef<PlazaActor[]>(actors);

  useEffect(() => {
    const next = createInitialActors(wanderingHeroIds, isDiningActive);
    actorsRef.current = next;
    setActors(next);
  }, [wanderingKey, isDiningActive]);

  // Smooth rAF wandering + pairwise separation repulsion solver (paused off-plaza / hidden; 10Hz state commits)
  useEffect(() => {
    if (townView !== 'PLAZA' || wanderingHeroIds.length === 0) return;
    let rafId = 0;
    let lastTs = performance.now();
    let accumFlush = 0;
    const flushIntervalMs = state.ecoMode ? 160 : 100;

    const step = (ts: number) => {
      if (document.hidden) {
        lastTs = ts;
        rafId = window.requestAnimationFrame(step);
        return;
      }
      const dtMs = Math.min(80, Math.max(0, ts - lastTs));
      lastTs = ts;
      const dtSec = dtMs / 1000;

      const list = actorsRef.current;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a.walking) {
          a.pauseMs -= dtMs;
          if (a.pauseMs <= 0) {
            const nextPt = pickSpacedTarget(i, list, isDiningActive);
            a.targetX = nextPt.x;
            a.targetY = nextPt.y;
            a.facingLeft = a.targetX < a.x;
            a.walking = true;
          }
        } else {
          const dx = a.targetX - a.x;
          const dy = a.targetY - a.y;
          const dist = Math.hypot(dx, dy);
          const stepDist = a.speed * dtSec;
          if (dist <= stepDist || dist < 0.45) {
            a.x = a.targetX;
            a.y = a.targetY;
            a.walking = false;
            a.pauseMs = 1500 + Math.random() * 2500;
          } else {
            a.x += (dx / dist) * stepDist;
            a.y += (dy / dist) * stepDist;
            a.facingLeft = dx < 0;
          }
        }
      }

      // Pairwise elliptical separation force so heroes & nameplates NEVER overlap
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            let dx = a.x - b.x;
            let dy = a.y - b.y;
            if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
              dx = 0.5;
              dy = 0.2;
            }
            const nx = dx / SEP_X;
            const ny = dy / SEP_Y;
            const ellDist = Math.hypot(nx, ny);
            if (ellDist < 1.0 && ellDist > 0.0001) {
              const overlap = 1.0 - ellDist;
              const pushX = (nx / ellDist) * overlap * SEP_X * 0.52;
              const pushY = (ny / ellDist) * overlap * SEP_Y * 0.52;
              a.x += pushX;
              a.y += pushY;
              b.x -= pushX;
              b.y -= pushY;
              clampActorToWalkZone(a, isDiningActive);
              clampActorToWalkZone(b, isDiningActive);
            }
          }
        }
      }

      accumFlush += dtMs;
      if (accumFlush >= flushIntervalMs) {
        accumFlush = 0;
        setActors(list.map((a) => ({ ...a })));
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [townView, state.ecoMode, wanderingKey, isDiningActive, wanderingHeroIds.length]);

  useEffect(() => {
    return () => {
      if (banterTimerRef.current) window.clearTimeout(banterTimerRef.current);
    };
  }, []);

  const tapsUsed = Math.max(state.daily.townTaps ?? 0, localTapCount);
  const tapsRemaining = Math.max(0, TOWN_TAP_DAILY_CAP - tapsUsed);

  const pickBanterLine = useCallback(
    (heroId: string, isDining: boolean) => {
      const variant = ctx.getHeroVariant(heroId);
      const entry = getCharacterDialogues(heroId, variant);
      const pool: string[] = [];
      if (isDining) {
        pool.push(...DINING_BANTER);
      }
      if (entry.battleLines?.length) {
        pool.push(...entry.battleLines);
      }
      if (entry.summonLine) {
        pool.push(entry.summonLine);
      }
      pool.push(...PLAZA_EXTRA_BANTER);
      const picked = pool[Math.floor(Math.random() * pool.length)] || '여의도 민심은 이상 무!';
      return stripRawEmojis(picked) || '여의도 민심은 이상 무!';
    },
    [ctx]
  );

  const spawnTapFeedback = useCallback(
    (xPct: number, yPct: number, rewardLabel?: string) => {
      const baseId = particleIdRef.current;
      particleIdRef.current += 4;
      const clampedX = Math.max(18, Math.min(82, xPct));

      const batch: FloatingParticle[] = [
        { id: baseId, x: clampedX - 5, y: Math.max(18, yPct - 10), kind: 'HEART' },
        { id: baseId + 1, x: clampedX + 5, y: Math.max(18, yPct - 12), kind: 'SPARKLE' },
      ];
      if (rewardLabel) {
        batch.push({
          id: baseId + 2,
          x: clampedX,
          y: Math.max(16, yPct - 16),
          kind: 'REWARD',
          label: rewardLabel,
        });
      }

      setParticles((prev) => [...prev.slice(-10), ...batch]);
      window.setTimeout(() => {
        const ids = new Set(batch.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 980);
    },
    []
  );

  const handleTapHero = useCallback(
    (heroId: string, xPct: number, yPct: number, isDining: boolean) => {
      const def = CHARACTER_MAP[heroId];
      if (!def) return;

      haptic.tap();

      const hopStamp = Date.now();
      setHopMap((prev) => ({ ...prev, [heroId]: hopStamp }));
      window.setTimeout(() => {
        setHopMap((prev) => {
          if (prev[heroId] !== hopStamp) return prev;
          const next = { ...prev };
          delete next[heroId];
          return next;
        });
      }, 520);

      const actorObj = actorsRef.current.find((a) => a.heroId === heroId);
      if (actorObj) {
        actorObj.walking = false;
        actorObj.pauseMs = Math.max(actorObj.pauseMs, 2000);
      }

      let rewardLabel: string | undefined;
      if (typeof ctx.tapTownHero === 'function') {
        const res = ctx.tapTownHero(heroId);
        if (res.ok && !res.capped) {
          sound.playCoin();
          rewardLabel = `+${formatNum(res.gold)} 세비 · +${formatNum(res.exp)} 지지율`;
        } else {
          sound.playClick();
          rewardLabel = '민심 +1';
        }
      } else if (tapsRemaining > 0) {
        sound.playCoin();
        const gold = Math.round(120 * Math.pow(1.06, Math.min(state.maxStage, 120)));
        const exp = Math.round(35 * Math.pow(1.05, Math.min(state.maxStage, 120)));
        ctx.grantRewards({ gold, exp });
        setLocalTapCount((c) => c + 1);
        rewardLabel = `+${formatNum(gold)} 세비 · +${formatNum(exp)} 지지율`;
      } else {
        sound.playClick();
        rewardLabel = '민심 소통 완료!';
      }

      spawnTapFeedback(xPct, yPct, rewardLabel);

      const line = pickBanterLine(heroId, isDining);
      setBanter({
        heroId,
        name: def.name,
        line,
        rewardText: rewardLabel,
        key: Date.now(),
      });

      if (banterTimerRef.current) window.clearTimeout(banterTimerRef.current);
      banterTimerRef.current = window.setTimeout(() => setBanter(null), 3500);
    },
    [ctx, pickBanterLine, spawnTapFeedback, state.maxStage, tapsRemaining]
  );

  const handleCheerFromDock = (heroId: string) => {
    const diningIdx = diningHeroIds.indexOf(heroId);
    if (diningIdx >= 0) {
      handleTapHero(heroId, 16 + diningIdx * 8, 66, true);
      return;
    }
    const actor = actorsRef.current.find((a) => a.heroId === heroId);
    handleTapHero(heroId, actor?.x ?? 52, actor?.y ?? 62, false);
  };

  const firstExpedition = activeExpeditions[0] ?? null;
  const firstExpRegion = firstExpedition?.regionId
    ? EXPEDITION_REGION_MAP[firstExpedition.regionId]
    : null;

  return (
    <div className="h-full flex flex-col overflow-hidden px-2.5 pt-1.5 pb-1.5 gap-1.5">
      {/* Compact Plaza Management Header Bar (View Switch + 1-Tap Harvest All + Tap Counter) */}
      <div className="shrink-0 flex items-center justify-between gap-1">
        <div className="inline-flex items-center rounded-xs bg-ink-900 border border-gold-700/45 p-0.5 gap-0.5">
          {(
            [
              { id: 'PLAZA', label: '광장' },
              { id: 'BUILDINGS', label: `건물${readyBuildingCount > 0 ? `(${readyBuildingCount})` : ''}` },
              { id: 'DECOS', label: `꾸미기 ${townState.placedDecos.length}/${TOWN_DECOS.length}` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                haptic.tap();
                sound.playClick();
                setTownView(tab.id);
              }}
              className={`min-h-[28px] px-2 rounded-xs text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                townView === tab.id
                  ? 'bg-gold-500/25 text-gold-100 border border-gold-400/70'
                  : 'text-tx-lo hover:text-tx-hi'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {readyBuildingCount > 0 && (
            <button
              type="button"
              aria-label="여의도 건물 전체 수확"
              onClick={() => {
                haptic.celebrate();
                ctx.harvestAllTown();
                setNow(Date.now());
              }}
              className="min-h-[28px] px-2 rounded-xs bg-gradient-to-b from-gold-400 to-gold-600 text-ink-950 border border-gold-200 text-[11px] font-extrabold whitespace-nowrap shadow-sm active:scale-95 transition-transform animate-pulse"
            >
              전체 수확 ({readyBuildingCount})
            </button>
          )}
          <div className="ui-slot px-1.5 py-0.5 flex items-center gap-1 shrink-0 border border-gold-700/45">
            <HeartIcon size={11} />
            <span
              className={`text-[11px] num leading-none ${
                tapsRemaining > 0 ? 'text-gold-200' : 'text-tx-lo'
              }`}
            >
              {Math.min(tapsUsed, TOWN_TAP_DAILY_CAP)}/{TOWN_TAP_DAILY_CAP}
            </span>
          </div>
        </div>
      </div>

      {/* VIEW 2: Building Management, Upgrades & Hero Worker Assignment */}
      {townView === 'BUILDINGS' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll space-y-1.5 pr-0.5">
          {buildingHarvests.map(({ def, state: bState, pending }) => {
            const upgCost = getTownBuildingUpgradeCost(def.id, bState.level);
            const isMax = bState.level >= TOWN_BUILDING_MAX_LEVEL;
            const canUpg = !isMax && state.gold >= upgCost;
            const workerDef = bState.workerHeroId ? CHARACTER_MAP[bState.workerHeroId] : null;
            const workerPct = getWorkerSpeedBonusPct(bState.workerHeroId, state.ownedHeroes);

            return (
              <div
                key={def.id}
                className="ui-frame p-2 border-gold-700/50 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-label text-gold-100 truncate">
                        {def.name}
                      </span>
                      <span className="px-1.5 py-[1px] rounded-xs bg-ink-950 border border-gold-500/55 text-[10.5px] font-extrabold num text-gold-200 shrink-0">
                        Lv.{bState.level}
                      </span>
                    </div>
                    <p className="text-[11px] text-tx-lo truncate">{def.tagline}</p>
                    <div className="mt-1 flex items-center gap-2 text-[10.5px]">
                      <span className="text-patina-300 font-bold">
                        속도 ×{pending.speedMult.toFixed(2)}
                      </span>
                      <span className={pending.ready ? 'text-gold-200 font-extrabold' : 'text-tx-lo'}>
                        {pending.summaryText}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <Button
                      variant={pending.ready ? 'gold' : 'ink'}
                      size="sm"
                      disabled={!pending.ready}
                      onClick={() => {
                        haptic.tap();
                        ctx.harvestTownBuilding(def.id);
                        setNow(Date.now());
                      }}
                      className="!min-h-[30px] !px-2.5 text-[11px]"
                    >
                      {pending.ready ? '수확하기' : '생산 중'}
                    </Button>
                    <Button
                      variant={canUpg ? 'patina' : 'ink'}
                      size="sm"
                      disabled={!canUpg}
                      onClick={() => {
                        haptic.upgrade();
                        ctx.upgradeTownBuilding(def.id);
                      }}
                      className="!min-h-[28px] !px-2 text-[10.5px]"
                    >
                      {isMax ? 'MAX' : `증축 ${formatNum(upgCost)}`}
                    </Button>
                  </div>
                </div>

                {/* Worker Assignment Bar */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-ink-700/60">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {workerDef ? (
                      <>
                        <HeroAvatar heroId={workerDef.id} showRarityFrame className="w-6 h-6 p-[1px]" />
                        <span className="text-[11px] font-bold text-tx-hi truncate">
                          담당: {workerDef.name}
                        </span>
                        <span className="px-1.5 py-[1px] rounded-xs bg-patina-800/85 border border-patina-400/60 text-[10px] font-extrabold text-patina-200 shrink-0">
                          +{workerPct}%
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] text-tx-lo">
                        담당 영웅 없음 (배치 시 생산속도 +15~65%)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      haptic.tap();
                      handleCycleWorker(def.id);
                    }}
                    className="shrink-0 min-h-[28px] px-2 rounded-xs bg-ink-850 border border-gold-600/55 text-[11px] font-bold text-gold-200 active:scale-95"
                  >
                    {workerDef ? '교체/해제' : '영웅 배치'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: Plaza Decoration Shop & Placement */}
      {townView === 'DECOS' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden gap-1.5">
          <div className="shrink-0 ui-slot px-2 py-1 border border-gold-700/45 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-gold-200 font-extrabold shrink-0">광장 꾸미기 영구 효과</span>
            <span className="text-tx-md truncate">
              공+{townBonuses.atkPct}% · 체+{townBonuses.hpPct}% · 치피+{townBonuses.critDmgPct}% · 생산+{townBonuses.townSpeedPct}%
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll grid grid-cols-2 gap-1.5 pr-0.5">
            {TOWN_DECOS.map((deco) => {
              const owned = townState.ownedDecos.includes(deco.id);
              const placed = townState.placedDecos.includes(deco.id);
              const canBuy = !owned && state.diamonds >= deco.costDia;

              return (
                <div
                  key={deco.id}
                  className={`ui-frame p-2 flex flex-col justify-between gap-1.5 ${
                    placed ? 'border-gold-400/80' : 'border-ink-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-[12px] text-gold-100 leading-tight truncate">
                        {deco.name}
                      </span>
                      {placed && (
                        <span className="px-1 py-[1px] rounded-xs bg-patina-700/90 text-[9.5px] font-extrabold text-patina-100 shrink-0">
                          배치됨
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] text-tx-lo leading-snug mt-0.5 line-clamp-2">
                      {deco.desc}
                    </p>
                    <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-gold-500/15 border border-gold-500/45 text-[10.5px] font-extrabold text-gold-200">
                      <SparkleIcon size={10} />
                      <span>{deco.bonusLabel}</span>
                    </div>
                  </div>

                  {owned ? (
                    <Button
                      variant={placed ? 'ink' : 'patina'}
                      size="sm"
                      fullWidth
                      onClick={() => {
                        haptic.tap();
                        ctx.togglePlaceTownDeco(deco.id);
                      }}
                      className="!min-h-[30px] text-[11px]"
                    >
                      {placed ? '광장에서 치우기' : '광장에 배치'}
                    </Button>
                  ) : (
                    <Button
                      variant={canBuy ? 'gold' : 'ink'}
                      size="sm"
                      fullWidth
                      disabled={!canBuy}
                      onClick={() => {
                        haptic.celebrate();
                        ctx.buyTownDeco(deco.id);
                      }}
                      className="!min-h-[30px] text-[11px]"
                    >
                      <span className="inline-flex items-center gap-1">
                        <DiaIcon size={11} />
                        <span>{formatNum(deco.costDia)} 설치</span>
                      </span>
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 1: Main 2D Interactive Yeouido Sunset Cherry-Blossom Plaza Diorama */}
      {townView === 'PLAZA' && (
      <div
        id="yeouido-town-diorama"
        className="relative flex-1 min-h-[158px] ui-frame ui-frame--ornate overflow-hidden select-none"
      >
        {/* ZONE 1 (0%..36%): Twilight Yeouido National Assembly Dome Sky + Sunset Glow */}
        <div
          className="absolute inset-x-0 top-0 h-[38%]"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(28,18,32,0.18) 0%, rgba(74,44,46,0.34) 64%, rgba(75,56,56,0.92) 100%), url(${resolvePublicAsset('/assets/bg/bg_yeouido.webp')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 30%',
          }}
        />

        {/* Interactive Miniature Production Buildings along the Assembly Skyline */}
        <div className="absolute inset-x-1.5 top-[6%] z-[18] grid grid-cols-4 gap-1 pointer-events-auto">
          {buildingHarvests.map(({ def, state: bState, pending }) => (
            <button
              key={def.id}
              type="button"
              aria-label={`${def.shortName} Lv.${bState.level} ${pending.ready ? '수확 가능' : '생산 중'}`}
              onClick={() => {
                haptic.tap();
                if (pending.ready) {
                  ctx.harvestTownBuilding(def.id);
                  setNow(Date.now());
                  spawnTapFeedback(def.posX, 24, `${def.shortName} 수확!`);
                } else {
                  setTownView('BUILDINGS');
                }
              }}
              className={`relative rounded-xs border bg-gradient-to-b px-1 py-1 text-center shadow-md active:scale-95 transition-transform ${def.accentClass}`}
            >
              {pending.ready && (
                <span className="absolute -top-2 right-0.5 px-1 py-[1px] rounded-full bg-gold-400 text-ink-950 border border-paper-100 text-[9px] font-extrabold leading-none shadow animate-bounce">
                  수확!
                </span>
              )}
              <div className="flex items-center justify-center gap-0.5">
                {bState.workerHeroId ? (
                  <HeroAvatar heroId={bState.workerHeroId} className="w-4 h-4 shrink-0" />
                ) : (
                  <GavelIcon size={11} />
                )}
                <span className="text-[10px] font-extrabold text-paper-100 truncate leading-tight">
                  {def.shortName}
                </span>
              </div>
              <div className="text-[9px] font-bold text-gold-200/90 leading-none mt-0.5 num">
                Lv.{bState.level}
              </div>
            </button>
          ))}
        </div>

        {/* Soft Golden-Hour & Cherry Blossom Horizon Atmospheric Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          style={{
            background: isDiningActive
              ? 'radial-gradient(65% 85% at 22% 95%, rgba(255,186,92,0.42), transparent 72%), radial-gradient(85% 65% at 76% 85%, rgba(255,182,193,0.2), transparent 70%)'
              : 'radial-gradient(80% 75% at 50% 95%, rgba(255,204,136,0.34), transparent 72%), radial-gradient(60% 60% at 85% 40%, rgba(255,182,193,0.22), transparent 70%)',
          }}
        />

        {/* Warm Yeouido Promenade Streetlamps (Left & Right) */}
        <StreetLampOrb side="left" />
        <StreetLampOrb side="right" />

        {/* Drifting Yeouido Cherry Blossom Petals */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[15] overflow-hidden">
          {PETAL_SEEDS.map((petal, idx) => (
            <span
              key={`petal_${idx}`}
              style={{
                left: petal.left,
                top: '-6px',
                animationDelay: petal.delay,
                animationDuration: petal.duration,
              }}
              className="absolute w-2 h-1.5 rounded-full bg-[#ffd4e2]/85 shadow-[0_0_4px_rgba(255,200,220,0.75)] animate-petal-drift"
            />
          ))}
        </div>

        {/* ZONE 2 (34%..48%): Dedicated Boulevard Strip (Strictly above Hero Heads!) */}
        <div className="absolute inset-x-0 top-[34%] h-[14%] z-[12] bg-gradient-to-b from-[#332732]/85 via-[#2a222c]/90 to-[#3c2d31]/90 border-y border-gold-400/35 flex items-center overflow-hidden pointer-events-none">
          {/* Subtle Road Dashed Centerline */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] opacity-30"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #f7e2a1 0 12px, transparent 12px 24px)',
            }}
          />

          {firstExpedition ? (
            <div className="animate-truck-cruise inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ink-950/95 border border-gold-300/80 shadow-md">
              <TruckIcon size={15} />
              <span className="text-[11px] font-extrabold text-gold-100 whitespace-nowrap leading-none">
                {firstExpRegion?.name ?? '지역구'} 유세 출동!
              </span>
              {firstExpedition.heroIds[0] && (
                <HeroAvatar
                  heroId={firstExpedition.heroIds[0]}
                  className="w-4 h-4 shrink-0"
                />
              )}
            </div>
          ) : (
            <div className="w-full flex justify-end px-2.5">
              <span className="px-2 py-0.5 rounded-full bg-[#241a20]/85 border border-gold-400/45 text-[11px] font-bold text-gold-100 leading-none">
                광장 산책 {visibleCount}명 · 터치 소통
              </span>
            </div>
          )}
        </div>

        {/* ZONE 3 (48%..100%): Warm Sunset Cherry-Blossom Stone Promenade (Interactive Floor) */}
        <div className="plaza-tile-floor absolute inset-x-0 top-[48%] bottom-0">
          {/* Cozy Pojangmacha Dining Corner (Active when 여의도 회식 Buff is Running!) */}
          {isDiningActive && primaryDish && (
            <div
              className="absolute left-1.5 bottom-1.5 w-[39%] max-w-[144px] rounded-sm border border-gold-300/80 bg-[#1e1312]/95 shadow-[0_6px_18px_rgba(0,0,0,0.68)] overflow-visible z-20"
              aria-label="여의도 포장마차 회식 테이블"
            >
              {/* Classic Red/Cream Striped Pojangmacha Awning */}
              <div className="pojangmacha-awning h-2 rounded-t-[3px]" />

              <div className="px-1.5 pt-0.5 pb-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-extrabold text-gold-200 leading-tight truncate">
                    여의도 포차
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-patina-200 leading-tight shrink-0">
                    <DishIcon size={11} /> 건배
                  </span>
                </div>

                {/* Seated Dining Heroes Clinking Glasses */}
                <div className="relative flex items-end justify-center gap-0.5 pt-1">
                  <SteamWispSvg className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 animate-steam-rise" />

                  {diningHeroIds.map((hid, idx) => {
                    const hopKey = hopMap[hid] ?? 0;
                    const isHopping = hopKey > 0;
                    return (
                      <button
                        key={hid}
                        type="button"
                        aria-label={`${CHARACTER_MAP[hid]?.name ?? hid} 회식 건배`}
                        onClick={() => handleTapHero(hid, 16 + idx * 9, 64, true)}
                        className="relative w-9 h-9 flex items-end justify-center cursor-pointer active:scale-95 focus:outline-none"
                      >
                        <div
                          key={isHopping ? hopKey : 'dine'}
                          className={isHopping ? 'animate-town-hop' : 'animate-dine-bob'}
                          style={{ animationDelay: `${idx * 180}ms` }}
                        >
                          <HeroAvatar heroId={hid} className="w-9 h-9" />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Wooden Table Surface + Active Dish Label (>=11px) */}
                <div className="rounded-xs bg-gradient-to-r from-[#5a3518] via-[#7b4a21] to-[#5a3518] border border-gold-500/65 px-1 py-0.5 text-center">
                  <span className="text-[11px] font-extrabold text-gold-100 leading-none block truncate">
                    {primaryDish.name}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Wandering Interactive Heroes (Pairwise-Separated, Strictly Below Boulevard) */}
          {actors.map((actor) => {
            const def = CHARACTER_MAP[actor.heroId];
            if (!def) return null;
            const hopKey = hopMap[actor.heroId] ?? 0;
            const isHopping = hopKey > 0;
            const zIndex = 10 + Math.round(actor.y);

            return (
              <button
                key={actor.heroId}
                type="button"
                aria-label={`${def.name} 터치하여 민심 소통`}
                onClick={() => handleTapHero(actor.heroId, actor.x, actor.y, false)}
                style={{
                  left: `${actor.x}%`,
                  top: `${actor.y}%`,
                  zIndex,
                  transform: 'translate(-50%, -74%)',
                }}
                className="absolute min-w-[48px] min-h-[52px] flex flex-col items-center justify-end cursor-pointer focus:outline-none group transition-[left,top] duration-100 ease-linear"
              >
                {/* Hero Sprite with Smooth Walk Bob or Tap Hop */}
                <div
                  key={isHopping ? hopKey : 'walk'}
                  className={
                    isHopping
                      ? 'animate-town-hop'
                      : actor.walking
                        ? 'animate-town-walk'
                        : 'animate-town-idle'
                  }
                >
                  <div
                    style={{
                      transform: actor.facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
                      transition: 'transform 140ms ease-out',
                    }}
                  >
                    <HeroAvatar heroId={actor.heroId} className="w-10 h-10" />
                  </div>
                </div>

                {/* Warm Ground Contact Shadow */}
                <span
                  aria-hidden="true"
                  className="-mt-1 w-7 h-1.5 rounded-full bg-black/55 blur-[1.5px] pointer-events-none"
                />

                {/* Crisp Readable Nameplate (>=11px) */}
                <span className="mt-0.5 px-1.5 py-[1px] rounded-full bg-[#1a131c]/90 border border-gold-500/55 text-[11px] font-bold text-tx-hi whitespace-nowrap leading-tight shadow-sm group-hover:border-gold-200">
                  {def.name}
                </span>
              </button>
            );
          })}

          {/* Placed Interactive Plaza Decorations (tap triggers hero deco banter!) */}
          {townState.placedDecos.map((decoId) => {
            const dDef = TOWN_DECOS.find((d) => d.id === decoId);
            if (!dDef) return null;
            return (
              <button
                key={`deco_${decoId}`}
                type="button"
                aria-label={`${dDef.name} 상호작용`}
                onClick={() => {
                  haptic.tap();
                  sound.playClick();
                  const speakerId = residentHeroIds[0] || 'rookie_mp';
                  const speakerDef = CHARACTER_MAP[speakerId];
                  spawnTapFeedback(dDef.posX, Math.max(20, dDef.posY - 12), dDef.bonusLabel);
                  setBanter({
                    heroId: speakerId,
                    name: `${speakerDef?.name || '의원'} · ${dDef.name}`,
                    line: dDef.banterLine,
                    rewardText: dDef.bonusLabel,
                    key: Date.now(),
                  });
                  if (banterTimerRef.current) window.clearTimeout(banterTimerRef.current);
                  banterTimerRef.current = window.setTimeout(() => setBanter(null), 3200);
                }}
                style={{
                  left: `${dDef.posX}%`,
                  top: `${Math.min(86, Math.max(12, dDef.posY - 40))}%`,
                  zIndex: 8,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute px-1.5 py-0.5 rounded-full bg-gold-950/90 border border-gold-400/80 text-[9.5px] font-extrabold text-gold-200 shadow-md active:scale-95 transition-transform whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-0.5">
                  <SparkleIcon size={9} />
                  <span>{dDef.name.split(' ').slice(-1)[0]}</span>
                </span>
              </button>
            );
          })}

          {/* Tap Floating Particles (Hearts, Sparkles & 민심 Bonus) */}
          {particles.map((pt) => (
            <div
              key={pt.id}
              aria-hidden="true"
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
              className="pointer-events-none absolute z-[95] animate-town-particle"
            >
              {pt.kind === 'HEART' && <HeartIcon size={16} />}
              {pt.kind === 'SPARKLE' && <SparkleIcon size={16} />}
              {pt.kind === 'REWARD' && pt.label && (
                <span className="px-2 py-0.5 rounded-full bg-ink-950/95 border border-gold-300 text-[11px] font-extrabold text-gold-100 whitespace-nowrap shadow-lg">
                  {pt.label}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Top-Centered Non-Clipping Comic Speech Banner (Always inside Sky Zone, NEVER covers heroes!) */}
        {banter && (
          <div
            key={banter.key}
            className="pointer-events-none absolute inset-x-2 top-1.5 z-[100] animate-speech-pop"
          >
            <div className="flex items-center gap-2 rounded-md bg-[#faf3e0] text-[#1d160b] border-2 border-[#c9a227] px-2 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.68)]">
              <HeroAvatar
                heroId={banter.heroId}
                showRarityFrame
                className="w-8 h-8 shrink-0 p-[1px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-extrabold text-[#8b2117] leading-none truncate">
                    {banter.name}
                  </span>
                  {banter.rewardText && (
                    <span className="text-[11px] font-extrabold text-[#1d5c50] leading-none shrink-0">
                      {banter.rewardText}
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] font-bold leading-tight line-clamp-2 break-keep mt-0.5">
                  “{banter.line}”
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Bottom One-Thumb Quick Resident Cheer Dock (Zero Clipping on 360x740, >=11px!) */}
      {townView === 'PLAZA' && (
      <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {residentHeroIds.map((hid) => {
          const def = CHARACTER_MAP[hid];
          if (!def) return null;
          const isSelected = banter?.heroId === hid;
          return (
            <button
              key={`dock_${hid}`}
              type="button"
              onClick={() => handleCheerFromDock(hid)}
              className={`shrink-0 flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-sm border transition-colors min-h-[34px] ${
                isSelected
                  ? 'bg-gold-500/20 border-gold-300 text-gold-100'
                  : 'bg-ink-900/90 border-gold-700/35 text-tx-md active:bg-ink-800'
              }`}
            >
              <HeroAvatar heroId={hid} showRarityFrame className="w-6 h-6 p-[1px]" />
              <span className="text-[11px] font-bold whitespace-nowrap">{def.name}</span>
            </button>
          );
        })}
        {tapsRemaining > 0 && (
          <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-bold text-gold-300/90 whitespace-nowrap">
            <CoinIcon size={12} />
            <ExpIcon size={12} />
            <span>터치 보너스!</span>
          </span>
        )}
      </div>
      )}
    </div>
  );
};
