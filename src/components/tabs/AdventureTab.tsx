import React, { useEffect, useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { CHARACTER_MAP } from '../../data/characters';
import { getTowerPoliticianBoss } from '../../data/politicianBosses';
import { isSupabaseConnected } from '../../services/storageAdapter';
import { useBattleMode, useGame } from '../../state/gameStore';
import {
  DUNGEON_EXTRA_DAILY_LIMIT,
  DUNGEON_EXTRA_DIA_COST,
  DUNGEON_META,
  DungeonKind,
} from '../../systems/dungeonRewards';
import {
  evaluatePartyCoop,
  normalizePartyCoop,
} from '../../systems/partyRaid';
import {
  PVP_DAILY_TICKETS,
  PVP_REFILL_DAILY_LIMIT,
  PVP_REFILL_DIA_COST,
  PVP_REFILL_TICKETS,
  PVP_WIN_DIA_REWARD,
} from '../../systems/pvp';
import { getTowerBracketLabel, getTowerFloorRule } from '../../systems/tower';
import { WORLD_BOSS_UNLOCK_STAGE } from '../../systems/worldBoss';
import { haptic } from '../../hooks/useHoldRepeat';
import { Button, IconButton } from '../../ui';
import {
  BoltIcon,
  CoinIcon,
  CrownIcon,
  DiaIcon,
  DiceIcon,
  ExpIcon,
  GavelIcon,
  MapPinIcon,
  PartyPointIcon,
  SkullBossIcon,
  SwordIcon,
  TrophyIcon,
} from '../../ui/icons/GameIcons';
import { formatNum } from '../../utils/format';
import { HeroAvatar } from '../HeroAvatar';
import { ExpeditionPanel } from '../systems/ExpeditionPanel';
import { WorldBossCard } from '../systems/WorldBossCard';

export type AdventureSubTab = 'DUNGEON' | 'WORLDBOSS' | 'DISPATCH' | 'PVP';

export interface AdventureTabProps {
  initialSubTab?: AdventureSubTab;
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

export const AdventureTab: React.FC<AdventureTabProps> = ({
  initialSubTab = 'DUNGEON',
}) => {
  const {
    state,
    bonuses,
    badges,
    rankings,
    enterDungeon,
    sweepDungeon,
    sweepAllDungeons,
    enterTower,
    toggleTowerAutoClimb,
    startPvP,
    refillPvpTickets,
    claimPartyCoopMilestone,
    abandonBattle,
    refreshRankings,
  } = useGame();
  const battleMode = useBattleMode();

  const partyCoop = evaluatePartyCoop(
    rankings,
    {
      nickname: state.nickname,
      maxStage: state.maxStage,
      combatPower: bonuses.combatPower,
      wbBest: state.worldBoss.bestDamage,
    },
    normalizePartyCoop(state.partyCoop)
  );

  const [subTab, setSubTab] = useState<AdventureSubTab>(initialSubTab);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (subTab === 'PVP') {
      refreshRankings();
    }
  }, [subTab, refreshRankings]);

  const inSpecialMode = battleMode !== 'IDLE_STAGE';
  useEffect(() => {
    if (!inSpecialMode) setConfirmAbandon(false);
  }, [inSpecialMode]);

  const liveSupabase = isSupabaseConnected();
  const maxDungeonTickets = 3 + bonuses.traitBonuses.dungeonTicketBonus;
  const dungeonRewardBonus = bonuses.traitBonuses.dungeonRewardPct;
  const dungeonClears = state.dungeonClears || { gold: 0, exp: 0, raid: 0 };
  const sweepableTickets =
    (dungeonClears.gold > 0 ? state.dungeonTickets.gold : 0) +
    (dungeonClears.exp > 0 ? state.dungeonTickets.exp : 0) +
    (dungeonClears.raid > 0 ? state.dungeonTickets.raid : 0);
  const anyDungeonCleared =
    dungeonClears.gold > 0 || dungeonClears.exp > 0 || dungeonClears.raid > 0;

  const completedExpeditions = badges.rail.dispatch;
  const wbUnlocked = state.maxStage >= WORLD_BOSS_UNLOCK_STAGE;
  const wbAttempts = wbUnlocked ? state.worldBoss.attemptsLeft : 0;
  const towerRule = getTowerFloorRule(state.towerFloor);
  const towerBracket = getTowerBracketLabel(state.towerFloor);
  const towerAutoClimb = Boolean(state.towerAutoClimb);
  const pvpTicketsLeft = state.pvpTickets?.left ?? PVP_DAILY_TICKETS;
  const pvpRefillsUsed = state.pvpTickets?.refillsUsed ?? 0;
  const canRefillPvp = pvpRefillsUsed < PVP_REFILL_DAILY_LIMIT;

  const handleRefreshRankings = async () => {
    setRefreshing(true);
    await refreshRankings();
    setRefreshing(false);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* 4 Clean Sub-tabs: 던전·탑 | 월드보스 | 파견 | 결투·랭킹 (44px touch height) */}
      <div className="seg shrink-0 !h-11" role="tablist" aria-label="모험 하위 탭">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'DUNGEON'}
          onClick={() => {
            haptic.tap();
            setSubTab('DUNGEON');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          <span>던전·탑</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'WORLDBOSS'}
          onClick={() => {
            haptic.tap();
            setSubTab('WORLDBOSS');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          <span>월드보스</span>
          {wbAttempts > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-badge num leading-none">
              {wbAttempts}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'DISPATCH'}
          onClick={() => {
            haptic.tap();
            setSubTab('DISPATCH');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          <span>파견</span>
          {completedExpeditions > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-badge num leading-none">
              {completedExpeditions}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'PVP'}
          onClick={() => {
            haptic.tap();
            setSubTab('PVP');
          }}
          className="min-h-[44px] flex items-center justify-center gap-1 px-1"
        >
          <span>결투·랭킹</span>
        </button>
      </div>

      {/* Active Special Battle Banner + Abandon Confirmation (§1.5.13) */}
      {inSpecialMode && (
        <div className="shrink-0 mx-2.5 mt-2 ui-frame ui-frame--danger px-2.5 py-1.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-body font-extrabold text-dan-300 truncate">
              특수 전투 진행 중
            </div>
            <div className="text-badge text-tx-lo truncate">
              {confirmAbandon
                ? '포기 시 입장권은 반환되지 않습니다.'
                : '전투 종료 후 다른 모험에 입장할 수 있습니다.'}
            </div>
          </div>

          {confirmAbandon ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ink"
                size="sm"
                onClick={() => setConfirmAbandon(false)}
                className="!min-h-[44px]"
              >
                취소
              </Button>
              <Button
                variant="red"
                size="sm"
                hapticTap
                onClick={() => {
                  setConfirmAbandon(false);
                  abandonBattle();
                }}
                className="!min-h-[44px]"
              >
                포기 확인
              </Button>
            </div>
          ) : (
            <Button
              variant="red"
              size="sm"
              hapticTap
              onClick={() => setConfirmAbandon(true)}
              className="!min-h-[44px] shrink-0"
            >
              전투 포기
            </Button>
          )}
        </div>
      )}

      {/* Sub-tab 1: 3 Daily Dungeons + Infinite Tower (Wide RPG Banner Cards) */}
      {subTab === 'DUNGEON' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2">
          {/* Infinite Tower Banner (5-Floor Parliamentary Rules + Auto-Climb) */}
          <div
            className="ui-frame ui-frame--ornate relative overflow-hidden p-3 space-y-2"
            style={{
              backgroundImage: `linear-gradient(95deg, rgba(7,9,15,0.96) 0%, rgba(13,17,28,0.88) 58%, rgba(13,17,28,0.58) 100%), url(${resolvePublicAsset('/assets/bg/bg_plenary.webp')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <GavelIcon size={17} />
                  <h3 className="font-display text-title text-gold-100 truncate">
                    본회의장 무한의 탑
                  </h3>
                  <span className="px-1.5 py-0.5 rounded-xs bg-gold-500/20 border border-gold-400/70 text-badge num text-gold-200 shrink-0">
                    {state.towerFloor}층
                  </span>
                </div>

                {/* Active 5-Floor Parliamentary Rule Pill + Current Politician Boss Preview */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs border text-badge font-extrabold leading-none ${towerRule.badgeClass}`}
                  >
                    {towerBracket} · {towerRule.name}
                  </span>
                </div>
                {(() => {
                  const towerBoss = getTowerPoliticianBoss(state.towerFloor);
                  return (
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-xs bg-ink-950/90 border border-dan-500/60">
                      <HeroAvatar
                        heroId={towerBoss.heroId}
                        variant={towerBoss.variant}
                        className="w-7 h-7 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-gold-200 truncate">
                          출전 보스: {towerBoss.bossTitle}
                        </div>
                        <div className="text-[10px] text-tx-lo truncate">
                          {towerRule.desc}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex flex-wrap items-center gap-2 text-badge num text-tx-hi">
                  <span className="inline-flex items-center gap-1">
                    <DiaIcon size={12} /> +{state.towerFloor % 5 === 0 ? '2,500' : '1,200'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold-200">
                    <PartyPointIcon size={12} /> +1
                  </span>
                  <span className="inline-flex items-center gap-1 text-patina-200">
                    <DiceIcon size={12} /> 5층마다 +3
                  </span>
                  <span className="text-amber-300">장착품 +1</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0 min-w-[88px]">
                <Button
                  variant="gold"
                  size="sm"
                  hapticTap
                  disabled={inSpecialMode}
                  onClick={enterTower}
                  className="!min-h-[44px] w-full"
                >
                  {inSpecialMode ? '전투중' : `${state.towerFloor}층 도전`}
                </Button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={towerAutoClimb}
                  onClick={() => {
                    haptic.tap();
                    toggleTowerAutoClimb();
                  }}
                  className={`min-h-[36px] px-2 rounded-xs border text-badge font-extrabold transition-colors ${
                    towerAutoClimb
                      ? 'bg-patina-800/95 border-patina-300 text-patina-100 shadow-[0_0_10px_rgba(63,160,138,0.4)]'
                      : 'bg-ink-950/90 border-ink-600 text-tx-lo'
                  }`}
                >
                  자동등반 {towerAutoClimb ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* 1-Second Daily Dungeon Batch Sweep Bar */}
          <div className="ui-frame ui-frame--patina px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <BoltIcon size={15} />
                <span className="text-label font-extrabold text-patina-200 truncate">
                  일일 던전 1초 소탕
                </span>
              </div>
              <p className="text-cap text-tx-md truncate mt-0.5">
                {sweepableTickets > 0
                  ? `클리어 완료 던전 무료 입장권 ${sweepableTickets}장 즉시 정산`
                  : anyDungeonCleared
                    ? '오늘 무료 입장권을 모두 정산했습니다 (자정 충전)'
                    : '각 던전을 1회 클리어하면 즉시 소탕이 해금됩니다'}
              </p>
            </div>
            <Button
              variant="gold"
              size="sm"
              hapticTap
              disabled={inSpecialMode || sweepableTickets <= 0}
              leftIcon={<BoltIcon size={13} />}
              onClick={() => sweepAllDungeons()}
              className="!min-h-[44px] shrink-0"
            >
              전체 소탕{sweepableTickets > 0 ? ` (${sweepableTickets})` : ''}
            </Button>
          </div>

          {/* 3 Daily Dungeons (Differentiated Gimmicks + Instant Sweep) */}
          {(
            [
              {
                key: 'gold' as DungeonKind,
                bg: '/assets/bg/bg_vault.webp',
                icon: <CoinIcon size={18} />,
                btnVariant: 'gold' as const,
                tickets: state.dungeonTickets.gold,
                cleared: dungeonClears.gold,
                rewardChip: (
                  <span className="inline-flex items-center gap-1 text-gold-200">
                    <CoinIcon size={12} /> 세비 대량
                  </span>
                ),
              },
              {
                key: 'exp' as DungeonKind,
                bg: '/assets/bg/bg_yeouido.webp',
                icon: <ExpIcon size={18} />,
                btnVariant: 'patina' as const,
                tickets: state.dungeonTickets.exp,
                cleared: dungeonClears.exp,
                rewardChip: (
                  <span className="inline-flex items-center gap-1 text-patina-200">
                    <ExpIcon size={12} /> 지지율 대량
                  </span>
                ),
              },
              {
                key: 'raid' as DungeonKind,
                bg: '/assets/bg/bg_plenary.webp',
                icon: <SkullBossIcon size={18} />,
                btnVariant: 'red' as const,
                tickets: state.dungeonTickets.raid,
                cleared: dungeonClears.raid,
                rewardChip: (
                  <span className="inline-flex items-center gap-1 text-tx-hi">
                    <DiaIcon size={12} /> +12,000
                  </span>
                ),
              },
            ] as const
          ).map((d) => {
            const meta = DUNGEON_META[d.key];
            const hasFreeTicket = d.tickets > 0;
            const canSweep = d.cleared > 0 && hasFreeTicket;
            const extraLimit = DUNGEON_EXTRA_DAILY_LIMIT[d.key];
            const extraCost = DUNGEON_EXTRA_DIA_COST[d.key];
            const extraUsed = state.daily.dungeonExtraUsed?.[d.key] ?? 0;
            const extraLeft = Math.max(0, extraLimit - extraUsed);
            const canBuyExtra = !hasFreeTicket && extraLeft > 0 && extraCost > 0;
            const canEnterDungeon =
              !inSpecialMode &&
              (hasFreeTicket || (canBuyExtra && state.diamonds >= extraCost));
            return (
              <div
                key={d.key}
                className="ui-frame relative min-h-[104px] overflow-hidden flex items-center justify-between gap-2.5 p-3"
                style={{
                  backgroundImage: `linear-gradient(95deg, rgba(7,9,15,0.95) 0%, rgba(13,17,28,0.85) 60%, rgba(13,17,28,0.52) 100%), url(${resolvePublicAsset(d.bg)})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {d.icon}
                    <h3 className="font-display text-title text-tx-hi truncate">{meta.title}</h3>
                    <span
                      className={`px-1.5 py-0.5 rounded-xs border text-badge num shrink-0 ${
                        hasFreeTicket
                          ? 'bg-patina-900/90 border-patina-500/70 text-patina-200'
                          : 'bg-ink-950/90 border-ink-600 text-tx-lo'
                      }`}
                    >
                      {d.tickets}/{maxDungeonTickets}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded-xs bg-ink-950/90 border border-gold-500/55 text-badge text-gold-200">
                      {meta.gimmickBadge}
                    </span>
                    {d.cleared <= 0 && (
                      <span className="text-badge text-tx-lo">1회 클리어 시 소탕 해금</span>
                    )}
                  </div>
                  <p className="text-cap text-tx-md truncate">{meta.gimmickDesc}</p>
                  <div className="flex items-center gap-2 text-badge num">
                    {d.rewardChip}
                    {dungeonRewardBonus > 0 && (
                      <span className="text-gold-300">당헌 +{dungeonRewardBonus}%</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 shrink-0 min-w-[92px]">
                  {canSweep && (
                    <Button
                      variant="gold"
                      size="sm"
                      hapticTap
                      disabled={inSpecialMode}
                      leftIcon={<BoltIcon size={12} />}
                      onClick={() => sweepDungeon(d.key, 1)}
                      className="!min-h-[40px] w-full"
                    >
                      즉시 소탕
                    </Button>
                  )}
                  <Button
                    variant={canSweep || !hasFreeTicket ? 'ink' : d.btnVariant}
                    size="sm"
                    hapticTap
                    disabled={!canEnterDungeon}
                    onClick={() => enterDungeon(d.key, !hasFreeTicket)}
                    className="!min-h-[40px] w-full"
                  >
                    {inSpecialMode ? (
                      '진행중'
                    ) : hasFreeTicket ? (
                      canSweep ? '직접 전투' : '입장'
                    ) : canBuyExtra ? (
                      <span className="inline-flex items-center gap-0.5 num text-[11px]">
                        <DiaIcon size={12} />
                        {formatNum(extraCost)} ({extraLeft}/{extraLimit})
                      </span>
                    ) : (
                      '자정 충전'
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sub-tab 2: 월드보스 (WP6 WorldBossCard) */}
      {subTab === 'WORLDBOSS' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2">
          <WorldBossCard />
        </div>
      )}

      {/* Sub-tab 3: 파견 (WP6 ExpeditionPanel) */}
      {subTab === 'DISPATCH' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2">
          <ExpeditionPanel />
        </div>
      )}

      {/* Sub-tab 4: 결투·랭킹 (5-Friend Ranking w/ world_boss_best & equipped_title + 10v10 PvP) */}
      {subTab === 'PVP' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2 space-y-2">
          {/* My Arena Summary Card */}
          <div
            className="ui-frame ui-frame--ornate p-3 space-y-2 overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(95deg, rgba(7,9,15,0.96) 0%, rgba(17,23,38,0.88) 65%, rgba(17,23,38,0.65) 100%), url(${resolvePublicAsset('/assets/bg/bg_arena.webp')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <TrophyIcon size={17} />
                  <span className="font-display text-title text-gold-200">
                    10v10 결투장
                  </span>
                  <span className="px-1.5 py-0.5 rounded-xs bg-ink-950/90 border border-gold-600/60 text-badge num text-gold-200">
                    {state.arenaScore}점
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-xs border text-badge num font-extrabold ${
                      pvpTicketsLeft > 0
                        ? 'bg-patina-900/90 border-patina-400 text-patina-200'
                        : 'bg-dan-900/80 border-dan-400/70 text-dan-200'
                    }`}
                  >
                    티켓 {pvpTicketsLeft}/{PVP_DAILY_TICKETS}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-cap text-tx-md">
                  <span className="num">
                    전적 {state.arenaWins}승 {state.arenaLosses}패
                  </span>
                  <span className="inline-flex items-center gap-1 text-tx-hi num">
                    승리 <DiaIcon size={12} /> +{PVP_WIN_DIA_REWARD.toLocaleString()} · 장착품
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-xs border text-badge ${
                    liveSupabase
                      ? 'bg-patina-900/90 border-patina-500/70 text-patina-200'
                      : 'bg-ink-950/90 border-gold-700/50 text-gold-200'
                  }`}
                >
                  {liveSupabase ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  <span>{liveSupabase ? '실시간' : '5인 로컬'}</span>
                </span>
                <IconButton
                  ariaLabel="랭킹 새로고침"
                  icon={
                    <RefreshCw
                      className={`w-4 h-4 ${refreshing ? 'animate-spin text-gold-300' : ''}`}
                    />
                  }
                  onClick={handleRefreshRankings}
                />
              </div>
            </div>

            {/* Daily PvP Ticket Refill Bar (strictly capped 1/day) */}
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gold-700/35">
              <span className="text-badge text-tx-lo">
                매일 자정 {PVP_DAILY_TICKETS}장 충전 · 라이벌 전투력 실측 반영
              </span>
              <Button
                variant={pvpTicketsLeft === 0 && canRefillPvp ? 'gold' : 'ink'}
                size="sm"
                hapticTap
                disabled={!canRefillPvp || state.diamonds < PVP_REFILL_DIA_COST}
                onClick={refillPvpTickets}
                className="!min-h-[36px] shrink-0"
              >
                {canRefillPvp ? (
                  <span className="inline-flex items-center gap-1 num text-badge">
                    +{PVP_REFILL_TICKETS}장 (<DiaIcon size={11} />
                    {formatNum(PVP_REFILL_DIA_COST)})
                  </span>
                ) : (
                  '충전 완료'
                )}
              </Button>
            </div>
          </div>

          {/* Friend-Room Weekly Co-op Party Raid Milestones (v1.7.0) */}
          <div className="ui-frame border-patina-500/70 bg-gradient-to-br from-[#0e2022] via-ink-950 to-[#1a1510] p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <CrownIcon size={14} />
                  <span className="font-display text-label text-patina-200 truncate">
                    친구 방({state.roomCode}) 주간 협동 총공세
                  </span>
                  <span className="px-1.5 py-[1px] rounded-xs bg-patina-800/90 border border-patina-400/60 text-[10px] font-extrabold text-patina-100 shrink-0">
                    D-{partyCoop.daysLeft}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-tx-md mt-0.5 num">
                  <span>인원 {partyCoop.memberCount}명</span>
                  <span>합산 St.{partyCoop.combinedStages.toLocaleString()}</span>
                  <span>합산 보스 {formatNum(partyCoop.combinedWbDamage)}</span>
                </div>
              </div>
              <div className="text-right shrink-0 text-[10px] text-gold-200 leading-tight">
                <div>스테이지 MVP</div>
                <div className="font-extrabold truncate max-w-[82px]">{partyCoop.mvpStageName}</div>
              </div>
            </div>

            <div className="space-y-1">
              {partyCoop.tiers.map(({ def, unlocked, claimed, stagePct }) => (
                <div
                  key={def.tier}
                  className={`rounded-xs border px-2 py-1.5 flex items-center justify-between gap-2 ${
                    claimed
                      ? 'bg-ink-950/60 border-ink-800 opacity-70'
                      : unlocked
                        ? 'bg-gold-500/15 border-gold-400/75'
                        : 'bg-ink-950/85 border-ink-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-extrabold text-tx-hi truncate">{def.title}</span>
                      <span className="num text-[10px] text-patina-200 shrink-0">
                        St.{partyCoop.combinedStages}/{def.targetCombinedStages} ({stagePct}%)
                      </span>
                    </div>
                    <div className="text-[10.5px] text-gold-200 truncate mt-0.5">
                      보상: {def.rewardLabel}
                    </div>
                  </div>
                  <Button
                    variant={unlocked && !claimed ? 'gold' : 'ink'}
                    size="sm"
                    disabled={!unlocked || claimed}
                    onClick={() => {
                      haptic.celebrate();
                      claimPartyCoopMilestone(def.tier);
                    }}
                    className="!min-h-[30px] !px-2.5 text-[11px] shrink-0"
                  >
                    {claimed ? '완료' : unlocked ? '수령' : '진행중'}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Friend Ranking List */}
          <div className="space-y-1.5 pb-1">
            {rankings.length === 0 ? (
              <div className="ui-frame p-5 text-center space-y-2">
                <MapPinIcon size={22} className="mx-auto" />
                <div className="text-body text-tx-lo">랭킹 정보를 불러오는 중입니다.</div>
              </div>
            ) : (
              rankings.map((entry, idx) => {
                const isMe = entry.player_id === state.playerId;
                const displayTitle = isMe
                  ? state.equippedTitle || entry.equipped_title
                  : entry.equipped_title;
                const wbBest = isMe
                  ? Math.max(state.worldBoss.bestDamage, entry.world_boss_best || 0)
                  : entry.world_boss_best || 0;

                const rankBadgeStyle =
                  idx === 0
                    ? 'bg-gradient-to-b from-gold-200 to-gold-500 text-[#2a1a00] border-gold-100'
                    : idx === 1
                      ? 'bg-gradient-to-b from-[#e2e8f0] to-[#94a3b8] text-[#0d111c] border-[#f1f5f9]'
                      : idx === 2
                        ? 'bg-gradient-to-b from-[#d99b66] to-[#8c4f1f] text-tx-hi border-[#f2c49b]'
                        : 'bg-ink-950 text-tx-md border-ink-600';

                return (
                  <div
                    key={entry.player_id}
                    className={`ui-frame p-2.5 space-y-2 ${
                      isMe
                        ? 'ui-frame--patina ui-frame--ornate'
                        : idx === 0
                          ? 'ui-frame--ornate'
                          : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xs border flex items-center justify-center font-display text-label num shrink-0 ${rankBadgeStyle}`}
                        >
                          {idx === 0 ? <CrownIcon size={18} /> : idx + 1}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1">
                            {displayTitle && (
                              <span className="px-1.5 py-0.5 rounded-xs bg-gold-900/90 border border-gold-400/75 text-badge text-gold-200 shrink-0">
                                {displayTitle}
                              </span>
                            )}
                            <span className="text-label font-extrabold text-tx-hi truncate">
                              {entry.nickname}
                            </span>
                            {isMe && (
                              <span className="px-1.5 py-0.5 rounded-xs bg-patina-500 text-ink-950 text-badge shrink-0">
                                나
                              </span>
                            )}
                          </div>

                          <div className="text-cap text-tx-lo num mt-0.5 truncate">
                            {entry.max_stage}층 · 전투력 {formatNum(entry.combat_power)} ·{' '}
                            {entry.arena_score}점
                          </div>

                          {wbBest > 0 && (
                            <div className="inline-flex items-center gap-1 text-badge num text-dan-300 mt-0.5">
                              <SkullBossIcon size={12} />
                              <span>월드보스 최고 {formatNum(wbBest)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {!isMe && (
                        <Button
                          variant={pvpTicketsLeft > 0 ? 'red' : 'ink'}
                          size="sm"
                          hapticTap
                          disabled={inSpecialMode || pvpTicketsLeft <= 0}
                          leftIcon={<SwordIcon size={14} />}
                          onClick={() => startPvP(entry)}
                          className="!min-h-[44px] shrink-0"
                        >
                          {pvpTicketsLeft > 0 ? '결투' : '티켓소진'}
                        </Button>
                      )}
                    </div>

                    {/* Rival Deck Preview */}
                    {entry.deck_snapshot?.length > 0 && (
                      <div className="flex items-center gap-1 overflow-x-auto pt-0.5">
                        {entry.deck_snapshot.slice(0, 6).map((item, i) => {
                          const def = CHARACTER_MAP[item.id];
                          return (
                            <div
                              key={`${item.id}_${i}`}
                              data-rarity={def?.rarity || 'NORMAL'}
                              className="rarity-frame w-8 h-8 shrink-0 overflow-hidden flex items-center justify-center"
                            >
                              <HeroAvatar heroId={item.id} className="w-7 h-7" />
                            </div>
                          );
                        })}
                        {entry.deck_snapshot.length > 6 && (
                          <span className="text-badge num text-tx-lo pl-1 shrink-0">
                            +{entry.deck_snapshot.length - 6}명
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
