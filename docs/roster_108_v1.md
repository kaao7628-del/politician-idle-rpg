# 정치인 키우기 v1.0 — 「여의도 108성호(星宿)」 메가 로스터 명세서 (`44인 → 108인`)

> **작성:** `roster108-designer` (Gemini 4 Carbon High) — 브리프 `#37` 100% 반영본
> **문서 경로:** `d:\박기범\politician-idle-rpg\docs\roster_108_v1.md`
> **원칙:**
> 1. **100% 무수정 엔진 호환 (`Zero New VFX Code`):** `src/types/game.ts` 및 `src/game/scenes/BattleScene.ts`에 이미 구현된 19종 `SkillVfxType`, 20종 `effectType`, `SdVisualSpec` 유니온 값만 사용하여 전투 엔진 코드 수정 **0줄**로 즉시 구동된다.
> 2. **기계적 정치 중립 & 범국민 밈 대통합:** 주 진영 기준 **보수 `27명` : 진보 `27명` 정확히 1:1 동수**, 제3지대 `38명` (연예·인방·축구·일상 밈 총집결), 역사/전설 `16명` = **총 `108명`**.
> 3. **명랑·유쾌 SFW 블랙코미디:** 혐오·비하·선 넘는 인신공격 ZERO. 한국 인터넷을 뒤흔든 전설적 기자회견·청문회·축구협회·방송·알고리즘 밈과 여의도 생태계 조연들의 애정 어린 풍자만 담았다.
> 4. **단일 스프라이트 즉시 호환:** 신규 64인은 `dualForm` 없이 `/assets/heroes/<id>.png` 단일 에셋(64장)으로 즉시 로드되며(미생성 시에도 `sdRenderer.ts` SVG 폴백 정상 작동), 주요 정치·역사·축협 인물들은 `dialogues.json`에 `proLines`/`antiLines`/`proUltLine`/`antiUltLine`까지 완비해 ✨지지 / 🌶️풍자 토글 시 대사가 실시간 전환된다. 승격 2인(`park_jh`, `roh_mh`)은 기존 `_pro.png`/`_anti.png` 듀얼폼을 100% 그대로 유지한다.

---

## 0. `44인 → 108인` 메가 확장 밸런스 매트릭스

### 0.1 등급별 분포 (`4 + 16 + 23 + 22 + 19 + 24 = 108인`)

| 등급 (`Rarity`) | 기존(44인) | 승격 이동 | 신규 추가(+64) | **최종 합계(108인)** | 핵심 라인업 요약 |
|---|---:|---:|---:|---:|---|
| **초월 특전 (`TRANSCENDENT`)** | 1 | **+2** (`park_jh`, `roh_mh`) | **+1** | **4** | `sejong`(세종대왕), **`park_jh`(박정희·승격)**, **`roh_mh`(노무현·승격)**, **`yi_ss`(이순신·신규)** |
| **신화 (`MYTHIC`)** | 9 | **-2** (`park_jh`, `roh_mh`) | **+9** | **16** | 기존 7(`이재명·윤석열·문재인·이명박·박근혜·김대중·김영삼`) + **`han_dh`(한동훈), `lee_js`(이준석), `cho_gk`(조국), `yoo_sm`(유시민), `kim_gu`(김구), `gwanggaeto`(광개토대왕), `chun_dh`(전두환), `syngman_rhee`(이승만), `min_hj`(민희진)** |
| **레전드 (`LEGEND`)** | 9 | 0 | **+14** | **23** | 기존 9 + **축협 3인방(`홍명보·클린스만·정몽규`)**, **메가 밈(`과즙세연·럭키비키·오은영·백종원·대상혁`)**, **여의도 중진(`추미애·오세훈·나경원·유승민·정청래·박지원`)** |
| **에픽 (`EPIC`)** | 9 | 0 | **+13** | **22** | 기존 9 + **예능·인방 밈(`이영지·주현영·쯔양·한강고양이·마라탕소녀·풍자·침착맨·김계란·랄로`)**, **정계 거물(`이낙연·원희룡·김종필·노태우`)** |
| **레어 (`RARE`)** | 7 | 0 | **+12** | **19** | 기존 7 + **`미미미누`**, 유세 트로트가수·율동알바·막내검사·5급보좌관·카메라감독·여론평론가·코인개미·대치맘·헬창·폭주라이더·벚꽃커플 |
| **노말 (`NORMAL`)** | 9 | 0 | **+15** | **24** | 기존 9 + 야간편돌이·리딩방강사·매점사장님·국회길고양이·도서관사서·영수증파쇄기·안내데스크·청문회방청객·1인시위맨·현수막철거반·20년차통장님·9호선출근러·러닝크루·공보물알바·주차장경광봉 |
| **총계** | **44** | **±0** | **+64** | **108** | 신규 단일 일러스트 PNG 64장 추가 시 `62 + 64 = 126` 히어로 PNG 완비 |

### 0.2 진영 & 역할 황금비 검증

- **주 진영 분포 (`27 : 27 : 38 : 16 = 108` — 보수·진보 소수점 없는 완전 동수!):**
  - **보수 (`CONSERVATIVE`):** 기존 `12` + 신규 `15` = **`27명`** *(+ 역사/제3지대 서브 보수: 기존 5 + 신규 5 = 10명 추가 기여)*
  - **진보 (`PROGRESSIVE`):** 기존 `12` + 신규 `15` = **`27명`** *(+ 역사/제3지대 서브 진보: 기존 4명 추가 기여)*
  - **제3지대 (`THIRD_PARTY`):** 기존 `12` + 신규 `26` = **`38명`** *(연예·크리에이터·축협·여의도 무소속 시민군 대거 포진)*
  - **역사/전설 (`HISTORICAL`):** 기존 `8` + 신규 `8` (`yi_ss`, `kim_gu`, `gwanggaeto`, `chun_dh`, `syngman_rhee`, `faker_goat`, `kim_jp`, `roh_tw`) = **`16명`**
- **역할군 분포 (`21 : 26 : 29 : 32 = 108`):**
  - **탱커 (`TANK`):** 기존 `8` + 신규 `13` = **`21명`**
  - **근딜 (`MELEE`):** 기존 `11` + 신규 `15` = **`26명`**
  - **원딜 (`RANGED`):** 기존 `13` + 신규 `16` = **`29명`**
  - **서폿 (`SUPPORT`):** 기존 `12` + 신규 `20` = **`32명`**

---

## 1. 초월(`TRANSCENDENT`) 승격 패치 — `park_jh` & `roh_mh`

> `src/data/characters.ts`에서 기존 `MYTHIC` 섹션 상단에 위치한 **`park_jh`(박정희)** 와 **`roh_mh`(노무현)** 두 항목을 `sejong`(세종대왕) 바로 아래 **`TRANSCENDENT` 섹션으로 이동**하며 아래 객체로 교체한다. 기존 세이브 데이터(`id`), `isPresident: true`, `dualForm` PNG 경로(`/assets/heroes/park_jh_pro.png` 등)는 **100% 하위호환 유지**되며, 스탯과 스킬 계수만 `sejong` 급(`powerMult: 9.2`)으로 격상된다!

```ts
  {
    id: 'park_jh',
    name: '박정희',
    title: '초월 · 한강의 기적 불도저',
    rarity: 'TRANSCENDENT',
    role: 'MELEE',
    faction: 'HISTORICAL',
    subFaction: 'CONSERVATIVE',
    isPresident: true,
    baseAtk: 410,
    baseHp: 3150,
    baseDef: 145,
    attackRange: 66,
    attackSpeed: 1.28,
    moveSpeed: 116,
    skill: {
      name: '새마을 초월 불도저 총돌격',
      description: '초월 황금 불도저가 전장을 짓밟아 적 전체 방어력을 분쇄하고 아군 전원 공격력·공속 60% 폭증',
      cooldownSec: 7.8,
      damageMultiplier: 5.0,
      vfx: 'BULLDOZER',
      effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
    },
    dualForm: {
      proLabel: '한강의 기적 지휘관',
      antiLabel: '선글라스 미니불도저',
      proTitle: '초월 · 경제개발 야전사령관',
      antiTitle: '초월 · 임자 밀어붙여 불도저',
      proAsset: '/assets/heroes/park_jh_pro.png',
      antiAsset: '/assets/heroes/park_jh_anti.png',
      proUltName: '한강의 기적 초월 총돌격',
      antiUltName: '새마을 황금 불도저 폭주',
    },
    visual: {
      skinTone: '#f1c29b',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#1e293b',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#4d5d3b',
      tieColor: '#1e293b',
      accessory: 'SUNGLASSES',
      weapon: 'BATON',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.park_jh,
  },
  {
    id: 'roh_mh',
    name: '노무현',
    title: '초월 · 사람 사는 세상 사자후',
    rarity: 'TRANSCENDENT',
    role: 'RANGED',
    faction: 'HISTORICAL',
    subFaction: 'PROGRESSIVE',
    isPresident: true,
    baseAtk: 425,
    baseHp: 2250,
    baseDef: 98,
    attackRange: 185,
    attackSpeed: 1.26,
    moveSpeed: 112,
    skill: {
      name: '야 기분 좋다! 초월 사자후',
      description: '여의도를 뒤흔드는 초월 통기타 음파로 적 전체를 기절시키고 아군 전원 치명타 피해량 대폭 상승',
      cooldownSec: 7.5,
      damageMultiplier: 5.1,
      vfx: 'GUITAR_WAVE',
      effectType: 'AOE_STUN_CRIT_BUFF',
    },
    dualForm: {
      proLabel: '바보 대통령 · 통기타',
      antiLabel: '코알라 후드 · 사자후',
      proTitle: '초월 · 사람 사는 세상 통기타',
      antiTitle: '초월 · 매운맛 코알라 사자후',
      proAsset: '/assets/heroes/roh_mh_pro.png',
      antiAsset: '/assets/heroes/roh_mh_anti.png',
      proUltName: '사람 사는 세상 초월 대합창',
      antiUltName: '야 기분 좋다! 초월 코알라 사자후',
    },
    visual: {
      skinTone: '#f7cfa8',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#64748b',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'GUITAR',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.roh_mh,
  },
```

---

## 2. 신규 영웅 64인 `CharacterDef` 코드 (`src/data/characters.ts` 삽입용)

> 아래 64개 엔트리는 등급별 섹션(`TRANSCENDENT +1`, `MYTHIC +9`, `LEGEND +14`, `EPIC +13`, `RARE +12`, `NORMAL +15`)에 그대로 붙여넣을 수 있는 **100% 타입 검증 완료 TypeScript 코드**다.

### 2.1 초월 특전 (`TRANSCENDENT` 신규 +1 — 번호 1) & 신화 (`MYTHIC` 신규 +9 — 번호 2~10)

```ts
  // ==================== [신규 108성호] 초월 특전 (TRANSCENDENT +1 -> 총 4인) ====================
  {
    id: 'yi_ss',
    name: '이순신',
    title: '충무공 · 명량 거북선 철벽',
    rarity: 'TRANSCENDENT',
    role: 'TANK',
    faction: 'HISTORICAL',
    baseAtk: 365,
    baseHp: 3850,
    baseDef: 175,
    attackRange: 64,
    attackSpeed: 1.15,
    moveSpeed: 106,
    skill: {
      name: '필사즉생 학익진 거북선',
      description: '12척의 거북선 철갑 방벽을 전개해 상태이상을 정화하고 6초간 피해 대폭 감소·도발·자가 치유 및 전방 포격',
      cooldownSec: 7.6,
      damageMultiplier: 4.6,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f2c6a0',
      hairStyle: 'CROWN_IKSEONGWAN',
      hairColor: '#0f172a',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#7f1d1d',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#fde047',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.yi_ss,
  },

  // ==================== [신규 108성호] 신화 (MYTHIC +9 -> 총 16인) ====================
  {
    id: 'han_dh',
    name: '한동훈',
    title: '제로콜라 · 반문 논리 저격수',
    rarity: 'MYTHIC',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    baseAtk: 332,
    baseHp: 1980,
    baseDef: 90,
    attackRange: 192,
    attackSpeed: 1.28,
    moveSpeed: 112,
    skill: {
      name: '제가 뭐 틀린 말 했습니까?',
      description: '얼음 가득 제로콜라 한 모금 후 0.1초 반문 레이저로 전장을 일직선 관통 타격',
      cooldownSec: 7.2,
      damageMultiplier: 4.1,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#fae0c8',
      hairStyle: 'GLASSES_PART',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#dc2626',
      accessory: 'GLASSES',
      weapon: 'MIC',
      auraColor: '#fb7185',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.han_dh,
  },
  {
    id: 'lee_js',
    name: '이준석',
    title: '따릉이 대표 · 양두구육 포격수',
    rarity: 'MYTHIC',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    subFaction: 'CONSERVATIVE',
    baseAtk: 328,
    baseHp: 1940,
    baseDef: 88,
    attackRange: 190,
    attackSpeed: 1.3,
    moveSpeed: 120,
    skill: {
      name: '양두구육 키보드 팩폭 폭우',
      description: '따릉이 드리프트와 함께 오렌지빛 팩폭 게시글·슈퍼챗 탄막을 전장 전체에 융단폭격',
      cooldownSec: 7.0,
      damageMultiplier: 4.1,
      vfx: 'SUPERCHAT_RAIN',
      effectType: 'AOE_DOT_BARRAGE',
    },
    visual: {
      skinTone: '#f8d8bc',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1f2937',
      tieColor: '#f97316',
      accessory: 'NONE',
      weapon: 'NOTEBOOK',
      auraColor: '#fb923c',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.lee_js,
  },
  {
    id: 'cho_gk',
    name: '조국',
    title: '3년은 너무 길다 · 쇄빙선 지휘관',
    rarity: 'MYTHIC',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 264,
    baseHp: 2290,
    baseDef: 102,
    attackRange: 175,
    attackSpeed: 1.12,
    moveSpeed: 104,
    skill: {
      name: '3년은 너무 깁니다 · 법전 낭독',
      description: '단호한 법학 특강과 쇄빙선 고동으로 적 전체를 숙면에 빠뜨리고 아군 스킬 쿨타임 대폭 단축',
      cooldownSec: 8.2,
      damageMultiplier: 3.2,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    visual: {
      skinTone: '#f9dcc2',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#0284c7',
      accessory: 'GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.cho_gk,
  },
  {
    id: 'yoo_sm',
    name: '유시민',
    title: '항소이유서 · 100분토론 논객왕',
    rarity: 'MYTHIC',
    role: 'RANGED',
    faction: 'PROGRESSIVE',
    baseAtk: 326,
    baseHp: 1960,
    baseDef: 90,
    attackRange: 188,
    attackSpeed: 1.24,
    moveSpeed: 106,
    skill: {
      name: '100분 토론 논리 해체 광선',
      description: '어용 지식인의 날카로운 팩트 인용 레이저로 전장을 관통해 적 전체에 치명적 출혈 타격',
      cooldownSec: 7.4,
      damageMultiplier: 4.0,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#f5d0b0',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#94a3b8',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#f8fafc',
      tieColor: '#2563eb',
      accessory: 'GLASSES',
      weapon: 'BRUSH',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.yoo_sm,
  },
  {
    id: 'kim_gu',
    name: '김구',
    title: '백범 · 문화강국의 대부',
    rarity: 'MYTHIC',
    role: 'SUPPORT',
    faction: 'HISTORICAL',
    baseAtk: 262,
    baseHp: 2360,
    baseDef: 106,
    attackRange: 170,
    attackSpeed: 1.08,
    moveSpeed: 98,
    skill: {
      name: '높은 문화의 힘 · 백범 광선',
      description: '문화강국의 찬란한 서광으로 아군 전체 체력을 대폭 회복하고 두꺼운 독립 보호막 부여',
      cooldownSec: 8.6,
      damageMultiplier: 2.9,
      vfx: 'SUNSHINE_BEAM',
      effectType: 'TEAM_HEAL_SHIELD',
    },
    visual: {
      skinTone: '#f3caa5',
      hairStyle: 'NEAT_ELDER',
      hairColor: '#cbd5e1',
      outfitType: 'HANBOK_ROYAL',
      outfitColor: '#1e293b',
      tieColor: '#f8fafc',
      accessory: 'ROUND_GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#fde047',
      facialHair: 'MUSTACHE',
    },
    defaultDialogues: packChars.kim_gu,
  },
  {
    id: 'gwanggaeto',
    name: '광개토대왕',
    title: '영락대왕 · 만주벌판 정복군주',
    rarity: 'MYTHIC',
    role: 'MELEE',
    faction: 'HISTORICAL',
    baseAtk: 342,
    baseHp: 2380,
    baseDef: 114,
    attackRange: 68,
    attackSpeed: 1.25,
    moveSpeed: 118,
    skill: {
      name: '개마무사 만주벌판 대돌격',
      description: '고구려 중장기병 전차가 전장을 짓밟아 적 방어력을 분쇄하고 아군 전원 공격력·공속 60% 폭증',
      cooldownSec: 8.0,
      damageMultiplier: 4.2,
      vfx: 'BULLDOZER',
      effectType: 'TEAM_ATK_ASPD_DEF_SHRED',
    },
    visual: {
      skinTone: '#efb98e',
      hairStyle: 'CROWN_IKSEONGWAN',
      hairColor: '#0f172a',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#991b1b',
      tieColor: '#f59e0b',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#f59e0b',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.gwanggaeto,
  },
  {
    id: 'chun_dh',
    name: '전두환',
    title: '전 재산 29만원 · 골목성명 방패',
    rarity: 'MYTHIC',
    role: 'TANK',
    faction: 'HISTORICAL',
    subFaction: 'CONSERVATIVE',
    isPresident: true,
    baseAtk: 268,
    baseHp: 2920,
    baseDef: 136,
    attackRange: 60,
    attackSpeed: 1.06,
    moveSpeed: 102,
    skill: {
      name: '통장 잔고 29만원! 골목 무적막',
      description: '연희동 골목성명과 눈부신 정수리 반사광으로 디버프를 즉시 지우고 4초간 추징 면역 완전 무적',
      cooldownSec: 8.2,
      damageMultiplier: 3.2,
      vfx: 'AMNESIA_SHIELD',
      effectType: 'CLEANSE_INVINCIBLE',
    },
    visual: {
      skinTone: '#f4c7a1',
      hairStyle: 'SHAVED_SHINY',
      hairColor: '#f4c7a1',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'BRIEFCASE',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.chun_dh,
  },
  {
    id: 'syngman_rhee',
    name: '이승만',
    title: '건국 외교박사 · 뭉치면 살고',
    rarity: 'MYTHIC',
    role: 'SUPPORT',
    faction: 'HISTORICAL',
    subFaction: 'CONSERVATIVE',
    isPresident: true,
    baseAtk: 258,
    baseHp: 2280,
    baseDef: 102,
    attackRange: 170,
    attackSpeed: 1.06,
    moveSpeed: 96,
    skill: {
      name: '뭉치면 살고! 건국 라디오 담화',
      description: '프린스턴 외교술과 단결 라디오 방송으로 아군 전원 공격력을 대폭 끌어올리고 체력 회복',
      cooldownSec: 8.4,
      damageMultiplier: 3.0,
      vfx: 'BIG_TENT_BUFF',
      effectType: 'FACTION_DIVERSITY_BUFF',
    },
    visual: {
      skinTone: '#f1c7a4',
      hairStyle: 'BUSH_BROW',
      hairColor: '#f1f5f9',
      outfitType: 'HANBOK_ROYAL',
      outfitColor: '#334155',
      tieColor: '#cbd5e1',
      accessory: 'NONE',
      weapon: 'CANE',
      auraColor: '#eab308',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.syngman_rhee,
  },
  {
    id: 'min_hj',
    name: '민희진',
    title: '파란 볼캡 · 맞다이 기자회견 여제',
    rarity: 'MYTHIC',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 340,
    baseHp: 2220,
    baseDef: 104,
    attackRange: 64,
    attackSpeed: 1.3,
    moveSpeed: 122,
    skill: {
      name: '맞다이로 들어와! 기자회견 폭주',
      description: '파란 캡모자를 고쳐 쓰며 체력 20%를 불태워 8초간 공격력 300%·공속 2배 무대본 사이다 폭주',
      cooldownSec: 7.6,
      damageMultiplier: 4.2,
      vfx: 'SHAVED_BERSERK',
      effectType: 'HP_COST_BERSERK',
    },
    visual: {
      skinTone: '#fce2c9',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#0f172a',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#16a34a',
      tieColor: '#1d4ed8',
      accessory: 'HEADBAND_WHITE',
      weapon: 'MIC',
      auraColor: '#22c55e',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.min_hj,
  },
```

