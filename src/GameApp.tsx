import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AccessGate } from './components/AccessGate';
import { BattleOverlays, FrameOverlays } from './components/BattleOverlays';
import { BottomNav, BottomTabId } from './components/BottomNav';
import { BuffChips } from './components/BuffChips';
import { CpDeltaTicker } from './components/CpDeltaTicker';
import { FtueCoachBar } from './components/FtueCoachBar';
import { GuideQuestBar } from './components/GuideQuestBar';
import { ResultModal } from './components/ResultModal';
import type { SettingsTabId } from './components/SettingsModal';
import { SideRailLeft, SideRailRight } from './components/SideRail';
import { SkillDock } from './components/SkillDock';
import { TopHud } from './components/TopHud';
import type { HeroesSubTab } from './components/tabs/HeroesTab';
import type { SummonSubTab } from './components/tabs/SummonTab';
import type { UpgradeSubTab } from './components/tabs/UpgradeTab';
import { EventBus, EVT } from './game/EventBus';
import { PhaserGame } from './game/PhaserGame';
import { formatDuration, formatNum } from './utils/format';
import { haptic } from './hooks/useHoldRepeat';
import {
  consumeInviteCode,
  parseHash,
  stripPlayCodeFromUrl,
} from './router';
import { GameProvider, useBattleMode, useGame } from './state/gameStore';
import { localTodayKey } from './systems/daily';
import { isFtueBypassed } from './systems/ftue';
import { canClaimAttendanceToday } from './systems/missions';
import { SummonPullResult } from './types/game';
import {
  CloseIcon,
  OverlayHost,
  OverlayProvider,
} from './ui';

// Lazy-loaded tabs & heavy modals (v1.6.0 mobile bundle optimization)
const UpgradeTab = React.lazy(() =>
  import('./components/tabs/UpgradeTab').then((m) => ({ default: m.UpgradeTab }))
);
const HeroesTab = React.lazy(() =>
  import('./components/tabs/HeroesTab').then((m) => ({ default: m.HeroesTab }))
);
const DeckTab = React.lazy(() =>
  import('./components/tabs/DeckTab').then((m) => ({ default: m.DeckTab }))
);
const AdventureTab = React.lazy(() =>
  import('./components/tabs/AdventureTab').then((m) => ({ default: m.AdventureTab }))
);
const SummonTab = React.lazy(() =>
  import('./components/tabs/SummonTab').then((m) => ({ default: m.SummonTab }))
);
const SettingsModal = React.lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const SummonModal = React.lazy(() =>
  import('./components/SummonModal').then((m) => ({ default: m.SummonModal }))
);
const AttendanceSheet = React.lazy(() =>
  import('./components/systems/AttendanceSheet').then((m) => ({ default: m.AttendanceSheet }))
);
const DishSheet = React.lazy(() =>
  import('./components/systems/DishSheet').then((m) => ({ default: m.DishSheet }))
);
const MissionSheet = React.lazy(() =>
  import('./components/systems/MissionSheet').then((m) => ({ default: m.MissionSheet }))
);
const SeasonPassSheet = React.lazy(() =>
  import('./components/systems/SeasonPassSheet').then((m) => ({ default: m.SeasonPassSheet }))
);

const DrawerLoader: React.FC = () => (
  <div className="h-full grid place-items-center text-cap text-tx-lo animate-pulse">
    메뉴 불러오는 중...
  </div>
);

export type AdventureSubTab = 'DUNGEON' | 'WORLDBOSS' | 'DISPATCH' | 'PVP';

function hasAutoShownAttendanceToday(today: string): boolean {
  try {
    return window.sessionStorage.getItem(`politician_idle_att_auto_${today}`) === '1';
  } catch {
    return false;
  }
}

function markAttendanceAutoShownToday(today: string): void {
  try {
    window.sessionStorage.setItem(`politician_idle_att_auto_${today}`, '1');
  } catch {
    // Ignore storage errors
  }
}

const DRAWER_TAB_TITLES: Record<BottomTabId, string> = {
  GROW: '성장 · 여의도 광장 · 당헌',
  HEROES: '정치인 · 인연 · 장착품 · 유물',
  DECK: '전열·중열·후열 진형 · 시너지',
  ADVENTURE: '모험 · 던전 · 무한의 탑 · 결투장',
  SUMMON: '공천 소환 · 상점',
};

