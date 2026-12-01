import { OwnedHero, Rarity } from '../types/game';

export interface HeroPassiveBonus {
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  critRatePct?: number;
  critDmgPct?: number;
  aspdPct?: number;
  cdrPct?: number;
  skillDmgPct?: number;
  finalDmgPct?: number;
  bossDmgPct?: number;
  dmgReducePct?: number;
  evasionPct?: number;
  goldPct?: number;
  expPct?: number;
}

export interface HeroPassiveDef {
  heroId: string;
  rarity: Extract<Rarity, 'MYTHIC' | 'TRANSCENDENT'>;
  name: string;
  tagline: string;
  /** Base team-wide battlefield aura active immediately at ★0 (명함) when deployed in deck */
  baseBonus: HeroPassiveBonus;
}

export interface ActiveHeroPassiveSummary {
  heroId: string;
  name: string;
  tagline: string;
  rarity: Extract<Rarity, 'MYTHIC' | 'TRANSCENDENT'>;
  stars: number;
  starScale: number;
  resolvedBonus: Required<HeroPassiveBonus>;
  effectText: string;
}

export interface AggregatedTeamPassives {
  active: ActiveHeroPassiveSummary[];
  atkPct: number;
  hpPct: number;
  defPct: number;
  critRatePct: number;
  critDmgPct: number;
  aspdPct: number;
  cdrPct: number;
  skillDmgPct: number;
  finalDmgPct: number;
  bossDmgPct: number;
  dmgReducePct: number;
  evasionPct: number;
  goldPct: number;
  expPct: number;
}

/**
 * Star scaling for Mythic & Transcendent Team Passives:
 * ★0 (명함) already grants 100% of the signature aura so pulling a single copy is immediately deck-worthy!
 */
export function getPassiveStarScale(stars: number): number {
  if (stars >= 15) return 2.4;
  if (stars >= 11) return 2.0;
  if (stars >= 6) return 1.55;
  if (stars >= 3) return 1.25;
  return 1.0;
}

/**
 * Unique Battlefield Team Passives (전장 오라) for ALL 5 Transcendents + 21 Mythics (= 26 total).
 * Active immediately at ★0 whenever deployed in the 10-hero squad!
 */