### 2.2 레전드 (`LEGEND` 신규 +14 — 번호 11~24 -> 총 23인)

```ts
  // ==================== [신규 108성호] 레전드 (LEGEND +14 -> 총 23인) ====================
  {
    id: 'hong_mb',
    name: '홍명보 감독',
    title: '빵집 면접 프리패스 · 의리축구장',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 205,
    baseHp: 1820,
    baseDef: 90,
    attackRange: 170,
    attackSpeed: 1.12,
    moveSpeed: 106,
    skill: {
      name: '동네 빵집 PPT · 나를 버렸다',
      description: '베이커리 특별 브리핑 파동으로 아군 전원 공격력을 상승시키고 의리 회복 부여',
      cooldownSec: 7.8,
      damageMultiplier: 2.7,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#edb98e',
      hairStyle: 'SHARP_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'NOTEBOOK',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.hong_mb,
  },
  {
    id: 'klinsmann',
    name: '클린스만 감독',
    title: '캘리포니아 재택근무 · 해맑은 미소',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 244,
    baseHp: 1550,
    baseDef: 74,
    attackRange: 192,
    attackSpeed: 1.22,
    moveSpeed: 116,
    skill: {
      name: '캘리포니아 줌(Zoom) 재택 미사일',
      description: '미국 자택 재택근무로 회피율을 90%로 끌어올리며 해맑은 미소 별빛 유도탄 5발 발사',
      cooldownSec: 7.4,
      damageMultiplier: 3.5,
      vfx: 'ASTRAL_MISSILES',
      effectType: 'EVASION_MISSILES',
    },
    visual: {
      skinTone: '#fcd9bd',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#facc15',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#1e3a8a',
      tieColor: '#38bdf8',
      accessory: 'HEADSET',
      weapon: 'NOTEBOOK',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.klinsmann,
  },
  {
    id: 'chung_mg',
    name: '정몽규 회장',
    title: '4선 연임 철옹성 · 축구의 시대',
    rarity: 'LEGEND',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 178,
    baseHp: 2660,
    baseDef: 126,
    attackRange: 58,
    attackSpeed: 0.98,
    moveSpeed: 94,
    skill: {
      name: '축구의 시대 자서전 방탄막',
      description: '청문회 포화를 자서전 방패로 튕겨내며 6초간 피해 감소·어그로 도발 및 체력 회복',
      cooldownSec: 8.4,
      damageMultiplier: 2.5,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f3caa6',
      hairStyle: 'GLASSES_PART',
      hairColor: '#334155',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#b91c1c',
      accessory: 'GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#f59e0b',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.chung_mg,
  },
  {
    id: 'gwajeup_sy',
    name: '과즙세연',
    title: '베벌리힐스 횡단보도 · 제로투 여신',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 216,
    baseHp: 1740,
    baseDef: 84,
    attackRange: 178,
    attackSpeed: 1.22,
    moveSpeed: 114,
    skill: {
      name: '베벌리힐스 횡단보도 스포트라이트',
      description: '글로벌 릴스 알고리즘과 별풍선 보급으로 아군 전원 체력 회복·공격력 상승 및 세비 보너스',
      cooldownSec: 7.5,
      damageMultiplier: 2.8,
      vfx: 'FUND_SUPPLY',
      effectType: 'TEAM_HEAL_GOLD',
    },
    visual: {
      skinTone: '#fff0e5',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#f8fafc',
      tieColor: '#38bdf8',
      accessory: 'PEARL_NECKLACE',
      weapon: 'MIC',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.gwajeup_sy,
  },
  {
    id: 'lucky_vicky',
    name: '럭키비키 원영적 사고',
    title: '초긍정 여신 · 완전 럭키비키잖아',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 212,
    baseHp: 1800,
    baseDef: 88,
    attackRange: 180,
    attackSpeed: 1.2,
    moveSpeed: 112,
    skill: {
      name: '완전 럭키비키잖아! 네잎클로버 빔',
      description: '보스 패턴조차 행운으로 바꾸는 초긍정 광선으로 아군 전원 대폭 치유 및 보호막 생성',
      cooldownSec: 8.0,
      damageMultiplier: 2.8,
      vfx: 'SUNSHINE_BEAM',
      effectType: 'TEAM_HEAL_SHIELD',
    },
    visual: {
      skinTone: '#fff1e6',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#292524',
      outfitType: 'SUIT',
      outfitColor: '#fef3c7',
      tieColor: '#22c55e',
      accessory: 'PEARL_NECKLACE',
      weapon: 'MIC',
      auraColor: '#4ade80',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.lucky_vicky,
  },
  {
    id: 'oh_ey',
    name: '오은영 박사',
    title: '사자머리 멘토 · 여의도 금쪽이 처방',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 204,
    baseHp: 1860,
    baseDef: 92,
    attackRange: 172,
    attackSpeed: 1.1,
    moveSpeed: 100,
    skill: {
      name: '잠깐만요 스톱! 금쪽이 생각할 의자',
      description: '따뜻하지만 단호한 솔루션 상담으로 적 전체를 깊은 반성 숙면에 빠뜨리고 아군 쿨타임 단축',
      cooldownSec: 8.2,
      damageMultiplier: 2.6,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    visual: {
      skinTone: '#fce2c8',
      hairStyle: 'UPDO_BUN',
      hairColor: '#1c1917',
      outfitType: 'SUIT',
      outfitColor: '#f8fafc',
      tieColor: '#f59e0b',
      accessory: 'PEARL_NECKLACE',
      weapon: 'NOTEBOOK',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.oh_ey,
  },
  {
    id: 'choo_ma',
    name: '추미애',
    title: '추다르크 · 소설 쓰시네 여장군',
    rarity: 'LEGEND',
    role: 'MELEE',
    faction: 'PROGRESSIVE',
    baseAtk: 250,
    baseHp: 1810,
    baseDef: 88,
    attackRange: 64,
    attackSpeed: 1.22,
    moveSpeed: 116,
    skill: {
      name: '소설 쓰시네! 추다르크 대철퇴',
      description: '매서운 일갈과 함께 법무 의사봉을 내리찍어 전방 적 다수에 극딜 및 기절 부여',
      cooldownSec: 7.4,
      damageMultiplier: 3.5,
      vfx: 'GAVEL_SMASH',
      effectType: 'AOE_DISPEL_DEF_BUFF',
    },
    visual: {
      skinTone: '#f9d8bc',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1d4ed8',
      tieColor: '#60a5fa',
      accessory: 'NONE',
      weapon: 'GAVEL',
      auraColor: '#3b82f6',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.choo_ma,
  },
  {
    id: 'oh_sh',
    name: '오세훈',
    title: '눈물의 무상급식 · 한강버스 시장',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    baseAtk: 244,
    baseHp: 1580,
    baseDef: 78,
    attackRange: 188,
    attackSpeed: 1.22,
    moveSpeed: 112,
    skill: {
      name: '디자인 서울 한강 분수 레이저',
      description: '세빛섬과 한강 리버버스의 고압 분수 레이저로 전장을 관통해 적 전체 광역 타격',
      cooldownSec: 7.2,
      damageMultiplier: 3.5,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#f7d5b6',
      hairStyle: 'SHARP_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#ef4444',
      accessory: 'NONE',
      weapon: 'BRIEFCASE',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.oh_sh,
  },
  {
    id: 'na_kw',
    name: '나경원',
    title: '본회의장 빠루 여전사 · 주어 없음',
    rarity: 'LEGEND',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 252,
    baseHp: 1790,
    baseDef: 86,
    attackRange: 64,
    attackSpeed: 1.24,
    moveSpeed: 118,
    skill: {
      name: '패스트트랙 전설의 빠루 3연타',
      description: '붉은 강철 빠루를 번쩍 치켜들고 전방 적들을 3연속 내려찍어 광역 극딜 및 기절 부여',
      cooldownSec: 7.0,
      damageMultiplier: 3.6,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#fde1c8',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#991b1b',
      tieColor: '#f8fafc',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.na_kw,
  },
  {
    id: 'yoo_sm2',
    name: '유승민',
    title: '증세 없는 복지는 허구 · 경제학 팩폭러',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    subFaction: 'THIRD_PARTY',
    baseAtk: 242,
    baseHp: 1560,
    baseDef: 78,
    attackRange: 186,
    attackSpeed: 1.22,
    moveSpeed: 110,
    skill: {
      name: '증세 없는 복지는 허구다! 예산서 폭격',
      description: '위스콘신 경제학 통계 보고서 5부를 연속 투척해 적 방어력을 완전히 무시하는 팩트 타격',
      cooldownSec: 7.3,
      damageMultiplier: 3.5,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#f5cfa9',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#475569',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#38bdf8',
      accessory: 'NONE',
      weapon: 'WARRANT',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.yoo_sm2,
  },
  {
    id: 'jung_cr',
    name: '정청래',
    title: '법사위 골키퍼 · 10분 퇴장 심판관',
    rarity: 'LEGEND',
    role: 'MELEE',
    faction: 'PROGRESSIVE',
    baseAtk: 254,
    baseHp: 1800,
    baseDef: 88,
    attackRange: 64,
    attackSpeed: 1.26,
    moveSpeed: 118,
    skill: {
      name: '국회법 제145조! 10분 퇴장 의사봉',
      description: '"끼어들지 마세요!" 초광속 의사봉 연타로 전방 적 다수에 강타 및 강제 기절 부여',
      cooldownSec: 6.9,
      damageMultiplier: 3.6,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#f3caa3',
      hairStyle: 'GLASSES_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1e3a8a',
      tieColor: '#2563eb',
      accessory: 'GLASSES',
      weapon: 'GAVEL',
      auraColor: '#3b82f6',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.jung_cr,
  },
  {
    id: 'park_jw',
    name: '박지원',
    title: '여의도 구단주 · 정치 9단 정보왕',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 206,
    baseHp: 1840,
    baseDef: 90,
    attackRange: 172,
    attackSpeed: 1.16,
    moveSpeed: 104,
    skill: {
      name: '정치 9단 여의도 특급 찌라시 살포',
      description: '하루 라디오 5탕 내공의 고급 정보 브리핑으로 아군 전원 공격력 상승 및 체력 회복',
      cooldownSec: 7.8,
      damageMultiplier: 2.7,
      vfx: 'BIG_TENT_BUFF',
      effectType: 'FACTION_DIVERSITY_BUFF',
    },
    visual: {
      skinTone: '#f2c8a2',
      hairStyle: 'NEAT_ELDER',
      hairColor: '#cbd5e1',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#22c55e',
      accessory: 'GLASSES',
      weapon: 'MIC',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.park_jw,
  },
  {
    id: 'baek_jw',
    name: '백종원 대표',
    title: '골목식당 해결사 · 설탕 폭포 장인',
    rarity: 'LEGEND',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 218,
    baseHp: 1850,
    baseDef: 92,
    attackRange: 170,
    attackSpeed: 1.16,
    moveSpeed: 108,
    skill: {
      name: '어유 맛있는디유?! 마법의 설탕 솔루션',
      description: '대형 웍과 마법의 흰 가루 솔루션으로 아군 전원 만복 치유·공격력 증폭 및 장사 매출(세비) 보너스',
      cooldownSec: 7.4,
      damageMultiplier: 2.9,
      vfx: 'FUND_SUPPLY',
      effectType: 'TEAM_HEAL_GOLD',
    },
    visual: {
      skinTone: '#f6cfa8',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1f2937',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#f8fafc',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'BRUSH',
      auraColor: '#facc15',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.baek_jw,
  },
  {
    id: 'faker_goat',
    name: '대상혁',
    title: '불사대마왕 · 모든 길은 나를 통한다',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'HISTORICAL',
    baseAtk: 258,
    baseHp: 1620,
    baseDef: 82,
    attackRange: 195,
    attackSpeed: 1.32,
    moveSpeed: 122,
    skill: {
      name: '모든 길은 나를 통한다 · 불사 무빙',
      description: '전설의 사이드 스텝으로 회피율을 90%로 끌어올리며 5성 월드챔피언 별빛 충격파 5연타 발사',
      cooldownSec: 6.8,
      damageMultiplier: 3.8,
      vfx: 'ASTRAL_MISSILES',
      effectType: 'EVASION_MISSILES',
    },
    visual: {
      skinTone: '#fbe2cb',
      hairStyle: 'GLASSES_PART',
      hairColor: '#0f172a',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#111827',
      tieColor: '#dc2626',
      accessory: 'ROUND_GLASSES',
      weapon: 'SCROLL',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.faker_goat,
  },
```

### 2.3 에픽 (`EPIC` 신규 +13 — 번호 25~37 -> 총 22인)

