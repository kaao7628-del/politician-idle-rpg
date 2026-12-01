import type { BottomTabId } from '../components/BottomNav';
import { CHARACTERS } from '../data/characters';
import type { GameState } from '../types/game';

/**
 * First-3-Minute Progressive Disclosure & Spotlight Tutorial (FTUE) — v1.6.0.
 * Prevents day-1 cognitive overload by unlocking tabs & rails step-by-step across Stages 1->5,
 * while auto-completing for returning players (maxStage >= 5) or explicit skip.
 */

export const FTUE_COMPLETE_STAGE = 5;

export interface FtueUnlocks {
  isComplete: boolean;
  tabs: Record<BottomTabId, boolean>;
  tabUnlockStage: Record<BottomTabId, number>;
  plazaUnlocked: boolean;
  bondsUnlocked: boolean;
  leftRailUnlocked: boolean;
  rightRailUnlocked: boolean;
}

export interface FtueCoachStep {
  step: 1 | 2 | 3 | 4 | 5;
  title: string;
  instruction: string;
  targetTab: BottomTabId;
  targetSubTab?: 'UPGRADE' | 'PLAZA' | 'BONDS';
  ctaLabel: string;
}

export const TAB_UNLOCK_STAGES: Record<BottomTabId, number> = {
  GROW: 1,
  SUMMON: 2,
  DECK: 3,
  HEROES: 3,
  ADVENTURE: 5,
};

export function isFtueBypassed(state: Pick<GameState, 'maxStage' | 'ftueSkipped' | 'ftueCompleted'>): boolean {
  return Boolean(state.ftueSkipped || state.ftueCompleted || state.maxStage >= FTUE_COMPLETE_STAGE);
}

export function getFtueUnlocks(
  state: Pick<GameState, 'maxStage' | 'ftueSkipped' | 'ftueCompleted'>
): FtueUnlocks {
  const done = isFtueBypassed(state);
  const ms = state.maxStage;

  return {
    isComplete: done,
    tabUnlockStage: TAB_UNLOCK_STAGES,
    tabs: {
      GROW: true,
      SUMMON: done || ms >= TAB_UNLOCK_STAGES.SUMMON,
      DECK: done || ms >= TAB_UNLOCK_STAGES.DECK,
      HEROES: done || ms >= TAB_UNLOCK_STAGES.HEROES,
      ADVENTURE: done || ms >= TAB_UNLOCK_STAGES.ADVENTURE,
    },
    plazaUnlocked: done || ms >= 4,
    bondsUnlocked: done || ms >= 4,
    leftRailUnlocked: done || ms >= 4,
    rightRailUnlocked: done || ms >= 2,
  };
}

export function getActiveFtueStep(
  state: Pick<
    GameState,
    'maxStage' | 'ftueSkipped' | 'ftueCompleted' | 'upgrades' | 'totalSummons' | 'deck' | 'daily' | 'town'
  >
): FtueCoachStep | null {
  if (isFtueBypassed(state)) return null;

  // Step 1: First ATK Upgrade (Stage 1)
  if (state.upgrades.atk <= 1) {
    return {
      step: 1,
      title: '1/4 · 첫 화력 강화',
      instruction: '하단 [성장]에서 "언변력"을 눌러 전투력을 즉시 올려보세요!',
      targetTab: 'GROW',
      targetSubTab: 'UPGRADE',
      ctaLabel: '강화 열기',
    };
  }

  // Step 2: Unlock & try first Gacha Summon (Stage 2+)
  if (state.maxStage < 2) {
    return {
      step: 1,
      title: '1/4 · 첫 보스 돌파',
      instruction: '자동 전투로 1스테이지 보스를 잡으면 [소환·상점]이 열립니다!',
      targetTab: 'GROW',
      targetSubTab: 'UPGRADE',
      ctaLabel: '추가 강화',
    };
  }
  if (state.totalSummons < 1) {
    return {
      step: 2,
      title: '2/4 · 공천 소환 해금!',
      instruction: '[소환·상점]이 열렸습니다! 보유 특활비로 새 정치인을 공천하세요.',
      targetTab: 'SUMMON',
      ctaLabel: '소환 가기',
    };
  }

  // Step 3: 3x3 Formation & Heroes (Stage 3+)
  if (state.maxStage < 3) {
    return {
      step: 2,
      title: '2/4 · 3스테이지 진격',
      instruction: '3스테이지에 도달하면 [편성(3×3 진형)]과 [영웅·장비]가 해금됩니다!',
      targetTab: 'SUMMON',
      ctaLabel: '소환 보기',
    };
  }
  if (state.maxStage < 4) {
    return {
      step: 3,
      title: '3/4 · 3×3 진형 편성 해금!',
      instruction: '[편성]에서 최강 자동 편성으로 전열·중열·후열 진형을 맞춰보세요.',
      targetTab: 'DECK',
      ctaLabel: '편성 열기',
    };
  }

  // Step 4: Yeouido Plaza Town & Bonds (Stage 4)
  return {
    step: 4,
    title: '4/4 · 여의도 광장 개장!',
    instruction: '[성장 › 광장]에서 건물 수확 & 꾸미기를 해보세요. St.5 달성 시 전체 해금!',
    targetTab: 'GROW',
    targetSubTab: 'PLAZA',
    ctaLabel: '광장 가기',
  };
}

export interface FtueMilestoneUnlockNotice {
  stage: number;
  title: string;
  subtitle: string;
}

export function getFtueUnlockNoticeForStage(prevMax: number, nextMax: number): FtueMilestoneUnlockNotice | null {
  if (prevMax < 2 && nextMax >= 2) {
    return {
      stage: 2,
      title: '공천 소환 · 상점 해금!',
      subtitle: `특활비로 ${CHARACTERS.length}인의 영웅을 소환하고 매일 15만원 후원금 패키지를 열어보세요.`,
    };
  }
  if (prevMax < 3 && nextMax >= 3) {
    return {
      stage: 3,
      title: '3×3 전술 진형 & 장착품 해금!',
      subtitle: '[편성]에서 전열·중열·후열을 배치하고 [영웅]에서 여의도 풍자 장비를 강화하세요.',
    };
  }
  if (prevMax < 4 && nextMax >= 4) {
    return {
      stage: 4,
      title: '여의도 광장 & 인연 도감 해금!',
      subtitle: '건물 생산·수확, 광장 꾸미기, 출석·임무 빠른 메뉴가 모두 열렸습니다.',
    };
  }
  if (prevMax < 5 && nextMax >= 5) {
    return {
      stage: 5,
      title: '모험 전면 해금 · 입문 완료!',
      subtitle: '일일 던전·무한의 탑·10v10 결투장 개방! 완료 보너스 특활비 +1,500 지급!',
    };
  }
  return null;
}
