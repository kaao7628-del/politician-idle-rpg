import {
  CharacterDef,
  CharacterSkill,
  HeroFormCombatOverride,
  HeroVariant,
  Role,
} from '../types/game';

export interface DualFormCombatPair {
  PRO: HeroFormCombatOverride;
  ANTI: HeroFormCombatOverride;
}

/**
 * Full 43/43 Top-Tier (초월 4 · 신화 16 · 전설 23) Dual-Form Combat Profiles (v1.4.0).
 * Switching between PRO (✨ 지지) and ANTI (🌶️ 풍자) genuinely swaps combat skills,
 * VFX, effect types, multipliers, cooldowns, stat biases, and even combat roles!
 */
export const DUAL_FORM_COMBAT: Record<string, DualFormCombatPair> = {
  // ==================== 초월 (TRANSCENDENT · 4인) ====================
  sejong: {
    PRO: {
      skill: {
        name: '훈민정음 스물여덟 자 성군의 서광',
        description:
          '하늘에서 황금 한글 자모 운석을 쏟아부어 적 전체 극딜 + 4초 침묵(맞춤법 교정) 부여',
        cooldownSec: 7.2,
        damageMultiplier: 5.2,
        vfx: 'HANGUL_METEOR',
        effectType: 'AOE_SILENCE',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.1,
        atkMult: 1.04,
        biasLabel: '균형 성군 · 체력+12% · 쿨타임 단축',
      },
    },
    ANTI: {
      skill: {
        name: '집현전 퇴근 금지! 철야 야근 폭격',
        description:
          '붉은 야근 결재서 운석우로 적 전체 방어력을 분쇄하고 아군 전원 강제 철야(공격력·공속 60% 폭증)',
        cooldownSec: 7.8,
        damageMultiplier: 5.7,
        vfx: 'OVERTIME_METEOR',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.12,
        hpMult: 0.9,
        biasLabel: '야근 극딜 · 공격+18% · 공속+12% · 체력-10%',
      },
    },
  },

  park_jh: {
    PRO: {
      skill: {
        name: '한강의 기적 초월 총돌격',
        description:
          '경제개발 지휘봉과 황금 불도저가 전장을 휩쓸어 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 증폭',
        cooldownSec: 7.8,
        damageMultiplier: 5.0,
        vfx: 'BULLDOZER',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.15,
        biasLabel: '야전 지휘 · 체력+14% · 방어+15%',
      },
    },
    ANTI: {
      skill: {
        name: '새마을 황금 불도저 폭주',
        description:
          '체력 20%를 불태워 제동장치 없는 황금 불도저 광폭화! 8초간 공격력 300%·공속 폭주 및 정면 돌파 극딜',
        cooldownSec: 7.4,
        damageMultiplier: 5.8,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        defMult: 0.88,
        biasLabel: '불도저 광폭 · 공격+20% · 공속+14% · 방어-12%',
      },
    },
  },

  roh_mh: {
    PRO: {
      skill: {
        name: '사람 사는 세상 초월 대합창',
        description:
          '여의도를 울리는 통기타 음파로 적 전체를 2.2초 기절시키고 아군 전원 치명타 피해량 대폭 상승',
        cooldownSec: 7.5,
        damageMultiplier: 5.1,
        vfx: 'GUITAR_WAVE',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        hpMult: 1.12,
        atkMult: 1.05,
        biasLabel: '대합창 버퍼 · 체력+12% · 공격+5%',
      },
    },
    ANTI: {
      skill: {
        name: '야 기분 좋다! 초월 코알라 사자후',
        description:
          '고막을 찢는 초음파 사자후 레이저로 전장을 일직선 관통해 적 전체에 극딜 + 치명적 출혈 폭발',
        cooldownSec: 6.8,
        damageMultiplier: 5.7,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.12,
        hpMult: 0.88,
        biasLabel: '사자후 관통 · 공격+20% · 공속+12% · 체력-12%',
      },
    },
  },

  yi_ss: {
    PRO: {
      skill: {
        name: '필사즉생 학익진 거북선 수호진',
        description:
          '12척 거북선 철갑 방벽으로 디버프 정화·6초 피해감소·도발·자가 치유 후 용머리 함포 6발 일제 포격',
        cooldownSec: 7.6,
        damageMultiplier: 4.6,
        vfx: 'TURTLE_SHIP_VOLLEY',
        effectType: 'SELF_DMG_REDUCE_TAUNT',
      },
      statBias: {
        hpMult: 1.18,
        defMult: 1.22,
        biasLabel: '충무공 철벽 · 체력+18% · 방어+22%',
      },
    },
    ANTI: {
      skill: {
        name: '100원 동전 탈출! 통나무 원맨캐리',
        description:
          '팀원 몫까지 홀로 짊어진 소년가장 각성! 체력 20%를 불태워 8초간 공격력 300%·공속 폭주 근접 학살',
        cooldownSec: 7.0,
        damageMultiplier: 5.5,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        role: 'MELEE',
        attackRange: 72,
        atkMult: 1.28,
        aspdMult: 1.16,
        defMult: 0.86,
        biasLabel: '근딜 전환 · 공격+28% · 공속+16% · 방어-14%',
      },
    },
  },

  // ==================== 신화 (MYTHIC · 16인) ====================
  lee_mb: {
    PRO: {
      skill: {
        name: '청계천 황금 삽질 돌격',
        description:
          '황금 안전모 불도저가 전장을 돌파해 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 증폭',
        cooldownSec: 8.0,
        damageMultiplier: 4.0,
        vfx: 'BULLDOZER',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.12,
        biasLabel: '현장 CEO · 체력+12% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '4대강 녹조라떼 & 다스 세비 폭격',
        description:
          '녹조라떼 쓰나미와 출처불명 비자금 보급! 적 광역 타격 + 아군 회복 및 즉시 추가 세비 획득',
        cooldownSec: 7.4,
        damageMultiplier: 4.3,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        atkMult: 1.14,
        aspdMult: 1.12,
        biasLabel: '세비 약탈 · 공격+14% · 공속+12%',
      },
    },
  },

  park_gh: {
    PRO: {
      skill: {
        name: '선거의 여왕 황금 광탄',
        description:
          '선거의 여왕 카리스마로 아군 전원 공격력 강화·회복을 동시에 부여하며 정면 광역 타격',
        cooldownSec: 7.8,
        damageMultiplier: 3.7,
        vfx: 'BRIEFING_WAVE',
        effectType: 'TEAM_ATK_HEAL',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.1,
        biasLabel: '원칙 지휘 · 체력+14% · 방어+10%',
      },
    },
    ANTI: {
      skill: {
        name: '유체이탈 화법 · 우주의 기운',
        description:
          '유체이탈로 5.5초간 회피율 90%를 확보하며 수첩에서 온 우주의 기운 유도탄 5발을 폭격',
        cooldownSec: 7.2,
        damageMultiplier: 4.4,
        vfx: 'ASTRAL_MISSILES',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.1,
        hpMult: 0.9,
        biasLabel: '회피 극딜 · 공격+18% · 공속+10% · 체력-10%',
      },
    },
  },

  kim_dj: {
    PRO: {
      skill: {
        name: '노벨 평화의 치유 광선',
        description:
          '따스한 노벨 평화 광선으로 아군 전체 체력을 대폭 회복하고 두꺼운 포용 보호막 부여',
        cooldownSec: 8.6,
        damageMultiplier: 2.6,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.12,
        biasLabel: '평화 힐러 · 체력+16% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '실명 주의! 초고출력 햇볕 빔',
        description:
          '해바라기 위성에서 초고출력 햇볕 레이저를 발사해 전장을 일직선으로 관통하는 광역 극딜·출혈',
        cooldownSec: 7.2,
        damageMultiplier: 4.3,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 192,
        atkMult: 1.26,
        aspdMult: 1.14,
        hpMult: 0.88,
        biasLabel: '원딜 전환 · 공격+26% · 공속+14% · 체력-12%',
      },
    },
  },

  kim_ys: {
    PRO: {
      skill: {
        name: '대도무문 금융실명제',
        description:
          '대도무문 붓 철퇴로 적 버프를 모두 해제하고 광역 기절 타격 + 아군 방어력 강화',
        cooldownSec: 8.2,
        damageMultiplier: 3.4,
        vfx: 'GAVEL_SMASH',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.16,
        biasLabel: '개혁 철벽 · 체력+14% · 방어+16%',
      },
    },
    ANTI: {
      skill: {
        name: '꼬끼오! 새벽 닭목 철퇴 폭주',
        description:
          '흰눈썹 폭주! 체력 20%를 소모해 8초간 공격력 300%·공속 폭주하며 적 전열을 분쇄',
        cooldownSec: 7.6,
        damageMultiplier: 4.3,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        role: 'MELEE',
        attackRange: 68,
        atkMult: 1.24,
        aspdMult: 1.14,
        defMult: 0.88,
        biasLabel: '근딜 전환 · 공격+24% · 공속+14% · 방어-12%',
      },
    },
  },

  moon_ji: {
    PRO: {
      skill: {
        name: '사람이 먼저다 · 도보다리 평화 담화',
        description:
          '따뜻한 도보다리 평화의 빛으로 아군 전체 체력을 대폭 회복하고 두꺼운 보호막 부여',
        cooldownSec: 8.4,
        damageMultiplier: 2.8,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.12,
        biasLabel: '평화 치유 · 체력+16% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: 'A4용지 30장 무감정 수면 낭독회',
        description:
          '끝없는 A4 담화문 낭독으로 적 전체를 3.2초 강제 숙면에 빠뜨리고 아군 스킬 쿨타임 단축',
        cooldownSec: 7.8,
        damageMultiplier: 3.5,
        vfx: 'SLEEP_FILIBUSTER',
        effectType: 'AOE_SLEEP_CDR',
      },
      statBias: {
        atkMult: 1.14,
        aspdMult: 1.1,
        biasLabel: '수면·쿨감 · 공격+14% · 공속+10%',
      },
    },
  },

  bulletproof_leader: {
    PRO: {
      skill: {
        name: '기본사회 민생 절대 방벽',
        description:
          '사이다 행정 결단으로 적 버프를 해제하고 광역 기절 강타 + 아군 전체 방어력 강화',
        cooldownSec: 7.8,
        damageMultiplier: 3.8,
        vfx: 'GAVEL_SMASH',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        atkMult: 1.14,
        hpMult: 1.08,
        biasLabel: '공격형 탱커 · 공격+14% · 체력+8%',
      },
    },
    ANTI: {
      skill: {
        name: '5겹 케블라 불체포 방탄막',
        description:
          '5겹 케블라 풀아머 방탄막을 전개해 6초간 피해 대폭 감소·적 어그로 도발 및 자가 치유',
        cooldownSec: 8.0,
        damageMultiplier: 3.1,
        vfx: 'BULLETPROOF_DOME',
        effectType: 'SELF_DMG_REDUCE_TAUNT',
      },
      statBias: {
        hpMult: 1.2,
        defMult: 1.24,
        atkMult: 0.92,
        biasLabel: '극방탄 탱커 · 체력+20% · 방어+24% · 공격-8%',
      },
    },
  },

  prosecutor_boss: {
    PRO: {
      skill: {
        name: '공정과 상식 5연속 영장 심판',
        description:
          '특수부 압수수색 영장 5연속 투척으로 적 방어력을 완전히 무시하는 정밀 관통 극딜',
        cooldownSec: 7.5,
        damageMultiplier: 4.1,
        vfx: 'WARRANT_BARRAGE',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.14,
        biasLabel: '법치 관통 · 체력+12% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '격노 어퍼컷 & 파란박스 폭격',
        description:
          '격노 게이지 폭발! 체력 20%를 불태워 8초간 공격력 300%·공속 폭주 및 대파 어퍼컷 극딜',
        cooldownSec: 7.2,
        damageMultiplier: 4.7,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        defMult: 0.86,
        biasLabel: '격노 광폭 · 공격+20% · 공속+14% · 방어-14%',
      },
    },
  },

  han_dh: {
    PRO: {
      skill: {
        name: '동료시민 상식의 정밀 논리 직격포',
        description:
          '얼음 제로콜라 한 모금 후 전장을 관통하는 정밀 논리 레이저로 적 전체 출혈 극딜',
        cooldownSec: 7.2,
        damageMultiplier: 4.1,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.1,
        biasLabel: '정밀 관통 · 공격+8% · 체력+10%',
      },
    },
    ANTI: {
      skill: {
        name: '아이폰 24자리 & 숨막히는 반문 폭격',
        description:
          '24자리 암호로 적 공격을 회피(90%)하며 0.1초 반문 영장 5연속 방어무시 사격',
        cooldownSec: 6.8,
        damageMultiplier: 4.5,
        vfx: 'WARRANT_BARRAGE',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '속사 방무 · 공격+18% · 공속+14% · 체력-10%',
      },
    },
  },

  lee_js: {
    PRO: {
      skill: {
        name: '오렌지 세대교체 데이터 융단폭격',
        description:
          '따릉이 기동과 데이터 차트 폭격으로 적 전체 지속 피해 탄막 + 빠른 쿨타임 회전',
        cooldownSec: 7.0,
        damageMultiplier: 4.1,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        aspdMult: 1.12,
        hpMult: 1.08,
        biasLabel: '고속 기동 · 공속+12% · 체력+8%',
      },
    },
    ANTI: {
      skill: {
        name: '양두구육 새벽 3시 장문 저격 처형',
        description:
          '가장 체력이 낮은 적 배후로 순간이동해 새벽 3시 장문 팩폭으로 확정 치명타 암살!',
        cooldownSec: 6.4,
        damageMultiplier: 4.8,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.12,
        hpMult: 0.88,
        biasLabel: '확정치명 암살 · 공격+20% · 공속+12% · 체력-12%',
      },
    },
  },

  cho_gk: {
    PRO: {
      skill: {
        name: '쇄빙선 진군 · 법전 학술 담화',
        description:
          '단호한 법전 낭독으로 적 전체를 3.2초 수면에 빠뜨리고 아군 전원 스킬 쿨타임 단축',
        cooldownSec: 8.2,
        damageMultiplier: 3.2,
        vfx: 'SLEEP_FILIBUSTER',
        effectType: 'AOE_SLEEP_CDR',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.1,
        biasLabel: '제어·쿨감 · 체력+14% · 방어+10%',
      },
    },
    ANTI: {
      skill: {
        name: '3초도 길다! 표창장 프린터 분신술',
        description:
          '동양대 프린터 풀가동으로 분신 2기를 즉석 출력해 적 화력을 분산하고 합동 죽창 포격',
        cooldownSec: 7.6,
        damageMultiplier: 3.9,
        vfx: 'CLONE_SUMMON',
        effectType: 'SUMMON_CLONES',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.12,
        biasLabel: '분신 출력 · 공격+18% · 공속+12%',
      },
    },
  },

  yoo_sm: {
    PRO: {
      skill: {
        name: '항소이유서 명문장 관통 광선',
        description:
          '지식 소매상의 날카로운 논리 레이저로 전장을 일직선 관통해 적 전체 출혈 타격',
        cooldownSec: 7.4,
        damageMultiplier: 4.0,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.1,
        biasLabel: '논리 관통 · 공격+8% · 체력+10%',
      },
    },
    ANTI: {
      skill: {
        name: '참 딱하시네~ 백바지 낚시 팩폭 음파',
        description:
          '뼈때리는 어용 지식인 사자후로 적 전체를 2.2초 기절시키고 아군 치명타 피해량 대폭 상승',
        cooldownSec: 7.0,
        damageMultiplier: 4.4,
        vfx: 'GUITAR_WAVE',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.12,
        hpMult: 0.9,
        biasLabel: '기절·치피버프 · 공격+18% · 공속+12% · 체력-10%',
      },
    },
  },

  kim_gu: {
    PRO: {
      skill: {
        name: '높은 문화의 힘 · 백범 독립 서광',
        description:
          '문화강국의 찬란한 서광으로 아군 전체 체력을 대폭 회복하고 두꺼운 독립 보호막 부여',
        cooldownSec: 8.6,
        damageMultiplier: 2.9,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.14,
        biasLabel: '독립 힐러 · 체력+16% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: "치하포 무신 '킬구' 쌍권총·도시락 폭격",
        description:
          '쌍권총 십자 난사 6연발 + 도시락 폭탄 투척! 적 방어력을 완전히 무시하는 압도적 암살 극딜',
        cooldownSec: 6.8,
        damageMultiplier: 4.7,
        vfx: 'DUAL_PISTOL_BOMB',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 192,
        atkMult: 1.32,
        aspdMult: 1.2,
        hpMult: 0.86,
        biasLabel: '원딜 전환(킬구) · 공격+32% · 공속+20% · 체력-14%',
      },
    },
  },

  gwanggaeto: {
    PRO: {
      skill: {
        name: '개마무사 대륙 정복 총진격',
        description:
          '고구려 중장기병이 전장을 짓밟아 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 증폭',
        cooldownSec: 8.0,
        damageMultiplier: 4.2,
        vfx: 'BULLDOZER',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.14,
        biasLabel: '정복 군주 · 체력+14% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '만주 전 구역 매입! 6m 능비 뚝배기 강타',
        description:
          '6미터 광개토대왕릉비로 전방 적 다수를 내리찍어 광역 기절 극딜 + 적 버프 해제',
        cooldownSec: 7.2,
        damageMultiplier: 4.8,
        vfx: 'GAVEL_SMASH',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.1,
        defMult: 0.9,
        biasLabel: '능비 극딜 · 공격+20% · 공속+10% · 방어-10%',
      },
    },
  },

  chun_dh: {
    PRO: {
      skill: {
        name: '88 서울올림픽 성화 철통 방어막',
        description:
          '철통 경호 진형으로 6초간 피해 대폭 감소·적 어그로 도발 및 자가 회복으로 전열 사수',
        cooldownSec: 8.2,
        damageMultiplier: 3.3,
        vfx: 'BULLETPROOF_DOME',
        effectType: 'SELF_DMG_REDUCE_TAUNT',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.18,
        biasLabel: '철통 도발탱 · 체력+16% · 방어+18%',
      },
    },
    ANTI: {
      skill: {
        name: '통장 잔고 29만원! 정수리 절대무적',
        description:
          '눈부신 정수리 반사광으로 디버프를 즉시 정화하고 4초간 추징 완전 무적 + 광역 반격',
        cooldownSec: 7.8,
        damageMultiplier: 3.6,
        vfx: 'AMNESIA_SHIELD',
        effectType: 'CLEANSE_INVINCIBLE',
      },
      statBias: {
        atkMult: 1.14,
        hpMult: 1.08,
        biasLabel: '4초 절대무적 · 공격+14% · 체력+8%',
      },
    },
  },

  syngman_rhee: {
    PRO: {
      skill: {
        name: '한미상호방위 건국 외교 대통합',
        description:
          '프린스턴 외교술과 단결 연설로 아군 전체 공격력 대폭 증폭 + 체력 회복 부여',
        cooldownSec: 8.2,
        damageMultiplier: 3.0,
        vfx: 'BIG_TENT_BUFF',
        effectType: 'FACTION_DIVERSITY_BUFF',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.12,
        biasLabel: '외교 버퍼 · 체력+14% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '서울 시민 안심하시오! 사사오입 회피폭격',
        description:
          '녹음방송을 틀어두고 회피율 90%로 안전 후퇴하며 사사오입 주판 유도탄 5발 발사',
        cooldownSec: 7.4,
        damageMultiplier: 3.9,
        vfx: 'ASTRAL_MISSILES',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 188,
        atkMult: 1.24,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '원딜 전환 · 공격+24% · 공속+14% · 체력-10%',
      },
    },
  },

  min_hj: {
    PRO: {
      skill: {
        name: '크리에이티브 디렉팅 감성 대혁명',
        description:
          '트렌드 감각 폭발! 아군 전체 공격력 대폭 상승·체력 회복을 부여하며 감성 파동 타격',
        cooldownSec: 7.8,
        damageMultiplier: 3.6,
        vfx: 'BIG_TENT_BUFF',
        effectType: 'TEAM_ATK_HEAL',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.12,
        biasLabel: '디렉터 버퍼 · 체력+16% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '맞다이로 들어와! 파란 볼캡 폭주',
        description:
          '파란 캡모자를 고쳐 쓰며 체력 20%를 불태워 8초간 공격력 300%·공속 폭주 무대본 맞다이!',
        cooldownSec: 7.2,
        damageMultiplier: 4.6,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        atkMult: 1.22,
        aspdMult: 1.16,
        defMult: 0.86,
        biasLabel: '맞다이 광폭 · 공격+22% · 공속+16% · 방어-14%',
      },
    },
  },

  // ==================== 전설 (LEGEND · 23인) ====================
  yong_hi: {
    PRO: {
      skill: {
        name: '전국민 기본소득 전면 지급',
        description:
          '민트색 기본소득 코인을 퍼부어 아군 전원 회복·공격력 증폭 및 세비 보너스 획득',
        cooldownSec: 7.4,
        damageMultiplier: 2.9,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        hpMult: 1.14,
        biasLabel: '기본소득 서폿 · 체력+14%',
      },
    },
    ANTI: {
      skill: {
        name: '비례 위성호 2연속 환승 분신술',
        description:
          '위성정당 환승 기동으로 분신 2기를 즉시 소환해 화력을 3배로 분산 합동 사격',
        cooldownSec: 7.2,
        damageMultiplier: 3.5,
        vfx: 'CLONE_SUMMON',
        effectType: 'SUMMON_CLONES',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.12,
        biasLabel: '환승 분신 · 공격+18% · 공속+12%',
      },
    },
  },

  hong_jp: {
    PRO: {
      skill: {
        name: '모래시계 정의의 사이다 직설포',
        description:
          '톡 쏘는 홍카콜라 직설 레이저로 전장을 일직선 관통하여 적 전체에 광역 출혈 극딜',
        cooldownSec: 7.0,
        damageMultiplier: 3.6,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.08,
        biasLabel: '정통 사이다 · 공격+8% · 체력+8%',
      },
    },
    ANTI: {
      skill: {
        name: '그건 니 생각이고! 무야홍 탄산 기절파',
        description:
          '독고다이 무야홍 사자후로 적 전체를 2.2초 기절시키고 아군 치명타 피해량 대폭 상승',
        cooldownSec: 6.8,
        damageMultiplier: 4.0,
        vfx: 'GUITAR_WAVE',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        atkMult: 1.16,
        aspdMult: 1.12,
        hpMult: 0.9,
        biasLabel: '무야홍 폭딜 · 공격+16% · 공속+12% · 체력-10%',
      },
    },
  },

  heo_ky: {
    PRO: {
      skill: {
        name: '국민배당금 150만원 황금 보급탄',
        description:
          '국민배당금 공약 실현! 아군 전원 체력 회복·공격력 상승 및 세비 보너스 즉시 지급',
        cooldownSec: 7.6,
        damageMultiplier: 3.0,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        hpMult: 1.14,
        biasLabel: '배당 보급 · 체력+14%',
      },
    },
    ANTI: {
      skill: {
        name: '내 눈을 바라봐! UFO 축지법 최면빔',
        description:
          '무중력 축지법으로 회피율 90% 확보 후 백궁 눈빛 유도탄 5발을 적들에게 연속 폭격',
        cooldownSec: 7.0,
        damageMultiplier: 3.9,
        vfx: 'ASTRAL_MISSILES',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.12,
        hpMult: 0.9,
        biasLabel: '축지 회피딜 · 공격+18% · 공속+12% · 체력-10%',
      },
    },
  },

  kang_kg: {
    PRO: {
      skill: {
        name: '농민의 땀방울 · 민생 결사 일격',
        description:
          '두루마기 농민 투혼으로 전방 적 다수를 3연속 내려찍어 광역 극딜 및 기절 부여',
        cooldownSec: 7.4,
        damageMultiplier: 3.6,
        vfx: 'GAVEL_SMASH',
        effectType: 'TRIPLE_STUN',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.12,
        biasLabel: '민생 결사 · 체력+14% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '전설의 무중력 공중부양 처형 점프!',
        description:
          '체공시간 3.5초 국회 공중부양으로 가장 약한 적 머리 위에 낙하해 확정 치명타 강타!',
        cooldownSec: 6.6,
        damageMultiplier: 4.3,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        defMult: 0.88,
        biasLabel: '공중부양 암살 · 공격+20% · 공속+14% · 방어-12%',
      },
    },
  },

  kim_ms: {
    PRO: {
      skill: {
        name: '무성대장 정면돌파 승부수 강타',
        description:
          '통 큰 보수 대장의 정면 승부! 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 증폭',
        cooldownSec: 7.6,
        damageMultiplier: 3.6,
        vfx: 'BULLDOZER',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.12,
        biasLabel: '정면 돌파 · 체력+14% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '노룩 캐리어 스루패스 & 옥새 런',
        description:
          '정면만 응시한 채 가장 약한 적 배후로 순간이동해 캐리어 확정 치명타 처형!',
        cooldownSec: 6.6,
        damageMultiplier: 4.2,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '노룩 확정치명 · 공격+18% · 공속+14% · 체력-10%',
      },
    },
  },

  ahn_cs: {
    PRO: {
      skill: {
        name: 'V3 백신 방화벽 전군 치유파',
        description:
          '의사·개발자의 V3 백신 방화벽으로 아군 전원 체력을 회복하고 두꺼운 보안 보호막 부여',
        cooldownSec: 7.8,
        damageMultiplier: 2.9,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        role: 'SUPPORT',
        attackRange: 180,
        hpMult: 1.18,
        defMult: 1.12,
        biasLabel: '서폿 전환(V3 힐) · 체력+18% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '제가 MB 아바타입니까?! 로봇 분신술',
        description:
          '억울한 사자후와 함께 전장에 V3 홀로그램 아바타 분신 2기를 소환하여 합동 집중사격',
        cooldownSec: 7.6,
        damageMultiplier: 3.7,
        vfx: 'CLONE_SUMMON',
        effectType: 'SUMMON_CLONES',
      },
      statBias: {
        atkMult: 1.16,
        aspdMult: 1.12,
        biasLabel: '아바타 분신딜 · 공격+16% · 공속+12%',
      },
    },
  },

  hearing_sniper: {
    PRO: {
      skill: {
        name: '국감 우수의원 성역 없는 팩트 레이저',
        description:
          '성역 없는 검증 레이저로 전장을 관통하여 적 전체에 정밀 출혈 극딜 발사',
        cooldownSec: 7.2,
        damageMultiplier: 3.4,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        hpMult: 1.1,
        atkMult: 1.06,
        biasLabel: '정밀 검증 · 체력+10% · 공격+6%',
      },
    },
    ANTI: {
      skill: {
        name: '자료 제출 안 합니까?! 방무 호통포',
        description:
          '고막 파괴 자료제출 요구서 5연속 투척! 적 방어력을 완전히 무시하는 폭주 호통 타격',
        cooldownSec: 6.8,
        damageMultiplier: 3.9,
        vfx: 'WARRANT_BARRAGE',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '호통 방무 · 공격+18% · 공속+14% · 체력-10%',
      },
    },
  },

  filibuster_king: {
    PRO: {
      skill: {
        name: '의회 민주주의 수호 대연설 파동',
        description:
          '불굴의 헌법 연설로 아군 전원 공격력을 끌어올리고 체력을 회복시키는 전선 유지 버프',
        cooldownSec: 8.2,
        damageMultiplier: 2.5,
        vfx: 'BRIEFING_WAVE',
        effectType: 'TEAM_ATK_HEAL',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.12,
        biasLabel: '대연설 버퍼 · 체력+14% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '12시간 무수면 백과사전 기절 낭독',
        description:
          '나무위키까지 읽어 제끼는 12시간 낭독으로 적 전체 3.2초 강제 수면 + 아군 쿨타임 단축',
        cooldownSec: 8.4,
        damageMultiplier: 2.7,
        vfx: 'SLEEP_FILIBUSTER',
        effectType: 'AOE_SLEEP_CDR',
      },
      statBias: {
        atkMult: 1.14,
        aspdMult: 1.1,
        biasLabel: '강제수면·쿨감 · 공격+14% · 공속+10%',
      },
    },
  },

  hunger_striker: {
    PRO: {
      skill: {
        name: '불굴의 촛불 결사 항전 수호막',
        description:
          '서릿발 결기로 디버프를 정화하고 6초간 피해 대폭 감소·어그로 도발 및 자가 치유',
        cooldownSec: 8.4,
        damageMultiplier: 2.3,
        vfx: 'HUNGER_TENT',
        effectType: 'LOW_HP_TANK_HEAL',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.16,
        biasLabel: '결사 수호탱 · 체력+16% · 방어+16%',
      },
    },
    ANTI: {
      skill: {
        name: '사골 보온병 한 모금! 풀피 무적 농성',
        description:
          '19일차인데 살찌는 보온병 비밀 레시피! 디버프 즉시 정화 + 4초간 완전 무적 및 반격',
        cooldownSec: 8.0,
        damageMultiplier: 2.8,
        vfx: 'AMNESIA_SHIELD',
        effectType: 'CLEANSE_INVINCIBLE',
      },
      statBias: {
        hpMult: 1.24,
        atkMult: 1.08,
        biasLabel: '보온병 무적 · 체력+24% · 공격+8%',
      },
    },
  },

  hong_mb: {
    PRO: {
      skill: {
        name: '2002 4강 신화 캡틴 리베로 지휘',
        description:
          '2002 월드컵 4강 캡틴의 통솔력! 아군 전원 공격력 증폭·치유 + 전열 수비 재정비',
        cooldownSec: 7.6,
        damageMultiplier: 2.8,
        vfx: 'BRIEFING_WAVE',
        effectType: 'TEAM_ATK_HEAL',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.14,
        biasLabel: '4강 캡틴 · 체력+14% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '동네 빵집 면접 통과! 의리 세비 보급',
        description:
          '단팥빵 PPT 프리패스! 아군 전원 의리 치유·공격 버프와 함께 협회 예산(세비) 추가 확보',
        cooldownSec: 7.2,
        damageMultiplier: 3.1,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        atkMult: 1.15,
        aspdMult: 1.1,
        biasLabel: '빵집 세비 · 공격+15% · 공속+10%',
      },
    },
  },

  klinsmann: {
    PRO: {
      skill: {
        name: '월드컵 골든보머 챔피언 발리슛',
        description:
          '전설의 스트라이커 본능! 전장을 가로지르는 초고속 발리슛 레이저로 적 전체 출혈 극딜',
        cooldownSec: 6.8,
        damageMultiplier: 4.0,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.16,
        aspdMult: 1.12,
        biasLabel: '골든보머 극딜 · 공격+16% · 공속+12%',
      },
    },
    ANTI: {
      skill: {
        name: '캘리포니아 Zoom 재택 스마일 폭격',
        description:
          'LA 자택 재택근무로 회피율 90%를 확보하며 해맑은 미소 유도탄 5발 원격 발사',
        cooldownSec: 7.4,
        damageMultiplier: 3.6,
        vfx: 'ASTRAL_MISSILES',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        hpMult: 1.14,
        aspdMult: 1.08,
        biasLabel: 'LA 재택 회피 · 체력+14% · 공속+8%',
      },
    },
  },

  chung_mg: {
    PRO: {
      skill: {
        name: '축구종합센터 중장갑 수호 방벽',
        description:
          '묵직한 외풍 차단 방벽 전개! 6초간 피해 대폭 감소·도발·자가 치유로 아군 보호',
        cooldownSec: 8.4,
        damageMultiplier: 2.5,
        vfx: 'BULLETPROOF_DOME',
        effectType: 'SELF_DMG_REDUCE_TAUNT',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.18,
        biasLabel: '협회 방벽 · 체력+16% · 방어+18%',
      },
    },
    ANTI: {
      skill: {
        name: '사퇴는 없다! 축구의 시대 절대무적 벙커',
        description:
          '청문회 포화를 자서전 벙커로 튕겨내며 디버프 정화 + 4초간 완전 무적 상태 돌입',
        cooldownSec: 8.0,
        damageMultiplier: 2.9,
        vfx: 'AMNESIA_SHIELD',
        effectType: 'CLEANSE_INVINCIBLE',
      },
      statBias: {
        hpMult: 1.22,
        atkMult: 1.08,
        biasLabel: '4선 절대무적 · 체력+22% · 공격+8%',
      },
    },
  },

  gwajeup_sy: {
    PRO: {
      skill: {
        name: '상큼 과즙 비타민 응원 스포트라이트',
        description:
          '상큼한 응원 스포트라이트로 아군 전원 체력 회복·공격력 상승 및 세비 보너스 획득',
        cooldownSec: 7.5,
        damageMultiplier: 2.8,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        hpMult: 1.14,
        biasLabel: '비타민 힐·세비 · 체력+14%',
      },
    },
    ANTI: {
      skill: {
        name: '베벌리힐스 횡단보도 슈퍼챗 폭격',
        description:
          '파파라치 플래시와 별풍선·슈퍼챗 탄막 6연타를 전장 적들에게 쏟아붓는 광역 폭격',
        cooldownSec: 6.9,
        damageMultiplier: 3.7,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '슈퍼챗 폭격 · 공격+20% · 공속+14% · 체력-10%',
      },
    },
  },

  lucky_vicky: {
    PRO: {
      skill: {
        name: '완전 럭키비키! 네잎클로버 축복 광선',
        description:
          '행운의 네잎클로버 광선으로 아군 전원 대폭 치유 및 두꺼운 보호막 부여',
        cooldownSec: 8.0,
        damageMultiplier: 2.8,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.1,
        biasLabel: '행운 힐러 · 체력+16% · 방어+10%',
      },
    },
    ANTI: {
      skill: {
        name: '불바다도 캠핑이잖아🍀 광기의 행복파동',
        description:
          '전장이 불타도 오히려 좋아! 광기의 행복회로 파동으로 적 전체 기절 + 아군 치명피해 폭증',
        cooldownSec: 7.0,
        damageMultiplier: 3.8,
        vfx: 'GUITAR_WAVE',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 186,
        atkMult: 1.24,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '원딜 전환(광기) · 공격+24% · 공속+14% · 체력-10%',
      },
    },
  },

  oh_ey: {
    PRO: {
      skill: {
        name: '따뜻한 공감 솔루션 전군 치유파',
        description:
          '국민 멘토의 따뜻한 공감 광선으로 아군 전체 체력 대폭 회복 + 마음 보호막 부여',
        cooldownSec: 8.0,
        damageMultiplier: 2.6,
        vfx: 'SUNSHINE_BEAM',
        effectType: 'TEAM_HEAL_SHIELD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.12,
        biasLabel: '공감 치유 · 체력+16% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '잠깐만요 스톱!! 생각할 의자 강제취침',
        description:
          '사자머리 2배 각성 호령! 적 전체를 3.2초 반성 숙면에 빠뜨리고 아군 스킬 쿨타임 단축',
        cooldownSec: 7.6,
        damageMultiplier: 3.2,
        vfx: 'SLEEP_FILIBUSTER',
        effectType: 'AOE_SLEEP_CDR',
      },
      statBias: {
        atkMult: 1.16,
        aspdMult: 1.1,
        biasLabel: '스톱! 수면·쿨감 · 공격+16% · 공속+10%',
      },
    },
  },

  choo_ma: {
    PRO: {
      skill: {
        name: '개혁 여장부 정의의 법사위 대철퇴',
        description:
          '6선 법사위원장의 의사봉 철퇴로 적 버프를 해제하고 광역 기절 타격 + 아군 방어력 강화',
        cooldownSec: 7.4,
        damageMultiplier: 3.5,
        vfx: 'GAVEL_SMASH',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.14,
        biasLabel: '법사위 해제 · 체력+14% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '소설 쓰시네!! 추다르크 대검 광폭화',
        description:
          '소설책을 두 동강 내는 은갑옷 추다르크! 체력 20% 소모 후 8초간 공격력 300%·공속 폭주',
        cooldownSec: 7.2,
        damageMultiplier: 4.3,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        defMult: 0.88,
        biasLabel: '추다르크 광폭 · 공격+20% · 공속+14% · 방어-12%',
      },
    },
  },

  oh_sh: {
    PRO: {
      skill: {
        name: '디자인 서울 스카이라인 초고압 광선',
        description:
          '세빛섬과 디자인 서울 고압 광선으로 전장을 일직선 관통하여 적 전체에 광역 출혈 타격',
        cooldownSec: 7.2,
        damageMultiplier: 3.5,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.1,
        biasLabel: '메가시티 관통 · 공격+8% · 체력+10%',
      },
    },
    ANTI: {
      skill: {
        name: '눈물의 무상급식 & 한강버스 물폭탄 탄막',
        description:
          '손수건 눈물과 한강버스 워터파크 물폭탄 6연발을 전장에 쏟아붓는 광역 융단폭격',
        cooldownSec: 6.8,
        damageMultiplier: 3.9,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        atkMult: 1.16,
        aspdMult: 1.12,
        hpMult: 0.9,
        biasLabel: '한강버스 폭격 · 공격+16% · 공속+12% · 체력-10%',
      },
    },
  },

  na_kw: {
    PRO: {
      skill: {
        name: '정의의 저울 원내 선봉 3단 심판타',
        description:
          '법복과 저울의 정통 심판! 적 버프를 해제하고 전방 다수에게 기절 강타 + 아군 방어력 증가',
        cooldownSec: 7.2,
        damageMultiplier: 3.5,
        vfx: 'GAVEL_SMASH',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.14,
        biasLabel: '정통 심판 · 체력+14% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '주어는 없다! 전설의 붉은 빠루 폭주',
        description:
          '패스트트랙 전설의 붉은 빠루 강림! 적 방어력을 분쇄하고 아군 공격력·공속 60% 증폭 돌격',
        cooldownSec: 6.8,
        damageMultiplier: 4.1,
        vfx: 'BULLDOZER',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        defMult: 0.88,
        biasLabel: '붉은 빠루 극딜 · 공격+20% · 공속+14% · 방어-12%',
      },
    },
  },

  yoo_sm2: {
    PRO: {
      skill: {
        name: '개혁보수 경제 데이터 정밀 5연사',
        description:
          '위스콘신 경제학 보고서 5부를 투척해 적 방어력을 완전히 무시하는 정밀 팩트 타격',
        cooldownSec: 7.3,
        damageMultiplier: 3.5,
        vfx: 'WARRANT_BARRAGE',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.1,
        biasLabel: '정밀 방무 · 공격+8% · 체력+10%',
      },
    },
    ANTI: {
      skill: {
        name: '증세 없는 복지는 허구다! 등 뒤 저격 처형',
        description:
          '가장 체력이 낮은 적 배후로 순간이동해 예산 삭감 소신 팩폭 확정 치명타 직격!',
        cooldownSec: 6.6,
        damageMultiplier: 4.2,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '소신 확정치명 · 공격+18% · 공속+14% · 체력-10%',
      },
    },
  },

  jung_cr: {
    PRO: {
      skill: {
        name: '사이다 법사위 직권 가결 의사봉',
        description:
          '막힌 법안을 뚫는 4선 위원장의 초광속 의사봉 3연타로 전방 적 다수에 강타 및 기절 부여',
        cooldownSec: 6.9,
        damageMultiplier: 3.6,
        vfx: 'GAVEL_SMASH',
        effectType: 'TRIPLE_STUN',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.12,
        biasLabel: '쾌속 가결 · 체력+12% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '국회법 제145조! 레드카드 10분 퇴장 폭격',
        description:
          '"끼어들지 마세요!" 레드카드 5장 연속 발부로 적 방어력을 무시하는 즉결 퇴장 심판',
        cooldownSec: 6.5,
        damageMultiplier: 4.1,
        vfx: 'WARRANT_BARRAGE',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        defMult: 0.9,
        biasLabel: '레드카드 방무 · 공격+18% · 공속+14% · 방어-10%',
      },
    },
  },

  park_jw: {
    PRO: {
      skill: {
        name: '정치 9단 구단주의 대통합 지략 버프',
        description:
          '헌정 산증인의 협상 지략으로 아군 전체 공격력 대폭 증폭 및 체력 회복 부여',
        cooldownSec: 7.8,
        damageMultiplier: 2.7,
        vfx: 'BIG_TENT_BUFF',
        effectType: 'FACTION_DIVERSITY_BUFF',
      },
      statBias: {
        hpMult: 1.14,
        defMult: 1.12,
        biasLabel: '정치 9단 버퍼 · 체력+14% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '라디오 5탕 특급 찌라시 광역 살포!',
        description:
          '"내가 정보 입수해봤는데~" 라디오 5탕 특급 찌라시 폭우로 적 전체 연속 타격',
        cooldownSec: 7.0,
        damageMultiplier: 3.6,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        atkMult: 1.18,
        aspdMult: 1.14,
        biasLabel: '찌라시 폭격 · 공격+18% · 공속+14%',
      },
    },
  },

  baek_jw: {
    PRO: {
      skill: {
        name: '골목상권 심폐소생 특급 보양식 만찬',
        description:
          '따뜻한 국민 셰프의 보양식 만찬으로 아군 전원 만복 치유·공격력 증폭 및 세비 보너스',
        cooldownSec: 7.4,
        damageMultiplier: 2.9,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.1,
        biasLabel: '보양식 힐·세비 · 체력+16% · 방어+10%',
      },
    },
    ANTI: {
      skill: {
        name: '어유 맛있는디유?! 마법의 설탕 폭포',
        description:
          '설탕 한 포대를 통째로 퍼붓는 혈당 스파이크 융단폭격! 적 전체 광역 연타 및 기절 유도',
        cooldownSec: 6.9,
        damageMultiplier: 3.9,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.14,
        hpMult: 0.92,
        biasLabel: '설탕 폭격 · 공격+20% · 공속+14% · 체력-8%',
      },
    },
  },

  faker_goat: {
    PRO: {
      skill: {
        name: '불사대마왕 5성 월즈 쇼크웨이브',
        description:
          '전설의 사이드 스텝으로 회피율 90% 확보 후 5성 황금 왕관 충격파 5연발 광역 포격!',
        cooldownSec: 6.6,
        damageMultiplier: 4.0,
        vfx: 'GOAT_SHOCKWAVE',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        atkMult: 1.12,
        aspdMult: 1.12,
        biasLabel: '불사 무빙 · 공격+12% · 공속+12%',
      },
    },
    ANTI: {
      skill: {
        name: '소년가장 통나무 캐리! 젠장 또 대상혁',
        description:
          '4인분 통나무를 짊어진 채 최저 체력 적에게 순간이동해 확정 치명타로 단숨에 처형!',
        cooldownSec: 6.2,
        damageMultiplier: 4.8,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.24,
        hpMult: 1.1,
        aspdMult: 1.14,
        biasLabel: '소년가장 처형 · 공격+24% · 공속+14% · 체력+10%',
      },
    },
  },

  // ==================== [v1.8.0 신규 초월/신화/전설 9인 듀얼 폼] ====================
  shin_cs: {
    PRO: {
      skill: {
        name: '긴급 쇼케이스 대격변 · 여의도 정상화',
        description:
          '황금 패치노트와 정상화 망치로 적 방어력을 영구 분쇄하고 전장에 절대 극딜 폭격',
        cooldownSec: 7.2,
        damageMultiplier: 5.5,
        vfx: 'GAVEL_SMASH',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.12,
        atkMult: 1.06,
        biasLabel: '정상화 지휘 · 체력+12% · 방어+12% · 공격+6%',
      },
    },
    ANTI: {
      skill: {
        name: '리선족 척결! 기가창섭 절대 정상화 철퇴',
        description:
          '회색 맨투맨 기가창섭 각성! 체력 20%를 불태워 8초간 공격력 300%·공속 폭주 정상화 폭격',
        cooldownSec: 6.8,
        damageMultiplier: 6.1,
        vfx: 'SHAVED_BERSERK',
        effectType: 'HP_COST_BERSERK',
      },
      statBias: {
        atkMult: 1.24,
        aspdMult: 1.16,
        defMult: 0.9,
        biasLabel: '기가창섭 폭주 · 공격+24% · 공속+16% · 방어-10%',
      },
    },
  },

  ahn_sj: {
    PRO: {
      skill: {
        name: '완벽한 이븐 밸런스 · 3스타 정밀 컷',
        description:
          '완벽한 화력 계산으로 다수 적의 방어를 무시하고 미슐랭 3스타 정밀 연타',
        cooldownSec: 7.0,
        damageMultiplier: 4.3,
        vfx: 'GAVEL_SMASH',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.1,
        biasLabel: '이븐 밸런스 · 공격+8% · 체력+10%',
      },
    },
    ANTI: {
      skill: {
        name: '보류입니다! 이븐하지 않은 적 확정 처형',
        description:
          '최저 체력 적에게 순간이동해 붉은 보류 도장을 찍어 확정 치명타로 단숨에 처형!',
        cooldownSec: 6.2,
        damageMultiplier: 5.1,
        vfx: 'MIGRATORY_BLINK',
        effectType: 'BLINK_GUARANTEED_CRIT',
      },
      statBias: {
        atkMult: 1.22,
        aspdMult: 1.14,
        hpMult: 0.9,
        biasLabel: '보류 처형 · 공격+22% · 공속+14% · 체력-10%',
      },
    },
  },

  trump: {
    PRO: {
      skill: {
        name: '아메리카 퍼스트 · 빅딜 일제 포격',
        description:
          '적 방어력을 분쇄하는 관세 폭격과 함께 아군 전원 공격력·공속 60% 증폭',
        cooldownSec: 7.6,
        damageMultiplier: 4.4,
        vfx: 'TURTLE_SHIP_VOLLEY',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        hpMult: 1.12,
        atkMult: 1.06,
        biasLabel: '빅딜 지휘 · 체력+12% · 공격+6%',
      },
    },
    ANTI: {
      skill: {
        name: '보복 관세 500% 폭탄! 유어 파이어드',
        description:
          '빨간 모자 관세 폭탄 연쇄 투하! 다수 적의 방어력을 무시하고 극딜 폭격',
        cooldownSec: 7.0,
        damageMultiplier: 4.9,
        vfx: 'DUAL_PISTOL_BOMB',
        effectType: 'MULTI_TARGET_DEF_IGNORE',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.1,
        defMult: 0.9,
        biasLabel: '관세 극딜 · 공격+20% · 공속+10% · 방어-10%',
      },
    },
  },

  elon_musk: {
    PRO: {
      skill: {
        name: '스타쉽 궤도 폭격 · 화성 갈끄니까',
        description:
          '회피율을 90%로 끌어올리며 화성 스타쉽 궤도 레이저 5연타 폭격',
        cooldownSec: 6.9,
        damageMultiplier: 4.2,
        vfx: 'ASTRAL_MISSILES',
        effectType: 'EVASION_MISSILES',
      },
      statBias: {
        atkMult: 1.08,
        aspdMult: 1.12,
        biasLabel: '궤도 기동 · 공격+8% · 공속+12%',
      },
    },
    ANTI: {
      skill: {
        name: 'DOGE 황금 전기톱! 예산·버프 90% 해고',
        description:
          '황금 전기톱 난동으로 적 전체의 강화 버프를 즉시 해제하고 아군 방어막 전개',
        cooldownSec: 7.1,
        damageMultiplier: 4.7,
        vfx: 'SHAVED_BERSERK',
        effectType: 'AOE_DISPEL_DEF_BUFF',
      },
      statBias: {
        role: 'MELEE',
        attackRange: 76,
        atkMult: 1.22,
        hpMult: 1.12,
        biasLabel: '근딜 전환 · 공격+22% · 체력+12%',
      },
    },
  },

  lee_jy: {
    PRO: {
      skill: {
        name: '초격차 웨이퍼 광휘 · 전군 회복·배당',
        description:
          '황금 반도체 웨이퍼 광휘로 적 광역 타격 + 아군 전원 체력 회복 및 세비 대폭 증폭',
        cooldownSec: 7.4,
        damageMultiplier: 3.6,
        vfx: 'FUND_SUPPLY',
        effectType: 'TEAM_HEAL_GOLD',
      },
      statBias: {
        hpMult: 1.16,
        defMult: 1.14,
        biasLabel: '초격차 보급 · 체력+16% · 방어+14%',
      },
    },
    ANTI: {
      skill: {
        name: '쉿! 어묵 꼬치 떡상 슈퍼챗 융단폭격',
        description:
          '빨간 패딩 어묵 랠리! 적 방어력을 깎으며 황금 배당 슈퍼챗을 융단폭격',
        cooldownSec: 6.8,
        damageMultiplier: 4.5,
        vfx: 'SUPERCHAT_RAIN',
        effectType: 'AOE_DOT_BARRAGE',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 186,
        atkMult: 1.24,
        aspdMult: 1.12,
        biasLabel: '원딜 전환 · 공격+24% · 공속+12%',
      },
    },
  },

  kim_sg: {
    PRO: {
      skill: {
        name: '야신 데이터 수비 시프트 · 절대 철벽',
        description:
          '완벽한 데이터 수비 시프트로 상태이상을 정화하고 6초 피해감소·도발·자가 치유',
        cooldownSec: 7.6,
        damageMultiplier: 3.7,
        vfx: 'BULLETPROOF_DOME',
        effectType: 'SELF_DMG_REDUCE_TAUNT',
      },
      statBias: {
        hpMult: 1.18,
        defMult: 1.22,
        biasLabel: '야신 철벽 · 체력+18% · 방어+22%',
      },
    },
    ANTI: {
      skill: {
        name: '야간 지옥 펑고 1,000구 불꽃 운석우',
        description:
          '불꽃 펑고 야구공 폭풍으로 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 특훈 각성',
        cooldownSec: 7.2,
        damageMultiplier: 4.8,
        vfx: 'OVERTIME_METEOR',
        effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
      },
      statBias: {
        role: 'MELEE',
        attackRange: 74,
        atkMult: 1.26,
        aspdMult: 1.14,
        defMult: 0.9,
        biasLabel: '근딜 전환 · 공격+26% · 공속+14% · 방어-10%',
      },
    },
  },

  shuka_world: {
    PRO: {
      skill: {
        name: '강세장 개막 · 펀더멘털 치명 버프',
        description:
          '거시경제 상승 차트를 전개해 아군 전원 치명타 확률과 치명타 피해를 대폭 증폭',
        cooldownSec: 7.4,
        damageMultiplier: 2.9,
        vfx: 'BIG_TENT_BUFF',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.1,
        biasLabel: '강세장 버퍼 · 체력+12% · 방어+10%',
      },
    },
    ANTI: {
      skill: {
        name: '서킷브레이커 발동! 적 체력 떡락 관통 빔',
        description:
          '인간 지표 역배팅! 시뻘건 떡락 차트 레이저로 적 전체를 관통해 극딜 + 출혈 폭발',
        cooldownSec: 6.8,
        damageMultiplier: 4.1,
        vfx: 'HEARING_LASER',
        effectType: 'PIERCE_LASER_BLEED',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 186,
        atkMult: 1.22,
        aspdMult: 1.1,
        biasLabel: '원딜 전환 · 공격+22% · 공속+10%',
      },
    },
  },

  moon_sh: {
    PRO: {
      skill: {
        name: '별표 세 개 밑줄! 칠판 숙면 & 쿨타임 단축',
        description:
          '분필 판서 마법으로 적 전체를 3.2초 숙면시키고 아군 스킬 쿨타임을 대폭 단축',
        cooldownSec: 7.8,
        damageMultiplier: 2.8,
        vfx: 'SLEEP_FILIBUSTER',
        effectType: 'AOE_SLEEP_CDR',
      },
      statBias: {
        hpMult: 1.12,
        defMult: 1.12,
        biasLabel: '문쌤 쿨감 · 체력+12% · 방어+12%',
      },
    },
    ANTI: {
      skill: {
        name: '극사실주의 킹받는 마이크 · 보스 4초 침묵',
        description:
          '천연덕스러운 페이크다큐 질문 폭격으로 적 전체에 광역 타격 + 4초 침묵 부여',
        cooldownSec: 7.0,
        damageMultiplier: 3.7,
        vfx: 'BRIEFING_WAVE',
        effectType: 'AOE_SILENCE',
      },
      statBias: {
        role: 'RANGED',
        attackRange: 180,
        atkMult: 1.18,
        aspdMult: 1.12,
        biasLabel: '원딜 전환 · 공격+18% · 공속+12%',
      },
    },
  },

  jeon_hg: {
    PRO: {
      skill: {
        name: '2.0 올인원 한국사 연표 운석우 · 침묵',
        description:
          '압축 한국사 연표 운석을 퍼부어 적 전체 극딜 + 4초 침묵 부여',
        cooldownSec: 7.2,
        damageMultiplier: 3.6,
        vfx: 'HANGUL_METEOR',
        effectType: 'AOE_SILENCE',
      },
      statBias: {
        atkMult: 1.08,
        hpMult: 1.08,
        biasLabel: '올인원 균형 · 공격+8% · 체력+8%',
      },
    },
    ANTI: {
      skill: {
        name: '정신 차리라고!! 핵직구 사자후 기절·치명 각성',
        description:
          '고막을 뚫는 핵직구 잔소리 충격파로 적 전체를 2.2초 기절시키고 아군 치명타 피해 증폭',
        cooldownSec: 6.7,
        damageMultiplier: 4.2,
        vfx: 'GOAT_SHOCKWAVE',
        effectType: 'AOE_STUN_CRIT_BUFF',
      },
      statBias: {
        atkMult: 1.2,
        aspdMult: 1.12,
        defMult: 0.9,
        biasLabel: '핵직구 폭격 · 공격+20% · 공속+12% · 방어-10%',
      },
    },
  },
};