export const HERO_PASSIVES: Record<string, HeroPassiveDef> = {
  // ==================== 초월 (TRANSCENDENT · 5인) ====================
  sejong: {
    heroId: 'sejong',
    rarity: 'TRANSCENDENT',
    name: '집현전 철야 학사령',
    tagline: '초월 성군의 언어가 아군 전원의 궁극기 회전을 깨운다',
    baseBonus: { cdrPct: 14, finalDmgPct: 22, skillDmgPct: 25 },
  },
  park_jh: {
    heroId: 'park_jh',
    rarity: 'TRANSCENDENT',
    name: '한강의 기적 경제개발 5개년',
    tagline: '전군 화력과 세비 생산을 압도적으로 끌어올리는 초월 총동원령',
    baseBonus: { atkPct: 30, finalDmgPct: 18, goldPct: 45 },
  },
  roh_mh: {
    heroId: 'roh_mh',
    rarity: 'TRANSCENDENT',
    name: '사람 사는 세상 대합창',
    tagline: '폭발적인 치명타와 공속으로 전장 템포를 지배하는 초월 오라',
    baseBonus: { critDmgPct: 65, aspdPct: 20, finalDmgPct: 18 },
  },
  yi_ss: {
    heroId: 'yi_ss',
    rarity: 'TRANSCENDENT',
    name: '필사즉생 명량 해전 진법',
    tagline: '12척의 기적으로 보스를 꿰뚫고 아군 전원의 생존을 보장한다',
    baseBonus: { bossDmgPct: 35, dmgReducePct: 16, hpPct: 25 },
  },
  shin_cs: {
    heroId: 'shin_cs',
    rarity: 'TRANSCENDENT',
    name: '여의도 정상화 선언 (다 해줬잖아)',
    tagline: '불합리한 스테이지 벽을 한 번에 정상화시키는 절대 패치 오라',
    baseBonus: { finalDmgPct: 24, bossDmgPct: 28, goldPct: 30, expPct: 30 },
  },

  // ==================== 신화 (MYTHIC · 21인) ====================
  lee_mb: {
    heroId: 'lee_mb',
    rarity: 'MYTHIC',
    name: '불도저 야간 공사 가속',
    tagline: '아군 전체 공격속도와 세비 수급을 동시에 폭증',
    baseBonus: { aspdPct: 16, goldPct: 35, atkPct: 14 },
  },
  park_gh: {
    heroId: 'park_gh',
    rarity: 'MYTHIC',
    name: '우주의 기운 결집',
    tagline: '우주의 기운으로 팀 전체 스킬 피해와 치명 피해를 증폭',
    baseBonus: { skillDmgPct: 28, critDmgPct: 35 },
  },
  kim_dj: {
    heroId: 'kim_dj',
    rarity: 'MYTHIC',
    name: '햇볕 평화 공존 오라',
    tagline: '전군 체력·피해감소 및 지지율(EXP) 획득량 동시 강화',
    baseBonus: { hpPct: 24, dmgReducePct: 10, expPct: 30 },
  },
  kim_ys: {
    heroId: 'kim_ys',
    rarity: 'MYTHIC',
    name: '금융실명제 전격 단행',
    tagline: '보스전 극딜과 치명타 확률을 대폭 끌어올리는 결단력',
    baseBonus: { bossDmgPct: 24, critRatePct: 10 },
  },
  moon_ji: {
    heroId: 'moon_ji',
    rarity: 'MYTHIC',
    name: '달빛 수호 결계',
    tagline: '전군 방어력·체력 강화 및 스킬 쿨타임 단축',
    baseBonus: { defPct: 24, hpPct: 18, cdrPct: 8 },
  },
  bulletproof_leader: {
    heroId: 'bulletproof_leader',
    rarity: 'MYTHIC',
    name: '5중 방탄 철벽 결집',
    tagline: '아군 전원 받는 피해 감소 및 최종 피해량 상승',
    baseBonus: { dmgReducePct: 12, finalDmgPct: 14, hpPct: 16 },
  },
  prosecutor_boss: {
    heroId: 'prosecutor_boss',
    rarity: 'MYTHIC',
    name: '특수부 전격 압수수색',
    tagline: '적 방어를 뚫는 보스 피해와 최종 피해 폭증 오라',
    baseBonus: { bossDmgPct: 26, finalDmgPct: 14 },
  },
  han_dh: {
    heroId: 'han_dh',
    rarity: 'MYTHIC',
    name: '법리 속사포 반격 논리',
    tagline: '전군 스킬 쿨타임 단축과 치명타 확률 극대화',
    baseBonus: { cdrPct: 10, critRatePct: 10, atkPct: 12 },
  },
  lee_js: {
    heroId: 'lee_js',
    rarity: 'MYTHIC',
    name: '토론장 0.1초 카운터',
    tagline: '압도적인 공속과 회피 기동으로 적 템포를 교란',
    baseBonus: { aspdPct: 18, evasionPct: 10, critDmgPct: 28 },
  },
  cho_gk: {
    heroId: 'cho_gk',
    rarity: 'MYTHIC',
    name: '검찰개혁 불꽃 선봉대',
    tagline: '팀 전체 스킬 피해량과 공격력을 집중 증폭',
    baseBonus: { skillDmgPct: 30, atkPct: 16 },
  },
  yoo_sm: {
    heroId: 'yoo_sm',
    rarity: 'MYTHIC',
    name: '지식소매상 팩트체크 광선',
    tagline: '치명타 피해와 지지율(EXP) 성장을 동시에 끌어올림',
    baseBonus: { critDmgPct: 42, expPct: 30, skillDmgPct: 16 },
  },
  kim_gu: {
    heroId: 'kim_gu',
    rarity: 'MYTHIC',
    name: '백범의 문화강국 · 킬구의 정밀 조준',
    tagline: '아군 최종 피해와 치명타 확률·생존을 균형 있게 견인',
    baseBonus: { finalDmgPct: 15, critRatePct: 10, hpPct: 16 },
  },
  gwanggaeto: {
    heroId: 'gwanggaeto',
    rarity: 'MYTHIC',
    name: '만주벌판 대정복 기병대',
    tagline: '전군 공격력과 보스 피해를 폭발적으로 상승',
    baseBonus: { atkPct: 24, bossDmgPct: 22 },
  },
  chun_dh: {
    heroId: 'chun_dh',
    rarity: 'MYTHIC',
    name: '전두환 29만원 철갑 보급',
    tagline: '탱킹력과 최종 피해를 동시에 올리는 철권 오라',
    baseBonus: { defPct: 26, finalDmgPct: 14, dmgReducePct: 8 },
  },
  syngman_rhee: {
    heroId: 'syngman_rhee',
    rarity: 'MYTHIC',
    name: '건국 외교 라인 증원',
    tagline: '전군 스킬 쿨감과 공격력·세비 보너스 제공',
    baseBonus: { cdrPct: 9, atkPct: 18, goldPct: 25 },
  },
  min_hj: {
    heroId: 'min_hj',
    rarity: 'MYTHIC',
    name: '맞다이 기자회견 도파민',
    tagline: '폭발적인 치명타 피해와 스킬 피해로 판을 뒤집음',
    baseBonus: { critDmgPct: 45, skillDmgPct: 26, aspdPct: 10 },
  },
  ahn_sj: {
    heroId: 'ahn_sj',
    rarity: 'MYTHIC',
    name: '이븐(EVEN)한 화력 심사',
    tagline: '아군 전원의 치명타 확률·피해와 보스 처형력을 완벽하게 튜닝',
    baseBonus: { critRatePct: 11, critDmgPct: 45, bossDmgPct: 20 },
  },
  trump: {
    heroId: 'trump',
    rarity: 'MYTHIC',
    name: '관세 200% 빅딜 압박',
    tagline: '아군 공격력과 최종 피해·세비 획득을 강제로 끌어올림',
    baseBonus: { atkPct: 24, finalDmgPct: 15, goldPct: 30 },
  },
  elon_musk: {
    heroId: 'elon_musk',
    rarity: 'MYTHIC',
    name: 'DOGE 정부효율부 쿨타임 삭감',
    tagline: '불필요한 딜레이를 전기톱으로 잘라내 쿨감·공속·세비 폭증',
    baseBonus: { cdrPct: 12, aspdPct: 14, goldPct: 30 },
  },
  lee_jy: {
    heroId: 'lee_jy',
    rarity: 'MYTHIC',
    name: '초격차 반도체 풀매수 배당',
    tagline: '팀 전체 최종 피해·세비·지지율(EXP)을 초격차로 견인',
    baseBonus: { finalDmgPct: 14, goldPct: 40, expPct: 35 },
  },
  kim_sg: {
    heroId: 'kim_sg',
    rarity: 'MYTHIC',
    name: '야신의 지옥 펑고 1,000구 특훈',
    tagline: '지옥 특훈으로 전군 피해감소·방어·치명타 확률을 극한까지 단련',
    baseBonus: { dmgReducePct: 13, defPct: 28, critRatePct: 10 },
  },
};