```ts
  // ==================== [신규 108성호] 에픽 (EPIC +13 -> 총 22인) ====================
  {
    id: 'lee_yj',
    name: '이영지',
    title: '차쥐뿔 괄괄이 · 문화대통령 성량왕',
    rarity: 'EPIC',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 186,
    baseHp: 1490,
    baseDef: 72,
    attackRange: 64,
    attackSpeed: 1.24,
    moveSpeed: 120,
    skill: {
      name: '차쥐뿔 고막 파괴 괄괄이 사자후',
      description: '마이크가 찢어질 듯한 하이텐션 괄괄이 음파로 적 전체를 기절시키고 아군 치명타 피해량 증폭',
      cooldownSec: 7.8,
      damageMultiplier: 2.9,
      vfx: 'GUITAR_WAVE',
      effectType: 'AOE_STUN_CRIT_BUFF',
    },
    visual: {
      skinTone: '#f9d8be',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#111827',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#eab308',
      tieColor: '#0f172a',
      accessory: 'HEADBAND_RED',
      weapon: 'MIC',
      auraColor: '#facc15',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.lee_yj,
  },
  {
    id: 'joo_hy',
    name: '주현영 인턴기자',
    title: '울먹 에어팟 · 핵심 질문 스나이퍼',
    rarity: 'EPIC',
    role: 'RANGED',
    faction: 'PROGRESSIVE',
    baseAtk: 178,
    baseHp: 1260,
    baseDef: 64,
    attackRange: 186,
    attackSpeed: 1.2,
    moveSpeed: 108,
    skill: {
      name: '인턴기자입니다... 당황스런 팩폭 질문!',
      description: '울먹이는 목소리 뒤에 숨긴 예리한 인턴 질문 레이저로 적 전열을 일직선 관통 타격',
      cooldownSec: 7.4,
      damageMultiplier: 2.8,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#fce1c9',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#93c5fd',
      accessory: 'HEADSET',
      weapon: 'NOTEBOOK',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.joo_hy,
  },
  {
    id: 'tzuyang',
    name: '먹방 여신 쯔양',
    title: '소곱창 40인분 · 위장 블랙홀 탱커',
    rarity: 'EPIC',
    role: 'TANK',
    faction: 'THIRD_PARTY',
    baseAtk: 130,
    baseHp: 2140,
    baseDef: 112,
    attackRange: 58,
    attackSpeed: 1.04,
    moveSpeed: 102,
    skill: {
      name: '라면 20봉지 입가심! 무한 소화 재생',
      description: '산더미 먹방으로 해로운 효과를 씹어 삼키며 6초간 피해 대폭 감소 및 체력 대량 회복',
      cooldownSec: 8.0,
      damageMultiplier: 2.1,
      vfx: 'HUNGER_TENT',
      effectType: 'LOW_HP_TANK_HEAL',
    },
    visual: {
      skinTone: '#fde4ce',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#451a03',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#f59e0b',
      tieColor: '#fef3c7',
      accessory: 'NONE',
      weapon: 'WATER_BOTTLE',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.tzuyang,
  },
  {
    id: 'frozen_cat',
    name: '한강 고양이 앵커',
    title: '꽁꽁 얼어붙은 한강 위 · 리듬 저격수',
    rarity: 'EPIC',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 176,
    baseHp: 1270,
    baseDef: 65,
    attackRange: 188,
    attackSpeed: 1.22,
    moveSpeed: 112,
    skill: {
      name: '꽁꽁 얼어붙은 한강 위 냥냥 리믹스',
      description: '중독성 만점 뉴스 리믹스 얼음 발자국 5연타를 투척해 적 방어력을 무시하는 냉기 타격',
      cooldownSec: 7.3,
      damageMultiplier: 2.8,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#fce3cc',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#0f172a',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#0284c7',
      tieColor: '#e0f2fe',
      accessory: 'NONE',
      weapon: 'MIC',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.frozen_cat,
  },
  {
    id: 'maratang_girl',
    name: '마라탕후루 소녀',
    title: '선배 마라탕 사주세요 · 혈당 스파이크',
    rarity: 'EPIC',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 146,
    baseHp: 1480,
    baseDef: 76,
    attackRange: 168,
    attackSpeed: 1.16,
    moveSpeed: 112,
    skill: {
      name: '탕탕 후루후루! 혈당 스파이크 버프',
      description: '매콤달콤 마라탕과 딸기 탕후루 보급으로 아군 전원 공격력 상승 및 체력 회복',
      cooldownSec: 7.6,
      damageMultiplier: 2.2,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#fff0e5',
      hairStyle: 'UPDO_BUN',
      hairColor: '#1e1b4b',
      outfitType: 'SUIT',
      outfitColor: '#dc2626',
      tieColor: '#fef08a',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#fb7185',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.maratang_girl,
  },
  {
    id: 'pungja_mc',
    name: '풍자',
    title: '또간집 찢었다 · 마라맛 입담 전사',
    rarity: 'EPIC',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 184,
    baseHp: 1510,
    baseDef: 74,
    attackRange: 62,
    attackSpeed: 1.2,
    moveSpeed: 114,
    skill: {
      name: '또간집 거짓말 포스터 찢기 강타',
      description: '거침없는 길거리 입담과 포스터 찢기 타격으로 전방 적 다수에 강타 및 기절 부여',
      cooldownSec: 7.6,
      damageMultiplier: 2.9,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#fce2ca',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#292524',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#ef4444',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'MEGAPHONE',
      auraColor: '#f97316',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.pungja_mc,
  },
  {
    id: 'chimchakman',
    name: '침착맨',
    title: '킹받는 삼국지 강사 · 어쩔티비 방패',
    rarity: 'EPIC',
    role: 'TANK',
    faction: 'THIRD_PARTY',
    baseAtk: 128,
    baseHp: 2060,
    baseDef: 108,
    attackRange: 58,
    attackSpeed: 1.0,
    moveSpeed: 98,
    skill: {
      name: '그래서 어쩌라고요~ 킹받는 궤변 방벽',
      description: '느긋한 소파 눕방 궤변으로 모든 디버프를 흘려보내고 4초간 킹받는 완전 무적 진입',
      cooldownSec: 8.2,
      damageMultiplier: 1.9,
      vfx: 'AMNESIA_SHIELD',
      effectType: 'CLEANSE_INVINCIBLE',
    },
    visual: {
      skinTone: '#f5d2b3',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#1f2937',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#334155',
      tieColor: '#22c55e',
      accessory: 'HEADSET',
      weapon: 'BRUSH',
      auraColor: '#4ade80',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.chimchakman,
  },
  {
    id: 'kim_egg',
    name: '김계란',
    title: '가짜사나이 교관 · 빡빡이 3대 600',
    rarity: 'EPIC',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 132,
    baseHp: 2120,
    baseDef: 114,
    attackRange: 58,
    attackSpeed: 1.02,
    moveSpeed: 106,
    skill: {
      name: '너 인성 문제 있어?! UDT 지옥주 철벽',
      description: '강철 광배근 포징으로 상태이상을 떨쳐내고 6초간 피해 대폭 감소·도발 및 프로틴 회복',
      cooldownSec: 8.2,
      damageMultiplier: 2.0,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f3c9a4',
      hairStyle: 'SHAVED_SHINY',
      hairColor: '#f3c9a4',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#1f2937',
      tieColor: '#eab308',
      accessory: 'SUNGLASSES',
      weapon: 'WATER_BOTTLE',
      auraColor: '#eab308',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.kim_egg,
  },
  {
    id: 'lee_ny',
    name: '이낙연',
    title: '엄중 거사 · 깨알 수첩 신중론자',
    rarity: 'EPIC',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    subFaction: 'THIRD_PARTY',
    baseAtk: 142,
    baseHp: 1510,
    baseDef: 78,
    attackRange: 168,
    attackSpeed: 1.06,
    moveSpeed: 98,
    skill: {
      name: '엄중하게 예의주시하겠습니다',
      description: '끝없는 신중 검토와 나긋한 저음 브리핑으로 적 전체에 수면을 부여하고 아군 쿨타임 단축',
      cooldownSec: 8.5,
      damageMultiplier: 2.1,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    visual: {
      skinTone: '#f4cca8',
      hairStyle: 'NEAT_ELDER',
      hairColor: '#64748b',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#0d9488',
      accessory: 'GLASSES',
      weapon: 'NOTEBOOK',
      auraColor: '#2dd4bf',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.lee_ny,
  },
  {
    id: 'won_hr',
    name: '원희룡',
    title: '전국수석 일타강사 · 지시봉 돌격대장',
    rarity: 'EPIC',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 184,
    baseHp: 1460,
    baseDef: 72,
    attackRange: 64,
    attackSpeed: 1.22,
    moveSpeed: 120,
    skill: {
      name: '일타강사 판서 지시봉 배후 급습',
      description: '고속도로 노선도처럼 최단 경로로 가장 약한 적 배후로 파고들어 확정 치명타 일격',
      cooldownSec: 7.2,
      damageMultiplier: 3.0,
      vfx: 'MIGRATORY_BLINK',
      effectType: 'BLINK_GUARANTEED_CRIT',
    },
    visual: {
      skinTone: '#f2c6a0',
      hairStyle: 'SHARP_PART',
      hairColor: '#1e293b',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#dc2626',
      tieColor: '#f8fafc',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.won_hr,
  },
  {
    id: 'kim_jp',
    name: '김종필',
    title: '영원한 2인자 · 춘래불사춘 킹메이커',
    rarity: 'EPIC',
    role: 'SUPPORT',
    faction: 'HISTORICAL',
    subFaction: 'CONSERVATIVE',
    baseAtk: 144,
    baseHp: 1520,
    baseDef: 78,
    attackRange: 166,
    attackSpeed: 1.08,
    moveSpeed: 100,
    skill: {
      name: 'DJP 원조 연정 · 춘래불사춘 빅텐트',
      description: '3김 시대 캐스팅보트 연정 비기로 아군 전원 공격력을 대폭 끌어올리고 체력 회복',
      cooldownSec: 8.2,
      damageMultiplier: 2.2,
      vfx: 'BIG_TENT_BUFF',
      effectType: 'FACTION_DIVERSITY_BUFF',
    },
    visual: {
      skinTone: '#f3cba6',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#94a3b8',
      outfitType: 'SUIT',
      outfitColor: '#14532d',
      tieColor: '#eab308',
      accessory: 'SUNGLASSES',
      weapon: 'CANE',
      auraColor: '#22c55e',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.kim_jp,
  },
  {
    id: 'roh_tw',
    name: '노태우',
    title: '보통사람 · 이 사람 믿어주세요 방패',
    rarity: 'EPIC',
    role: 'TANK',
    faction: 'HISTORICAL',
    subFaction: 'CONSERVATIVE',
    isPresident: true,
    baseAtk: 126,
    baseHp: 2100,
    baseDef: 112,
    attackRange: 58,
    attackSpeed: 0.98,
    moveSpeed: 98,
    skill: {
      name: '나 이 사람 보통사람입니다! 완충 방벽',
      description: '둥글둥글한 보통사람 미소로 디버프를 흘려내고 6초간 피해 대폭 감소·도발 및 체력 회복',
      cooldownSec: 8.4,
      damageMultiplier: 2.0,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f5cfa9',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#475569',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#f59e0b',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.roh_tw,
  },
  {
    id: 'ralo_coin',
    name: '랄로 2400',
    title: '선물 청산의 신 · 눈물의 풀롱 광전사',
    rarity: 'EPIC',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 188,
    baseHp: 1410,
    baseDef: 68,
    attackRange: 62,
    attackSpeed: 1.26,
    moveSpeed: 124,
    skill: {
      name: '교차 100배 풀롱!! 눈물의 청산 폭주',
      description: '계좌 잔고(현재 체력 20%)를 청산시켜 8초간 공격력 300% 및 공격속도 2배 분노의 매매 폭주',
      cooldownSec: 8.2,
      damageMultiplier: 3.1,
      vfx: 'SHAVED_BERSERK',
      effectType: 'HP_COST_BERSERK',
    },
    visual: {
      skinTone: '#f4caa4',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#111827',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#1e293b',
      tieColor: '#ef4444',
      accessory: 'SUNGLASSES',
      weapon: 'CLIPPER',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.ralo_coin,
  },
```

### 2.4 레어 (`RARE` 신규 +12 — 번호 38~49 -> 총 19인)

```ts
  // ==================== [신규 108성호] 레어 (RARE +12 -> 총 19인) ====================
  {
    id: 'mimiminu',
    name: '미미미누',
    title: '5수생의 신 · 현역 정시 등급 판독기',
    rarity: 'RARE',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 136,
    baseHp: 950,
    baseDef: 50,
    attackRange: 188,
    attackSpeed: 1.24,
    moveSpeed: 112,
    skill: {
      name: '잠깐! 너 몇 수야?! 성적표 스캔 레이저',
      description: '길거리 수험생 국수영탐 등급 스캔 음파 레이저로 적 전열을 일직선 관통 타격',
      cooldownSec: 7.0,
      damageMultiplier: 2.6,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#fae0c7',
      hairStyle: 'SPIKY_ROOKIE',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#1e3a8a',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'MIC',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.mimiminu,
  },
  {
    id: 'campaign_trot',
    name: '유세차 트로트 가수',
    title: '사거리 뽕짝 메들리 · 앰프 출력 200%',
    rarity: 'RARE',
    role: 'SUPPORT',
    faction: 'CONSERVATIVE',
    baseAtk: 108,
    baseHp: 1120,
    baseDef: 58,
    attackRange: 168,
    attackSpeed: 1.14,
    moveSpeed: 106,
    skill: {
      name: '무조건 찍어줘요~ 뽕짝 앰프 대폭발',
      description: '1톤 유세 트럭 대형 스피커 음파로 적 전체를 기절시키고 아군 치명타 피해량 상승',
      cooldownSec: 8.0,
      damageMultiplier: 2.0,
      vfx: 'GUITAR_WAVE',
      effectType: 'AOE_STUN_CRIT_BUFF',
    },
    visual: {
      skinTone: '#f6d2b4',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1f2937',
      outfitType: 'SUIT',
      outfitColor: '#dc2626',
      tieColor: '#fde047',
      accessory: 'NONE',
      weapon: 'MIC',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.campaign_trot,
  },
  {
    id: 'campaign_dancer',
    name: '선거 율동 알바생',
    title: '칼군무 흰장갑 · 출근길 텐션 요정',
    rarity: 'RARE',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 106,
    baseHp: 1130,
    baseDef: 58,
    attackRange: 164,
    attackSpeed: 1.16,
    moveSpeed: 112,
    skill: {
      name: '아침 7시 사거리 흰장갑 칼군무 응원',
      description: '상큼한 선거 로고송 율동 파동으로 아군 전원 공격력을 높이고 지친 체력 회복',
      cooldownSec: 7.5,
      damageMultiplier: 1.9,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#fce2ca',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#1e293b',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#2563eb',
      tieColor: '#f8fafc',
      accessory: 'HEADBAND_WHITE',
      weapon: 'MEGAPHONE',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.campaign_dancer,
  },
  {
    id: 'rookie_prosecutor',
    name: '특수부 막내 검사',
    title: '파란 압수수색 박스 · 철야 급습조',
    rarity: 'RARE',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 140,
    baseHp: 1090,
    baseDef: 56,
    attackRange: 62,
    attackSpeed: 1.24,
    moveSpeed: 124,
    skill: {
      name: '새벽 6시 파란 박스 현장 급습',
      description: '가장 체력이 낮은 적 배후로 은밀히 진입해 파란 압수수색 박스로 확정 치명타 타격',
      cooldownSec: 6.8,
      damageMultiplier: 2.7,
      vfx: 'MIGRATORY_BLINK',
      effectType: 'BLINK_GUARANTEED_CRIT',
    },
    visual: {
      skinTone: '#f5d0af',
      hairStyle: 'SHARP_PART',
      hairColor: '#0f172a',
      outfitType: 'SUIT',
      outfitColor: '#111827',
      tieColor: '#b91c1c',
      accessory: 'GLASSES',
      weapon: 'WARRANT',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.rookie_prosecutor,
  },
  {
    id: 'policy_aide',
    name: '5급 정책 보좌관',
    title: '국감 질의서 공장장 · 의원실 실세 뇌',
    rarity: 'RARE',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 109,
    baseHp: 1140,
    baseDef: 60,
    attackRange: 166,
    attackSpeed: 1.14,
    moveSpeed: 104,
    skill: {
      name: '밤샘 국감 킬러 질의서 긴급 프린트',
      description: '완벽한 팩트 시트와 PPT 보급 파동으로 아군 전원 공격력 증가 및 체력 회복',
      cooldownSec: 7.6,
      damageMultiplier: 1.9,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#f4ceb0',
      hairStyle: 'GLASSES_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1e3a8a',
      tieColor: '#38bdf8',
      accessory: 'ROUND_GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.policy_aide,
  },
  {
    id: 'broadcast_pd',
    name: '국회 카메라 감독',
    title: '본회의장 졸음 포착 · 4K 줌인 장인',
    rarity: 'RARE',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 135,
    baseHp: 960,
    baseDef: 50,
    attackRange: 190,
    attackSpeed: 1.22,
    moveSpeed: 108,
    skill: {
      name: '생방송 4K 초망원 클로즈업 5연사',
      description: '어깨 위 방송용 ENG 카메라로 결정적 장면을 5연속 포착해 적 방어력 무시 타격',
      cooldownSec: 7.2,
      damageMultiplier: 2.6,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#f2c8a2',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#334155',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#475569',
      tieColor: '#f59e0b',
      accessory: 'HEADSET',
      weapon: 'BRIEFCASE',
      auraColor: '#fbbf24',
      facialHair: 'MUSTACHE',
    },
    defaultDialogues: packChars.broadcast_pd,
  },
  {
    id: 'poll_expert',
    name: '여론조사 평론가',
    title: '오차범위 내 접전 · 종편 단골 패널',
    rarity: 'RARE',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 133,
    baseHp: 960,
    baseDef: 50,
    attackRange: 184,
    attackSpeed: 1.2,
    moveSpeed: 104,
    skill: {
      name: '신뢰수준 95% 오차범위 원그래프 폭격',
      description: '하루 네 번 종편 출연료와 지지율 도표 탄막을 전장 전체에 쏟아부어 광역 타격',
      cooldownSec: 7.2,
      damageMultiplier: 2.5,
      vfx: 'SUPERCHAT_RAIN',
      effectType: 'AOE_DOT_BARRAGE',
    },
    visual: {
      skinTone: '#f6d2b2',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#475569',
      outfitType: 'SUIT',
      outfitColor: '#334155',
      tieColor: '#eab308',
      accessory: 'GLASSES',
      weapon: 'NOTEBOOK',
      auraColor: '#f59e0b',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.poll_expert,
  },
  {
    id: 'coin_ant',
    name: '물린 코인 개미',
    title: '마이너스 82% · 구조대 대기 광전사',
    rarity: 'RARE',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 142,
    baseHp: 1060,
    baseDef: 54,
    attackRange: 62,
    attackSpeed: 1.26,
    moveSpeed: 122,
    skill: {
      name: '지하실 밑에 내핵 있다! 영끌 물타기',
      description: '마이너스 계좌(현재 체력 20%)를 태워 8초간 공격력 300%·공속 2배 구조대 기원 폭주',
      cooldownSec: 8.4,
      damageMultiplier: 2.8,
      vfx: 'SHAVED_BERSERK',
      effectType: 'HP_COST_BERSERK',
    },
    visual: {
      skinTone: '#edd0b6',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#0f172a',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#1d4ed8',
      tieColor: '#ef4444',
      accessory: 'HEADBAND_RED',
      weapon: 'WATER_BOTTLE',
      auraColor: '#f59e0b',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.coin_ant,
  },
  {
    id: 'daechi_mom',
    name: '대치동 라이딩 맘',
    title: '은마사거리 입시 전략가 · 기출 저격수',
    rarity: 'RARE',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    baseAtk: 136,
    baseHp: 970,
    baseDef: 52,
    attackRange: 186,
    attackSpeed: 1.22,
    moveSpeed: 112,
    skill: {
      name: '의대반 비밀 기출문제집 5연속 투척',
      description: '두꺼운 대치동 족집게 기출 봉투 5부를 연속 투척해 적 방어력을 완전히 무시하는 타격',
      cooldownSec: 7.1,
      damageMultiplier: 2.6,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#fde3cb',
      hairStyle: 'UPDO_BUN',
      hairColor: '#1e1b4b',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#f8fafc',
      accessory: 'PEARL_NECKLACE',
      weapon: 'LAW_BOOK',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.daechi_mom,
  },
  {
    id: 'protein_bro',
    name: '여의도 헬창 브로',
    title: '점심시간 셰이커 · 근손실 절대방어',
    rarity: 'RARE',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 98,
    baseHp: 1540,
    baseDef: 84,
    attackRange: 56,
    attackSpeed: 1.0,
    moveSpeed: 102,
    skill: {
      name: '근손실 절대 방어! 닭가슴살 벌크업',
      description: '탄탄한 펌핑 근육으로 상태이상을 튕겨내고 6초간 피해 대폭 감소·도발 및 프로틴 회복',
      cooldownSec: 8.0,
      damageMultiplier: 1.8,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#ebb488',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#111827',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#991b1b',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'WATER_BOTTLE',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.protein_bro,
  },
  {
    id: 'delivery_rider',
    name: '여의도 폭주 라이더',
    title: '의원회관 야식 섬광 · 단건배달 마스터',
    rarity: 'RARE',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 139,
    baseHp: 1070,
    baseDef: 56,
    attackRange: 64,
    attackSpeed: 1.3,
    moveSpeed: 132,
    skill: {
      name: '배달 완료! 0.1초 배후 칼치기 기습',
      description: '민트색 배달통 부스터로 가장 체력이 낮은 적 등 뒤에 순간이동하여 확정 치명타 격파',
      cooldownSec: 6.6,
      damageMultiplier: 2.7,
      vfx: 'MIGRATORY_BLINK',
      effectType: 'BLINK_GUARANTEED_CRIT',
    },
    visual: {
      skinTone: '#f4cca6',
      hairStyle: 'SPIKY_ROOKIE',
      hairColor: '#0f172a',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#14b8a6',
      tieColor: '#f8fafc',
      accessory: 'HEADSET',
      weapon: 'BRIEFCASE',
      auraColor: '#2dd4bf',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.delivery_rider,
  },
  {
    id: 'cherry_couple',
    name: '윤중로 벚꽃 커플',
    title: '여의서로 봄날의 염장 · 야근러 천적',
    rarity: 'RARE',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 105,
    baseHp: 1150,
    baseDef: 60,
    attackRange: 168,
    attackSpeed: 1.12,
    moveSpeed: 106,
    skill: {
      name: '윤중로 만개 벚꽃 셀카 플래시',
      description: '따사로운 봄날 커플 셀카 광선으로 아군 전원 체력 대폭 회복 및 설렘 보호막 부여',
      cooldownSec: 8.4,
      damageMultiplier: 1.9,
      vfx: 'SUNSHINE_BEAM',
      effectType: 'TEAM_HEAL_SHIELD',
    },
    visual: {
      skinTone: '#fde2ca',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#451a03',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#fef3c7',
      tieColor: '#fb7185',
      accessory: 'SUNGLASSES',
      weapon: 'SCROLL',
      auraColor: '#fda4af',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.cherry_couple,
  },
```

### 2.5 노말 (`NORMAL` 신규 +15 — 번호 50~64 -> 총 24인)

