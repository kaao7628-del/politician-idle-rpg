import { TraitBranch, TraitNodeDef, TraitTier } from '../types/game';

export const TRAIT_UNLOCK_STAGE = 12;
export const TRAIT_RESET_DIA_COST = 50000;

export const TRAIT_TIER_REQ: Record<TraitTier, number> = {
  1: 0,
  2: 10,
  3: 20,
  4: 35,
  5: 50,
};

export const TRAIT_BRANCH_ORDER: TraitBranch[] = ['HARD', 'TANK', 'FUND'];

export const TRAIT_BRANCH_META: Record<
  TraitBranch,
  { name: string; subtitle: string; color: string; accentClass: string }
> = {
  HARD: {
    name: '강경파',
    subtitle: '화력·극딜',
    color: '#c0392b',
    accentClass: 'text-dan-400',
  },
  TANK: {
    name: '방탄파',
    subtitle: '생존·시간',
    color: '#3fa08a',
    accentClass: 'text-patina-400',
  },
  FUND: {
    name: '특활비파',
    subtitle: '경제·보상',
    color: '#e9c46a',
    accentClass: 'text-gold-400',
  },
};

export const TRAIT_NODES: TraitNodeDef[] = [
  // 강경파 (HARD)
  {
    id: 'hard_atk',
    branch: 'HARD',
    tier: 1,
    name: '날선 질의',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `공격력 +${lv * 2}% (당헌 곱연산)`,
  },
  {
    id: 'hard_critdmg',
    branch: 'HARD',
    tier: 1,
    name: '팩트 폭격',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `치명 피해 +${lv * 6}%p`,
  },
  {
    id: 'hard_skill',
    branch: 'HARD',
    tier: 2,
    name: '필살 질의서',
    maxLv: 5,
    costPerLv: 2,
    desc: (lv) => `궁극기 피해 +${lv * 6}%`,
  },
  {
    id: 'hard_boss',
    branch: 'HARD',
    tier: 3,
    name: '보스 저격 특위',
    maxLv: 5,
    costPerLv: 3,
    desc: (lv) => `보스 대상 피해 +${lv * 6}%`,
  },
  {
    id: 'hard_cap',
    branch: 'HARD',
    tier: 4,
    name: '끝장 토론',
    maxLv: 1,
    costPerLv: 5,
    desc: () => 'FEVER 지속 +3초, FEVER 중 최종 피해 +30%',
  },
  {
    id: 'hard_mastery',
    branch: 'HARD',
    tier: 5,
    name: '헌정 초월 공세',
    maxLv: 999,
    costPerLv: 2,
    desc: (lv) => `공격력 +${lv * 4}% · 보스 피해 +${lv * 3}% (잉여 포인트 무한 당론)`,
  },

  // 방탄파 (TANK)
  {
    id: 'tank_hp',
    branch: 'TANK',
    tier: 1,
    name: '두꺼운 낯짝',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `체력 +${lv * 3}% (당헌 곱연산)`,
  },
  {
    id: 'tank_def',
    branch: 'TANK',
    tier: 1,
    name: '불체포 특권',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `방어력 +${lv * 4}%`,
  },
  {
    id: 'tank_timer',
    branch: 'TANK',
    tier: 2,
    name: '회기 연장',
    maxLv: 5,
    costPerLv: 2,
    desc: (lv) => `보스·던전 제한시간 +${lv * 2}초`,
  },
  {
    id: 'tank_dr',
    branch: 'TANK',
    tier: 3,
    name: '단일대오',
    maxLv: 5,
    costPerLv: 3,
    desc: (lv) => `받는 피해 -${lv * 3}%`,
  },
  {
    id: 'tank_cap',
    branch: 'TANK',
    tier: 4,
    name: '재공천',
    maxLv: 1,
    costPerLv: 5,
    desc: () => '전투당 1회 첫 아군 사망 시 HP 50%로 부활',
  },
  {
    id: 'tank_mastery',
    branch: 'TANK',
    tier: 5,
    name: '영구 집권 철벽',
    maxLv: 999,
    costPerLv: 2,
    desc: (lv) => `체력 +${lv * 5}% · 방어력 +${lv * 4}% (잉여 포인트 무한 당론)`,
  },

  // 특활비파 (FUND)
  {
    id: 'fund_gold',
    branch: 'FUND',
    tier: 1,
    name: '쌈짓돈',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `세비 획득 +${lv * 6}%`,
  },
  {
    id: 'fund_exp',
    branch: 'FUND',
    tier: 1,
    name: '여론 관리',
    maxLv: 10,
    costPerLv: 1,
    desc: (lv) => `지지율 획득 +${lv * 6}%`,
  },
  {
    id: 'fund_offline',
    branch: 'FUND',
    tier: 2,
    name: '의원회관 숙직',
    maxLv: 5,
    costPerLv: 2,
    desc: (lv) => `오프라인 보상 최대 +${lv}시간`,
  },
  {
    id: 'fund_discount',
    branch: 'FUND',
    tier: 3,
    name: '영수증 생략',
    maxLv: 5,
    costPerLv: 3,
    desc: (lv) => `스탯 강화 세비 비용 -${lv * 3}%`,
  },
  {
    id: 'fund_cap',
    branch: 'FUND',
    tier: 4,
    name: '특활비 세탁',
    maxLv: 1,
    costPerLv: 5,
    desc: () => '일일 던전 보상 +30%, 던전별 무료 입장 +1/일',
  },
  {
    id: 'fund_mastery',
    branch: 'FUND',
    tier: 5,
    name: '국가 예산 장악',
    maxLv: 999,
    costPerLv: 2,
    desc: (lv) => `세비 획득 +${lv * 8}% · 지지율 획득 +${lv * 8}% (잉여 포인트 무한 당론)`,
  },
];

export const TRAIT_NODE_MAP: Record<string, TraitNodeDef> = Object.fromEntries(
  TRAIT_NODES.map((n) => [n.id, n])
);
