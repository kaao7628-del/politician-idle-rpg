import { HeroVariant } from '../types/game';

export interface PoliticianBossSpec {
  /** Hero ID in CHARACTER_MAP (uses actual full-body illustrated SD art & real hero skill!) */
  heroId: string;
  /** Dramatic boss epithet shown on TopHud & Boss Warning banner */
  bossTitle: string;
  /** Satirical warning headline when this milestone politician boss enters */
  warningText: string;
  /** Speech bubble shouted immediately upon spawning */
  introLine: string;
  /** Preferred combat variant for boss visual/skill flavor */
  variant: HeroVariant;
  /** Boss HP multiplier relative to stage base enemy HP */
  hpMult: number;
  /** Boss ATK multiplier relative to stage base enemy ATK */
  atkMult: number;
  /** Campaign Chapter title for the 5-stage arc leading up to this boss */
  chapterName?: string;
  /** Telegraphed ultimate skill name that players can counter with 대국민 반박 (BREAK) */
  breakSkillName?: string;
}

export const CAMPAIGN_CHAPTER_NAMES: string[] = [
  '초선 보궐선거',
  '여의도 방탄전선',
  'A4 담화 공방전',
  '특검 압수수색전',
  '청문회 24자리 설전',
  '법전 낭독 본회의',
  '사이다 직설 토론장',
  '데이터 팩폭 전선',
  '한강 르네상스 결전',
  '4대강 불도저 공세',
  '우주의 기운 결집전',
  '추다르크 법사위전',
  '금융실명제 대격변',
  '햇볕 포용 정상회담',
  '관세 500% 통상전쟁',
  'DOGE 예산 삭감전',
  '봉하 사자후 대합창',
  '새마을 초월 총돌격',
  '여의도 절대 정상화',
  '집현전 훈민정음 심판',
];

export const BOSS_BREAK_SKILL_NAMES: Record<string, string> = {
  ahn_cs: '단일화 간보기 선언',
  bulletproof_leader: '5겹 케블라 방탄막',
  moon_ji: 'A4 30장 수면 낭독',
  prosecutor_boss: '파란박스 500개 압수수색',
  han_dh: '청문회 24자리 반문',
  cho_gk: '3년은 너무 길다 선고',
  hong_jp: '홍카콜라 사이다 직설포',
  lee_js: '양두구육 키보드 팩폭',
  oh_sh: '한강 물폭탄 세례',
  lee_mb: '4대강 녹조 불도저',
  park_gh: '유체이탈 우주 폭격',
  choo_ma: '추다르크 철퇴 선고',
  kim_ys: '새벽 닭목 금융실명제',
  kim_dj: '초고출력 햇볕 광선',
  trump: '보복 관세 500% 폭탄',
  elon_musk: 'DOGE 황금 전기톱',
  roh_mh: '초월 코알라 사자후',
  park_jh: '새마을 초월 총돌격',
  shin_cs: '기가창섭 절대 정상화',
  sejong: '훈민정음 철야 운석우',
};

/**
 * 20-Politician Milestone Boss Roster (v2.0.0):
 * - Stage 5, 10, 15, ..., 100 (and looping with higher tier titles past 100):
 *   Iconic Korean & global figures appear directly as chapter bosses with their
 *   actual illustrated sprites, signature skills, and political satire boss lines.
 * - Infinite Tower: Every floor features a politician boss from this curated roster
 *   (with every 5th floor showcasing the marquee heavyweight leaders).
 */