const GameShell: React.FC = () => {
  const { state, offlineReward, unlockAccess, saveNow } = useGame();
  const battleMode = useBattleMode();

  const [activeTab, setActiveTab] = useState<BottomTabId | null>(null);
  const prevHudModeRef = useRef(battleMode);

  // Auto-collapse bottom drawer when entering a live special battle (Dungeon/Tower/PvP/WorldBoss)
  // so the 60FPS arena opens full-height instead of staying squished behind the drawer.
  useEffect(() => {
    if (prevHudModeRef.current === 'IDLE_STAGE' && battleMode !== 'IDLE_STAGE') {
      setActiveTab(null);
    }
    prevHudModeRef.current = battleMode;
  }, [battleMode]);
  const [upgradeSubTab, setUpgradeSubTab] = useState<UpgradeSubTab>('UPGRADE');
  const [upgradeNavNonce, setUpgradeNavNonce] = useState(0);
  const [heroesSubTab, setHeroesSubTab] = useState<HeroesSubTab>('HEROES');
  const [heroesNavNonce, setHeroesNavNonce] = useState(0);
  const [adventureSubTab, setAdventureSubTab] = useState<AdventureSubTab>('DUNGEON');
  const [adventureNavNonce, setAdventureNavNonce] = useState(0);
  const [summonSubTab, setSummonSubTab] = useState<SummonSubTab>('ALTAR');
  const [summonNavNonce, setSummonNavNonce] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId>('MENU');

  const [dishOpen, setDishOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [seasonPassOpen, setSeasonPassOpen] = useState(false);
  const [idleSleep, setIdleSleep] = useState(false);
  const [sleepBaseline, setSleepBaseline] = useState<{
    startedAt: number;
    stage: number;
    gold: number;
    exp: number;
    diamonds: number;
  } | null>(null);
  const [sleepElapsedSec, setSleepElapsedSec] = useState(0);

  const toggleIdleSleep = useCallback(
    (next: boolean) => {
      setIdleSleep(next);
      if (next) {
        setSleepBaseline({
          startedAt: Date.now(),
          stage: state.stage,
          gold: state.gold,
          exp: state.exp,
          diamonds: state.diamonds,
        });
        setSleepElapsedSec(0);
      } else {
        setSleepBaseline(null);
      }
      EventBus.emit(EVT.IDLE_SLEEP_CHANGED, { sleeping: next });
      EventBus.emit(EVT.PERFORMANCE_MODE_CHANGED, { ecoMode: next || Boolean(state.ecoMode) });
    },
    [state.ecoMode, state.stage, state.gold, state.exp, state.diamonds]
  );

  useEffect(() => {
    if (!idleSleep || !sleepBaseline) return;
    const id = window.setInterval(() => {
      setSleepElapsedSec(Math.max(0, Math.floor((Date.now() - sleepBaseline.startedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [idleSleep, sleepBaseline]);

  const [summonModalData, setSummonModalData] = useState<{
    results: SummonPullResult[];
    mode: 'HERO' | 'RELIC';
    autoLoop: boolean;
    useWeeklyPickup?: boolean;
  } | null>(null);

  const handleUpdateSummonResults = useCallback((next: SummonPullResult[]) => {
    setSummonModalData((prev) => (prev ? { ...prev, results: next } : null));
  }, []);

  const handleCloseSummonModal = useCallback(() => {
    setSummonModalData(null);
  }, []);

  const startupCheckDoneRef = useRef(false);

  // Flush save immediately when leaving GameApp (e.g. exiting to portal #/)
  useEffect(() => {
    return () => {
      saveNow();
    };
  }, [saveNow]);

  // Auto-unlock via `#/play?code=XXXX` (or stashed invite code) & strip `code` from URL (§3.1.2)
  useEffect(() => {
    const attemptHashUnlock = () => {
      const parsed = parseHash(window.location.hash);
      const hashCode = parsed.name === 'play' ? parsed.code : undefined;
      const stashedCode = consumeInviteCode();
      const candidate = hashCode || stashedCode;

      if (candidate) {
        if (!state.accessGranted) {
          unlockAccess(candidate, state.nickname);
        }
        if (hashCode) {
          stripPlayCodeFromUrl();
        }
      }
    };

    attemptHashUnlock();
    window.addEventListener('hashchange', attemptHashUnlock);
    return () => window.removeEventListener('hashchange', attemptHashUnlock);
  }, [state.accessGranted, state.nickname, unlockAccess]);

  // Daily claimable Attendance auto-open (skips brand-new Stage 1 FTUE players)
  useEffect(() => {
    if (!state.accessGranted) return;
    if (offlineReward) return;
    if (startupCheckDoneRef.current) return;
    startupCheckDoneRef.current = true;

    if (!isFtueBypassed(state) && state.maxStage <= 1 && state.totalSummons === 0) {
      return;
    }

    const today = localTodayKey();
    if (canClaimAttendanceToday(state, today) && !hasAutoShownAttendanceToday(today)) {
      markAttendanceAutoShownToday(today);
      setAttendanceOpen(true);
    }
  }, [state, offlineReward]);

  const openSettings = useCallback((initialTab: SettingsTabId = 'MENU') => {
    setSettingsTab(initialTab);
    setSettingsOpen(true);
  }, []);

  /**
   * Unified deep-link navigation handler for MissionSheet, GuideQuestBar, SideRail, etc.
   * Examples: 'GROW', 'GROW:trait', 'HEROES', 'DECK', 'ADVENTURE:worldboss',
   *           'ADVENTURE:dispatch', 'ADVENTURE:pvp', 'SUMMON',
   *           'SHEET:dish', 'SHEET:mission', 'SHEET:attendance', 'BATTLE'.
   */
  const navigateTo = useCallback((rawTarget: string) => {
    const clean = (rawTarget || '').trim();
    const [rawSection = '', rawSub = ''] = clean.split(':');
    const section = rawSection.toUpperCase();
    const sub = rawSub.toUpperCase();

    setMissionOpen(false);
    setDishOpen(false);
    setAttendanceOpen(false);

    switch (section) {
      case 'GROW':
      case 'UPGRADE': {
        setActiveTab('GROW');
        if (sub === 'TRAIT' || sub === 'TRAITS') {
          setUpgradeSubTab('TRAIT');
          setUpgradeNavNonce((n) => n + 1);
        } else if (sub === 'PLAZA' || sub === 'TOWN') {
          setUpgradeSubTab('PLAZA');
          setUpgradeNavNonce((n) => n + 1);
        } else if (sub === 'BONDS' || sub === 'BOND') {
          setUpgradeSubTab('BONDS');
          setUpgradeNavNonce((n) => n + 1);
        } else if (sub === 'UPGRADE') {
          setUpgradeSubTab('UPGRADE');
          setUpgradeNavNonce((n) => n + 1);
        }
        break;
      }
      case 'HEROES':
      case 'HERO': {
        setActiveTab('HEROES');
        if (sub === 'BONDS' || sub === 'BOND') {
          setHeroesSubTab('BONDS');
          setHeroesNavNonce((n) => n + 1);
        } else if (sub === 'RELICS' || sub === 'RELIC') {
          setHeroesSubTab('RELICS');
          setHeroesNavNonce((n) => n + 1);
        } else if (sub === 'CODEX') {
          setHeroesSubTab('CODEX');
          setHeroesNavNonce((n) => n + 1);
        } else if (sub === 'HEROES') {
          setHeroesSubTab('HEROES');
          setHeroesNavNonce((n) => n + 1);
        }
        break;
      }
      case 'DECK':
        setActiveTab('DECK');
        break;
      case 'ADVENTURE':
      case 'DUNGEON': {
        setActiveTab('ADVENTURE');
        const mappedSub: AdventureSubTab =
          sub === 'WORLDBOSS' || sub === 'WB'
            ? 'WORLDBOSS'
            : sub === 'DISPATCH' || sub === 'EXPEDITION'
              ? 'DISPATCH'
              : sub === 'PVP' || sub === 'ARENA'
                ? 'PVP'
                : 'DUNGEON';
        setAdventureSubTab(mappedSub);
        setAdventureNavNonce((n) => n + 1);
        break;
      }
      case 'DISPATCH':
      case 'EXPEDITION':
        setActiveTab('ADVENTURE');
        setAdventureSubTab('DISPATCH');
        setAdventureNavNonce((n) => n + 1);
        break;
      case 'WORLDBOSS':
        setActiveTab('ADVENTURE');
        setAdventureSubTab('WORLDBOSS');
        setAdventureNavNonce((n) => n + 1);
        break;
      case 'SUMMON':
      case 'SHOP': {
        setActiveTab('SUMMON');
        const mappedSummonSub: SummonSubTab =
          sub === 'PACKAGES' || sub === 'PACKAGE' || sub === 'SHOP' || section === 'SHOP'
            ? 'PACKAGES'
            : sub === 'SHARDS' || sub === 'SHARD'
              ? 'SHARDS'
              : 'ALTAR';
        setSummonSubTab(mappedSummonSub);
        setSummonNavNonce((n) => n + 1);
        break;
      }
      case 'DISH':
        setDishOpen(true);
        break;
      case 'MISSIONS':
      case 'MISSION':
        setMissionOpen(true);
        break;
      case 'ATTENDANCE':
        setAttendanceOpen(true);
        break;
      case 'SHEET':
        if (sub === 'DISH') setDishOpen(true);
        else if (sub === 'MISSION' || sub === 'MISSIONS') setMissionOpen(true);
        else if (sub === 'ATTENDANCE') setAttendanceOpen(true);
        break;
      case 'BATTLE':
        setActiveTab(null);
        break;
      default:
        break;
    }
  }, []);

  if (!state.accessGranted) {
    return (
      <div className="game-root w-full h-[100dvh] flex justify-center">
        <div className="relative w-full max-w-[460px] h-full overflow-hidden border-x border-gold-700/40 shadow-[0_0_60px_rgba(0,0,0,0.9)]">
          <AccessGate />
          <OverlayHost />
        </div>
      </div>
    );
  }

  return (
    <div
      className="game-root w-full h-[100dvh] flex justify-center"
      data-no-shake={state.screenShakeEnabled === false ? 'true' : undefined}
      data-eco-mode={state.ecoMode ? 'true' : undefined}
    >
      {/* 9:16 Mobile Portrait Frame — ALL overlays/sheets render strictly inside here */}
      <div className="relative w-full max-w-[460px] h-full flex flex-col overflow-hidden border-x border-gold-700/45 bg-ink-950 shadow-[0_0_60px_rgba(0,0,0,0.92)]">
        {/* TOP: Seven-Knights-Idle Style Panoramic 60FPS Phaser 3 Battle Arena (75~82% open by default!) */}
        <section className="relative isolate z-10 flex-1 min-h-[260px] overflow-hidden bg-ink-950 border-b border-gold-700/70 transition-all duration-200">
          <PhaserGame />
          <TopHud
            onOpenSettings={() => openSettings('MENU')}
            onOpenProfile={() => openSettings('PROFILE')}
            onOpenShop={() => navigateTo('SUMMON:packages')}
          />
          <SideRailLeft
            compact={activeTab !== null}
            onOpenSeasonPass={() => setSeasonPassOpen(true)}
            onOpenMissions={() => setMissionOpen(true)}
            onOpenAttendance={() => setAttendanceOpen(true)}
            onOpenDispatch={() => navigateTo('ADVENTURE:dispatch')}
            onOpenDish={() => setDishOpen(true)}
          />
          <SideRailRight
            compact={activeTab !== null}
            onOpenSleep={() => toggleIdleSleep(true)}
          />
          <BuffChips compact={activeTab !== null} onOpenDish={() => setDishOpen(true)} />
          <CpDeltaTicker />
          <BattleOverlays compact={activeTab !== null} onNavigate={navigateTo} />
          <SkillDock />
        </section>

        {/* MID: First-3-Minute FTUE Spotlight Coach (St.1~4) -> Guide Quest Bar (St.5+) */}
        {isFtueBypassed(state) ? (
          <GuideQuestBar onNavigate={navigateTo} />
        ) : (
          <FtueCoachBar onNavigate={navigateTo} />
        )}

        {/* COLLAPSIBLE BOTTOM DRAWER: Only mounts when a bottom tab is active */}
        {activeTab !== null && (
          <main className="shrink-0 h-[47dvh] max-h-[420px] min-h-[250px] flex flex-col overflow-hidden bg-ink-950 border-t border-gold-500/55 shadow-[0_-8px_24px_rgba(0,0,0,0.75)] z-20">
            <div className="shrink-0 h-8 px-3 bg-gradient-to-r from-ink-900 via-ink-850 to-ink-900 border-b border-gold-700/45 flex items-center justify-between">
              <span className="font-display text-cap text-gold-200 tracking-tight truncate">
                {DRAWER_TAB_TITLES[activeTab]}
              </span>
              <button
                type="button"
                aria-label="하단 서랍 닫고 전장 넓게 보기"
                onClick={() => {
                  haptic.tap();
                  setActiveTab(null);
                }}
                className="min-h-[32px] px-2 -mr-1 inline-flex items-center gap-1 text-cap font-bold text-tx-md hover:text-gold-200 active:scale-95 transition-transform"
              >
                <span>전장 확대</span>
                <CloseIcon size={13} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
              <Suspense fallback={<DrawerLoader />}>
                {activeTab === 'GROW' && (
                  <UpgradeTab
                    key={`grow-${upgradeNavNonce}`}
                    initialSubTab={upgradeSubTab}
                  />
                )}
                {activeTab === 'HEROES' && (
                  <HeroesTab
                    key={`heroes-${heroesNavNonce}`}
                    initialSubTab={heroesSubTab}
                  />
                )}
                {activeTab === 'DECK' && <DeckTab />}
                {activeTab === 'ADVENTURE' && (
                  <AdventureTab
                    key={`adv-${adventureNavNonce}`}
                    initialSubTab={adventureSubTab}
                  />
                )}
                {activeTab === 'SUMMON' && (
                  <SummonTab
                    key={`summon-${summonNavNonce}`}
                    initialSubTab={summonSubTab}
                    onShowResults={(results, mode, autoLoop, useWeeklyPickup) =>
                      setSummonModalData({ results, mode, autoLoop, useWeeklyPickup })
                    }
                  />
                )}
              </Suspense>
            </div>
          </main>
        )}

        {/* Bottom 5-Tab Navigation */}
        <BottomNav activeTab={activeTab} onChange={setActiveTab} />

        {/* ==================== Frame-Contained Modals, Sheets & OverlayHost ==================== */}
        <FrameOverlays />
        <ResultModal />

        <Suspense fallback={null}>
          {dishOpen && <DishSheet open={dishOpen} onClose={() => setDishOpen(false)} />}
          {missionOpen && (
            <MissionSheet
              open={missionOpen}
              onClose={() => setMissionOpen(false)}
              onNavigate={navigateTo}
            />
          )}
          {attendanceOpen && (
            <AttendanceSheet
              open={attendanceOpen}
              onClose={() => setAttendanceOpen(false)}
            />
          )}
          {seasonPassOpen && (
            <SeasonPassSheet
              open={seasonPassOpen}
              onClose={() => setSeasonPassOpen(false)}
            />
          )}
          {settingsOpen && (
            <SettingsModal
              open={settingsOpen}
              initialTab={settingsTab}
              onClose={() => setSettingsOpen(false)}
              onOpenShop={() => navigateTo('SUMMON:packages')}
            />
          )}
          {summonModalData && (
            <SummonModal
              results={summonModalData.results}
              mode={summonModalData.mode}
              initialAutoLoop={summonModalData.autoLoop}
              useWeeklyPickup={summonModalData.useWeeklyPickup}
              onUpdateResults={handleUpdateSummonResults}
              onClose={handleCloseSummonModal}
            />
          )}
        </Suspense>

        <OverlayHost />

        {/* True Zero-GPU OLED Black Idle Sleep Screen */}
        {idleSleep && (
          <div
            onClick={() => {
              haptic.tap();
              toggleIdleSleep(false);
            }}
            className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full border border-patina-500/50 bg-[#050807] grid place-items-center text-patina-300 mb-3">
              <span className="text-xl leading-none">🌙</span>
            </div>
            <div className="font-display text-lg text-gold-200/90 tracking-wide">
              절전 방치 모드 가동 중
            </div>
            <div className="text-cap text-tx-lo mt-1 mb-5">
              GPU 렌더링 중지 · 100% 정상 속도로 백그라운드 사냥 정산 중 ({formatDuration(sleepElapsedSec)})
            </div>
            <div className="w-full max-w-[272px] rounded-sm border border-gold-700/35 bg-[#040507] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-tx-lo">진행 스테이지</span>
                <span className="num text-gold-200 font-bold">
                  Stage {state.stage}
                  {sleepBaseline && state.stage > sleepBaseline.stage
                    ? ` (+${state.stage - sleepBaseline.stage})`
                    : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">획득 세비</span>
                <span className="num text-gold-200">
                  +{formatNum(Math.max(0, state.gold - (sleepBaseline?.gold ?? state.gold)))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">획득 지지율</span>
                <span className="num text-patina-300">
                  +{formatNum(Math.max(0, state.exp - (sleepBaseline?.exp ?? state.exp)))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">획득 특활비</span>
                <span className="num text-sky-300">
                  +{formatNum(Math.max(0, state.diamonds - (sleepBaseline?.diamonds ?? state.diamonds)))}
                </span>
              </div>
            </div>
            <div className="mt-8 px-4 py-2 rounded-full border border-gold-700/40 text-xs text-gold-200/75">
              화면을 터치하면 전장으로 복귀합니다
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const GameApp: React.FC = () => {
  return (
    <GameProvider>
      <OverlayProvider>
        <GameShell />
      </OverlayProvider>
    </GameProvider>
  );
};

export default GameApp;