```ts
  // ==================== [신규 108성호] 노말 (NORMAL +15 -> 총 24인) ====================
  {
    id: 'convenience_alba',
    name: '여의도 야간 편돌이',
    title: '폐기 삼각김밥 생존왕 · 바코드 수문장',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'PROGRESSIVE',
    baseAtk: 74,
    baseHp: 1300,
    baseDef: 70,
    attackRange: 56,
    attackSpeed: 0.96,
    moveSpeed: 96,
    skill: {
      name: '유통기한 1분 전 폐기 도시락 섭취',
      description: '새벽 근무 내공으로 디버프를 털어내고 6초간 피해 대폭 감소 및 참치마요 자가 회복',
      cooldownSec: 8.4,
      damageMultiplier: 1.7,
      vfx: 'HUNGER_TENT',
      effectType: 'LOW_HP_TANK_HEAL',
    },
    visual: {
      skinTone: '#f5d5b8',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#1e293b',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#2563eb',
      tieColor: '#38bdf8',
      accessory: 'NONE',
      weapon: 'WATER_BOTTLE',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.convenience_alba,
  },
  {
    id: 'stock_scammer',
    name: '리딩방 무료체험 강사',
    title: '내일 상한가 급등주 · 비공개방 폭격기',
    rarity: 'NORMAL',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 94,
    baseHp: 840,
    baseDef: 44,
    attackRange: 182,
    attackSpeed: 1.2,
    moveSpeed: 106,
    skill: {
      name: '선착순 10명 VIP 정치테마주 문자 폭우',
      description: '수익률 300% 허위 인증샷과 무료 리딩방 초대장 탄막을 전장에 퍼부어 광역 피해',
      cooldownSec: 7.3,
      damageMultiplier: 2.1,
      vfx: 'SUPERCHAT_RAIN',
      effectType: 'AOE_DOT_BARRAGE',
    },
    visual: {
      skinTone: '#f6d1b0',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#eab308',
      accessory: 'SUNGLASSES',
      weapon: 'NOTEBOOK',
      auraColor: '#facc15',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.stock_scammer,
  },
  {
    id: 'kiosk_auntie',
    name: '국회 매점 사장님',
    title: '국회 홍삼정 유통왕 · 초코파이 보급책',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 80,
    baseHp: 960,
    baseDef: 52,
    attackRange: 156,
    attackSpeed: 1.06,
    moveSpeed: 100,
    skill: {
      name: '국회 로고 박힌 홍삼스틱 특급 보급',
      description: '명절 선물용 국회 홍삼 박스를 풀어 아군 전원 체력 회복·공격력 상승 및 세비 보너스',
      cooldownSec: 7.8,
      damageMultiplier: 1.5,
      vfx: 'FUND_SUPPLY',
      effectType: 'TEAM_HEAL_GOLD',
    },
    visual: {
      skinTone: '#f7d4b6',
      hairStyle: 'UPDO_BUN',
      hairColor: '#334155',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#b45309',
      tieColor: '#fde047',
      accessory: 'NONE',
      weapon: 'BRIEFCASE',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.kiosk_auntie,
  },
  {
    id: 'yeouido_cat',
    name: '국회 마당 길고양이',
    title: '출입증 없는 본청 실세 · 치즈냥 암살자',
    rarity: 'NORMAL',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 98,
    baseHp: 980,
    baseDef: 54,
    attackRange: 60,
    attackSpeed: 1.28,
    moveSpeed: 130,
    skill: {
      name: '검색대 프리패스 배후 냥냥펀치',
      description: '국회 보안검색대를 유유히 통과해 가장 약한 적 등 뒤로 숨어들어 확정 치명타 할퀴기',
      cooldownSec: 6.8,
      damageMultiplier: 2.3,
      vfx: 'MIGRATORY_BLINK',
      effectType: 'BLINK_GUARANTEED_CRIT',
    },
    visual: {
      skinTone: '#fbbf24',
      hairStyle: 'SPIKY_ROOKIE',
      hairColor: '#f59e0b',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#fef3c7',
      tieColor: '#ef4444',
      accessory: 'NONE',
      weapon: 'BRUSH',
      auraColor: '#fbbf24',
      facialHair: 'MUSTACHE',
    },
    defaultDialogues: packChars.yeouido_cat,
  },
  {
    id: 'assembly_librarian',
    name: '국회 도서관 사서',
    title: '열람실 정숙 엄수 · 백만 장서 수호자',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 78,
    baseHp: 950,
    baseDef: 52,
    attackRange: 160,
    attackSpeed: 1.06,
    moveSpeed: 98,
    skill: {
      name: '열람실 정숙!! 육법전서 수면 주의보',
      description: '단호한 정숙 수신호와 논문 낭독으로 적 전체를 잠재우고 아군 스킬 쿨타임 단축',
      cooldownSec: 8.6,
      damageMultiplier: 1.6,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    visual: {
      skinTone: '#fbe0c8',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#1e3a8a',
      tieColor: '#93c5fd',
      accessory: 'ROUND_GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.assembly_librarian,
  },
  {
    id: 'shredder_bot',
    name: '영수증 자동 파쇄기',
    title: '국감 전날 밤 풀가동 · 증거인멸 강철통',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 72,
    baseHp: 1340,
    baseDef: 74,
    attackRange: 55,
    attackSpeed: 0.95,
    moveSpeed: 92,
    skill: {
      name: '기밀 영수증 완전 파쇄! 증거 없음 무적',
      description: '초고속 칼날 파쇄로 불리한 디버프를 갈아버리고 4초간 종이 눈보라 완전 무적 돌입',
      cooldownSec: 8.5,
      damageMultiplier: 1.6,
      vfx: 'AMNESIA_SHIELD',
      effectType: 'CLEANSE_INVINCIBLE',
    },
    visual: {
      skinTone: '#cbd5e1',
      hairStyle: 'SHAVED_SHINY',
      hairColor: '#94a3b8',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#334155',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'CLIPPER',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.shredder_bot,
  },
  {
    id: 'party_desk',
    name: '당사 안내 데스크',
    title: '민원인 철벽 응대 · 내선번호 토스 장인',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'CONSERVATIVE',
    baseAtk: 79,
    baseHp: 940,
    baseDef: 52,
    attackRange: 158,
    attackSpeed: 1.1,
    moveSpeed: 102,
    skill: {
      name: '담당 부서 내선 토스 & 믹스커피 대접',
      description: '친절한 안내 방송과 따뜻한 믹스커피 대접으로 아군 전원 공격력 증가 및 체력 회복',
      cooldownSec: 7.8,
      damageMultiplier: 1.5,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#fde2ca',
      hairStyle: 'UPDO_BUN',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#991b1b',
      tieColor: '#f8fafc',
      accessory: 'HEADSET',
      weapon: 'NOTEBOOK',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.party_desk,
  },
  {
    id: 'hearing_viewer',
    name: '청문회 방청객',
    title: '팝콘 각 1열 직관러 · 실시간 댓글러',
    rarity: 'NORMAL',
    role: 'RANGED',
    faction: 'PROGRESSIVE',
    baseAtk: 93,
    baseHp: 850,
    baseDef: 45,
    attackRange: 178,
    attackSpeed: 1.18,
    moveSpeed: 104,
    skill: {
      name: '방청석 1열 실시간 팩트 댓글 5연사',
      description: '청문회 뒷좌석에서 스마트폰으로 생중계 팩트 폭격 5연타를 날려 적 방어력 무시 피해',
      cooldownSec: 7.4,
      damageMultiplier: 2.1,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#f5d2b4',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1e293b',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#2563eb',
      tieColor: '#facc15',
      accessory: 'GLASSES',
      weapon: 'BALLOT',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.hearing_viewer,
  },
  {
    id: 'solo_protester',
    name: '1인 시위 피켓맨',
    title: '집시법 합법 경계선 · 우비 부동의 자세',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'PROGRESSIVE',
    baseAtk: 73,
    baseHp: 1310,
    baseDef: 72,
    attackRange: 56,
    attackSpeed: 0.95,
    moveSpeed: 94,
    skill: {
      name: '정문 앞 100m 합법 1인 농성 버티기',
      description: '노란 우비와 보온병 율무차로 상태이상을 버텨내며 6초간 피해 감소 및 자가 회복',
      cooldownSec: 8.5,
      damageMultiplier: 1.7,
      vfx: 'HUNGER_TENT',
      effectType: 'LOW_HP_TANK_HEAL',
    },
    visual: {
      skinTone: '#f2caa4',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#334155',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#1d4ed8',
      tieColor: '#fde047',
      accessory: 'HEADBAND_WHITE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.solo_protester,
  },
  {
    id: 'banner_remover',
    name: '불법 현수막 철거반',
    title: '구청 도로과 커터칼 · 새벽 수거 기동대',
    rarity: 'NORMAL',
    role: 'MELEE',
    faction: 'THIRD_PARTY',
    baseAtk: 96,
    baseHp: 1020,
    baseDef: 56,
    attackRange: 62,
    attackSpeed: 1.18,
    moveSpeed: 116,
    skill: {
      name: '가로수 불법 현수막 일제 철거 3연타',
      description: '장대 수거봉으로 전방 적들의 어그로 현수막을 후려쳐 광역 피해 및 기절 부여',
      cooldownSec: 7.0,
      damageMultiplier: 2.2,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#efb98e',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#1f2937',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#ea580c',
      tieColor: '#fef08a',
      accessory: 'NONE',
      weapon: 'CLIPPER',
      auraColor: '#fb923c',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.banner_remover,
  },
  {
    id: 'tongjang_nim',
    name: '지역구 20년차 통장님',
    title: '반상회 여론 지배자 · 요구르트 인맥왕',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'CONSERVATIVE',
    baseAtk: 80,
    baseHp: 970,
    baseDef: 54,
    attackRange: 156,
    attackSpeed: 1.08,
    moveSpeed: 104,
    skill: {
      name: '반상회 총소집 & 민방위 통지서 배부',
      description: '골목 인맥 확성기로 아군 전원의 결속력과 공격력을 높이고 요구르트 회복 지원',
      cooldownSec: 8.2,
      damageMultiplier: 1.6,
      vfx: 'BIG_TENT_BUFF',
      effectType: 'FACTION_DIVERSITY_BUFF',
    },
    visual: {
      skinTone: '#f5cfa9',
      hairStyle: 'UPDO_BUN',
      hairColor: '#451a03',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#dc2626',
      tieColor: '#fde047',
      accessory: 'PEARL_NECKLACE',
      weapon: 'MEGAPHONE',
      auraColor: '#f87171',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.tongjang_nim,
  },
  {
    id: 'line9_commuter',
    name: '9호선 급행 출근러',
    title: '혼잡도 230% 생존자 · 국회의사당역 코어왕',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'THIRD_PARTY',
    baseAtk: 75,
    baseHp: 1330,
    baseDef: 73,
    attackRange: 56,
    attackSpeed: 0.98,
    moveSpeed: 100,
    skill: {
      name: '염창~여의도 급행 손잡이 절대 사수',
      description: '지옥철 압박에도 밀리지 않는 하체 코어로 6초간 피해 감소·도발 및 정신력 회복',
      cooldownSec: 8.3,
      damageMultiplier: 1.7,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f4ceb0',
      hairStyle: 'GLASSES_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#475569',
      tieColor: '#ca8a04',
      accessory: 'HEADSET',
      weapon: 'BRIEFCASE',
      auraColor: '#eab308',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.line9_commuter,
  },
  {
    id: 'park_runner',
    name: '여의도 공원 러닝크루',
    title: '퇴근 후 5분 페이스 · 고글 야간 질주단',
    rarity: 'NORMAL',
    role: 'MELEE',
    faction: 'PROGRESSIVE',
    baseAtk: 97,
    baseHp: 1000,
    baseDef: 55,
    attackRange: 62,
    attackSpeed: 1.22,
    moveSpeed: 126,
    skill: {
      name: '여의도 한강공원 10km 인터벌 돌격',
      description: '"화이팅! 화이팅!" 구호와 함께 전방 적 진영을 고속 돌파하며 광역 강타 및 기절 부여',
      cooldownSec: 6.9,
      damageMultiplier: 2.2,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#f3c8a2',
      hairStyle: 'SPIKY_ROOKIE',
      hairColor: '#0f172a',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#3b82f6',
      tieColor: '#4ade80',
      accessory: 'SUNGLASSES',
      weapon: 'WATER_BOTTLE',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.park_runner,
  },
  {
    id: 'flyer_alba',
    name: '선거공보물 봉투 알바',
    title: '시급제 손가락 골무 · 초속 봉입 스나이퍼',
    rarity: 'NORMAL',
    role: 'RANGED',
    faction: 'PROGRESSIVE',
    baseAtk: 94,
    baseHp: 840,
    baseDef: 45,
    attackRange: 180,
    attackSpeed: 1.22,
    moveSpeed: 106,
    skill: {
      name: '선관위 선거공보물 수리검 5연사',
      description: '고무 골무 낀 손가락 스냅으로 두꺼운 선거공보물 봉투 5장을 날려 방어력 무시 타격',
      cooldownSec: 7.3,
      damageMultiplier: 2.1,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#fae0c8',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1e293b',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#1e40af',
      tieColor: '#93c5fd',
      accessory: 'NONE',
      weapon: 'BALLOT',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.flyer_alba,
  },
  {
    id: 'parking_marshal',
    name: '국회 주차장 경광봉 요원',
    title: '차량 5부제 수문장 · 빨간 경광봉 결계사',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 74,
    baseHp: 1320,
    baseDef: 72,
    attackRange: 56,
    attackSpeed: 0.98,
    moveSpeed: 98,
    skill: {
      name: '미등록 차량 회차!! 경광봉 X자 결계',
      description: '양손 빨간 경광봉 X자 수신호로 디버프를 차단하고 4초간 출입 통제 완전 무적',
      cooldownSec: 8.4,
      damageMultiplier: 1.6,
      vfx: 'AMNESIA_SHIELD',
      effectType: 'CLEANSE_INVINCIBLE',
    },
    visual: {
      skinTone: '#f1c39c',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#1e293b',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#b91c1c',
      tieColor: '#fde047',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.parking_marshal,
  },
```

---

## 3. 신규 영웅 64인 대사팩 (`src/data/dialogues.json` `"characters"` 병합용)

> `src/data/dialogues.json`의 `"characters": { ... }` 내부 마지막 항목(`"bungeoppang_vendor"`) 뒤에 쉼표(`,`)를 찍고 아래 JSON 프로퍼티들을 그대로 붙여넣으면 **64인 전원의 전투 대사·궁극기 컷인 대사·소환 대사·✨지지/🌶️풍자 듀얼 대사**가 즉시 활성화된다.