const BONUS_LABELS: Array<{ key: keyof HeroPassiveBonus; label: string; sign: '+' | '-' }> = [
  { key: 'finalDmgPct', label: '팀 최종피해', sign: '+' },
  { key: 'atkPct', label: '팀 공격력', sign: '+' },
  { key: 'bossDmgPct', label: '팀 보스피해', sign: '+' },
  { key: 'skillDmgPct', label: '팀 스킬피해', sign: '+' },
  { key: 'critRatePct', label: '팀 치확', sign: '+' },
  { key: 'critDmgPct', label: '팀 치피', sign: '+' },
  { key: 'aspdPct', label: '팀 공속', sign: '+' },
  { key: 'cdrPct', label: '팀 쿨타임', sign: '-' },
  { key: 'dmgReducePct', label: '팀 피감', sign: '+' },
  { key: 'hpPct', label: '팀 체력', sign: '+' },
  { key: 'defPct', label: '팀 방어', sign: '+' },
  { key: 'evasionPct', label: '팀 회피', sign: '+' },
  { key: 'goldPct', label: '세비', sign: '+' },
  { key: 'expPct', label: '지지율', sign: '+' },
];

export function resolveHeroPassive(
  heroId: string,
  stars = 0
): ActiveHeroPassiveSummary | null {
  const def = HERO_PASSIVES[heroId];
  if (!def) return null;
  const scale = getPassiveStarScale(stars);
  const resolved: Required<HeroPassiveBonus> = {
    atkPct: Math.round((def.baseBonus.atkPct || 0) * scale),
    hpPct: Math.round((def.baseBonus.hpPct || 0) * scale),
    defPct: Math.round((def.baseBonus.defPct || 0) * scale),
    critRatePct: Math.round((def.baseBonus.critRatePct || 0) * scale),
    critDmgPct: Math.round((def.baseBonus.critDmgPct || 0) * scale),
    aspdPct: Math.round((def.baseBonus.aspdPct || 0) * scale),
    cdrPct: Math.round((def.baseBonus.cdrPct || 0) * scale),
    skillDmgPct: Math.round((def.baseBonus.skillDmgPct || 0) * scale),
    finalDmgPct: Math.round((def.baseBonus.finalDmgPct || 0) * scale),
    bossDmgPct: Math.round((def.baseBonus.bossDmgPct || 0) * scale),
    dmgReducePct: Math.round((def.baseBonus.dmgReducePct || 0) * scale),
    evasionPct: Math.round((def.baseBonus.evasionPct || 0) * scale),
    goldPct: Math.round((def.baseBonus.goldPct || 0) * scale),
    expPct: Math.round((def.baseBonus.expPct || 0) * scale),
  };

  const parts: string[] = [];
  for (const item of BONUS_LABELS) {
    const v = resolved[item.key];
    if (v > 0) {
      parts.push(`${item.label} ${item.sign}${v}%`);
    }
  }

  return {
    heroId: def.heroId,
    name: def.name,
    tagline: def.tagline,
    rarity: def.rarity,
    stars,
    starScale: scale,
    resolvedBonus: resolved,
    effectText: parts.join(' · '),
  };
}

