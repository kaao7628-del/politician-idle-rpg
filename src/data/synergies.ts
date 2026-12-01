import { CharacterDef, SynergyDef } from '../types/game';

const hasFaction = (hero: CharacterDef, f: CharacterDef['faction']) =>
  hero.faction === f || hero.subFaction === f;

export const KFA_TRIO_IDS = new Set(['hong_mb', 'klinsmann', 'chung_mg']);

export const GLOBAL_TYCOON_IDS = new Set(['trump', 'elon_musk', 'lee_jy']);

export const MEME_AVENGERS_IDS = new Set([
  'shin_cs',
  'ahn_sj',
  'elon_musk',
  'shuka_world',
  'moon_sh',
  'jeon_hg',
  'min_hj',
  'gwajeup_sy',
  'lucky_vicky',
  'oh_ey',
  'baek_jw',
  'faker_goat',
  'lee_yj',
  'joo_hy',
  'tzuyang',
  'frozen_cat',
  'maratang_girl',
  'pungja_mc',
  'chimchakman',
  'kim_egg',
  'ralo_coin',
  'mimiminu',
]);

export const SYNERGIES: SynergyDef[] = [
  {
    id: 'grand_coalition',
    name: '여야 대연정 (오월동주)',
    subtitle: '적과의 동침 극딜 시너지',
    conditionText: '보수(빨강) 2인+ & 진보(파랑) 2인+ 동시 편성',
    effectText: '최종 피해량 +35%, 공격력 +15%',
    color: 'from-red-600 via-purple-600 to-blue-600',
    check: (heroes) => {
      const con = heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length;
      const prog = heroes.filter((h) => hasFaction(h, 'PROGRESSIVE')).length;
      return con >= 2 && prog >= 2;
    },
    bonuses: { finalDmgPct: 35, atkPct: 15 },
  },
  {
    id: 'timeless_summit',
    name: '시대를 초월한 정상회담',
    subtitle: '세종대왕 × 역대 대통령 회동',
    conditionText: '세종대왕 + 역대 대통령 1인 이상 편성',
    effectText: '모든 스킬 쿨타임 -20%, 스킬 피해 +40%',
    color: 'from-yellow-500 via-amber-500 to-orange-600',
    check: (heroes) => {
      const hasSejong = heroes.some((h) => h.isSejong);
      const hasPres = heroes.some((h) => h.isPresident);
      return hasSejong && hasPres;
    },
    bonuses: { cdrPct: 20, skillDmgPct: 40 },
  },
  {
    id: 'hearing_allstars',
    name: '청문회 올스타',
    subtitle: '마이크 화력 극대화 조합',
    conditionText: '원거리 딜러(언변/저격) 4인 이상 편성',
    effectText: '치명타 확률 +20%, 치명타 피해 +55%',
    color: 'from-amber-500 to-rose-600',
    check: (heroes) => heroes.filter((h) => h.role === 'RANGED').length >= 4,
    bonuses: { critRatePct: 20, critDmgPct: 55 },
  },
  {
    id: 'plenary_quorum',
    name: '국회 본회의 과반 의결',
    subtitle: '10인 군중 풀 편성 보너스',
    conditionText: '출전 덱 10명 가득 편성',
    effectText: '팀 전체 공격력 +25%, 체력 +25%',
    color: 'from-emerald-500 to-teal-700',
    check: (heroes) => heroes.length >= 10,
    bonuses: { atkPct: 25, hpPct: 25 },
  },
  {
    id: 'historical_legends',
    name: '헌정사 올스타',
    subtitle: '역사·전설 등급 집결',
    conditionText: '역사 진영 3인 이상 편성',
    effectText: '공격력 +45%, 치명타 피해 +60%',
    color: 'from-yellow-400 via-amber-500 to-yellow-700',
    check: (heroes) => heroes.filter((h) => h.faction === 'HISTORICAL').length >= 3,
    bonuses: { atkPct: 45, critDmgPct: 60 },
  },
  {
    id: 'conservative_oneteam',
    name: '보수 원팀 결집',
    subtitle: '화력·방어력 집중 강화',
    conditionText: '보수 진영 3인 이상 편성',
    effectText: '공격력 +25%, 방어력 +20%',
    color: 'from-red-600 to-rose-800',
    check: (heroes) => heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length >= 3,
    bonuses: { atkPct: 25, defPct: 20 },
  },
  {
    id: 'progressive_scrum',
    name: '진보 스크럼 연대',
    subtitle: '연속 스킬·공속 폭격',
    conditionText: '진보 진영 3인 이상 편성',
    effectText: '공격속도 +20%, 스킬 피해 +25%',
    color: 'from-blue-600 to-indigo-800',
    check: (heroes) => heroes.filter((h) => hasFaction(h, 'PROGRESSIVE')).length >= 3,
    bonuses: { aspdPct: 20, skillDmgPct: 25 },
  },
  {
    id: 'casting_vote',
    name: '제3지대 캐스팅보트',
    subtitle: '세비 증폭 & 회피 기동',
    conditionText: '제3지대 2인 이상 편성',
    effectText: '세비(골드) 획득 +35%, 회피율 +15%',
    color: 'from-amber-400 to-orange-500',
    check: (heroes) => heroes.filter((h) => h.faction === 'THIRD_PARTY').length >= 2,
    bonuses: { goldPct: 35, evasionPct: 15 },
  },
  {
    id: 'kfa_reform_committee',
    name: '축구협회 개혁 특위',
    subtitle: '빵집 면접 × 재택근무 × 4선 방탄',
    conditionText: '홍명보 · 클린스만 · 정몽규 중 2인 이상 편성',
    effectText: '회피율 +25%, 스킬 쿨타임 -18%, 세비 획득 +40%',
    color: 'from-red-600 via-slate-800 to-sky-600',
    check: (heroes) => heroes.filter((h) => KFA_TRIO_IDS.has(h.id)).length >= 2,
    bonuses: { evasionPct: 25, cdrPct: 18, goldPct: 40 },
  },
  {
    id: 'meme_avengers',
    name: '인터넷 밈 어벤져스',
    subtitle: '알고리즘 인기급상승 총집결',
    conditionText: '방송·인방·인터넷 밈 스타 영웅 3인 이상 편성',
    effectText: '공격속도 +25%, 치명타 확률 +18%, 치명타 피해 +50%',
    color: 'from-pink-500 via-amber-400 to-emerald-400',
    check: (heroes) => heroes.filter((h) => MEME_AVENGERS_IDS.has(h.id)).length >= 3,
    bonuses: { aspdPct: 25, critRatePct: 18, critDmgPct: 50 },
  },
  {
    id: 'transcendent_four',
    name: '여의도 초월 의회',
    subtitle: '세종대왕 · 박정희 · 노무현 · 이순신 · 신창섭 강림',
    conditionText: '초월 등급 영웅 3인 이상 편성',
    effectText: '최종 피해량 +48%, 공격력 +38%, 스킬 피해 +48%',
    color: 'from-yellow-300 via-amber-500 to-indigo-700',
    check: (heroes) => heroes.filter((h) => h.rarity === 'TRANSCENDENT').length >= 3,
    bonuses: { finalDmgPct: 48, atkPct: 38, skillDmgPct: 48 },
  },
  {
    id: 'global_tycoons',
    name: '글로벌 빅딜 · 재계 정상회담',
    subtitle: '도널드 트럼프 × 일론 머스크 × 이재용 회장',
    conditionText: '트럼프 · 일론 머스크 · 이재용 중 2인 이상 편성',
    effectText: '최종 피해량 +24%, 스킬 쿨타임 -12%, 세비 획득 +45%',
    color: 'from-amber-400 via-sky-500 to-indigo-600',
    check: (heroes) => heroes.filter((h) => GLOBAL_TYCOON_IDS.has(h.id)).length >= 2,
    bonuses: { finalDmgPct: 24, cdrPct: 12, goldPct: 45 },
  },
  {
    id: 'yeouido_underdog_strike',
    name: '여의도 잡캐 총파업',
    subtitle: '초반 세비 파밍 특화! 알바·인턴·소시민 연대',
    conditionText: '노말 또는 레어 등급 영웅 4인 이상 편성',
    effectText: '최종 피해량 +12%, 공격속도 +20%, 세비 획득 +55%',
    color: 'from-slate-500 via-sky-500 to-teal-500',
    check: (heroes) =>
      heroes.filter((h) => h.rarity === 'NORMAL' || h.rarity === 'RARE').length >= 4,
    bonuses: { finalDmgPct: 12, aspdPct: 20, goldPct: 55 },
  },
];