```json
    "yi_ss": {
      "battleLines": [
        "신에게는 아직 열두 척의 거북선이 남아 있사옵니다!",
        "필사즉생 필생즉사! 최전선은 소장이 지키겠소!",
        "여의도엔 배가 산으로 간다더니 진짜 거북선이 상륙했군!",
        "나의 탱킹을 적에게 알리지 말라... 어그로는 이미 내 것이다!"
      ],
      "proLines": [
        "죽고자 하면 살 것이요, 살고자 하면 죽을 것이다!",
        "학익진 전개! 단 한 마리의 몬스터도 본진을 넘지 못한다!",
        "백성과 아군을 지키는 충무의 방패, 결코 무너지지 않소!"
      ],
      "antiLines": [
        "백원짜리 동전 속에서 500년 참다 직접 튀어나왔소!",
        "원균은 어디 갔느냐?! 또 내 거북선 연비 탓하러 갔느냐?!",
        "광화문 동상에서 칼 뽑고 내려왔다! 전원 학익진 집합!!"
      ],
      "ultLine": "전군 학익진 발포하라!! 명량 거북선 절대 철갑 방벽!",
      "proUltLine": "필사즉생의 결의! 충무공 거북선 천하무적 수호진!",
      "antiUltLine": "신에게는 아직 12척이 남았소!! 거북선 용머리 화포 발사!!",
      "summonLine": "한산섬 달 밝은 밤에 수루에 홀로 앉아... 공천장을 받았소."
    },
    "han_dh": {
      "battleLines": [
        "잠시만요, 그건 질문입니까 아니면 본인의 독백입니까?",
        "제가 뭐 틀린 말 했습니까? 팩트로만 말씀해 보시죠.",
        "제로콜라 당도는 0이지만 제 치명타는 100%입니다.",
        "아이폰 비밀번호요? 스물네 자리인데 기억이 안 나네요."
      ],
      "proLines": [
        "국민 눈높이에서 상식과 논리로 정면 돌파하겠습니다!",
        "동료 시민 여러분과 함께 흔들림 없이 전진합니다!",
        "빈틈없는 법리 레이저로 보스의 약점을 정확히 꿰뚫죠!"
      ],
      "antiLines": [
        "아~ 그러니까 지금 보스가 저한테 반문하시는 겁니까?",
        "청담동 첼로 브금 꺼주시고요, 제로콜라 얼음 리필 부탁합니다!",
        "법무부 장관한테 그렇게 맞으시면 쓰겠습니까? 깐족 레이저!"
      ],
      "ultLine": "제가 뭐 틀린 말 했습니까?! 초정밀 반문 제로콜라 레이저!",
      "proUltLine": "동료 시민의 상식으로! 빈틈없는 정밀 논리 직격포!",
      "antiUltLine": "그건 질문입니까 독백입니까?! 숨 막히는 0.1초 반문 광선!!",
      "summonLine": "소환해주셔서 감사합니다. 일단 제로콜라 한 캔 따고 시작할까요?"
    },
    "lee_js": {
      "battleLines": [
        "따릉이 반납 완료! 지금부터 키보드 화력전 들어갑니다!",
        "양두구육 프레임? 데이터와 통계로 박살 내드리죠!",
        "마이너스 3선이지만 인지도는 이미 만렙입니다!",
        "새벽 3시 페이스북 장문 저격글 업로드 완료!"
      ],
      "proLines": [
        "헌정사 최연소 당대표의 개혁 스피드, 직접 보여드립니다!",
        "여의도 문법을 깨는 오렌지빛 세대교체 포격 개시!",
        "하버드 컴공 알고리즘으로 최적의 딜각을 계산했습니다!"
      ],
      "antiLines": [
        "따릉이 페달 밟으며 한 손으로 키보드 배틀 3연승 중입니다!",
        "양머리 걸고 개고기 팔던 보스, 오늘 제대로 걸렸네요!",
        "기자회견 눈물 한 방울 흘린 뒤 매운맛 도네 폭격 간다!"
      ],
      "ultLine": "양두구육 전면 폭로!! 오렌지빛 키보드 팩폭 융단폭격!",
      "proUltLine": "세대교체 개혁 돌풍! 여의도를 뒤집는 데이터 직격탄!",
      "antiUltLine": "따릉이 드리프트 + 새벽 3시 장문 저격글 폭우 발사!!",
      "summonLine": "국회의사당역 따릉이 거치대에 주차하고 1초 만에 뛰어왔습니다!"
    },
    "cho_gk": {
      "battleLines": [
        "보스 체력이 남았다고요? 3년은 너무 깁니다, 3초 안에 끝내죠!",
        "검찰개혁... 아니 몬스터 개혁의 쇄빙선이 나가신다!",
        "라틴어 법언 제1장부터 차분히 강의해 드리겠습니다.",
        "아군 스킬 쿨타임은 빠르게, 적의 눈꺼풀은 무겁게!"
      ],
      "proLines": [
        "가장 앞장서서 얼음을 깨는 쇄빙선처럼 길을 열겠습니다!",
        "지치지 않는 결기로 아군 전열의 호흡을 끌어올립니다!",
        "3년은 너무 깁니다! 지금 당장 스테이지를 돌파합시다!"
      ],
      "antiLines": [
        "잠시 SNS에 파도 사진과 명언 한 줄 올리고 힐 넣겠습니다...",
        "서울대 법대 전공서적 800페이지 낭독! 보스가 졸기 시작했군요!",
        "한동훈 딜러 어딨습니까?! 오늘 딜 미터기 끝장 토론합시다!"
      ],
      "ultLine": "3년은 너무 깁니다!! 쇄빙선 고동 & 전공서적 숙면 특강!",
      "proUltLine": "거침없는 쇄빙선 진군! 적 무력화 및 아군 쿨타임 가속!",
      "antiUltLine": "3초도 너무 길다!! 새벽 감성 SNS 명언 수면 폭격!!",
      "summonLine": "쇄빙선 선장 조국 합류했습니다. 가장 단단한 빙하부터 깨보죠!"
    },
    "yoo_sm": {
      "battleLines": [
        "보스의 패턴을 보니 논리적 정합성이 전혀 없군요!",
        "백바지 입고 등원하던 시절의 패기로 쏴버립니다!",
        "100분 토론 사회자님, 제 마이크 볼륨 조금만 올려주시죠.",
        "낚싯대 잠시 접어두고 팩트 해체 작업 들어갑니다!"
      ],
      "proLines": [
        "항소이유서의 문장력 그대로 적의 허점을 꿰뚫습니다!",
        "알쓸신잡 인문학 버프를 담아 전선을 시원하게 정리하죠!",
        "지식 소매상의 정밀 타격, 빗나가는 법이 없습니다!"
      ],
      "antiLines": [
        "어용 지식인 출동! 내 논리에 반박 못 하면 출혈 데미지!",
        "그렇게 공격하시면~ 보스 본인이 참 딱해지잖아요~ 허허!",
        "백바지 핏 살아있죠? 점잖게 웃으면서 뼈만 골라 때립니다!"
      ],
      "ultLine": "100분 토론 종결 선언! 적 방어 논리 완전 해체 레이저!",
      "proUltLine": "시대를 읽는 펜 끝의 섬광! 인문학 관통 레이저 발사!",
      "antiUltLine": "허허 참 딱하시네~ 웃는 얼굴로 뼈 때리는 논리 극딜포!!",
      "summonLine": "요즘은 정치 평론 안 한다니까요? ...오늘만 특별 출연입니다."
    },
    "kim_gu": {
      "battleLines": [
        "내가 원하는 우리나라는 오직 높은 문화의 힘이라 했소!",
        "네 소원이 무엇이냐 묻거든, 이번 스테이지 완전 클리어다!",
        "K-팝과 K-밈이 세계를 제패했으니 백범의 꿈이 이뤄졌구려!",
        "눈 덮인 들판을 걸을 때도 함부로 걷지 말라, 후열이 따른다!"
      ],
      "proLines": [
        "오직 한없이 가지고 싶은 것은 높은 문화와 치유의 힘!",
        "백범일지의 숭고한 정신으로 아군 전원을 수호하겠소!",
        "독립의 서광이 비추는 한 우리 전선은 결코 무너지지 않소!"
      ],
      "antiLines": [
        "내가 문화강국 되랬더니 마라탕후루랑 럭키비키까지 나왔구먼 허허!",
        "대상혁에 민희진까지 한 덱에 있으니 이게 진짜 문화 승리구나!",
        "백범 광선 최대 출력! 어둠의 카르텔을 빛으로 정화한다!"
      ],
      "ultLine": "오직 높은 문화의 힘으로! 백범의 서광 전군 치유 보호막!",
      "proUltLine": "대한독립 만세! 꺼지지 않는 문화강국의 황금 방벽!",
      "antiUltLine": "K-컬처 세계 정복 완료!! 백범 미소 풀충전 문화 승리 빔!!",
      "summonLine": "높은 문화의 힘이 가득한 덱이로군. 백범 김구, 기꺼이 함께하겠소."
    },
    "gwanggaeto": {
      "battleLines": [
        "요동을 넘어 만주벌판 끝까지 내 앞마당이다!",
        "개마무사 철기군아, 보스의 방어선을 평지로 만들어라!",
        "여의도가 좁구나! 대륙의 스케일로 밀어버려라!",
        "광개토대왕릉비에 오늘 보스 토벌 기록을 새겨주마!"
      ],
      "proLines": [
        "영락대왕의 이름으로 명하노라! 전군 총진격하라!",
        "고구려 철갑 기마대의 기상 앞에 막을 성벽은 없다!",
        "우리 영토와 딜 미터기를 두 배로 넓혀주마!"
      ],
      "antiLines": [
        "만주벌판 내 땅이었는데 누가 다 팔아먹었느냐?! 다시 넓혀!!",
        "국사 교과서 1티어 패왕 강림! 방어력 싹 다 갈아버린다!",
        "높이 6미터 능비 비석으로 보스 뚝배기 직접 찍어버린다!"
      ],
      "ultLine": "개마무사 전군 돌격!! 만주벌판 대륙 정복 총진격!",
      "proUltLine": "영락대왕의 포효! 적진 분쇄 및 전군 공속 대폭발!",
      "antiUltLine": "여기부터 저기까지 다 내 땅이다!! 철기군 불도저 폭주!!",
      "summonLine": "드넓은 벌판인 줄 알고 달려왔더니 여의도로군. 뭐, 여기도 정복하지!"
    },
    "chun_dh": {
      "battleLines": [
        "왜 이래?! 내 통장엔 29만 원밖에 없다니까!",
        "골목성명 발표 끝났으니 본인은 골프... 아니 탱킹하러 가겠소!",
        "정수리 반사광 눈부시지? 타겟팅이 미끄러질 걸!",
        "추징금 디버프요? 본인 명의 재산이 없어 무효입니다!"
      ],
      "proLines": [
        "아시안게임·올림픽 유치 추진력으로 전선을 단단히 틀어막지!",
        "물가 안정 철벽 방어! 보스의 인플레이션 딜을 차단한다!",
        "흔들림 없는 강철 호위막으로 최전방을 사수한다!"
      ],
      "antiLines": [
        "전 재산 29만 1천 원! 포션 살 돈도 없는데 무적은 공짜지!",
        "연희동 골목길 마이크 세팅해! 성명서 읽고 바로 집 들어간다!",
        "법정에서 꾸벅 졸면 디버프 자동 해제 + 4초 완전 무적!"
      ],
      "ultLine": "전 재산 29만 원뿐이오!! 골목성명 추징 면역 완전 무적!",
      "proUltLine": "철통 경호 방벽 가동! 모든 상태이상 정화 및 절대 방어!",
      "antiUltLine": "왜 이래?! 나 29만 원밖에 없어!! 빛나는 정수리 절대 무적!!",
      "summonLine": "소환 비용이 얼마요? 나 29만 원밖에 없는데 외상으로 합류하겠소!"
    },
    "syngman_rhee": {
      "battleLines": [
        "뭉치면 살고 흩어지면 각개격파 당합니다, 에헴!",
        "프린스턴 박사 학위 걸고 외교 버프 확실히 챙겨주겠소.",
        "국민 여러분 안심하십시오! 후열 힐러는 안전합니다!",
        "진영이 달라도 일단 내 빅텐트 아래로 뭉치시오!"
      ],
      "proLines": [
        "자유 대한민국 건국의 초석! 한미상호방위급 든든한 버프!",
        "뭉치면 살고 흩어지면 죽는다! 전군 결집 화력 상승!",
        "강대국도 혀를 내두른 노회한 외교술로 승리를 견인하오!"
      ],
      "antiLines": [
        "국민 여러분 서울을 사수하시오! ...본인은 잠시 후열에서 담화 중이오!",
        "라디오 녹음 방송 틀어놨으니 보스도 감쪽같이 속았겠지 에헴!",
        "사사오입 반올림 계산법으로 아군 공격력을 강제 올림 처리한다!"
      ],
      "ultLine": "뭉치면 살고 흩어지면 죽는다!! 건국 라디오 대통합 버프!",
      "proUltLine": "자유 수호 외교 동맹 발동! 전군 공격력 증폭 및 치유!",
      "antiUltLine": "사사오입 반올림 버프 발동!! 후열 라디오 안심 방송!!",
      "summonLine": "에헴, 뭉치면 산다 하지 않았소. 이 박사가 든든히 뒤를 봐주겠소."
    },
    "min_hj": {
      "battleLines": [
        "들어올 거면 맞다이로 들어와!! 뒤에서 찌라시 날리지 말고!",
        "내가 죄인이야?! 딜 1등 찍은 게 죄냐고!!",
        "변호사님 제 입 막지 마세요! 오늘 할 말 다 할 거야!",
        "파란 볼캡 눌러쓰면 내 전투력이 세 배로 뛰거든?!"
      ],
      "proLines": [
        "타협 없는 크리에이티브 디렉팅! 전장의 감도부터 싹 바꾼다!",
        "본질과 실력으로 증명하는 2시간 무대본 원맨 캐리!",
        "억압받는 직장인들의 한을 담아 사이다 정면 돌파!"
      ],
      "antiLines": [
        "맞다이로 들어와!! 개저씨 보스 패턴 다 씹어먹어 줄게!!",
        "카톡 캡처본 500장 띄워봐! 무대본 기자회견 광폭화 ON!",
        "생수병 치워! 지금 아드레날린 폭발해서 공격력 300%니까!!"
      ],
      "ultLine": "비겁하게 숨지 말고 맞다이로 들어와!! 무대본 기자회견 300% 폭주!",
      "proUltLine": "크리에이티브 혁명! 판을 뒤집는 무대본 진심 어퍼컷!",
      "antiUltLine": "들어올 거면 맞다이로 들어와!! 파란 볼캡 사이다 대폭발!!",
      "summonLine": "기자회견장인 줄 알고 파란 모자 쓰고 왔는데... 보스랑 맞다이 뜨면 되죠?"
    },
    "hong_mb": {
      "battleLines": [
        "울산 팬 여러분 걱정 마십시오... 아, 벌써 여의도 덱으로 옮겼네요.",
        "면접이요? 동네 빵집에서 커피 마시며 깔끔하게 통과했습니다!",
        "전술보다는 원팀 의리가 중요합니다! 일단 해봐!",
        "저는 제 자신을 버렸습니다! 오직 이 덱만 생각합니다!"
      ],
      "proLines": [
        "2002년 4강 신화 영원한 리베로! 흔들리는 수비진을 지휘한다!",
        "런던 동메달의 카리스마로 아군 전체 사기를 끌어올립니다!",
        "베테랑 감독의 관록으로 전장 밸런스를 조율하죠!"
      ],
      "antiLines": [
        "이틀 전엔 안 간다 했지 오늘은 간다 했습니다! 내로남불 드리블!",
        "유럽파 감독들은 PPT 냈지만 전 빵집 단팥빵으로 합격했죠!",
        "국회 청문회 출석 완료! 불공정 특혜? 의리 버프라고 불러주십시오!"
      ],
      "ultLine": "나를 버렸다!! 동네 빵집 프리패스 의리축구 총집결!",
      "proUltLine": "영원한 캡틴 리베로! 전군 공수 밸런스 완벽 지휘!",
      "antiUltLine": "빵집 면접 무혈입성!! 10년 철밥통 의리축구 파동!!",
      "summonLine": "절대 소환 안 응한다고 인터뷰했는데... 어쩌다 보니 감독석에 앉았네요."
    },
    "klinsmann": {
      "battleLines": [
        "전술이요? 딜러야 해줘~ 탱커야 막아줘~ 하하하! 😁",
        "지금 LA 해변 날씨가 아주 화창합니다! 줌(Zoom) 화면 잘 보이죠?",
        "지고 있어도 일단 웃으세요! 스마일 마인드가 최고예요!",
        "출장 대신 재택근무 하니까 회피율이 90%나 오르네요!"
      ],
      "proLines": [
        "월드컵 레전드 골잡이의 긍정 멘탈! 선수들의 자율성을 믿습니다!",
        "여유 넘치는 월드클래스 미소로 전장의 긴장을 풀어주죠!",
        "결정적 순간엔 스타 플레이어들이 알아서 터뜨려 줄 겁니다!"
      ],
      "antiLines": [
        "전술 노트는 백지지만 위약금 계산기는 꽉 차 있습니다 하하!",
        "캘리포니아 자택 소파에서 원격 지휘! 물리 공격 완전 회피!",
        "아시안컵 탈락? 괜찮아요~ 치아 28개 만개 스마일 미사일 발사!"
      ],
      "ultLine": "해줘 축구 가동!! 캘리포니아 재택근무 회피 90% 스마일 폭격!",
      "proUltLine": "골든 보머의 여유! 자율 축구 별빛 유도탄 5연발!",
      "antiUltLine": "LA 재택 줌(Zoom) 접속!! 전술 제로 해맑은 미소 폭격!!",
      "summonLine": "Hello 여의도! 한국엔 일 년에 두 번만 오고 평소엔 원격으로 딜 넣을게요~!"
    },
    "chung_mg": {
      "battleLines": [
        "국민 여론이요? 제 자서전 『축구의 시대』 읽어보시면 다 나옵니다.",
        "청문회 질문이 매섭지만 사퇴 생각은 전혀 없습니다.",
        "4선 연임 철옹성 방어력, 웬만한 보스 딜로는 흠집도 안 나죠.",
        "감독 선임 절차요? 규정에 따라... 아, 기억이 좀 가물가물하네요."
      ],
      "proLines": [
        "천안 축구종합센터 건립 추진! 묵묵히 외풍을 막아냅니다!",
        "대기업 오너 특유의 묵직한 맷집으로 최전방 포화를 버팁니다!",
        "어떤 비난 화살도 모두 흡수하는 철벽 방패!"
      ],
      "antiLines": [
        "클린스만 위약금? 홍명보 특혜? 자서전 2권으로 방어막 리필!",
        "청문회 의원님들 딜이 간지럽군요, 5선까지 버텨보겠습니다!",
        "축협 방탄 벙커 가동! 모든 어그로를 내 한 몸에 흡수한다!"
      ],
      "ultLine": "사퇴는 없습니다!! 『축구의 시대』 하드커버 절대 방탄막!",
      "proUltLine": "흔들림 없는 협회 수장! 외풍 차단 중장갑 방어막!",
      "antiUltLine": "4선 연임 철밥통 전개!! 청문회 포화 완전 흡수 도발!!",
      "summonLine": "여의도 청문회 증인석인 줄 알았더니 소환진이군요. 탱킹은 익숙합니다."
    },
    "gwajeup_sy": {
      "battleLines": [
        "어머?! 베벌리힐스 횡단보도 건너다 우연히 소환됐어요~!",
        "상큼 팡팡 과즙 버프 들어갑니다! 별풍선 리액션 가즈아~!",
        "릴스 조회수 5천만 뷰 돌파! 스포트라이트는 다 내 거야!",
        "제로투 댄스 한 번 추면 아군 공격력이랑 세비가 뿜뿜!"
      ],
      "ultLine": "베벌리힐스 횡단보도 런웨이!! 과즙 팡팡 별풍선 골드 샤워!",
      "summonLine": "LA 맛집 찾다가 길 잃었는데 여기가 여의도인가요? 잘 부탁해요~!"
    },
    "lucky_vicky": {
      "battleLines": [
        "어머, 보스 체력이 많아서 오히려 딜 넣을 맛이 나잖아? 완전 럭키비키잖아~🍀",
        "물 반 컵이 남은 게 아니라 포션이 반이나 찬 거잖아!",
        "디버프 맞은 김에 보호막 리필할 타이밍 잡았네? 럭키비키~!",
        "원영적 사고만 있으면 패배란 단어는 사전에 없어요✨"
      ],
      "ultLine": "오히려 좋아, 완전 럭키비키잖아~🍀 초긍정 햇살 풀케어 보호막!",
      "summonLine": "수많은 영웅 중에 딱 저랑 만나다니, 지휘관님 완전 럭키비키잖아요~!"
    },
    "oh_ey": {
      "battleLines": [
        "잠깐만요, 스톱!! 거기 보스 금쪽이, 왜 자꾸 광역기를 던질까요?",
        "때리는 건 훈육이 아니에요~ 생각할 의자에 3.2초 앉아 계세요.",
        "우리 아군 딜러 마음이 얼마나 힘들었을까... 눈물이 나네요.",
        "여의도 본회의장이야말로 긴급 오은영 리포트가 시급하군요!"
      ],
      "ultLine": "잠깐만요 스톱!! 여의도 금쪽이 전원 생각할 의자 강제 취침!",
      "summonLine": "오늘 관찰할 금쪽이들이 여의도에 다 모여 있다고 해서 달려왔습니다."
    },
    "choo_ma": {
      "battleLines": [
        "보스가 무적이라고요? 어허, 소설 쓰시네!",
        "추다르크 출격! 앞길 막는 잡몹들은 법대로 쓸어버린다!",
        "6선 국회의장급 의사봉 무게 맛 좀 보시죠!",
        "장군의 기개로 적진 한복판을 정면 돌파한다!"
      ],
      "proLines": [
        "헌정사 최초 여성 지역구 6선! 추다르크의 강단으로 돌파합니다!",
        "타협 없는 개혁의 철퇴로 적의 버프를 산산조각 낸다!",
        " 흔들리지 않는 여장부의 카리스마, 믿고 따르라!"
      ],
      "antiLines": [
        "소설 쓰시네!! 내 의사봉 한 방이면 판타지 소설도 완결이다!",
        "내가 때릴수록 상대방 체급을 키워준다고?! 오늘은 진짜 눕힌다!",
        "윤석열 딜러 어딨어?! 직무정지 철퇴 미러전 한 판 붙자!"
      ],
      "ultLine": "소설 쓰시네!! 추다르크 6선 의사봉 정면 대격돌!",
      "proUltLine": "개혁 여장군 출정! 적 전열을 가르는 정의의 대철퇴!",
      "antiUltLine": "소설 쓰시네!! 본회의장 바닥 갈라지는 풀스윙 철퇴!!",
      "summonLine": "소설 같은 스테이지도 현실로 깨드리죠. 추다르크 합류했습니다!"
    },
    "oh_sh": {
      "battleLines": [
        "디자인 서울의 품격! 한강 리버버스 물대포 발사!",
        "이번 스테이지 못 깨면 시장직... 아니 궁극기 쿨 초기화하겠습니다!",
        "세빛섬 야경 레이저로 적 전열을 깔끔하게 수놓아주죠!",
        "약자와의 동행, 그러나 보스에겐 자비 없는 수압 포격!"
      ],
      "proLines": [
        "4선 서울시장의 메가시티 행정력! 한강 르네상스 광선 발사!",
        "세련된 도시 디자인처럼 군더더기 없는 원거리 딜링!",
        "글로벌 톱5 서울의 스카이라인 레이저로 전장을 압도합니다!"
      ],
      "antiLines": [
        "흑흑... 무상급식 주민투표 눈물의 수압 레이저 발사!!",
        "광화문 물바다 워터파크 개장! 한강버스가 시속 15노트로 갑니다!",
        "조건부 사퇴 배수진?! 이번엔 진짜 끝까지 남아서 딜 넣습니다!"
      ],
      "ultLine": "한강 르네상스 개막!! 초고압 디자인 서울 분수 레이저!",
      "proUltLine": "글로벌 메가시티 서울! 전장을 관통하는 한강 스카이라인 포!",
      "antiUltLine": "눈물의 무상급식 & 한강버스 풀악셀 수압 레이저!!",
      "summonLine": "여의도 한강공원 선착장에서 리버버스 타고 방금 도착했습니다!"
    },
    "na_kw": {
      "battleLines": [
        "이 빠루요? 저희가 쓴 게 아니라 뺏은 거거든요?!",
        "그 발언에는... 주어가 없습니다! 법적으로 문제없어요!",
        "패스트트랙 육탄전으로 단련된 실전 근접 무술을 보여주지!",
        "동작구의 여전사, 드럼통이든 보스든 다 뜯어발긴다!"
      ],
      "proLines": [
        "판사 출신 원내대표의 강단! 최전선 투쟁의 선봉에 섭니다!",
        "보수 여전사의 카리스마로 밀리는 전선을 단숨에 뒤집는다!",
        "원칙과 투쟁력 겸비! 흔들림 없는 3연타 강타!"
      ],
      "antiLines": [
        "전설의 고든 프리먼 빠루 여전사 강림!! 물리엔진 스턴 3타!",
        "누가 때렸냐고요? 거기엔 주어가 없습니다만 크리티컬은 제 겁니다!",
        "본회의장 문짝도 뜯는 빨간 쇠지렛대 맛 좀 봐라!!"
      ],
      "ultLine": "패스트트랙 전설 재림!! 붉은 빠루 풀스윙 3단 강타!",
      "proUltLine": "불굴의 원내 선봉장! 적진을 무너뜨리는 결사 돌파타!",
      "antiUltLine": "주어는 없지만 빠루는 있다!! 전설의 쇠지렛대 3연속 스턴!!",
      "summonLine": "어머, 이 빠루는 증거물품으로 들고 온 건데... 무기로 쓰라고요?"
    },
    "yoo_sm2": {
      "battleLines": [
        "증세 없는 복지는 허구이고, 방관 없는 클리어도 허구입니다!",
        "위스콘신 경제학 박사가 계산해 보니 보스 파산까지 5초 남았군요.",
        "배신의 정치라뇨? 소신의 딜링이라 불러주십시오!",
        "따뜻한 보수, 그러나 데미지 계산만큼은 차가운 방어 무시!"
      ],
      "proLines": [
        "개혁보수의 양심! 정교한 경제 데이터로 적의 약점을 타격합니다!",
        "국방위원장 출신 안보 화력! 흔들림 없는 소신 포격!",
        "헌법 제1조 1항의 가치를 담아 정확하게 명중시킵니다!"
      ],
      "antiLines": [
        "영장 대신 국가예산 추계표 5권 던진다! 방어력 0% 확정!",
        "어느 당에 있든 할 말은 한다! 미운털 박힌 소신 팩폭 연사!",
        "계산기 두드려보니 이 보스 가성비가 영 꽝이군요!"
      ],
      "ultLine": "증세 없는 복지는 허구다!! 방어 무시 경제 통계서 5연속 폭격!",
      "proUltLine": "개혁보수의 정밀 타격! 데이터로 증명하는 5연발 심판!",
      "antiUltLine": "팩트 폭격 예산서 투하!! 소신파 방어력 완전 무시 연사!!",
      "summonLine": "소신껏 바른말 하러 왔습니다. 딜 미터기 조작은 용납 못 합니다."
    },
    "jung_cr": {
      "battleLines": [
        "보스! 발언권 얻고 스킬 쓰세요! 끼어들지 마세요!",
        "국회법 제145조 2항에 의거, 보스를 10분간 퇴장시킵니다!",
        "법사위 골키퍼 정청래! 내 앞을 지나는 법안도 보스도 없다!",
        "땅! 땅! 땅! 반성하고 있는지 초광속 의사봉으로 확인합니다!"
      ],
      "proLines": [
        "속 시원한 사이다 법사위원장! 막힌 스테이지를 초고속 가결!",
        "국회법 달인의 칼같은 진행으로 적의 패턴을 원천 봉쇄!",
        "거침없는 공격 본능! 최전방에서 적의 기세를 꺾어놓는다!"
      ],
      "antiLines": [
        "잠깐! 보스 지금 반말했습니까?! 사과 안 하면 10분 퇴장!!",
        "내 의사봉 연타 속도는 분당 300회! 쉴 틈 없이 기절시킨다!",
        "국회법 책자 펴보세요 몇 페이지입니까?! 대답 못 하면 스턴!"
      ],
      "ultLine": "국회법 제145조 발동!! 보스 10분간 퇴장 초광속 의사봉 난타!",
      "proUltLine": "사이다 법사위 직권 가결! 적진 초토화 정의의 의사봉!",
      "antiUltLine": "끼어들지 마세요!! 퇴장! 퇴장! 무한 의사봉 기절 폭격!!",
      "summonLine": "법사위원장 정청래 착석했습니다! 질서 안 지키는 보스부터 퇴장시키죠!"
    },
    "park_jw": {
      "battleLines": [
        "내가 오늘 아침에 고급 정보를 하나 입수해 봤는데 말이야~",
        "정치 9단이 보니까 이 보스 오른쪽 무릎이 약점이구먼!",
        "아침 라디오 세 개 뛰고 바로 전장으로 출근했소, 체력 팔팔해!",
        "여의도 바닥 소문은 내 안경알에 다 비친다니까!"
      ],
      "proLines": [
        "김대중 대통령 비서실장부터 쌓아온 헌정사 산증인의 지략!",
        "나이는 숫자에 불과하다! 현역 최고령 정보왕의 명품 지휘!",
        "여야를 넘나드는 협상 내공으로 아군 전원의 기세를 올립니다!"
      ],
      "antiLines": [
        "보스가 내일 사퇴한다는 찌라시? 아님 말고~ 일단 버프는 진짜야!",
        "마이크만 켜지면 24시간 토크 가능! 방송국 출연료가 곧 내 마나!",
        "정치 9단 훈수 한 마디면 아군 공속·공격력이 절로 뛴다구!"
      ],
      "ultLine": "정치 9단 여의도 특급 찌라시 대방출!! 전군 화력·체력 급상승!",
      "proUltLine": "백전노장 구단주의 지략! 전장을 지배하는 빅텐트 브리핑!",
      "antiUltLine": "내가 정보 입수해 봤는데~!! 여의도 만물박사 풀버프 살포!!",
      "summonLine": "허허, 나 부른 거 이미 어제 정보 입수해서 알고 있었소!"
    },
    "baek_jw": {
      "battleLines": [
        "어유~ 보스 패턴을 왜 이따위로 짜놨대유? 장사 접을 거유?!",
        "설탕이 많이 들어가는 게 아녀유~ 이게 다 힐량이여유~!",
        "잠시 안대 좀 쓰고... 음, 이 보스 육수 맛은 보류입니다!",
        "골목상권 살리듯 죽어가는 아군 피통도 싹 살려낼 테니까유!"
      ],
      "ultLine": "어유 맛있는디유?! 대형 중식도 & 마법의 설탕 폭포 솔루션!",
      "summonLine": "여의도 회식 메뉴 점검하러 왔다가 앞치마 메고 참전했슈~!"
    },
    "faker_goat": {
      "battleLines": [
        "모든 길은 결국 나를 통한다.",
        "보스 스킬 논타겟이네요? 살짝 옆으로 걸어서 다 피했습니다.",
        "쉿— 조용히 딜 미터기만 보시죠.",
        "5성 유니폼의 무게, 여의도 본회의장에서도 증명하겠습니다."
      ],
      "ultLine": "모든 길은 나를 통한다!! 불사대마왕 회피 90% 슈퍼토스 성좌 폭격!",
      "summonLine": "대상혁 합류. 이번 스테이지도 미드 오픈 없도록 캐리하겠습니다."
    },
    "lee_yj": {
      "battleLines": [
        "차린 건 쥐뿔도 없지만 내 성량은 본회의장 지붕 뚫는다!!",
        "보스야!! 술 한 잔 마시고 시원하게 기절 한 번 가자!!",
        "괄괄이 텐션 올라간다!! 아군 크리티컬 다 터져버려!!",
        "마이크 에코 필요 없어! 내 목청이 곧 앰프니까!!"
      ],
      "ultLine": "차쥐뿔 풀텐션 폭발!! 고막 찢는 괄괄이 광역 기절 사자후!!",
      "summonLine": "와아악!! 여의도 분위기 왜 이렇게 조용해?! 이영지가 찢으러 왔다!!"
    },
    "joo_hy": {
      "battleLines": [
        "어... 서울에서 온 인턴기자 주현영입니다... 질문 드려도 될까요...?",
        "그게... 방금 보스 패턴이 너무 치사하다는 지적이 있는데... 어떡하죠...?",
        "네?! 좋은 질문 지적 너무 감사드립니다... (울먹이며 급소 조준)",
        "에어팟 너머 데스크에서... 지금 당장 레이저 쏘라고 하십니다...!"
      ],
      "ultLine": "인턴기자 주현영입니다...! 울먹이며 뼈 때리는 핵심 질문 레이저!",
      "summonLine": "아, 안녕하세요...! 첫 출근한 인턴기자 주현영입니다, 열심히 하겠습니다...!"
    },
    "tzuyang": {
      "battleLines": [
        "사장님~ 여기 소곱창 40인분이랑 보스 공격 추가요~!",
        "배는 아직 안 부른데 소화제 삼아 회복 스킬 좀 쓸게요 헤헤.",
        "라면 스무 봉지 먹었더니 방어력이 꽉 차오르네요!",
        "음식 남기면 벌 받아요! 적 광역기도 남김없이 다 먹어치웁니다!"
      ],
      "ultLine": "방어회 10kg + 소곱창 40인분 순삭!! 위장 블랙홀 무한 재생!",
      "summonLine": "국회 구내식당 제육이 그렇게 맛있다면서요? 스무 판만 먹고 시작할게요!"
    },
    "frozen_cat": {
      "battleLines": [
        "꽁꽁 얼어붙은 한강 위로 고양이가 걸어다닙니다~🐱❄️",
        "한 발짝, 두 발짝... 리믹스 비트 맞춰 방어 무시 5연타!",
        "앵커 멘트 한 줄로 전 국민 알고리즘을 지배했죠!",
        "미끄러운 빙판길 조심하세요, 내 냉기 스텝은 안 미끄러지거든요!"
      ],
      "ultLine": "꽁꽁 얼어붙은 한강 위로!! 전 국민 중독 냥냥 리믹스 5연발!",
      "summonLine": "속보입니다. 꽁꽁 얼어붙은 여의도 위로 고양이 앵커가 소환됐습니다!"
    },
    "maratang_girl": {
      "battleLines": [
        "선배! 혹시 마라탕 사주실 수 있어요? 탕후루도 같이? 👉👈",
        "그럼 제가 선배 맘에... 탕탕 후루후루~ 탕탕탕 후루루루~!",
        "마라 4단계 매운맛으로 공격력 올리고 설탕 코팅으로 힐 채워요!",
        "보스 혈당 스파이크 터질 때까지 단짠단짠 무한 루프!"
      ],
      "ultLine": "선배 마라탕 사주세요!! 탕탕 후루후루 혈당 스파이크 풀버프!",
      "summonLine": "선배! 저 뽑아주셨으니까 끝나고 마라탕이랑 탕후루 사주시는 거죠?!"
    },
    "pungja_mc": {
      "battleLines": [
        "잠깐만요!! 지인 추천이나 가짜 스펙이면 포스터 바로 찢습니다?!",
        "어머어머 이 보스 타격감 미쳤다! 여기 여의도 또간집 1등 드릴게요!",
        "마라맛 입담 장전 완료! 돌려 말하기 없이 명치 바로 꽂아요!",
        "시민 인터뷰 섭외 완료! 다 같이 보스 멘탈 탈탈 털어보자고!"
      ],
      "ultLine": "거짓말이면 바로 찢는다!! 또간집 레전드 사이다 강타!",
      "summonLine": "여의도에서 제일 맛집인 덱이 여기라면서요?! 풍자가 검증하러 왔습니다!"
    },
    "chimchakman": {
      "battleLines": [
        "아~ 보스가 왜 저러냐면요, 삼국지 원소 군대가 딱 저랬거든요~",
        "맞으면 아픈데 안 맞았다고 생각하면 안 아픈 거거든요? 어쩔티비~",
        "그래서 어쩌라고요~ 방어막 켜고 소파에 누우면 그만인데~",
        "보스야 그렇게 급하게 때리지 마, 침착해 침착해~"
      ],
      "ultLine": "아~ 그게 왜 그렇게 되냐면요~ 4초 절대 무적 킹받는 궤변 방벽!",
      "summonLine": "아 예예, 소환됐습니다~ 오늘 방송 주제는 여의도 본회의장 탐방이네요."
    },
    "kim_egg": {
      "battleLines": [
        "너!! 지금 딜 넣는 자세에 인성 문제 있어?!",
        "머리부터 발끝까지 핫이슈... 아니 전부 다 프로틴이다!!",
        "가짜사나이 지옥주 훈련에 비하면 이 정도 보스 딜은 마사지지!",
        "헛둘헛둘! 스쿼트 500개 하면서 최전방 어그로 다 끈다!"
      ],
      "ultLine": "너 인성 문제 있어?! 3대 600 광배근 철벽 도발 & 프로틴 회복!",
      "summonLine": "여의도 체력 검정 시작하겠습니다! 전원 운동장 선착순 10바퀴 실시!!"
    },
    "lee_ny": {
      "battleLines": [
        "보스의 패턴에 대해... 엄중하게 지켜보고 있습니다...",
        "수첩에 보스의 문제점을 깨알같이 적어두었습니다.",
        "신중하고 또 신중하게... 아군 스킬 쿨타임을 당기겠습니다.",
        "막걸리 한 사발의 여유로 적 전열에 깊은 잠을 선물하죠."
      ],
      "proLines": [
        "최장수 총리의 안정감 있는 국정 운영! 흔들림 없이 보조합니다!",
        "단정하고 품격 있는 브리핑으로 아군 호흡을 정돈하죠!",
        "돌다리도 두드려 보고 건너는 완벽주의 서포팅!"
      ],
      "antiLines": [
        "엄중하게... 예의주시하다 보니... 보스가 먼저 잠들었군요...",
        "유감 표명 검토를 위한 위원회 구성을 신중히 숙고하겠습니다 Zzz...",
        "엄중 포스 발동! 전장 전체가 슬로우 모션 수면에 빠진다!"
      ],
      "ultLine": "엄중하게 예의주시하겠습니다... 적 전원 숙면 & 쿨타임 단축!",
      "proUltLine": "안정과 품격의 총리 담화! 아군 재정비 및 적 무력화!",
      "antiUltLine": "초엄중 예의주시 발동!! 기다리다 지쳐 적 전원 강제 꿀잠!!",
      "summonLine": "소환 여부를 엄중히 고심한 끝에... 합류하기로 결정했습니다."
    },
    "won_hr": {
      "battleLines": [
        "전국 수석 일타강사가 보스 약점 지도를 한눈에 그려주지!",
        "고속도로 노선 휘어지듯 보스 등 뒤로 0.1초 만에 파고든다!",
        "화이트보드 앞에 서면 내 치명타 확률은 100%다!",
        "험지든 보스방이든 부르면 어디든 단숨에 출마한다!"
      ],
      "proLines": [
        "학력고사·사법고시 수석의 천재적 동선 설계! 급소 직격!",
        "일타강사 브리핑처럼 명쾌하게 가장 약한 고리를 끊어낸다!",
        "거침없는 험지 돌파력으로 적 후열을 단숨에 제압!"
      ],
      "antiLines": [
        "대장동 일타강사 지시봉 들고 보스 뒷목으로 순간이동!!",
        "노선 변경 드리프트?! 최단 거리 확정 크리티컬이니까 문제없다!",
        "명량해전급 기습 순보! 정신 차려보니 보스 등 뒤지?!"
      ],
      "ultLine": "전국수석 일타강사 특강!! 최단 노선 배후 급습 확정 치명타!",
      "proUltLine": "천재 전략가의 정밀 급습! 적 핵심 타겟 일격 필살!",
      "antiUltLine": "지시봉 짚고 순간이동!! 노선 급변경 백어택 크리티컬!!",
      "summonLine": "칠판 하나만 세워주십시오! 보스 공략 공식 3초 만에 풀어드리죠!"
    },
    "kim_jp": {
      "battleLines": [
        "춘래불사춘... 봄은 왔으나 보스를 잡기 전엔 진짜 봄이 아니오.",
        "정치는 허업(虛業)이라지만 아군 공버프만큼은 실업(實業)이지!",
        "3김 시대 캐스팅보트는 언제나 내 손안에 있었소.",
        "자, 여당도 야당도 내 아코디언 선율에 맞춰 함께 딜을 넣으시오!"
      ],
      "proLines": [
        "헌정사 최초 수평적 정권교체를 일군 DJP 대연정의 설계자!",
        "풍류와 해학으로 다진 백전노장의 광역 지휘 버프!",
        "진영을 아우르는 노련한 조율로 팀 화력을 극대화하오!"
      ],
      "antiLines": [
        "영원한 2인자라 놀리지 마라! 버퍼가 있어야 1인자 딜러가 사는 법!",
        "자민련 초록 넥타이 휘날리며 원조 내각제 빅텐트 오픈!",
        "웃으면서 뒤통수 조심하라는 충고, 새겨듣는 게 좋을 거요 허허!"
      ],
      "ultLine": "원조 DJP 빅텐트 개막!! 춘래불사춘 전군 화력 대증폭!",
      "proUltLine": "시대를 조율하는 킹메이커! 아군 전원 공격력 상승 및 치유!",
      "antiUltLine": "영원한 2인자의 캐스팅보트!! 진영 초월 풀버프 연정!!",
      "summonLine": "허허, 또 연정이 필요한 모양이군. 이 JP가 감초 역할을 해주겠소."
    },
    "roh_tw": {
      "battleLines": [
        "나 이 사람, 보통사람입니다. 내 방패 믿어주세요!",
        "코미디언들이 내 성대모사 해도 다 웃어넘긴 맷집이라오~",
        "물태우라고 얕보지 마시오, 부드러운 물이 바위를 막아내는 법!",
        "참아주세요! 내가 맨 앞에서 다 맞아줄 테니 참아주세요!"
      ],
      "proLines": [
        "북방외교와 아파트 200만 호 건설의 뚝심! 든든한 주거 방벽!",
        "권위주의를 내려놓은 보통사람의 포용력으로 아군을 지킵니다!",
        "묵직한 완충 방패로 적의 맹공을 부드럽게 흘려보내오!"
      ],
      "antiLines": [
        "이 사람 믿어주세요~! 맞으면서도 허허 웃는 스펀지 탱킹!",
        "물태우 수막 방어막 가동! 어떤 불꽃 딜도 미지근하게 식혀주마!",
        "귀가 크면 복이 많다더니 힐량도 남들보다 두 배구먼!"
      ],
      "ultLine": "나 이 사람 믿어주세요!! 보통사람 스펀지 절대 완충 방벽!",
      "proUltLine": "북방외교 대통합 방패! 최전방 피해 경감 및 대량 회복!",
      "antiUltLine": "참아주세요~ 물태우 수막 탱킹!! 맞아도 안 아픈 보통사람!!",
      "summonLine": "친애하는 지휘관 여러분, 보통사람 노태우입니다. 믿어주세요!"
    },
    "ralo_coin": {
      "battleLines": [
        "불장엔 누구나 천재가 된다!! 비트코인 교차 100배 롱 간다!!",
        "어? 어어?! 왜 음봉이 꽂히냐고!! 내 2,400만 원 돌려내!!",
        "청산 알림 문자 뜨는 순간 내 공격력은 300%로 폭주한다!!",
        "핑크 선글라스 끼면 파란 계좌도 빨간 익절로 보인다!!"
      ],
      "ultLine": "찬티들 다 비켜!! 눈물의 2400 청산 풀레버리지 300% 광폭화!!",
      "summonLine": "여의도에 세비 코인 상장됐다고 해서 풀시드 들고 달려왔습니다!!"
    },
    "mimiminu": {
      "battleLines": [
        "잠깐만요 거기 보스님! 혹시 현역이세요, 아니면 N수생이세요?!",
        "국수영탐 백분위 딱 보니까 이번 스테이지 정시 컷 아슬아슬한데요?!",
        "5수 해본 사람만 아는 간절함으로 입시 레이저 발사합니다!",
        "수험표 꺼내보세요! 가채점 결과 방어력 9등급 나오셨습니다!"
      ],
      "ultLine": "잠깐 너 몇 수야?! 수능 성적표 정밀 스캔 관통 레이저!!",
      "summonLine": "5수 끝에 여의도 공천 정시 최초합 했습니다! 미미미누 출격!"
    },
    "campaign_trot": {
      "battleLines": [
        "무조건 무조건이야~🎵 우리 후보님 딜량이 무조건이야~!",
        "사거리 신호 대기 2분 동안 트로트 세 곡 메들리 뽑습니다!",
        "유세 트럭 발전기 풀가동! 반경 500미터 적들 고막 스턴!",
        "어머님 아버님 박수 한 번 주시면 치명타 버프 나갑니다~!"
      ],
      "ultLine": "장터 민심 올킬!! 1톤 유세차 뽕짝 앰프 200% 광역 스턴!",
      "summonLine": "반짝이 의상 갈아입고 유세차 지붕 위에 올라왔습니다~ 박수~!"
    },
    "campaign_dancer": {
      "battleLines": [
        "기호 몇 번이든 박자만 맞으면 왕손 흰장갑 하트 발사~!",
        "아침 7시 출근길 사거리 칼군무! 졸린 아군들 다 깨워요!",
        "로고송이 꿈에서도 나와요... 몸이 저절로 율동 버프를 춰요!",
        "비 오나 눈 오나 미소 고정! 시급 값을 하는 회복 파동!"
      ],
      "ultLine": "출근길 사거리 센터 독점!! 왕손 흰장갑 칼군무 풀힐 응원!",
      "summonLine": "하나 둘 셋 넷! 선거 율동팀 센터 알바, 상큼하게 합류했어요!"
    },
    "rookie_prosecutor": {
      "battleLines": [
        "부장님 지시사항입니다! 파란 박스 빈틈없이 채워 담겠습니다!",
        "일주일째 청사 야근 중이라 다크서클이 턱 끝까지 내려왔습니다!",
        "새벽 6시 정각 초인종 누르고 보스 등 뒤로 진입합니다!",
        "포렌식 장비 챙겼습니다! 하드디스크랑 방어력 전부 압수!"
      ],
      "ultLine": "압수수색 영장 집행합니다!! 새벽 6시 파란 박스 백어택!",
      "summonLine": "특수부 막내 검사입니다! 파란 플라스틱 박스 열 개 들고 왔습니다!"
    },
    "policy_aide": {
      "battleLines": [
        "의원님! 방금 그 사이다 멘트 제가 어젯밤 새워 쓴 건데요!",
        "국감 증인 신문 시나리오 42페이지 프린트 따끈따끈합니다!",
        "홍삼 스틱 두 포 털어 넣고 아군 전술 브리핑 들어갑니다!",
        "의원실 불은 365일 꺼지지 않는다... 여의도 진짜 두뇌 가동!"
      ],
      "ultLine": "국정감사 1면 톱 킬러 질의서 완성!! 전군 화력·체력 보급!",
      "summonLine": "5급 정책 보좌관입니다. 의원님 마이크 켜지기 전 대본 세팅 끝났습니다!"
    },
    "broadcast_pd": {
      "battleLines": [
        "오케이 2번 카메라, 보스 하품하는 거 타이트하게 줌인 들어갑니다!",
        "본회의장 스마트폰 메신저 화면? 4K 렌즈로 글자까지 다 찍히죠!",
        "어깨 위 15kg ENG 카메라로 다져진 흔들림 없는 조준 실력!",
        "자막 나갑니다— [현장포착] 보스 몬스터 방어력 붕괴 직전!"
      ],
      "ultLine": "생방송 송출 시작!! 4K 초망원 렌즈 방어 무시 5연속 줌인!",
      "summonLine": "스탠바이 큐! 국회 방송 카메라 감독, 명장면 건지러 들어왔습니다!"
    },
    "poll_expert": {
      "battleLines": [
        "이번 전투 승률은 95% 신뢰수준에 표본오차 ±3.1%p입니다!",
        "아침엔 A채널, 점심엔 B채널, 저녁엔 전장으로 출연 왔습니다!",
        "보스 지지율이 데드크로스를 그리며 급락하고 있군요!",
        "막대그래프 모서리로 맞으면 생각보다 아주 따끔합니다!"
      ],
      "ultLine": "오차범위 밖 압승 확정!! 원그래프·막대그래프 패널 융단폭격!",
      "summonLine": "추세선을 분석해 보니 이 덱이 떡상할 시점이라 합류했습니다."
    },
    "coin_ant": {
      "battleLines": [
        "형님들... 마이너스 82%인데 여기서 물타기 한 번 더 가면 살죠?!",
        "업비트 파란불 보다가 보스 피통 보니까 오히려 마음이 편하네!",
        "구조대 올 때까지 숨 참는다 흡!! 공격력 300% 영끌 폭주!!",
        "내가 팔면 오르고 내가 사면 내리던데... 오늘은 보스를 내린다!"
      ],
      "ultLine": "지하실 밑에 내핵 있다!! 전 재산 영끌 물타기 분노의 박치기!",
      "summonLine": "여의도 세비 코인 구조대 왔나요?! 고점 판독기 개미 탑승합니다!"
    },
    "daechi_mom": {
      "battleLines": [
        "우리 애 학원 픽업 가기 전까지 10분 안에 이 보스 끝내야 해요!",
        "은마사거리 밤 10시 비상등 주차 실력으로 정밀 사격합니다!",
        "이 문제집이 어떤 자료인지 알아요? 대치동 1타 시크릿 봉투예요!",
        "내신 1등급 아니면 명함도 내밀지 마라, 방어 무시 기출 투척!"
      ],
      "ultLine": "의대반 레벨테스트 시크릿 기출 5세트!! 방어 무시 연속 투척!",
      "summonLine": "오늘 설명회 정보 들으러 왔다가 우리 덱 스펙 관리하러 남았어요!"
    },
    "protein_bro": {
      "battleLines": [
        "싸우는 건 좋은데 3시간마다 닭가슴살 셰이크 타임은 지켜주시죠!",
        "보스 평타 맞으면 근손실 올까 봐 광배근에 힘 꽉 줬습니다!",
        "의원회관 지하 헬스장 랙 독점하던 코어 힘으로 밀어붙인다!",
        "벨트 차고 스트랩 감았습니다! 보스 데드리프트 뽑아버립니다!"
      ],
      "ultLine": "근손실 절대 방어!! 더블 바이셉스 포징 도발 & 프로틴 원샷!",
      "summonLine": "여의도 3대 550 헬창 합류! 오늘 등 운동은 이 보스로 조집니다!"
    },
    "delivery_rider": {
      "battleLines": [
        "배달의민족 주문~! 의원회관 7층 야근 마라탕 단건배달 갑니다!",
        "정문 차단기 올라가기도 전에 이미 보스 등 뒤에 도착했지!",
        "식기 전에 꽂아야 별점 5점! 0.1초 칼치기 확정 치명타!",
        "비 오는 날 배달 할증 붙으면 내 이동속도는 빛을 초월한다!"
      ],
      "ultLine": "문 앞에 두고 벨 눌렀습니다!! 초음속 단건배달 백어택 크리!",
      "summonLine": "부릉부릉—! 호출하신 초고속 근접 딜러, 정문 도착 완료했습니다!"
    },
    "cherry_couple": {
      "battleLines": [
        "자기야 여기 봐봐~ 윤중로 벚꽃 배경으로 인생샷 백 장 찍자~🌸",
        "의원회관 창문에서 야근 중인 솔로 몬스터들이 부러워 죽으려 하네!",
        "핑크빛 커플 아우라 발산! 아군은 달달하게 힐, 적은 내상!",
        "봄바람 휘날리며~ 흩날리는 벚꽃 잎이~ 보호막이 되죠~!"
      ],
      "ultLine": "윤중로 봄날의 염장 플래시!! 솔로 적군 실명 & 아군 핑크 보호막!",
      "summonLine": "벚꽃 구경 왔다가 사람 많은 줄 서 있길래 따라 들어왔어요 헤헤🌸"
    },
    "convenience_alba": {
      "battleLines": [
        "봉투 필요하세요...? 포인트 적립은요...? (영혼 이탈 탱킹)",
        "밤 12시 땡 치자마자 건진 폐기 참치마요가 내 생명줄입니다...",
        "회식 끝난 보좌관 손님 열 명 상대하는 것보단 보스가 낫네요.",
        "바코드 찍듯 보스 명치에 삑— 삑— 숙취해소제 정산 완료."
      ],
      "ultLine": "유통기한 1분 전 프리미엄 폐기 도시락 섭취!! 좀비 체력 재생!",
      "summonLine": "어서 오세요... 교대 근무자 안 와서 전장까지 연장 뛰러 왔습니다..."
    },
    "stock_scammer": {
      "battleLines": [
        "[Web발신] 내일 시초가 풀매수 여의도 대장주 무료 공개합니다!",
        "제가 어제 추천드린 종목 상한가 갔죠?! (안 간 건 삭제함)",
        "선착순 열 분만 VIP 리딩방 입장 코드 뿌립니다, 숫자 7 치세요!",
        "스팸 차단해도 번호 바꿔서 무한 문자 탄막 쏩니다!"
      ],
      "ultLine": "VIP 비공개 리딩방 초대장 폭우!! 수익률 300% 스팸 융단폭격!",
      "summonLine": "회원님 계좌 복구해 드리러 여의도 1타 강사가 직접 찾아왔습니다!"
    },
    "kiosk_auntie": {
      "battleLines": [
        "국회 마크 찍힌 홍삼정 한 박스면 지역구 선물로 최고지~",
        "당 떨어질 시간인데 초코파이랑 박카스 한 병씩 들고 가요!",
        "매점 앞 테이블에서 흘러나오는 대화가 진짜 특급 뉴스라니까~",
        "잔돈 대신 특활비 보너스 얹어줄 테니 힘내서 싸워요!"
      ],
      "ultLine": "국회 매점 특판 홍삼스틱 대방출!! 아군 전원 원기 회복 & 세비 증폭!",
      "summonLine": "국회 매점 문 활짝 열었어요~ 홍삼즙 찾으시는 분 이리 오세요!"
    },
    "yeouido_cat": {
      "battleLines": [
        "야옹—! (국회 출입증 없어도 경위 아저씨들이 츄르 조공함)",
        "본청 화단 명당 낮잠 방해한 보스, 정강이 할퀴기 확정!",
        "살금살금 발소리도 없이 가장 약한 적 뒤로 식빵 구우러 간다냥!",
        "여당 의원도 야당 의원도 내 앞에서는 공평한 캔따개다냥!"
      ],
      "ultLine": "보안검색대 프리패스!! 잔디밭 실세 치즈냥의 배후 냥냥펀치!",
      "summonLine": "야옹~ (연어 츄르 냄새 맡고 소환진 한가운데 식빵 굽는 중)"
    },
    "assembly_librarian": {
      "battleLines": [
        "쉿—!! 국회도서관 열람실 안에서 고성방가 스킬 금지입니다!",
        "1948년 제헌국회 회의록 영인본 두께가 몇 센티인지 아시나요?",
        "떠드는 몬스터에겐 가장 두꺼운 육법전서 수면 처방을 내립니다.",
        "정숙한 분위기 속에서 아군 스킬 회전율이 조용히 빨라집니다."
      ],
      "ultLine": "열람실 정숙 엄수!! 백만 장서 학술 논문 낭독 광역 수면!",
      "summonLine": "도서 대출증 확인하겠습니다. 조용하고 정확하게 서포팅하죠."
    },
    "shredder_bot": {
      "battleLines": [
        "위이이잉— 국정감사 D-1 야간 풀가동 모드 진입!",
        "영수증, 회의 메모, 불리한 디버프까지 2mm 꽃가루로 갈아드립니다!",
        "모터 과열 경고등 점멸! 그러나 증거 인멸 전까진 멈추지 않는다!",
        "종이 눈보라 연막 속에서는 보스도 나를 타겟팅할 수 없다!"
      ],
      "ultLine": "기밀문서 완전 파쇄 완료!! 꽃가루 연막 4초 절대 무적 가동!",
      "summonLine": "드르르륵— 의원실 책상 밑에서 출동했습니다. 파쇄할 문서를 넣어주세요!"
    },
    "party_desk": {
      "battleLines": [
        "안녕하십니까~ 해당 민원은 3층 정책실 내선 402번으로 돌리겠습니다~",
        "얼굴엔 백만 불짜리 미소, 속마음은 칼퇴근 카운트다운!",
        "방문객 명부 작성해 주시고요, 종이컵 믹스커피 한 잔 드세요~",
        "진상 몬스터 응대 만렙 내공으로 아군 멘탈을 케어합니다!"
      ],
      "ultLine": "친절 응대 끝판왕!! 내선번호 무한 토스 & 황금비율 믹스커피 힐!",
      "summonLine": "반갑습니다 지휘관님! 당사 1층 로비 안내 데스크 정위치했습니다!"
    },
    "hearing_viewer": {
      "battleLines": [
        "와 저 보스 답변 태도 실화냐?! 당장 실시간 중계방에 올려야지!",
        "방청권 추첨 뚫고 1열 앉았는데 오늘 팝콘 각 제대로 터졌네요!",
        "뒤에서 고개 절레절레 흔드는 리액션만으로 보스 멘탈 타격!",
        "엄지손가락 타자 속도 초당 15타! 팩트 댓글 5연발 발사!"
      ],
      "ultLine": "방청석 1열 직관 리액션 폭발!! 방어 무시 실시간 팩트 댓글 5연사!",
      "summonLine": "청문회 방청 신청 당첨돼서 신분증 맡기고 1열 착석했습니다!"
    },
    "solo_protester": {
      "battleLines": [
        "옆 사람과 20미터 떨어져 서면 집시법상 합법 1인 시위입니다!",
        "비바람 불어도 노란 우비 하나면 6시간 부동자세 거뜬하죠!",
        "보온병에 담아온 따끈한 율무차 한 모금이면 체력 리필 끝!",
        "출퇴근길 모든 시선과 보스 어그로를 내 피켓으로 집중시킨다!"
      ],
      "ultLine": "국회 정문 100미터 사수!! 비바람 뚫는 합법 1인 농성 철벽!",
      "summonLine": "오늘 아침 8시 정문 명당 자리 선점 완료! 피켓 높이 들었습니다!"
    },
    "banner_remover": {
      "battleLines": [
        "지정 게시대 외 가로수 불법 현수막, 지금 즉시 철거합니다!",
        "명절 끝나자마자 사거리에 걸린 현수막 300장 싹둑싹둑!",
        "장대 커터칼 한 번 휘두르면 보스 버프 줄도 끊어질 걸요!",
        "트럭 적재함 가득 싣고 다음 사거리로 신속 이동합니다!"
      ],
      "ultLine": "구청 도로과 새벽 기동!! 불법 현수막 일제 수거 3단 강타!",
      "summonLine": "민원 접수 확인했습니다! 가로수 현수막이랑 잡몹 싹 정리하죠!"
    },
    "tongjang_nim": {
      "battleLines": [
        "어머 204호 보스 총각, 아직 민방위 교육 통지서 안 받았지~?",
        "우리 동네 숟가락 개수랑 투표 성향은 이 통장이 다 꿰고 있단다!",
        "반상회 날 김장김치 한 통 돌리면 골목길 단합력은 200%지!",
        "야쿠르트 한 줄 쫙 돌리면서 아군 사기 든든하게 챙겨줄게~"
      ],
      "ultLine": "3통 반상회 긴급 소집!! 동네 인맥 총동원 빅텐트 버프!",
      "summonLine": "통장님 찾으셨어요~? 민방위 서류랑 요구르트 챙겨서 왔수다!"
    },
    "line9_commuter": {
      "battleLines": [
        "다음 역은 국회의사당, 내리실 문은... 못 내려요 밀지 마세요!!",
        "염창역·당산역 급행 지옥철을 버틴 내 갈비뼈는 강철 그 자체!",
        "발이 땅에 안 닿아도 손잡이 하나로 버티는 무중력 코어 방어!",
        "보스 광역 밀치기요? 출근길 9호선 혼잡도 230%보단 널널하네요!"
      ],
      "ultLine": "9호선 급행 노량진~여의도 구간 돌파!! 압사 면역 강철 코어 방벽!",
      "summonLine": "국회의사당역 급행 문 열리자마자 사람 파도에 떠밀려 소환됐습니다!"
    },
    "park_runner": {
      "battleLines": [
        "화이팅! 화이팅! 왼쪽 자전거 비켜주시고요, 5분 페이스로 뜁니다!",
        "칼퇴 후 여의도 한강공원 두 바퀴 뛰어야 하루 스트레스가 풀리죠!",
        "카본 러닝화 반발력으로 보스 면전까지 논스톱 스프린트!",
        "심박수 175 돌파! 러너스 하이 기절 어택 들어갑니다!"
      ],
      "ultLine": "여의도 나이트 러닝크루 돌격!! 10km 인터벌 스프린트 3연타!",
      "summonLine": "스마트워치 GPS 잡혔습니다! 전장 끝까지 논스톱 러닝 시작하죠!"
    },
    "flyer_alba": {
      "battleLines": [
        "엄지손가락 빨간 고무 골무 끼는 순간 봉입 속도는 잔상이 남죠!",
        "선관위 발송 마감 1시간 전! 초당 세 장씩 수리검처럼 날립니다!",
        "공보물 모서리 종이에 베이면 방어력 아무리 높아도 쓰라릴걸요!",
        "한 장도 누락 없이 전 세대 우편함과 보스 이마에 정확히 꽂습니다!"
      ],
      "ultLine": "투표안내문 + 선거공보물 풀세트!! 고무 골무 초속 수리검 5연사!",
      "summonLine": "시급 당일 지급 맞죠?! 손가락 골무 양손에 끼고 대기 완료했습니다!"
    },
    "parking_marshal": {
      "battleLines": [
        "선생님! 국회 출입 비표 없으시면 회차하셔야 합니다! 삐이이익—!",
        "오늘 차량 5부제 끝자리 해장 안 되십니다! 보스 전차도 빼세요!",
        "양손 빨간 경광봉 X자 교차하면 장관님 차도 못 지나갑니다!",
        "후진! 후진! 거기 보스 바퀴 선 밟았습니다, 4초 통제 무적!"
      ],
      "ultLine": "미등록 보스 차량 진입 절대 불가!! 빨간 경광봉 X자 무적 결계!",
      "summonLine": "삐이이익—! 주차장 만차입니다만 아군 출격 차량은 프리패스로 모십니다!"
    }
```