export const POLITICIAN_BOSS_ROSTER: PoliticianBossSpec[] = [
  {
    heroId: 'ahn_cs',
    bossTitle: '간보기 철수전선 · 안철수',
    warningText: '단일화 보류! 안철수 보스 등장!',
    introLine: '제가 바로 그 안철수입니다! 일단 한 번 간 보겠습니다!',
    variant: 'ANTI',
    hpMult: 16.5,
    atkMult: 2.15,
  },
  {
    heroId: 'bulletproof_leader',
    bossTitle: '불체포 방탄요새 · 이재명',
    warningText: '5겹 방탄막 전개! 이재명 보스 강림!',
    introLine: '기본사회는 못 막습니다! 5겹 케블라 방탄막 전개!',
    variant: 'ANTI',
    hpMult: 18.0,
    atkMult: 2.25,
  },
  {
    heroId: 'moon_ji',
    bossTitle: 'A4 담화 수호자 · 문재인',
    warningText: 'A4 30장 낭독 개시! 문재인 보스 등장!',
    introLine: '사람이 먼저다… A4 30장 다 읽을 때까지 못 지나갑니다.',
    variant: 'ANTI',
    hpMult: 18.5,
    atkMult: 2.2,
  },
  {
    heroId: 'prosecutor_boss',
    bossTitle: '격노의 압수수색 · 윤석열',
    warningText: '파란 박스 500개 투입! 윤석열 보스 강림!',
    introLine: '공정과 상식! 전방위 압수수색 어퍼컷 받아라!',
    variant: 'ANTI',
    hpMult: 19.0,
    atkMult: 2.35,
  },
  {
    heroId: 'han_dh',
    bossTitle: '24자리 청문회 · 한동훈',
    warningText: '반문 연타 개시! 한동훈 보스 등장!',
    introLine: '제가 뭐 틀린 말 했습니까? 논리로 뚫어 보시죠.',
    variant: 'ANTI',
    hpMult: 18.5,
    atkMult: 2.3,
  },
  {
    heroId: 'cho_gk',
    bossTitle: '3년은 너무 길다 · 조국',
    warningText: '법전 낭독 선고! 조국 보스 등장!',
    introLine: '3년은 너무 깁니다! 오늘 여기서 끝장을 봅시다.',
    variant: 'PRO',
    hpMult: 19.0,
    atkMult: 2.3,
  },
  {
    heroId: 'hong_jp',
    bossTitle: '무야홍 사이다포 · 홍준표',
    warningText: '그건 니 생각이고! 홍준표 보스 강림!',
    introLine: '그건 니 생각이고! 홍카콜라 직설포 한 방 맞고 가라!',
    variant: 'ANTI',
    hpMult: 19.5,
    atkMult: 2.35,
  },
  {
    heroId: 'lee_js',
    bossTitle: '양두구육 팩폭기 · 이준석',
    warningText: '데이터 팩폭 경보! 이준석 보스 등장!',
    introLine: '데이터가 말해주죠? 키보드 팩폭 융단폭격 들어갑니다!',
    variant: 'ANTI',
    hpMult: 18.5,
    atkMult: 2.35,
  },
  {
    heroId: 'oh_sh',
    bossTitle: '한강 르네상스 · 오세훈',
    warningText: '서울시장 물폭탄! 오세훈 보스 등장!',
    introLine: '한강 르네상스의 품격! 물폭탄 세례를 받아라!',
    variant: 'ANTI',
    hpMult: 19.0,
    atkMult: 2.25,
  },
  {
    heroId: 'lee_mb',
    bossTitle: '4대강 불도저 · 이명박',
    warningText: '내가 해봐서 아는데! 이명박 보스 강림!',
    introLine: '내가 해봐서 아는데, 4대강 불도저 맛 좀 볼래?',
    variant: 'PRO',
    hpMult: 20.5,
    atkMult: 2.4,
  },
  {
    heroId: 'park_gh',
    bossTitle: '우주의 기운 · 박근혜',
    warningText: '우주의 기운 결집! 박근혜 보스 강림!',
    introLine: '간절히 원하면 우주가 나서서 도와줍니다…',
    variant: 'ANTI',
    hpMult: 20.0,
    atkMult: 2.35,
  },
  {
    heroId: 'choo_ma',
    bossTitle: '추다르크 철퇴 · 추미애',
    warningText: '소설 쓰시네! 추미애 보스 등장!',
    introLine: '소설 쓰시네! 오늘 본회의장은 내가 접수한다!',
    variant: 'ANTI',
    hpMult: 20.0,
    atkMult: 2.4,
  },
  {
    heroId: 'kim_ys',
    bossTitle: '대도무문 철퇴 · 김영삼',
    warningText: '닭목 철퇴 발동! 김영삼 보스 강림!',
    introLine: '닭의 목을 비틀어도 새벽은 온다! 금융실명제 철퇴!',
    variant: 'ANTI',
    hpMult: 20.5,
    atkMult: 2.4,
  },
  {
    heroId: 'kim_dj',
    bossTitle: '햇볕 포용 광선 · 김대중',
    warningText: '초고출력 햇볕 빔! 김대중 보스 강림!',
    introLine: '행동하는 양심이여, 눈부신 햇볕 포용 광선을 받아라!',
    variant: 'PRO',
    hpMult: 20.5,
    atkMult: 2.3,
  },
  {
    heroId: 'trump',
    bossTitle: '관세 500% 빅딜 · 트럼프',
    warningText: '유어 파이어드! 트럼프 보스 강림!',
    introLine: '유어 파이어드! 여의도 국회에 관세 500% 때린다!',
    variant: 'ANTI',
    hpMult: 21.0,
    atkMult: 2.45,
  },
  {
    heroId: 'elon_musk',
    bossTitle: 'DOGE 전기톱 · 일론 머스크',
    warningText: '예산 90% 해고! 일론 머스크 보스 강림!',
    introLine: 'DOGE 전기톱 가동! 국회 예산 90% 삭감하고 화성 간다!',
    variant: 'ANTI',
    hpMult: 21.0,
    atkMult: 2.45,
  },
  {
    heroId: 'roh_mh',
    bossTitle: '초월 사자후 · 노무현',
    warningText: '야 기분 좋다! 노무현 초월 보스 강림!',
    introLine: '야 기분 좋다! 이쯤 되면 막 하자는 거지요?!',
    variant: 'ANTI',
    hpMult: 22.0,
    atkMult: 2.5,
  },
  {
    heroId: 'park_jh',
    bossTitle: '새마을 초월 불도저 · 박정희',
    warningText: '산업화 총돌격! 박정희 초월 보스 강림!',
    introLine: '잘 살아보세! 새마을 초월 불도저 돌격 개시!',
    variant: 'PRO',
    hpMult: 22.0,
    atkMult: 2.5,
  },
  {
    heroId: 'shin_cs',
    bossTitle: '절대 정상화 · 신창섭',
    warningText: '긴급 정상화 선언! 신창섭 초월 보스 강림!',
    introLine: '바로 다 해줬잖아! 여의도 전격 정상화 들어간다!',
    variant: 'ANTI',
    hpMult: 22.5,
    atkMult: 2.55,
  },
  {
    heroId: 'sejong',
    bossTitle: '훈민정음 최종심판 · 세종대왕',
    warningText: '집현전 철야 선고! 세종대왕 초월 보스 강림!',
    introLine: '나랏말싸미 듕귁에 달아… 맞춤법 교정 운석 폭격!',
    variant: 'PRO',
    hpMult: 23.0,
    atkMult: 2.55,
  },
];

