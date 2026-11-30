import { CharacterSkill } from '../types/game';

export const EFFECT_LABEL: Record<CharacterSkill['effectType'], string> = {
  AOE_SILENCE: '광역 침묵',
  TEAM_ATK_ASPD_DEF_SHRED: '아군 공·공속↑ 적 방깎',
  AOE_STUN_CRIT_BUFF: '광역 기절·치명↑',
  TEAM_HEAL_SHIELD: '아군 회복·보호막',
  AOE_DISPEL_DEF_BUFF: '광역 해제·방어↑',
  SELF_DMG_REDUCE_TAUNT: '피해감소·도발',
  MULTI_TARGET_DEF_IGNORE: '다중 방어무시',
  PIERCE_LASER_BLEED: '관통 레이저·출혈',
  AOE_SLEEP_CDR: '광역 수면·쿨감',
  EVASION_MISSILES: '회피·유도탄',
  LOW_HP_TANK_HEAL: '저체력 탱커 회복',
  FACTION_DIVERSITY_BUFF: '진영 다양성 버프',
  CLEANSE_INVINCIBLE: '정화·무적',
  HP_COST_BERSERK: '체력 소모 광폭',
  SUMMON_CLONES: '분신 소환',
  BLINK_GUARANTEED_CRIT: '순간이동·확정 치명',
  AOE_DOT_BARRAGE: '광역 지속 피해',
  TEAM_ATK_HEAL: '아군 공격↑·회복',
  TEAM_HEAL_GOLD: '아군 회복·세비',
  TRIPLE_STUN: '3연속 기절',
};

export function getEffectLabel(effectType: CharacterSkill['effectType']): string {
  return EFFECT_LABEL[effectType] || effectType;
}
