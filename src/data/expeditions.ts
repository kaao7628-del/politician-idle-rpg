import { CharacterDef, ExpeditionRegionDef, Faction } from '../types/game';

export const EXPEDITION_SLOT_2_STAGE = 15;
export const EXPEDITION_SLOT_3_TOWER = 10;
export const EXPEDITION_INSTANT_DAILY_LIMIT = 3;
export const EXPEDITION_INSTANT_DIA_PER_10MIN = 1000;

const hasFaction = (hero: CharacterDef, f: Faction) =>
  hero.faction === f || hero.subFaction === f;

export const EXPEDITION_REGIONS: ExpeditionRegionDef[] = [
  {
    id: 'jongno',
    name: '종로 골목 민심',
    subtitle: '세비 · 삼겹살 확보',
    durationMin: 30,
    minHeroes: 1,
    bonusConditionText: '제3지대 1명+',
    checkBonus: (heroes) => heroes.some((h) => hasFaction(h, 'THIRD_PARTY')),
  },
  {
    id: 'gangnam',
    name: '강남 후원회의 밤',
    subtitle: '세비 · 특활비 확보',
    durationMin: 60,
    minHeroes: 2,
    bonusConditionText: '보수 2명+',
    checkBonus: (heroes) => heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length >= 2,
  },
  {
    id: 'seomun',
    name: '대구 서문시장 유세',
    subtitle: '지지율 · 소주 · 삼겹살',
    durationMin: 120,
    minHeroes: 2,
    bonusConditionText: '보수 2명+',
    checkBonus: (heroes) => heroes.filter((h) => hasFaction(h, 'CONSERVATIVE')).length >= 2,
  },
  {
    id: 'yangdong',
    name: '광주 양동시장 유세',
    subtitle: '지지율 · 김밥 · 소주',
    durationMin: 120,
    minHeroes: 2,
    bonusConditionText: '진보 2명+',
    checkBonus: (heroes) => heroes.filter((h) => hasFaction(h, 'PROGRESSIVE')).length >= 2,
  },
  {
    id: 'pangyo',
    name: '판교 테크노밸리 표심',
    subtitle: '여론조사 주사위 · 김밥',
    durationMin: 240,
    minHeroes: 3,
    bonusConditionText: '원딜 2명+',
    checkBonus: (heroes) => heroes.filter((h) => h.role === 'RANGED').length >= 2,
  },
  {
    id: 'jeju',
    name: '제주 국회 연수원',
    subtitle: '한우 · 재료 4 · 영웅 조각',
    durationMin: 480,
    minHeroes: 3,
    bonusConditionText: '역사 1명+ (한우 +1)',
    checkBonus: (heroes) => heroes.some((h) => hasFaction(h, 'HISTORICAL')),
  },
];

export const EXPEDITION_REGION_MAP: Record<string, ExpeditionRegionDef> = Object.fromEntries(
  EXPEDITION_REGIONS.map((r) => [r.id, r])
);
