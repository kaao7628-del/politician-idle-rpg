export interface MonsterTemplate {
  id: string;
  name: string;
  kind: 'SLIME' | 'BOMB' | 'GOLEM' | 'TROLL' | 'DRAGON' | 'VAULT' | 'MICROPHONE_BOSS';
  color: number;
  accent: number;
  isBoss?: boolean;
  hpMult: number;
  atkMult: number;
  scale: number;
  taunt: string;
}

export const NORMAL_MONSTERS: MonsterTemplate[] = [
  {
    id: 'fake_news_slime',
    name: '가짜뉴스 슬라임',
    kind: 'SLIME',
    color: 0x22c55e,
    accent: 0x86efac,
    hpMult: 1.0,
    atkMult: 1.0,
    scale: 1.0,
    taunt: '찌라시 유포 중...',
  },
  {
    id: 'petition_bomb',
    name: '민원 폭탄',
    kind: 'BOMB',
    color: 0xef4444,
    accent: 0xfde047,
    hpMult: 0.9,
    atkMult: 1.25,
    scale: 0.96,
    taunt: '지역구 민원 폭주!',
  },
  {
    id: 'budget_cut_golem',
    name: '예산 삭감 골렘',
    kind: 'GOLEM',
    color: 0x64748b,
    accent: 0x94a3b8,
    hpMult: 1.55,
    atkMult: 1.1,
    scale: 1.14,
    taunt: '특활비 전액 삭감!',
  },
  {
    id: 'comment_troll',
    name: '악플 부대 트롤',
    kind: 'TROLL',
    color: 0xa855f7,
    accent: 0xe879f9,
    hpMult: 1.15,
    atkMult: 1.2,
    scale: 1.02,
    taunt: '좌표 찍고 몰려간다!',
  },
];

export const STAGE_BOSSES: MonsterTemplate[] = [
  {
    id: 'filibuster_dragon',
    name: '필리버스터 드래곤',
    kind: 'DRAGON',
    color: 0xdc2626,
    accent: 0xfbbf24,
    isBoss: true,
    hpMult: 12.5,
    atkMult: 2.1,
    scale: 1.55,
    taunt: '24시간 본회의 마비 브레스!',
  },
  {
    id: 'audit_overlord',
    name: '국정감사 최종 증인',
    kind: 'MICROPHONE_BOSS',
    color: 0x1d4ed8,
    accent: 0xfef08a,
    isBoss: true,
    hpMult: 13.5,
    atkMult: 2.25,
    scale: 1.58,
    taunt: '자료 제출 거부권 발동!',
  },
  {
    id: 'veto_titan',
    name: '거부권 철갑 거신',
    kind: 'GOLEM',
    color: 0x7c3aed,
    accent: 0xf43f5e,
    isBoss: true,
    hpMult: 14.5,
    atkMult: 2.3,
    scale: 1.62,
    taunt: '재의요구권 100연타!',
  },
];

export const DUNGEON_BOSSES: Record<'GOLD' | 'EXP' | 'RAID', MonsterTemplate> = {
  GOLD: {
    id: 'golden_treasury',
    name: '여의도 황금 금고 괴수',
    kind: 'VAULT',
    color: 0xeab308,
    accent: 0xfef08a,
    isBoss: true,
    hpMult: 14,
    atkMult: 0.7,
    scale: 1.75,
    taunt: '세비를 뱉어내라!!',
  },
  EXP: {
    id: 'poll_monster',
    name: '여론조사 지지율 괴물',
    kind: 'MICROPHONE_BOSS',
    color: 0x0ea5e9,
    accent: 0xbae6fd,
    isBoss: true,
    hpMult: 12,
    atkMult: 1.3,
    scale: 1.68,
    taunt: '표본 오차 ±99%!',
  },
  RAID: {
    id: 'supreme_audit_dragon',
    name: '초거대 국감 심판룡',
    kind: 'DRAGON',
    color: 0xbe123c,
    accent: 0xfde047,
    isBoss: true,
    hpMult: 26,
    atkMult: 2.6,
    scale: 1.9,
    taunt: '전원 증인 선서하라!!',
  },
};

export const WORLD_BOSS: MonsterTemplate = {
  id: 'press_cartel_mecha',
  name: '거대 언론 카르텔 메카',
  kind: 'GOLEM',
  color: 0x334155,
  accent: 0xf43f5e,
  isBoss: true,
  hpMult: 1,
  atkMult: 2.4,
  scale: 2.05,
  taunt: '단독! 속보! 충격! 경악!',
};

export function getStageEnemyStats(stage: number) {
  // Smooth exponential idle RPG curve (v2.0.0: St.1~3 crisp FTUE, St.4+ meatier pacing
  // offsetting RARITY_COMBAT_MULT & Resonance so players enjoy combat instead of instant-melt spam)
  const s = Math.max(1, Math.floor(stage));
  const growth = Math.pow(1.22, s - 1);
  // Early-mid runaway damper: peaks at x2.2 over St.12~28 (where starter summons & resonance spike),
  // then tapers smoothly to x1.24 by St.52+ so pre-Lv.100 stages never brick-wall.
  const earlyRamp = Math.min(1.2, Math.max(0, s - 3) * 0.14);
  const lateTaper = s <= 28 ? 1 : Math.max(0.2, 1 - (s - 28) / 30);
  const pacingFactor = 1 + earlyRamp * lateTaper;
  return {
    hp: Math.floor(380 * growth * (1 + s * 0.08) * pacingFactor),
    atk: Math.floor(26 * Math.pow(1.16, s - 1)),
    goldReward: Math.floor(55 * Math.pow(1.2, s - 1)),
    expReward: Math.floor(22 * Math.pow(1.17, s - 1)),
  };
}