function applyMultiTermBossPrestige(spec: PoliticianBossSpec, cycle: number): PoliticianBossSpec {
  if (cycle <= 0) return spec;
  const termPrefix =
    cycle === 1
      ? '[재선] '
      : cycle === 2
        ? '[3선] '
        : cycle === 3
          ? '[4선 중진] '
          : `[헌정초월 ${cycle + 1}선] `;
  const hpBoost = 1 + Math.min(1.2, cycle * 0.16);
  const atkBoost = 1 + Math.min(0.6, cycle * 0.08);
  return {
    ...spec,
    bossTitle: `${termPrefix}${spec.bossTitle}`,
    hpMult: Number((spec.hpMult * hpBoost).toFixed(2)),
    atkMult: Number((spec.atkMult * atkBoost).toFixed(2)),
  };
}

/**
 * Returns the milestone Politician Boss for every 5th stage (5, 10, 15, ...).
 * Past Stage 100, bosses loop with multi-term prestige titles ([재선], [3선], [헌정초월]) and higher multipliers!
 */
export function getStagePoliticianBoss(stage: number): PoliticianBossSpec | null {
  const s = Math.max(1, Math.floor(stage));
  if (s % 5 !== 0) return null;
  const slot = Math.floor(s / 5 - 1);
  const idx = slot % POLITICIAN_BOSS_ROSTER.length;
  const cycle = Math.floor(slot / POLITICIAN_BOSS_ROSTER.length);
  const spec = applyMultiTermBossPrestige(POLITICIAN_BOSS_ROSTER[idx], cycle);
  return {
    ...spec,
    chapterName: CAMPAIGN_CHAPTER_NAMES[idx],
    breakSkillName: BOSS_BREAK_SKILL_NAMES[spec.heroId] || spec.bossTitle,
  };
}

/**
 * Returns a Politician Boss for every Infinite Tower floor so the Plenary Tower
 * feels like a genuine gauntlet against iconic Korean & global political figures.
 */
export function getTowerPoliticianBoss(floor: number): PoliticianBossSpec {
  const f = Math.max(1, Math.floor(floor));
  const slot = f - 1;
  const idx = slot % POLITICIAN_BOSS_ROSTER.length;
  const cycle = Math.floor(slot / POLITICIAN_BOSS_ROSTER.length);
  const spec = applyMultiTermBossPrestige(POLITICIAN_BOSS_ROSTER[idx], cycle);
  return {
    ...spec,
    chapterName: CAMPAIGN_CHAPTER_NAMES[idx],
    breakSkillName: BOSS_BREAK_SKILL_NAMES[spec.heroId] || spec.bossTitle,
  };
}

export interface CampaignChapterInfo {
  chapterNum: number;
  chapterName: string;
  nextBossStage: number;
  stagesLeft: number;
  boss: PoliticianBossSpec;
  recruitsOnClear: boolean;
}

/**
 * Returns the current 5-stage Political Campaign Chapter & countdown to the next Politician Boss.
 * Stages 5 (안철수), 10 (이재명), and 15 (문재인) recruit the defeated boss directly on first clear!
 */
export function getCampaignChapterInfo(stage: number): CampaignChapterInfo {
  const s = Math.max(1, Math.floor(stage));
  const chapterNum = Math.ceil(s / 5);
  const nextBossStage = chapterNum * 5;
  const stagesLeft = nextBossStage - s;
  const idx = (chapterNum - 1) % POLITICIAN_BOSS_ROSTER.length;
  const cycle = Math.floor((chapterNum - 1) / POLITICIAN_BOSS_ROSTER.length);
  const baseBoss = applyMultiTermBossPrestige(POLITICIAN_BOSS_ROSTER[idx], cycle);
  const chapterName = CAMPAIGN_CHAPTER_NAMES[idx] || '여의도 총력전';
  return {
    chapterNum,
    chapterName,
    nextBossStage,
    stagesLeft,
    boss: {
      ...baseBoss,
      chapterName,
      breakSkillName: BOSS_BREAK_SKILL_NAMES[baseBoss.heroId] || baseBoss.bossTitle,
    },
    recruitsOnClear: nextBossStage <= 15,
  };
}