---

## 4. 신규 시너지 4종 (`src/data/synergies.ts` & `WikiHeroDetail.tsx`)

### 4.1 `src/data/synergies.ts` 추가 코드

> `src/data/synergies.ts` 상단에 아래 ID 상수(`KFA_TRIO_IDS`, `MEME_AVENGERS_IDS`)를 선언하고 `SYNERGIES` 배열 끝에 **4개 신규 `SynergyDef` 객체**를 추가한다. 모든 `bonuses` 키(`finalDmgPct`, `atkPct`, `critRatePct`, `critDmgPct`, `cdrPct`, `aspdPct`, `skillDmgPct`, `goldPct`, `evasionPct`)는 현행 `SynergyDef` 인터페이스와 **100% 일치**한다.

```ts
export const KFA_TRIO_IDS = new Set(['hong_mb', 'klinsmann', 'chung_mg']);

export const MEME_AVENGERS_IDS = new Set([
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

// SYNERGIES 배열 하단에 추가할 4종:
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
    name: '여의도 4대 초월',
    subtitle: '세종대왕 · 박정희 · 노무현 · 이순신 강림',
    conditionText: '초월 특전 등급 영웅 3인 이상 편성',
    effectText: '최종 피해량 +45%, 공격력 +35%, 스킬 피해 +45%',
    color: 'from-yellow-300 via-amber-500 to-indigo-700',
    check: (heroes) => heroes.filter((h) => h.rarity === 'TRANSCENDENT').length >= 3,
    bonuses: { finalDmgPct: 45, atkPct: 35, skillDmgPct: 45 },
  },
  {
    id: 'yeouido_underdog_strike',
    name: '여의도 잡캐 총파업',
    subtitle: '알바·인턴·소시민이 멈추면 국회도 멈춘다!',
    conditionText: '노말(N) 또는 레어(R) 등급 영웅 4인 이상 편성',
    effectText: '최종 피해량 +40%, 공격속도 +30%, 세비 획득 +50%',
    color: 'from-slate-500 via-sky-500 to-teal-500',
    check: (heroes) =>
      heroes.filter((h) => h.rarity === 'NORMAL' || h.rarity === 'RARE').length >= 4,
    bonuses: { finalDmgPct: 40, aspdPct: 30, goldPct: 50 },
  },
```