export interface ResolvedHeroCombatForm {
  role: Role;
  attackRange: number;
  attackSpeed: number;
  baseAtk: number;
  baseHp: number;
  baseDef: number;
  skill: CharacterSkill;
  statBiasLabel: string | null;
  roleChanged: boolean;
}

/**
 * Resolves a hero's ACTUAL combat stats, role, attack range, and signature skill
 * for the selected PRO / ANTI form. Heroes without dualForm fall back to base definition.
 */
export function resolveHeroCombatForm(
  def: CharacterDef,
  variant: HeroVariant
): ResolvedHeroCombatForm {
  const pair = DUAL_FORM_COMBAT[def.id];
  if (!pair) {
    return {
      role: def.role,
      attackRange: def.attackRange,
      attackSpeed: def.attackSpeed,
      baseAtk: def.baseAtk,
      baseHp: def.baseHp,
      baseDef: def.baseDef,
      skill: def.skill,
      statBiasLabel: null,
      roleChanged: false,
    };
  }

  const chosen = variant === 'PRO' ? pair.PRO : pair.ANTI;
  const b = chosen.statBias;
  const role = b.role ?? def.role;

  return {
    role,
    attackRange: b.attackRange ?? def.attackRange,
    attackSpeed: Number((def.attackSpeed * (b.aspdMult ?? 1)).toFixed(2)),
    baseAtk: Math.max(1, Math.round(def.baseAtk * (b.atkMult ?? 1))),
    baseHp: Math.max(1, Math.round(def.baseHp * (b.hpMult ?? 1))),
    baseDef: Math.max(1, Math.round(def.baseDef * (b.defMult ?? 1))),
    skill: chosen.skill,
    statBiasLabel: b.biasLabel,
    roleChanged: role !== def.role,
  };
}