export interface AggregatedSynergyBonuses {
  active: SynergyDef[];
  finalDmgPct: number;
  atkPct: number;
  hpPct: number;
  defPct: number;
  critRatePct: number;
  critDmgPct: number;
  cdrPct: number;
  aspdPct: number;
  skillDmgPct: number;
  goldPct: number;
  evasionPct: number;
}

export function evaluateSynergies(heroes: CharacterDef[]): AggregatedSynergyBonuses {
  const active = SYNERGIES.filter((s) => s.check(heroes));
  const out: AggregatedSynergyBonuses = {
    active,
    finalDmgPct: 0,
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    cdrPct: 0,
    aspdPct: 0,
    skillDmgPct: 0,
    goldPct: 0,
    evasionPct: 0,
  };
  for (const s of active) {
    out.finalDmgPct += s.bonuses.finalDmgPct || 0;
    out.atkPct += s.bonuses.atkPct || 0;
    out.hpPct += s.bonuses.hpPct || 0;
    out.defPct += s.bonuses.defPct || 0;
    out.critRatePct += s.bonuses.critRatePct || 0;
    out.critDmgPct += s.bonuses.critDmgPct || 0;
    out.cdrPct += s.bonuses.cdrPct || 0;
    out.aspdPct += s.bonuses.aspdPct || 0;
    out.skillDmgPct += s.bonuses.skillDmgPct || 0;
    out.goldPct += s.bonuses.goldPct || 0;
    out.evasionPct += s.bonuses.evasionPct || 0;
  }
  return out;
}