### 4.2 포털 위키 상세 페이지 연동 (`src/portal/WikiHeroDetail.tsx:78-99`)

> `WikiHeroDetail.tsx`의 `heroContributesTo(syn, hero)` `switch (syn.id)` 구문에 아래 4개 `case`를 추가하면 위키 개별 영웅 상세 화면에서도 신규 4대 시너지 뱃지가 자동으로 노출된다.

```ts
    case 'kfa_reform_committee':
      return KFA_TRIO_IDS.has(hero.id);
    case 'meme_avengers':
      return MEME_AVENGERS_IDS.has(hero.id);
    case 'transcendent_four':
      return hero.rarity === 'TRANSCENDENT';
    case 'yeouido_underdog_strike':
      return hero.rarity === 'NORMAL' || hero.rarity === 'RARE';
```

---

## 5. 업적(`missions.ts`) · 소환 확률표(`summonRates.ts`) · 포털 부제 패치

### 5.1 `src/data/missions.ts` (`a_collect` & `a_stars` 108인 스케일업)

```ts
  {
    id: 'a_collect',
    name: '인맥 부자',
    desc: '보유 정치인·영웅 수',
    targets: [15, 35, 60, 85, 108],
    progress: (s) => Object.keys(s.ownedHeroes).length,
    reward: (step) => ({ dice: 5 + step * 2 }),
    titleGrant: { step: 5, title: '여의도 108성호 지배자' }, // 또는 기존 '인맥왕' 유지 가능
  },
  {
    id: 'a_stars',
    name: '초월 장인',
    desc: '보유 영웅 총 ★ 합계',
    targets: [20, 60, 140, 260, 450],
    progress: (s) => Object.values(s.ownedHeroes).reduce((sum, h) => sum + (h.stars || 0), 0),
    reward: () => ({ dia: 30000, dice: 3 }),
  },
```
*(참고: 기존 칭호 호환을 원하면 `titleGrant: { step: 5, title: '인맥왕' }` 그대로 두어도 완벽히 동작함!)*

