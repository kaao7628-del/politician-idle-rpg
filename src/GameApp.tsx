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
import { LAST_SEEN_PATCH_KEY, LATEST_PATCH } from './data/patchNotes';
import { EventBus, EVT } from './game/EventBus';
import { PhaserGame } from './game/PhaserGame';
import { formatNum } from './utils/format';
import { haptic } from './hooks/useHoldRepeat';
import {
  consumeInviteCode,
  go,
  parseHash,
  stripPlayCodeFromUrl,
} from './router';
import { GameProvider, useBattleMode, useGame } from './state/gameStore';
import { localTodayKey } from './systems/daily';
import { isFtueBypassed } from './systems/ftue';
import { canClaimAttendanceToday } from './systems/missions';
import { SummonPullResult } from './types/game';
import {
  BottomSheet,
  Button,
  ChevronRightIcon,
  CloseIcon,
  OverlayHost,
  OverlayProvider,
  ScrollIcon,
  SparkleIcon,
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

const CURRENT_PATCH_VERSION = LATEST_PATCH?.version || '1.0.0';

function getLastSeenPatch(): string | null {
  try {
    return window.localStorage.getItem(LAST_SEEN_PATCH_KEY);
  } catch {
    return null;
  }
}

function markPatchSeen(version: string): void {
  try {
    window.localStorage.setItem(LAST_SEEN_PATCH_KEY, version);
  } catch {
    // Ignore storage errors
  }
}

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

interface PatchHighlightSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenFullNotes: () => void;
}

