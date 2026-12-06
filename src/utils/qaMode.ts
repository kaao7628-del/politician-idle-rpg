// Lightweight QA Speedhack (?qa=1) & Read-Only Telemetry Bridge (window.__GAME_STATE__)
// Completely inert during normal gameplay; activates ONLY when ?qa=1 is present in URL.

export interface QaGameSnapshot {
  version: string;
  qaSpeedActive: boolean;
  stage: number;
  maxStage: number;
  towerFloor: number;
  gold: number;
  exp: number;
  diamonds: number;
  cashWon: number;
  combatPower: number;
  deckCount: number;
  ownedHeroCount: number;
  gearCount: number;
  claimedBonds: number;
  townTaps: number;
  pvpTickets: number;
  upgradesAtk: number;
  summonLevel: number;
  totalSummons: number;
  pickupPity: number;
  seasonPassXp: number;
  screenShakeEnabled: boolean;
  ecoMode: boolean;
  battleMode: string;
  waveKills: number;
  waveRequired: number;
  bossActive: boolean;
  bossHpPct: number;
  allyAlive: number;
  enemyAlive: number;
  allyHpPct: number;
  combo: number;
  feverPct: number;
  gameOver: boolean;
  updatedAt: number;
}

declare global {
  interface Window {
    __GAME_STATE__?: QaGameSnapshot;
  }
}

export const QA_SPEED_MULTIPLIER = 10;

let cachedQaFlag: boolean | null = null;

export function isQaMode(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedQaFlag !== null) return cachedQaFlag;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('qa') === '1') {
      cachedQaFlag = true;
      return true;
    }
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx >= 0) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      if (hashParams.get('qa') === '1') {
        cachedQaFlag = true;
        return true;
      }
    }
  } catch {
    // Ignore URL parsing errors
  }
  cachedQaFlag = false;
  return false;
}

const DEFAULT_QA_STATE: QaGameSnapshot = {
  version: '1.7.1',
  qaSpeedActive: true,
  stage: 1,
  maxStage: 1,
  towerFloor: 1,
  gold: 0,
  exp: 0,
  diamonds: 0,
  cashWon: 0,
  combatPower: 0,
  deckCount: 0,
  ownedHeroCount: 0,
  gearCount: 0,
  claimedBonds: 0,
  townTaps: 0,
  pvpTickets: 0,
  upgradesAtk: 1,
  summonLevel: 1,
  totalSummons: 0,
  pickupPity: 0,
  seasonPassXp: 0,
  screenShakeEnabled: true,
  ecoMode: false,
  battleMode: 'IDLE_STAGE',
  waveKills: 0,
  waveRequired: 8,
  bossActive: false,
  bossHpPct: 100,
  allyAlive: 0,
  enemyAlive: 0,
  allyHpPct: 100,
  combo: 0,
  feverPct: 0,
  gameOver: false,
  updatedAt: 0,
};

export function publishQaGameState(partial: Partial<QaGameSnapshot>): void {
  if (!isQaMode() || typeof window === 'undefined') return;
  const prev = window.__GAME_STATE__ ?? { ...DEFAULT_QA_STATE };
  window.__GAME_STATE__ = {
    ...prev,
    ...partial,
    qaSpeedActive: true,
    updatedAt: Date.now(),
  };
}