### 5.2 `src/data/summonRates.ts` (Lv.6 및 Lv.8 해금 하이라이트 문구 갱신)

- **Lv.6 (`src/data/summonRates.ts:53`):**
  ```ts
  unlockHighlight: '신화 16인(한동훈·이준석·조국·민희진·역대 대통령 등) 해금!',
  ```
- **Lv.8 (`src/data/summonRates.ts:65` — 브리프 `#37` 필수 지정 문구):**
  ```ts
  unlockHighlight: '👑 초월 4인방 세종대왕·박정희·노무현·이순신 해금!',
  ```

### 5.3 포털 랜딩 부제 (`src/portal/LandingPage.tsx:239`)

- 현행: `subtitle="초월 1 · 신화 9 · 전설 9 · 에픽 9 · 레어 7 · 노말 9"`
- 교체: **`subtitle="초월 4 · 신화 16 · 전설 23 · 에픽 22 · 레어 19 · 노말 24"`** (`4+16+23+22+19+24 = 108` 정확 일치!)

---

## 6. `image-generator` 신규 64인 스프라이트 에셋 체크포인트 표 (`public/assets/heroes/<id>.png`)

> **공통 규격:** `512×512`, `2.5등신 SD 치비 캐리커처`, 굵은 다크 외곽선(`cel-shaded`), **전원 우측 3/4 시선(`facing 3/4 right`)**, 단색 순수 마젠타 배경(`#FF00FF`, 캐릭터 내부 마젠타 사용 금지).

| # | ID (`<id>.png`) | 등급 | 이름 | 우측 3/4 시선 SD 비주얼 & 상징 소품 핵심 디테일 |
|---:|---|---|---|---|
| 1 | `yi_ss` | TRANSCENDENT | 이순신 | 붉은 두정갑 철갑옷·장군 투구·긴 수염, 용머리 거북선 방패와 황금 장검 |
| 2 | `han_dh` | MYTHIC | 한동훈 | 단정한 가르마·뿔테 안경·네이비 수트·빨간 넥타이, 얼음 컵 제로콜라 + 반문 마이크 |
| 3 | `lee_js` | MYTHIC | 이준석 | 오렌지 넥타이 정장, 초록·흰색 따릉이 자전거 핸들 + 불타는 노트북 키보드 |
| 4 | `cho_gk` | MYTHIC | 조국 | 슬릭백 헤어·안경·네이비 코트, 두꺼운 법전 + 얼음 가르는 미니 쇄빙선 오라 |
| 5 | `yoo_sm` | MYTHIC | 유시민 | 은발 가르마·안경·전설의 흰색 면바지(백바지)·캐주얼 재킷, 만년필과 낚싯대 |
| 6 | `kim_gu` | MYTHIC | 김구 | 동그란 안경·콧수염·검정 두루마기 한복, 황금빛 『백범일지』와 태극 문화 서광 |
| 7 | `gwanggaeto` | MYTHIC | 광개토대왕 | 고구려 황금 절풍 투구·적색 찰갑, 철기군 창과 미니 광개토대왕릉비 비석 |
| 8 | `chun_dh` | MYTHIC | 전두환 | 반짝이는 대머리 정수리·정장·빨간 넥타이, `'290,000₩'` 찍힌 텅 빈 통장 방패 |
| 9 | `syngman_rhee` | MYTHIC | 이승만 | 흰 눈썹·한복 두루마기·지팡이, 빈티지 스탠드 라디오 마이크와 프린스턴 학위봉 |
| 10 | `min_hj` | MYTHIC | 민희진 | 파란 볼캡 모자·초록-흰색 줄무늬 티셔츠·긴 생머리, 양손 기자회견 마이크 뭉치 |
| 11 | `hong_mb` | LEGEND | 홍명보 감독 | 단정한 정장·붉은 넥타이, 크루아상 담긴 동네 빵집 종이봉투 + 축구 전술판 |
| 12 | `klinsmann` | LEGEND | 클린스만 감독 | 금발 웨이브·트레이닝 점퍼·치아 만개 해맑은 미소, 야자수 그려진 Zoom 노트북 |
| 13 | `chung_mg` | LEGEND | 정몽규 회장 | 안경·네이비 정장·붉은 넥타이, 거대한 『축구의 시대』 하드커버 책 방패 |
| 14 | `gwajeup_sy` | LEGEND | 과즙세연 | 화이트 오프숄더 여름 코디·긴 흑발, LA 야자수 횡단보도 표지판 + 상큼 오렌지 오라 |
| 15 | `lucky_vicky` | LEGEND | 럭키비키 원영적 사고 | 반짝이는 아이돌 트위드 투피스·긴 웨이브 헤어, 갓 구운 빵 바구니와 대형 네잎클로버🍀 |
| 16 | `oh_ey` | LEGEND | 오은영 박사 | 트레이드마크 풍성한 볼륨 사자머리·진주 목걸이·화이트 정장, 금쪽이 상담 클립보드 |
| 17 | `choo_ma` | LEGEND | 추미애 | 칼단발·파란 정장 재킷, 불꽃 튀는 대형 의사봉과 『소설 금지』 법전 |
| 18 | `oh_sh` | LEGEND | 오세훈 | 깔끔한 가르마 정장, 세빛섬·한강 리버버스 모형에서 뿜어져 나오는 물줄기 레이저 |
| 19 | `na_kw` | LEGEND | 나경원 | 버건디 정장 재킷·단정한 웨이브 헤어, 번쩍 치켜든 전설의 빨간 쇠지렛대(빠루) |
| 20 | `yoo_sm2` | LEGEND | 유승민 | 은발 섞인 가르마·하늘색 넥타이 정장, 그래프 가득한 경제학 예산 보고서 뭉치 |
| 21 | `jung_cr` | LEGEND | 정청래 | 뿔테 안경·파란 넥타이 정장, 잔상 남을 만큼 빠르게 내리치는 법사위 의사봉 + 레드카드 |
| 22 | `park_jw` | LEGEND | 박지원 | 은발·안경·초록 넥타이 정장, 방송국 라디오 마이크 3개와 고급 정보 수첩 |
| 23 | `baek_jw` | LEGEND | 백종원 대표 | 흰 요리사복·검정 앞치마·푸근한 미소, 불타는 대형 중식 웍과 폭포처럼 쏟아지는 설탕 포대 |
| 24 | `faker_goat` | LEGEND | 대상혁 | 둥근 안경·블랙&레드 T1풍 재킷·5개 황금 별 왕관 오라, 입술에 검지 댄 `'쉿'` 포즈 |
| 25 | `lee_yj` | EPIC | 이영지 | 노란 트랙수트·빨간 비니/헤어밴드·선글라스, 음파 폭발하는 황금 핸드 마이크 |
| 26 | `joo_hy` | EPIC | 주현영 인턴기자 | 단발머리·한쪽 귀 무선 이어폰·정장 재킷, 땀방울 흘리며 두 손으로 쥔 취재 수첩 |
| 27 | `tzuyang` | EPIC | 먹방 여신 쯔양 | 캐주얼 노란 가디건·밝은 미소, 양손에 산더미처럼 쌓인 라면 냄비와 대형 고기 접시 방패 |
| 28 | `frozen_cat` | EPIC | 한강 고양이 앵커 | 고양이 귀 겨울 모자·하늘색 아나운서 패딩, 얼음 결정 위를 걷는 치즈냥이 + 뉴스 마이크 |
| 29 | `maratang_girl` | EPIC | 마라탕후루 소녀 | 양갈래 만두머리·빨간 에이프런, 한 손엔 매운 마라탕 그릇·한 손엔 반짝이는 딸기 탕후루 꼬치 |
| 30 | `pungja_mc` | EPIC | 풍자 | 화려한 풀메이크업·빨간 라이더 재킷, 반으로 확 찢어버리는 『또간집』 맛집 포스터 |
| 31 | `chimchakman` | EPIC | 침착맨 | 덥수룩한 수염·초록 후드티·헤드셋, 푹신한 소파 방패에 비스듬히 기대 귀 긁는 킹받는 표정 |
| 32 | `kim_egg` | EPIC | 김계란 | 빛나는 민머리·까만 선글라스·덥수룩한 검은 수염·전술 조끼, 프로틴 통 들고 근육 포징 |
| 33 | `lee_ny` | EPIC | 이낙연 | 은발 단정한 가르마·안경·청록색 넥타이 정장, 깨알 글씨 작은 수첩과 막걸리 사발 |
| 34 | `won_hr` | EPIC | 원희룡 | 빨간 현장 점퍼·진한 눈썹, 고속도로 노선도 칠판과 길쭉한 일타강사 지시봉 |
| 35 | `kim_jp` | EPIC | 김종필 | 올백 은발·틴트 선글라스·초록빛 정장, 가슴 앞에 펼친 클래식 아코디언과 중절모 |
| 36 | `roh_tw` | EPIC | 노태우 | 큼직한 복귀(耳)·온화한 미소·네이비 정장, 물결 오라가 감도는 둥근 완충 방패 |
| 37 | `ralo_coin` | EPIC | 랄로 2400 | 짧은 반삭 머리·둥근 틴트 선글라스·트레이닝복, 파란 폭락 코인 차트 모니터 들고 절규 |
| 38 | `mimiminu` | RARE | 미미미누 | 교복풍 네이비 재킷·노란 넥타이·하이텐션 표정, 수능 성적표 등급 스캐너와 인터뷰 마이크 |
| 39 | `campaign_trot` | RARE | 유세차 트로트 가수 | 눈부신 빨간 스팽글 반짝이 재킷·나비넥타이, 대형 유세차 스피커와 에코 마이크 |
| 40 | `campaign_dancer` | RARE | 선거 율동 알바생 | 파란 유세 바람막이·썬캡·몸보다 큰 왕손 흰장갑, 발랄한 브이(V) 칼군무 포즈 |
| 41 | `rookie_prosecutor` | RARE | 특수부 막내 검사 | 다크서클·안경·검정 정장, 턱 밑까지 쌓아 올린 파란색 플라스틱 압수수색 박스 |
| 42 | `policy_aide` | RARE | 5급 정책 보좌관 | 뿔테 안경·걷어붙인 셔츠·국회 공무원증, 입에 문 홍삼 스틱 + 밤샘 국감 질의서 뭉치 |
| 43 | `broadcast_pd` | RARE | 국회 카메라 감독 | 촬영 조끼·야구모자·헤드셋, 오른쪽 어깨에 짊어진 거대한 방송국 4K ENG 카메라 |
| 44 | `poll_expert` | RARE | 여론조사 평론가 | 회색 정장·안경·노란 넥타이, 빨강·파랑 원그래프/막대그래프 상황판 보드 |
| 45 | `coin_ant` | RARE | 물린 코인 개미 | 파란 후드티·빨간 『가즈아』 머리띠·눈물 자국, `-82%` 찍힌 스마트폰과 라면 컵 |
| 46 | `daechi_mom` | RARE | 대치동 라이딩 맘 | 고급 트위드 코트·진주 목걸이·우아한 업스타일 헤어, 황금 시간표와 의대 기출 봉투 |
| 47 | `protein_bro` | RARE | 여의도 헬창 브로 | 정장 바지에 터질 듯한 빨간 민소매 짐웨어, 프로틴 셰이커 물통과 20kg 덤벨 방패 |
| 48 | `delivery_rider` | RARE | 여의도 폭주 라이더 | 민트색 라이더 조끼·풀페이스 헬멧, 등 뒤 따끈한 김 나는 배달통과 속도 잔상 |
| 49 | `cherry_couple` | RARE | 윤중로 벚꽃 커플 | 봄 베이지 커플룩·하트 선글라스, 흩날리는 연분홍 벚꽃 가지와 셀카봉 플래시 |
| 50 | `convenience_alba` | NORMAL | 여의도 야간 편돌이 | 파란 편의점 조끼·다크서클 반쯤 감긴 눈, 바코드 스캐너 권총과 폐기 삼각김밥 방패 |
| 51 | `stock_scammer` | NORMAL | 리딩방 무료체험 강사 | 번들거리는 올백 머리·금빛 넥타이·선글라스, 가짜 수익률 금괴 차트 태블릿 |
| 52 | `kiosk_auntie` | NORMAL | 국회 매점 사장님 | 갈색 조끼·인자한 파마머리, 금박 국회 로고 찍힌 홍삼정 선물세트 박스 |
| 53 | `yeouido_cat` | NORMAL | 국회 마당 길고양이 | 목에 『명예의원』 리본 단 통통한 치즈태비 길고양이, 날카로운 앞발 냥냥펀치와 연어 캔 |
| 54 | `assembly_librarian` | NORMAL | 국회 도서관 사서 | 동그란 안경·단정한 남색 정장, 입술에 댄 `'쉿'` 손가락과 두꺼운 금장 육법전서 |
| 55 | `shredder_bot` | NORMAL | 영수증 자동 파쇄기 | 은회색 사무용 대형 파쇄기 로봇 캐릭터, 입에서 뿜어져 나오는 하얀 영수증 종이 눈보라 |
| 56 | `party_desk` | NORMAL | 당사 안내 데스크 | 깔끔한 버건디 유니폼·헤드셋·친절한 영업용 미소, 방문증 패드와 종이컵 믹스커피 쟁반 |
| 57 | `hearing_viewer` | NORMAL | 청문회 방청객 | 파란 점퍼·방청객 명찰·안경, 팝콘 통과 실시간 댓글 치는 스마트폰 |
| 58 | `solo_protester` | NORMAL | 1인 시위 피켓맨 | 노란 우비·방한 귀마개, 양손으로 굳건히 든 대형 『규탄!』 나무 피켓 방패와 보온병 |
| 59 | `banner_remover` | NORMAL | 불법 현수막 철거반 | 주황색 안전 조끼·안전모, 긴 장대 수거용 낫/커터와 둘둘 말린 철거 현수막 다발 |
| 60 | `tongjang_nim` | NORMAL | 지역구 20년차 통장님 | 뽀글 파마머리·빨간 꽃무늬 조끼, 확성기 메가폰과 요구르트 다섯 병 꾸러미 |
| 61 | `line9_commuter` | NORMAL | 9호선 급행 출근러 | 구겨진 회색 정장·노이즈캔슬링 헤드폰, 끊어진 지하철 손잡이 꽉 쥔 강철 버티기 자세 |
| 62 | `park_runner` | NORMAL | 여의도 공원 러닝크루 | 형광 파란 러닝 싱글렛·미러 스포츠 고글·스마트워치, 에너지 젤과 물병 들고 질주 |
| 63 | `flyer_alba` | NORMAL | 선거공보물 봉투 알바 | 편한 트레이닝복·양손 열 손가락 빨간 고무 골무, 부채처럼 펼친 선관위 공보물 봉투 5장 |
| 64 | `parking_marshal` | NORMAL | 국회 주차장 경광봉 요원 | 남색 제복·흰 장갑·호루라기, 양손에 X자로 교차해 빛나는 빨간 LED 주차 경광봉 |