const PatchHighlightSheet: React.FC<PatchHighlightSheetProps> = ({
  open,
  onClose,
  onOpenFullNotes,
}) => {
  const patch = LATEST_PATCH;
  if (!patch) return null;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      id="patch-highlights-sheet"
      title={`새 소식 · v${patch.version}`}
      subtitle={`${patch.title} (${patch.date})`}
      tone="gold"
      height="auto"
      footer={
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="ink"
            fullWidth
            hapticTap
            onClick={onOpenFullNotes}
            rightIcon={<ChevronRightIcon size={15} />}
          >
            전체 패치노트
          </Button>
          <Button variant="gold" fullWidth hapticTap onClick={onClose}>
            확인
          </Button>
        </div>
      }
    >
      <div className="space-y-2.5">
        <div className="ui-frame ui-frame--patina p-3 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-patina-900 border border-patina-400 grid place-items-center shrink-0">
            <SparkleIcon size={20} />
          </div>
          <div className="min-w-0">
            <div className="font-display text-title text-gold-200">
              「{patch.title}」 업데이트
            </div>
            <div className="text-cap text-tx-md">
              주요 시스템 개편 및 신규 콘텐츠가 반영되었습니다.
            </div>
          </div>
        </div>

        <ul className="space-y-1.5">
          {patch.highlights.map((line, idx) => (
            <li
              key={idx}
              className="ui-slot p-2.5 border border-gold-700/45 flex items-start gap-2 text-body text-tx-hi leading-snug"
            >
              <ScrollIcon size={15} className="mt-0.5 shrink-0" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </BottomSheet>
  );
};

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
  const [patchSheetOpen, setPatchSheetOpen] = useState(false);
  const [idleSleep, setIdleSleep] = useState(false);

  const toggleIdleSleep = useCallback((next: boolean) => {
    setIdleSleep(next);
    EventBus.emit(EVT.PERFORMANCE_MODE_CHANGED, { ecoMode: next || Boolean(state.ecoMode) });
  }, [state.ecoMode]);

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

  // First-run "새 소식" patch highlight sheet & daily claimable Attendance auto-open (§2.6.3, §3.7.1)
  // v1.6.0: Brand-new Stage 1 players skip startup popup spam & drop straight into live combat + FTUE!
  useEffect(() => {
    if (!state.accessGranted) return;
    if (offlineReward) return; // Let player claim offline rewards cleanly first
    if (startupCheckDoneRef.current) return;
    startupCheckDoneRef.current = true;

    if (!isFtueBypassed(state) && state.maxStage <= 1 && state.totalSummons === 0) {
      markPatchSeen(CURRENT_PATCH_VERSION);
      return;
    }

    const lastSeen = getLastSeenPatch();
    if (lastSeen !== CURRENT_PATCH_VERSION) {
      setPatchSheetOpen(true);
      return;
    }

    const today = localTodayKey();
    if (canClaimAttendanceToday(state, today) && !hasAutoShownAttendanceToday(today)) {
      markAttendanceAutoShownToday(today);
      setAttendanceOpen(true);
    }
  }, [state, offlineReward]);

  const handleClosePatchSheet = useCallback(() => {
    markPatchSeen(CURRENT_PATCH_VERSION);
    setPatchSheetOpen(false);

    // After closing "새 소식", surface claimable daily Attendance once per day
    const today = localTodayKey();
    if (canClaimAttendanceToday(state, today) && !hasAutoShownAttendanceToday(today)) {
      markAttendanceAutoShownToday(today);
      setAttendanceOpen(true);
    }
  }, [state]);

  const handleOpenFullPatchNotes = useCallback(() => {
    markPatchSeen(CURRENT_PATCH_VERSION);
    setPatchSheetOpen(false);
    saveNow();
    go(`/patch/${CURRENT_PATCH_VERSION}`);
  }, [saveNow]);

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
          <SideRailRight compact={activeTab !== null} />
          {!activeTab && (
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                toggleIdleSleep(true);
              }}
              aria-label="OLED 절전 방치 모드"
              style={{ top: 'calc(var(--hud-h, 88px) + 114px)' }}
              className="absolute right-1.5 z-20 px-1.5 py-1 rounded-xs bg-ink-950/90 border border-gold-700/70 text-[10px] font-extrabold text-gold-200 shadow-frame active:scale-95 transition-transform pointer-events-auto"
            >
              🌙 방치
            </button>
          )}
          <BuffChips compact={activeTab !== null} onOpenDish={() => setDishOpen(true)} />
          <CpDeltaTicker />
          <BattleOverlays compact={activeTab !== null} />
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
              onOpenPatchNotes={() => {
                haptic.tap();
                setSettingsOpen(false);
                setPatchSheetOpen(true);
              }}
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

        <PatchHighlightSheet
          open={patchSheetOpen}
          onClose={handleClosePatchSheet}
          onOpenFullNotes={handleOpenFullPatchNotes}
        />

        <OverlayHost />

        {/* OLED Black Idle Sleep Screen (v2.2.0) */}
        {idleSleep && (
          <div
            onClick={() => {
              haptic.tap();
              toggleIdleSleep(false);
            }}
            className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer"
          >
            <div className="text-3xl mb-3">🌙</div>
            <div className="font-display text-lg text-gold-300/90 tracking-wide">
              OLED 절전 방치 모드
            </div>
            <div className="text-xs text-tx-lo mt-1 mb-6">
              화면 픽셀을 꺼 발열·배터리를 최소화하고 자동 사냥 중입니다
            </div>
            <div className="w-full max-w-[260px] rounded-md border border-gold-700/35 bg-[#050505] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-tx-lo">현재 스테이지</span>
                <span className="num text-gold-200 font-bold">Stage {state.stage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">보유 세비</span>
                <span className="num text-gold-200">{formatNum(state.gold)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">보유 지지율</span>
                <span className="num text-patina-300">{formatNum(state.exp)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-tx-lo">보유 특활비</span>
                <span className="num text-sky-300">{formatNum(state.diamonds)}</span>
              </div>
            </div>
            <div className="mt-8 px-4 py-2 rounded-full border border-gold-700/40 text-xs text-gold-200/80">
              아무 곳이나 터치하여 복귀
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
