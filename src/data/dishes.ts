import { DishRecipeDef, IngredientId } from '../types/game';

export const DISH_UNLOCK_STAGE = 15;
export const DISH_MAX_ACTIVE = 2;
export const DISH_MAX_STACK_MIN = 180; // 3 hours max per dish

export const INGREDIENTS_ORDER: IngredientId[] = ['soju', 'pork', 'kimbap', 'hanwoo'];

export const INGREDIENT_META: Record<
  IngredientId,
  { id: IngredientId; name: string; rare?: boolean; desc: string }
> = {
  soju: {
    id: 'soju',
    name: '소주',
    desc: '여의도 회식 테이블의 기본 윤활유',
  },
  pork: {
    id: 'pork',
    name: '삼겹살',
    desc: '당직자 사기를 끌어올리는 근본 안주',
  },
  kimbap: {
    id: 'kimbap',
    name: '김밥',
    desc: '국감 밤샘 현장의 필수 전투 식량',
  },
  hanwoo: {
    id: 'hanwoo',
    name: '한우',
    rare: true,
    desc: '영수증 처리 주의 희귀 고급 재료',
  },
};

export const DISH_RECIPES: DishRecipeDef[] = [
  {
    id: 'kimbap_roll',
    name: '국회 앞 꼬마김밥',
    cost: { kimbap: 3 },
    durationMin: 30,
    effects: { atkMult: 1.15 },
    flavor: '본회의 정회 10분 컷 필수 간식',
  },
  {
    id: 'pork_dinner',
    name: '삼겹살 회식',
    cost: { pork: 3, soju: 2 },
    durationMin: 30,
    effects: { atkMult: 1.2, hpMult: 1.2 },
    flavor: '불판 위에서 단결하는 원팀 회식',
  },
  {
    id: 'bomb_shot',
    name: '폭탄주 원샷',
    cost: { soju: 4, kimbap: 1 },
    durationMin: 20,
    effects: { critDmgPct: 80 },
    flavor: '황금비율 한 잔에 팩폭 화력 폭발',
  },
  {
    id: 'sundae_soup',
    name: '여의도 순댓국 해장',
    cost: { pork: 2, kimbap: 2 },
    durationMin: 60,
    effects: { goldMult: 1.5 },
    flavor: '뜨끈한 국물 한 그릇에 세비 효율 상승',
  },
  {
    id: 'hanwoo_course',
    name: '한우 코스',
    cost: { hanwoo: 1, soju: 2 },
    durationMin: 60,
    effects: { goldMult: 1.3, expMult: 1.5 },
    flavor: '1인 2.9만원 영수증 처리 완료',
  },
  {
    id: 'audit_chicken',
    name: '국감 야식 치킨',
    cost: { pork: 3, soju: 3, kimbap: 3 },
    durationMin: 30,
    effects: { finalMult: 1.2, aspdMult: 1.15 },
    flavor: '자정 넘은 상임위장의 유일한 위안',
  },
];

export const DISH_RECIPE_MAP: Record<string, DishRecipeDef> = Object.fromEntries(
  DISH_RECIPES.map((r) => [r.id, r])
);