export function computeTeamPassiveBonuses(
  deckIds: string[],
  ownedHeroes: Record<string, OwnedHero>
): AggregatedTeamPassives {
  const out: AggregatedTeamPassives = {
    active: [],
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    aspdPct: 0,
    cdrPct: 0,
    skillDmgPct: 0,
    finalDmgPct: 0,
    bossDmgPct: 0,
    dmgReducePct: 0,
    evasionPct: 0,
    goldPct: 0,
    expPct: 0,
  };

  const seen = new Set<string>();
  for (const id of deckIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const stars = ownedHeroes[id]?.stars ?? 0;
    const summary = resolveHeroPassive(id, stars);
    if (!summary) continue;
    out.active.push(summary);
    const b = summary.resolvedBonus;
    out.atkPct += b.atkPct;
    out.hpPct += b.hpPct;
    out.defPct += b.defPct;
    out.critRatePct += b.critRatePct;
    out.critDmgPct += b.critDmgPct;
    out.aspdPct += b.aspdPct;
    out.cdrPct += b.cdrPct;
    out.skillDmgPct += b.skillDmgPct;
    out.finalDmgPct += b.finalDmgPct;
    out.bossDmgPct += b.bossDmgPct;
    out.dmgReducePct += b.dmgReducePct;
    out.evasionPct += b.evasionPct;
    out.goldPct += b.goldPct;
    out.expPct += b.expPct;
  }

  // Cap extreme defensive/CDR stacking while preserving full offensive fantasy
  out.cdrPct = Math.min(35, out.cdrPct);
  out.dmgReducePct = Math.min(45, out.dmgReducePct);
  out.evasionPct = Math.min(35, out.evasionPct);
  return out;
}
