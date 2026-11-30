# 정치인 키우기 v1.0 — 로스터 2배 대확장 명세서 (`22인 → 44인`)

> **작성:** `meme-researcher` (Gemini 4 Carbon) — *코디네이터 추가 지시(#25: 이재명·윤석열 실명 승격 + 문재인·홍준표 듀얼폼 합류) 완벽 반영본*
> **대상:** `coordinator`, Neon Extra 구현 워커 (`characters.ts` / `dialogues.json` / `missions.ts` / `summonRates.ts` / 포털 UI), `image-generator` (신규 일러스트 24종)
> **원칙:** 혐오·비하 표현 ZERO, **보수 12 : 진보 12 : 제3지대 12 : 역사 8 완벽한 기계적 중립 황금비**, 한국 정치 밈 역사의 전설적 명장면과 여의도 생활밀착 블랙코미디 총집합. 모든 타입(`SkillVfxType`, `effectType`, `SdVisualSpec`)은 현행 `src/types/game.ts` 및 `BattleScene.ts` 런타임 분기와 **100% 무수정 호환**된다.

---

## 0. 확장 요약 & 44인(기존 22인 × 2배) 밸런스 매트릭스

1. **현역·대선 빅4 실명화 & 듀얼폼 완성 (#25 반영):**
   - 기존 `bulletproof_leader`(`방탄 대표`) → **`이재명` (신화 `MYTHIC` 승격, ID·기존 듀얼폼 PNG 하위호환 100% 유지!)**
   - 기존 `prosecutor_boss`(`검사 출신 당대표`) → **`윤석열` (신화 `MYTHIC` 승격, ID·기존 듀얼폼 PNG 하위호환 100% 유지!)**
   - 신규 추가 **`문재인` (`moon_ji`, 신화 `MYTHIC`, 역사/진보, 서폿, ✨/🌶️ 듀얼폼 2종)**
   - 신규 추가 **`홍준표` (`hong_jp`, 전설 `LEGEND`, 보수, 원딜, ✨/🌶️ 듀얼폼 2종)**
2. **전설의 한국 정치 컬트 밈 9인 (전설 4 · 에픽 5):** `허경영`, `강기갑`, `김무성`, `안철수`, `김문수`, `이정현`, `심상정`, `전원책`, `손학규`
3. **여의도 생활밀착 잡캐 11인 (레어 4 · 노말 7):** 세븐나이츠 키우기급 30연차 가챠 손맛과 파견·도감 수집 루프를 책임질 여의도 생태계 명품 조연진!

### 0.1 등급별 분포 (`22인 → 44인`, 정확히 2.0배 확장)

| 등급 (`Rarity`) | 기존 | 변경/신규 | 합계 | 주요 구성 (전원 신화 듀얼폼 완비!) |
|---|---:|---:|---:|---|
| **초월 특전 (`TRANSCENDENT`)** | 1 | 0 | **1** | `sejong`(세종대왕) |
| **신화 (`MYTHIC`)** | 6 | **승격 2 + 신규 1** | **9** | 기존 6대통령 + **`moon_ji`(문재인·신규)** + **`bulletproof_leader`(이재명·승격)** + **`prosecutor_boss`(윤석열·승격)** *(전원 ✨/🌶️ 듀얼폼 & 궁극기 컷인 발동!)* |
| **전설 (`LEGEND`)** | 6 | **승격 -2 + 신규 5** | **9** | 기존 4(`용혜인` 듀얼폼 등) + **`hong_jp`(홍준표·듀얼폼)** + `heo_ky`(허경영), `kang_kg`(강기갑), `kim_ms`(김무성), `ahn_cs`(안철수) |
| **에픽 (`EPIC`)** | 4 | **+5** | **9** | 기존 4 + `kim_msu`(김문수), `lee_jh`(이정현), `sim_sj`(심상정), `jeon_wc`(전원책), `son_hk`(손학규) |
| **레어 (`RARE`)** | 3 | **+4** | **7** | 기존 3 + `assembly_guard`(국회 경위), `scoop_reporter`(특종기자), `stenographer_ace`(수석 속기사), `election_five_timer`(낙선 5수생) |
| **노말 (`NORMAL`)** | 2 | **+7** | **9** | 기존 2 + `carnival_driver`(카니발 기사), `intern_secretary`(9급 인턴), `cafeteria_auntie`(구내식당 이모님), `ars_poll_bot`(ARS 전화기), `district_councilor`(지역구 구의원), `picket_parttimer`(피켓 알바), `bungeoppang_vendor`(붕어빵 사장님) |
| **총계** | **22** | **+22** | **44** | 신규 생성 필요 PNG **총 24장** (`moon_ji` 2장 + `hong_jp` 2장 + 단일 폼 20장) |

### 0.2 진영 & 역할 황금 밸런스 검증 (`12 : 12 : 12 : 8`)

- **진영 균형 (주 진영 기준 — 소수점 하나 없는 12 : 12 : 12 동수!):**
  - **보수 (`CONSERVATIVE`):** **12명** (`윤석열`, `홍준표`, `김무성`, `필리버스터 마라토너`, `김문수`, `이정현`, `전원책`, `삭발 결사대장`, `강성 유튜브 논객`, `지방선거 낙선 5수생`, `의전 카니발 베테랑 기사`, `지역구 생활밀착 구의원`) *(+ 역사/제3 서브 보수 5명 = 총 17명 기여)*
  - **진보 (`PROGRESSIVE`):** **12명** (`이재명`, `용혜인`, `강기갑`, `청문회 호통왕`, `단식 투쟁 19일차`, `심상정`, `위성정당 복제술사`, `여의도 수석 대변인`, `국회 출입 특종기자`, `초선 의원 인턴`, `9급 인턴 비서`, `여의도 피켓 단기알바`) *(+ 역사/제3 서브 진보 4명 = 총 16명 기여)*
  - **제3지대 (`THIRD_PARTY`):** **12명** (`허경영`, `안철수`, `손학규`, `빅텐트 설계자`, `선택적 기억상실 증인`, `4선 철새 정치인`, `국회 본회의장 경위`, `국회 수석 속기사`, `특활비 보급관`, `국회 구내식당 이모님`, `ARS 여론조사 전화기`, `국회의사당역 붕어빵 사장님`)
  - **역사 (`HISTORICAL`):** **8명** (`세종대왕`, `박정희`, `노무현`, `이명박`, `박근혜`, `김대중`, `김영삼`, **`문재인`**) *(+ 레어 `assembly_guard` 서브 역사 1명으로 제주 연수원 파견 보너스 지원!)*
- **역할군 분포 (10인 덱 조합 최적화):**
  - **탱커 (`TANK`):** **8명** (`김영삼`, `이재명`, `단식 투쟁 19일차`, `선택적 기억상실 증인`, `이정현`, `국회 본회의장 경위`, `의전 카니발 베테랑 기사`, `여의도 피켓 단기알바`)
  - **근딜 (`MELEE`):** **11명** (`박정희`, `이명박`, `윤석열`, `강기갑`, `김무성`, `삭발 결사대장`, `전원책`, `4선 철새 정치인`, `지방선거 낙선 5수생`, `초선 의원 인턴`, `지역구 생활밀착 구의원`)
  - **원딜 (`RANGED`):** **13명** (`세종대왕`, `노무현`, `박근혜`, `홍준표`, `허경영`, `안철수`, `청문회 호통왕`, `김문수`, `위성정당 복제술사`, `강성 유튜브 논객`, `국회 출입 특종기자`, `ARS 여론조사 전화기`, `국회의사당역 붕어빵 사장님`)
  - **서폿 (`SUPPORT`):** **12명** (`김대중`, `문재인`, `용혜인`, `필리버스터 마라토너`, `심상정`, `손학규`, `빅텐트 설계자`, `여의도 수석 대변인`, `국회 수석 속기사`, `특활비 보급관`, `9급 인턴 비서`, `국회 구내식당 이모님`)

### 0.3 `image-generator` 공통 아트 디렉션 규칙 (필독)

1. **방향성 (`BattleScene.ts:1776` 규격):** 모든 영웅 캐릭터는 반드시 **우측(3/4 오른쪽, `facing 3/4 right`)** 을 바라보도록 그린다. (몬스터가 좌측을 보며 우측에서 스폰되므로 아군 영웅은 우측을 봐야 후진 문워크가 발생하지 않음!)
2. **배경 크로마키:** 그라데이션·바닥 그림자 번짐이 전혀 없는 단색 **`#FF00FF` (순수 마젠타, RGB 255,0,255)** 배경. 캐릭터 의상·오라·소품에는 마젠타/핫핑크 계열 색상을 절대 쓰지 않는다.
3. **비율 & 화풍:** `2.5등신 SD 치비(Chibi) 캐리커처`, 굵고 선명한 다크 네이비/블랙 셀 셰이딩 외곽선(`bold dark cel-shaded outlines`), 세븐나이츠 키우기 감성의 익살스러운 표정 과장과 상징 소품 강조, 전신(`512×512` 정사각 여백 8% 확보).

---

## 1. Part 0 — 대선 빅4 실명 승격 & 신규 듀얼폼 (`이재명` · `윤석열` · `문재인` · `홍준표`)

### 1.0A 이재명 (`bulletproof_leader` 승격 — 기존 ID & 듀얼폼 PNG 그대로 사용!)
- **변경 포인트:** 기존 `id: 'bulletproof_leader'`를 그대로 유지해 로컬 세이브·덱·잠재력·PvP 기본 스냅샷(`BattleScene.ts:1085`)·기존 이미지(`bulletproof_leader_pro.png` / `bulletproof_leader_anti.png`) **무결성 100% 보존**! 등급을 `LEGEND → MYTHIC`(`isPresident: true`)으로 승격하여 궁극기 발동 시 **신화 전용 컷인**이 터지도록 격상.
- **스탯 (신화 탱커):** `baseAtk: 265, baseHp: 2880, baseDef: 138, attackRange: 58, attackSpeed: 1.04, moveSpeed: 102`, 스킬 배율 `2.3 → 3.2`.
- **듀얼폼 카피:**
  - ✨ 지지 (`PRO`): `사이다 행정가 · 기본사회` (`proTitle: '억강부약 실용주의 행정가'`, `proUltName: '기본사회 민생 절대 방벽'`)
  - 🌶️ 풍자 (`ANTI`): `5겹 케블라 풀아머 · 법카 초밥` (`antiTitle: '체포동의안 반사 5겹 방탄맨'`, `antiUltName: '5겹 케블라 불체포 방탄막'`)

### 1.0B 윤석열 (`prosecutor_boss` 승격 — 기존 ID & 듀얼폼 PNG 그대로 사용!)
- **변경 포인트:** 기존 `id: 'prosecutor_boss'` 유지(`prosecutor_boss_pro.png` / `prosecutor_boss_anti.png` 그대로 활용!), 등급을 `LEGEND → MYTHIC`(`isPresident: true`)으로 승격해 이재명과 정확히 1:1 신화 라이벌 구도 완성!
- **스탯 (신화 근딜):** `baseAtk: 335, baseHp: 2280, baseDef: 108, attackRange: 64, attackSpeed: 1.26, moveSpeed: 118`, 스킬 배율 `3.6 → 4.1`.
- **듀얼폼 카피:**
  - ✨ 지지 (`PRO`): `공정과 상식 · 강골 특수부` (`proTitle: '사람에 충성하지 않는 법치의 검'`, `proUltName: '공정과 상식 5연속 영장 심판'`)
  - 🌶️ 풍자 (`ANTI`): `격노 어퍼컷 · 대파 875원` (`antiTitle: '바이든 날리면 · 압수수색왕'`, `antiUltName: '격노 어퍼컷 & 파란박스 폭격'`)

### 1.0C 문재인 (`moon_ji`) — 신규 신화 · 서폿 · 역사 (서브: 진보, `isPresident: true`) [듀얼폼 2종]
- **밈 고증:** ✨ 지지 측의 **「사람이 먼저다 · 운명 · 흰 풍산개 마루·곰이 · 판문점 도보다리 평화 외교」** vs 🌶️ 풍자 측의 **「A4용지 30장 없이는 한 줄도 못 읽는 낭독기 · 부동산 자신 있습니다 · 평산책방지기 수면 화법」**!
- **전투 메커니즘:** `vfx: 'SLEEP_FILIBUSTER'` + `effectType: 'AOE_SLEEP_CDR'` — 나긋나긋한 담화문(또는 끝없는 A4 낭독)으로 적 전체에 **3.2초 강제 수면(`Zzz`)** 을 부여하고 아군 전원의 **스킬 쿨타임을 1.5초 단축**!
- **듀얼폼 SD 아트 프롬프트 (2장):**
  - **`moon_ji_pro.png` (`/assets/heroes/moon_ji_pro.png`):**
    > `2.5-head SD chibi Korean political RPG character of Moon Jae-in (supporter heroic form), facing 3/4 right, neat silver-gray parted hair, round rimless glasses, warm gentle benevolent smile, wearing a tailored dark navy suit with a sky-blue tie, holding an olive-branch peace book glowing with soft golden-blue light while a cute fluffy white Korean Pungsan puppy sits happily beside his feet, serene healing aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
  - **`moon_ji_anti.png` (`/assets/heroes/moon_ji_anti.png`):**
    > `2.5-head SD chibi Korean political satire RPG character of Moon Jae-in (satire caricature form), facing 3/4 right, silver hair and round glasses, wearing a beige countryside bookstore apron over a casual shirt, squinting closely and reading in a sleepy monotone from an absurdly gigantic overflowing 30-page stack of white A4 papers cascading down to the floor, floating blue "Zzz" sleep bubbles and tiny house-chart doodles drifting around him, comedic caricature, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 1.0D 홍준표 (`hong_jp`) — 신규 전설 · 원딜 · 보수 [듀얼폼 2종]
- **밈 고증:** ✨ 지지 측의 **「모래시계 스타 검사 · 홍카콜라 촌철살인 사이다 직설」** vs 🌶️ 풍자 측의 **「무야홍~! · 그건 니 생각이고! · 청년의꿈 3글자 단답 폭주 · 독고다이 노빠꾸 포병」**! (진보 전설 듀얼폼 `용혜인`에 대응하는 보수 전설 듀얼폼 간판!)
- **전투 메커니즘:** `vfx: 'HEARING_LASER'` + `effectType: 'PIERCE_LASER_BLEED'` — 톡 쏘는 홍카콜라 탄산 직설 레이저로 본회의장 끝까지 적 전체를 일직선 관통 타격(`cooldownSec: 7.0`, `damageMultiplier: 3.6`).
- **듀얼폼 SD 아트 프롬프트 (2장):**
  - **`hong_jp_pro.png` (`/assets/heroes/hong_jp_pro.png`):**
    > `2.5-head SD chibi Korean political RPG character of Hong Joon-pyo (supporter heroic form), facing 3/4 right, iconic sharp dark arched eyebrows, neat silver-black hair, confident charismatic grin, wearing a sharp charcoal suit with a bright crimson red tie, holding a gleaming golden hourglass ("Sandglass prosecutor") in one hand and pointing a red microphone forward shooting refreshing golden-blue sonic beams, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
  - **`hong_jp_anti.png` (`/assets/heroes/hong_jp_anti.png`):**
    > `2.5-head SD chibi Korean political satire RPG character of Hong Joon-pyo (satire caricature form), facing 3/4 right, exaggerated fierce arched eyebrows and cool dark sunglasses, wearing a bright red varsity bomber jacket, aiming an exploding giant fizzing dark-brown cola bottle cannon ("Hong-Ca Cola") blasting foamy golden-orange soda laser beams while holding a small tablet board showing a speech stamp, fiery red comedic aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

---

## 2. Part 1 — 전설의 한국 정치 컬트 밈 영웅 9인 (전설 4 · 에픽 5)

> 9인 전원은 단일 스프라이트(`/assets/heroes/<id>.png`)로 즉시 동작하며, `dialogues.json`에 `proLines` / `antiLines` / `proUltLine` / `antiUltLine`을 모두 수록해 **✨ 지지 / 🌶️ 풍자 모드 전환 시 대사가 실시간으로 바뀐다.**

### 2.1 허경영 (`heo_ky`) — 전설 · 원딜 · 제3지대
- **밈 고증:** *"내 눈을 바라봐 넌 행복해지고~"* · 무중력 공중부양 · 축지법 · 백궁 에너지 · *"나라에 돈이 없는 게 아니라 도둑놈이 많은 겁니다!"* · 매달 국민배당금 150만 원 공약 본좌.
- **전투 메커니즘:** `vfx: 'ASTRAL_MISSILES'` + `effectType: 'EVASION_MISSILES'` — **5.5초간 회피율 90%(`축지법`)** 버프 + 눈빛에서 백궁 우주 유도탄 5발 발사.
- **SD 아트 프롬프트 (`public/assets/heroes/heo_ky.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Heo Kyung-young, facing 3/4 right, levitating mid-air in zero gravity with arms outstretched confidently, wearing a crisp dark navy suit with a bright crimson red tie and shiny dress shoes, slicked-back black hair, intense hypnotic wide eyes glowing with golden-cyan cosmic rings ("Look into my eyes"), floating 50,000-won golden banknotes orbiting around him, bold dark cel-shaded outlines, vibrant mobile game sprite art, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.2 강기갑 (`kang_kg`) — 전설 · 근딜 · 진보 (서브: 제3지대)
- **밈 고증:** 2009년 국회 사무총장실 탁자 위에서 하얀 두루마기 자락과 긴 흰 수염을 휘날리며 솟구쳐 오른 대한민국 정치 짤방 역사의 정점 **「국회 공중부양 (강달프 무중력 승룡권)」**!
- **전투 메커니즘:** `vfx: 'GAVEL_SMASH'` + `effectType: 'TRIPLE_STUN'` — 무중력 도약 후 전장을 내리찍어 화면 진동 + 전방 다수 적 극딜 및 **1.6초 기절**.
- **SD 아트 프롬프트 (`public/assets/heroes/kang_kg.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Kang Ki-gap, facing 3/4 right, mid-air zero-gravity martial arts leap pose high off the ground, flowing white/cream traditional Korean durumagi hanbok overcoat fluttering dramatically, iconic long white wizard-like beard and mustache, fierce righteous expression slamming down a wooden assembly gavel with golden shockwave sparks, bold dark cel-shaded outlines, mobile RPG unit sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.3 김무성 (`kim_ms`) — 전설 · 근딜 · 보수
- **밈 고증:** 김포공항 입국장에서 정면을 시크하게 응시한 채 눈길조차 주지 않고 초록색 캐리어를 수행원에게 스르륵 밀어 패스한 외신 진출 월드클래스 밈 **「노룩패스 (No-Look Pass)」** + 부산 영도다리 **「옥새 들고 나르샤」**!
- **전투 메커니즘:** `vfx: 'MIGRATORY_BLINK'` + `effectType: 'BLINK_GUARANTEED_CRIT'` — 정면만 바라보며 가장 약한 적 배후로 파고들어 초록 캐리어 노룩 기습으로 **100% 확정 치명타**를 꽂는다.
- **SD 아트 프롬프트 (`public/assets/heroes/kim_ms.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Kim Moo-sung, facing 3/4 right, deadpan cool stoic expression staring straight ahead without looking at his hand while casually sliding a dark forest-green rolling travel suitcase with one hand ("No-Look Pass"), wearing an olive-gray quilted field vest over a dress shirt and dark slacks, wearing a classic green octagonal flat cap, holding a golden-red party seal stamp in the other hand, dynamic motion lines on the rolling suitcase, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.4 안철수 (`ahn_cs`) — 전설 · 원딜 · 제3지대 (서브: 보수)
- **밈 고증:** 대선 TV토론 불멸의 명장면 **「제가 MB 아바타입니까?! / 누굽니까?!」** + V3 백신 개발자 + 손가락 하트 + 풀코스 마라톤 **「강철수」**!
- **전투 메커니즘:** `vfx: 'CLONE_SUMMON'` + `effectType: 'SUMMON_CLONES'` — *"제가 아바타입니까?!"* 사자후와 함께 전장에 진짜 **V3 홀로그램 아바타 분신 2기**를 소환하여 합동 사격!
- **SD 아트 프롬프트 (`public/assets/heroes/ahn_cs.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Ahn Cheol-soo, facing 3/4 right, rolled-up white dress shirt sleeves with a blue-and-orange striped tie and marathon runner headband, neat parted black hair with gentle eyebrows but shouting passionately with both fists clenched ("Am I an avatar?!"), glowing cyan V3 antivirus shield hologram and a translucent miniature blue hologram clone floating beside his shoulder, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.5 김문수 (`kim_msu`) — 에픽 · 원딜 · 보수
- **밈 고증:** 119 상황실 통화가 낳은 대한민국 전화 밈 역사상 부동의 1위 **「나 도지삽니다! 김문수 도지삽니다! 거기 이름이 뭐요?! 관등성명 대세요!」**!
- **전투 메커니즘:** `vfx: 'HEARING_LASER'` + `effectType: 'PIERCE_LASER_BLEED'` — 빨간 비상 수화기에 대고 불호령을 내려 전장을 일직선 관통하는 관등성명 초음속 레이저 발사.
- **SD 아트 프롬프트 (`public/assets/heroes/kim_msu.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Kim Moon-soo, facing 3/4 right, wearing a bright yellow-khaki civil defense governor field jacket over a suit with glasses and neat short dark hair, holding a classic bright red corded emergency telephone receiver to his ear and shouting authoritatively ("I am the Governor! State your name and rank!") with booming golden-blue soundwave rings shooting forward, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.6 이정현 (`lee_jh`) — 에픽 · 탱커 · 보수
- **밈 고증:** 전 국민이 결과를 기억하는 불멸의 내기 어록 **「탄핵 가결되면 내 손에 장을 지진다!」** + 순천 자전거 민생 투어 + 춘장 밈!
- **전투 메커니즘:** `vfx: 'BULLETPROOF_DOME'` + `effectType: 'SELF_DMG_REDUCE_TAUNT'` — 펄펄 끓는 전통 옹기 장독대 열기 방벽으로 디버프 해제 + **6초 피해 대폭 감소·도발·자가 회복**을 수행하는 보수 진영 간판 에픽 탱커!
- **SD 아트 프롬프트 (`public/assets/heroes/lee_jh.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Lee Jung-hyun, facing 3/4 right, wearing a red campaign windbreaker vest and a rustic straw hat slung on his back, sweating comically with a fiercely determined expression while holding a giant bubbling traditional brown Korean earthenware jangdokdae pot glowing with fiery orange steam as a heavy tank shield, warm comedic caricature, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.7 심상정 (`sim_sj`) — 에픽 · 서폿 · 진보 (서브: 제3지대)
- **밈 고증:** **"1번·2번 말고 심상정!"** · 노란 재킷의 **「심블리 / 사자후 토론왕 / 대선 완주 장인 / 2초 김고은 밈」**!
- **전투 메커니즘:** `vfx: 'GUITAR_WAVE'` + `effectType: 'AOE_STUN_CRIT_BUFF'` — 노란 확성기 3단 음파 링(`0xfacc15` 시그니처 노란색!)으로 적 전체 **2.2초 기절** + 아군 전원 **치명타 피해 7초 대폭 상승**!
- **SD 아트 프롬프트 (`public/assets/heroes/sim_sj.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Sim Sang-jung, facing 3/4 right, iconic neat short bob hair, wearing a bright canary-yellow tailored blazer jacket over a white blouse, energetic charismatic smile while shouting into a bright yellow megaphone with three fingers raised ("Neither #1 nor #2!"), concentric golden-yellow soundwave rings radiating outward, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.8 전원책 (`jeon_wc`) — 에픽 · 근딜 · 보수
- **밈 고증:** 『썰전』이 낳은 레전드 유행어 **「모두 단두대로!! (올 단두대!)」** + **"허허허! 이 친구 봐라!"** + 조강특위 문자 해촉 역관광 서사!
- **전투 메커니즘:** `vfx: 'GAVEL_SMASH'` + `effectType: 'AOE_DISPEL_DEF_BUFF'` — 호탕한 웃음과 함께 황금 단두대 의사봉을 내리찍어 전방 다수 적 강타 및 **1.6초 기절**.
- **SD 아트 프롬프트 (`public/assets/heroes/jeon_wc.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Jeon Won-chaek, facing 3/4 right, silver-gray parted hair and round wire-frame glasses, wearing a classic dark charcoal three-piece suit with a burgundy tie, laughing heartily ("Huhuhu!") with fiery dramatic eyebrows while raising an oversized ornate golden wooden judge gavel shaped like a toy comic guillotine frame, golden lightning sparks, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 2.9 손학규 (`son_hk`) — 에픽 · 서폿 · 제3지대 (서브: 진보)
- **밈 고증:** 명카피 **「저녁이 있는 삶」**, 전남 강진 **「만덕산 토굴 은둔 2년(수염 도인)」**, 그리고 중대 발표만 하면 초대형 뉴스가 터져 1면을 뺏기는 불멸의 **「손학규 징크스 (이슈 블랙홀)」**!
- **전투 메커니즘:** `vfx: 'SLEEP_FILIBUSTER'` + `effectType: 'AOE_SLEEP_CDR'` — *"저녁이 있는 삶! 전원 6시 칼퇴근!"* 선포로 적 전체에 **3.2초 퇴근 숙면**을 걸고 아군 전원의 **스킬 쿨타임을 1.5초 단축**.
- **SD 아트 프롬프트 (`public/assets/heroes/son_hk.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of Sohn Hak-kyu, facing 3/4 right, dressed as a wise yet comedically unlucky mountain hermit hiker in a khaki trekking jacket with a bamboo walking cane and a glowing crescent moon lantern ("Life with Evenings"), scruffy gray beard and round glasses, calm gentle smile while swirling newspaper "BREAKING NEWS" pages blow past him in the wind, starry twilight blue-gold aura, bold dark cel-shaded outlines, mobile RPG sprite, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

---

## 3. Part 2 — 여의도 생활밀착 잡캐 11인 (레어 4 · 노말 7)

### 3.1 레어 (`RARE`) 4종 요약 & 아트 프롬프트

| ID | 이름 / 칭호 | 역할 · 진영 | 스킬 (`vfx` / `effectType`) | 핵심 풍자 포인트 |
|---|---|---|---|---|
| `assembly_guard` | **국회 본회의장 경위**<br>`동물국회 인간 바리케이드` | `TANK`<br>`THIRD_PARTY` *(sub: `HISTORICAL`)* | **본회의장 인간 스크럼**<br>`BULLETPROOF_DOME` / `SELF_DMG_REDUCE_TAUNT` | 제헌국회 이래 빠루·소화기·공중부양을 맨몸으로 막아낸 수문장! *(서브 `HISTORICAL`로 제주 연수원 파견 보너스 해결!)* |
| `scoop_reporter` | **국회 출입 특종기자**<br>`단독 속보 연사 스나이퍼` | `RANGED`<br>`PROGRESSIVE` | **단독! 문자 화면 클로즈업**<br>`HEARING_LASER` / `PIERCE_LASER_BLEED` | 대왕 백통 망원 DSLR로 본회의장 스마트폰 문자를 줌인 저격해 관통 플래시 레이저 발사! |
| `stenographer_ace` | **국회 수석 속기사**<br>`분당 1,200타 신의 손가락` | `SUPPORT`<br>`THIRD_PARTY` | **초고속 속기 회의록 박제**<br>`BRIEFING_WAVE` / `TEAM_ATK_HEAL` | 고성과 야유를 `(장내 소란)` 한 줄로 박제하는 분당 1,200타 잔상 손가락! 아군 공버프+힐! |
| `election_five_timer` | **지방선거 낙선 5수생**<br>`눈물의 큰절 광전사` | `MELEE`<br>`CONSERVATIVE` | **사거리 빗속 삼보일배 폭주**<br>`SHAVED_BERSERK` / `HP_COST_BERSERK` | 20년째 지하철역 90도 폴더 인사! 마지막 퇴직금(체력 20%)을 태워 8초간 공격력 300% 광폭화! |

- **`assembly_guard` (`/assets/heroes/assembly_guard.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a National Assembly Sergeant-at-Arms guard, facing 3/4 right, sturdy heroic tank stance with arms crossed in an unbreakable human barricade pose, crisp dark navy ceremonial guard uniform with golden assembly emblem badge on chest and white gloves, sweating slightly with a stoic "Please do not push!" expression, glowing blue shield aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`scoop_reporter` (`/assets/heroes/scoop_reporter.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of an eager Yeouido press reporter, facing 3/4 right, wearing a beige trench coat, blue press pass lanyard on neck, messy hair, aiming a huge professional white telephoto zoom DSLR camera like a sniper rifle with a blinding cyan-yellow camera flash burst at the lens tip, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`stenographer_ace` (`/assets/heroes/stenographer_ace.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a National Assembly master stenographer, facing 3/4 right, neat dark navy office suit, shiny glasses reflecting light with an ultra-focused poker face, four blurred afterimage hands typing at supersonic speed on a compact floating stenotype keyboard with emerald-blue soundwaves and Korean text scrolls flying out, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`election_five_timer` (`/assets/heroes/election_five_timer.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a 5-time local election underdog candidate, facing 3/4 right, wearing a slightly wrinkled red campaign jacket, white headband, knee pads, and a diagonal campaign sash, charging forward with fiery tears of desperation and holding a campaign placard, blazing red berserker aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

### 3.2 노말 (`NORMAL`) 7종 요약 & 아트 프롬프트

| ID | 이름 / 칭호 | 역할 · 진영 | 스킬 (`vfx` / `effectType`) | 핵심 풍자 포인트 |
|---|---|---|---|---|
| `carnival_driver` | **의전 카니발 베테랑 기사**<br>`버스전용차로 돌파 방패` | `TANK` · `CONSERVATIVE` | **검은 카니발 비상등 방어**<br>`AMNESIA_SHIELD` / `CLEANSE_INVINCIBLE` | 올블랙 정장·선글라스·블루투스 이어셋, 하이리무진 핸들 방패로 디버프 정화 + 4초 완전 무적! |
| `intern_secretary` | **9급 인턴 비서**<br>`여의도 아아 8잔 셔틀` | `SUPPORT` · `PROGRESSIVE` | **샷 추가 아아 긴급 수혈**<br>`BRIEFING_WAVE` / `TEAM_ATK_HEAL` | 턱밑 다크서클 + 양손 아이스 아메리카노 8잔 캐리어 전력 질주로 아군 공버프 + 회복! |
| `cafeteria_auntie` | **국회 구내식당 이모님**<br>`초당파 국자 인심 힐러` | `SUPPORT` · `THIRD_PARTY` | **특식 제육볶음 두 국자**<br>`SUNSHINE_BEAM` / `TEAM_HEAL_SHIELD` | 여야 의원 모두 공손해지는 구내식당 실세! 황금 국자 특식 배식으로 광역 치유 + 밥심 보호막! |
| `ars_poll_bot` | **ARS 여론조사 전화기**<br>`저녁밥 시간 스팸 폭격기` | `RANGED` · `THIRD_PARTY` | **02 발신 무제한 ARS 폭격**<br>`SUPERCHAT_RAIN` / `AOE_DOT_BARRAGE` | 저녁 7시 반 밥숟가락 들자마자 울리는 초당파 무차별 `02-` 여론조사 전화 로봇! 스팸 탄막 폭격! |
| `district_councilor` | **지역구 생활밀착 구의원**<br>`불법 현수막 봉술 달인` | `MELEE` · `CONSERVATIVE` | **사거리 명당 현수막 강타**<br>`GAVEL_SMASH` / `TRIPLE_STUN` | 조기축구 형광 조끼 + 사거리 명당 둘둘 말린 현수막 각목 강타로 전방 적 광역 기절! |
| `picket_parttimer` | **여의도 피켓 단기알바**<br>`시급 만원 영혼 없는 방패` | `TANK` · `PROGRESSIVE` | **초대형 피켓 뒤에 숨기**<br>`HUNGER_TENT` / `LOW_HP_TANK_HEAL` | 당근마켓 보고 나온 롱패딩 단기 알바생! 합판 피켓 뒤 엄폐로 6초 피해 감소 + 캔커피 회복! |
| `bungeoppang_vendor` | **국회의사당역 붕어빵 사장님**<br>`팥붕·슈붕 민심 계측기` | `RANGED` · `THIRD_PARTY` | **갓 구운 팥붕·슈붕 연사**<br>`WARRANT_BARRAGE` / `MULTI_TARGET_DEF_IGNORE` | 여의도 6번 출구 최고급 정보상! 입천장 데이는 극열 붕어빵 봉투 5연발 방어 무시 투척! |

- **`carnival_driver` (`/assets/heroes/carnival_driver.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a veteran VIP black minivan chauffeur, facing 3/4 right, sharp black suit with silver tie, white driving gloves, dark sunglasses, and a Bluetooth earpiece, holding a large glossy black luxury steering wheel in front like a sturdy shield with golden hazard-light sparks, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`intern_secretary` (`/assets/heroes/intern_secretary.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of an overworked rookie National Assembly 9th-grade intern secretary, facing 3/4 right, messy hair, comedic dark circles under eyes, rumpled white shirt and blue tie with ID badge lanyard, sprinting desperately while balancing tall trays of 8 iced Americano coffee cups in both hands without spilling a drop, cool blue splash aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`cafeteria_auntie` (`/assets/heroes/cafeteria_auntie.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a warm-hearted National Assembly cafeteria cook auntie, facing 3/4 right, wearing a clean white chef cap, cream kitchen apron over green shirt, warm motherly smile, wielding an oversized gleaming golden soup ladle and a stainless steel meal tray steaming with spicy stir-fried pork, warm golden healing aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`ars_poll_bot` (`/assets/heroes/ars_poll_bot.png`):**
  > `2.5-head SD chibi Korean political satire RPG mascot character of an Anthropomorphic ARS Opinion Poll Robot in a tiny business suit, facing 3/4 right, retro-modern red rotary/digital telephone head displaying "02-POLL" on a glowing screen, ringing brass bells vibrating on top of head, holding a bar-chart clipboard and shooting golden-amber soundwave rings, comedic mischievous expression, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`district_councilor` (`/assets/heroes/district_councilor.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a hyper-friendly neighborhood district councilor, facing 3/4 right, wearing a bright red-and-white local sports vest over a suit with a big name badge, beaming smile, wielding a long rolled-up street banner pole like a spear, small soccer ball charm at belt, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`picket_parttimer` (`/assets/heroes/picket_parttimer.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a bored college part-timer in Yeouido winter, facing 3/4 right, bundled up in a puffy dark navy long down parka with hood up and white mask, half-asleep deadpan eyes glancing at a wristwatch while holding an oversized wooden protest placard board upright like a tower shield and a warm canned coffee in the other hand, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`
- **`bungeoppang_vendor` (`/assets/heroes/bungeoppang_vendor.png`):**
  > `2.5-head SD chibi Korean political satire RPG character of a Yeouido Exit 6 winter street bungeoppang (fish-shaped pastry) vendor, facing 3/4 right, wearing a cozy brown winter ear-flap hat, plaid scarf, and padded vest with work apron, winking shrewdly like an intelligence broker while flipping cast-iron fish pastry molds and tossing steaming golden-brown bungeoppang in yellow paper bags, warm orange-gold aura, bold dark cel-shaded outlines, isolated full body on solid flat #FF00FF pure magenta background, zero magenta on character.`

---

## 4. 즉시 복붙 가능한 코드 블록 (`characters.ts` & `dialogues.json`)

### 4.1 `src/data/characters.ts` — ① 기존 `bulletproof_leader` & `prosecutor_boss` 교체 코드 (신화 섹션 하단으로 이동) + `moon_ji` 추가

```ts
  {
    id: 'moon_ji',
    name: '문재인',
    title: '사람이 먼저다 · A4 낭독가',
    rarity: 'MYTHIC',
    role: 'SUPPORT',
    faction: 'HISTORICAL',
    subFaction: 'PROGRESSIVE',
    isPresident: true,
    baseAtk: 260,
    baseHp: 2320,
    baseDef: 104,
    attackRange: 172,
    attackSpeed: 1.08,
    moveSpeed: 98,
    skill: {
      name: '사람이 먼저다 · A4 담화 낭독',
      description: '차분한 담화문 낭독으로 적 전체를 깊은 수면에 빠뜨리고 아군 전원의 스킬 쿨타임 단축',
      cooldownSec: 8.4,
      damageMultiplier: 3.2,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    dualForm: {
      proLabel: '사람이 먼저다 · 풍산개 힐러',
      antiLabel: 'A4용지 30장 · 평산책방지기',
      proTitle: '사람이 먼저다 · 운명의 동반자',
      antiTitle: 'A4 없인 못 읽는 평산책방지기',
      proAsset: '/assets/heroes/moon_ji_pro.png',
      antiAsset: '/assets/heroes/moon_ji_anti.png',
      proUltName: '사람이 먼저다 · 도보다리 평화 담화',
      antiUltName: 'A4용지 30장 무감정 수면 낭독회',
    },
    visual: {
      skinTone: '#f6d5b6',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#cbd5e1',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#38bdf8',
      accessory: 'ROUND_GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.moon_ji,
  },
  {
    id: 'bulletproof_leader',
    name: '이재명',
    title: '기본사회 · 불체포 방탄막',
    rarity: 'MYTHIC',
    role: 'TANK',
    faction: 'PROGRESSIVE',
    isPresident: true,
    baseAtk: 265,
    baseHp: 2880,
    baseDef: 138,
    attackRange: 58,
    attackSpeed: 1.04,
    moveSpeed: 102,
    skill: {
      name: '기본사회 불체포 방탄막',
      description: '전신 방탄막을 전개해 6초간 피해량 대폭 감소 + 적 어그로 도발 및 체력 회복',
      cooldownSec: 8.2,
      damageMultiplier: 3.2,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    dualForm: {
      proLabel: '사이다 행정가 · 기본사회',
      antiLabel: '5겹 케블라 풀아머 방탄맨',
      proTitle: '억강부약 실용주의 행정가',
      antiTitle: '체포동의안 반사 5겹 방탄맨',
      proAsset: '/assets/heroes/bulletproof_leader_pro.png',
      antiAsset: '/assets/heroes/bulletproof_leader_anti.png',
      proUltName: '기본사회 민생 절대 방벽',
      antiUltName: '5겹 케블라 불체포 방탄막',
    },
    visual: {
      skinTone: '#f8d5b8',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#94a3b8',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#1d4ed8',
      tieColor: '#2563eb',
      accessory: 'GLASSES',
      weapon: 'SHIELD_BADGE',
      auraColor: '#3b82f6',
    },
    defaultDialogues: packChars.bulletproof_leader,
  },
  {
    id: 'prosecutor_boss',
    name: '윤석열',
    title: '특수부 검 · 격노 어퍼컷',
    rarity: 'MYTHIC',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    isPresident: true,
    baseAtk: 335,
    baseHp: 2280,
    baseDef: 108,
    attackRange: 64,
    attackSpeed: 1.26,
    moveSpeed: 118,
    skill: {
      name: '전방위 압수수색 어퍼컷',
      description: '압수수색 영장과 파란 박스를 5연속 투척해 적 방어력을 완전히 무시하는 극딜 폭발',
      cooldownSec: 7.5,
      damageMultiplier: 4.1,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    dualForm: {
      proLabel: '공정과 상식 · 강골 특수부',
      antiLabel: '격노 어퍼컷 · 파란박스 300개',
      proTitle: '사람에 충성하지 않는 법치의 검',
      antiTitle: '격노 어퍼컷 · 대파 875원',
      proAsset: '/assets/heroes/prosecutor_boss_pro.png',
      antiAsset: '/assets/heroes/prosecutor_boss_anti.png',
      proUltName: '공정과 상식 5연속 영장 심판',
      antiUltName: '격노 어퍼컷 & 파란박스 폭격',
    },
    visual: {
      skinTone: '#f4cba8',
      hairStyle: 'SHARP_PART',
      hairColor: '#1f2937',
      outfitType: 'SUIT',
      outfitColor: '#111827',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'WARRANT',
      auraColor: '#ef4444',
    },
    defaultDialogues: packChars.prosecutor_boss,
  },
```

### 4.2 `src/data/characters.ts` — ② 신규 전설(5종: `hong_jp` + 컬트밈 4종) · 에픽(5종) · 레어(4종) · 노말(7종) 삽입 코드

```ts
  // ==================== [신규 v1.0] 레전드 5종 (홍준표 듀얼폼 + 컬트 밈 4종) ====================
  {
    id: 'hong_jp',
    name: '홍준표',
    title: '홍카콜라 · 무야홍 직설포',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    baseAtk: 248,
    baseHp: 1540,
    baseDef: 76,
    attackRange: 192,
    attackSpeed: 1.26,
    moveSpeed: 114,
    skill: {
      name: '홍카콜라 사이다 직설포',
      description: '톡 쏘는 탄산 직설 레이저로 전장을 일직선 관통하여 적 전체에 광역 극딜 폭발',
      cooldownSec: 7.0,
      damageMultiplier: 3.6,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    dualForm: {
      proLabel: '모래시계 검사 · 홍카콜라',
      antiLabel: '무야홍 · 그건 니 생각이고',
      proTitle: '모래시계 · 홍카콜라 사이다',
      antiTitle: '그건 니 생각이고 · 독고다이 무야홍',
      proAsset: '/assets/heroes/hong_jp_pro.png',
      antiAsset: '/assets/heroes/hong_jp_anti.png',
      proUltName: '모래시계 정의의 사이다 직설포',
      antiUltName: '그건 니 생각이고! 무야홍 탄산 폭발',
    },
    visual: {
      skinTone: '#f4c7a0',
      hairStyle: 'SHARP_PART',
      hairColor: '#334155',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'MIC',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.hong_jp,
  },
  {
    id: 'heo_ky',
    name: '허경영',
    title: '내 눈을 바라봐 · 백궁 본좌',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 242,
    baseHp: 1560,
    baseDef: 76,
    attackRange: 192,
    attackSpeed: 1.24,
    moveSpeed: 118,
    skill: {
      name: '내 눈을 바라봐 · 축지법 광탄',
      description: '무중력 축지법으로 회피율을 90%로 끌어올리며 백궁 눈빛 유도탄 5발을 연속 발사',
      cooldownSec: 7.3,
      damageMultiplier: 3.5,
      vfx: 'ASTRAL_MISSILES',
      effectType: 'EVASION_MISSILES',
    },
    visual: {
      skinTone: '#f7d3b2',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#0f172a',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'BALLOT',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.heo_ky,
  },
  {
    id: 'kang_kg',
    name: '강기갑',
    title: '무중력 국회 공중부양 도사',
    rarity: 'LEGEND',
    role: 'MELEE',
    faction: 'PROGRESSIVE',
    subFaction: 'THIRD_PARTY',
    baseAtk: 248,
    baseHp: 1840,
    baseDef: 92,
    attackRange: 64,
    attackSpeed: 1.22,
    moveSpeed: 120,
    skill: {
      name: '무중력 공중부양 낙하타',
      description: '두루마기 자락을 휘날리며 허공으로 솟구친 뒤 본회의장을 내리찍어 광역 극딜 및 기절 부여',
      cooldownSec: 7.4,
      damageMultiplier: 3.6,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#f3caa2',
      hairStyle: 'NEAT_ELDER',
      hairColor: '#e2e8f0',
      outfitType: 'HANBOK_ROYAL',
      outfitColor: '#f8fafc',
      tieColor: '#cbd5e1',
      accessory: 'NONE',
      weapon: 'GAVEL',
      auraColor: '#38bdf8',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.kang_kg,
  },
  {
    id: 'kim_ms',
    name: '김무성',
    title: '김포공항 노룩패스 마스터',
    rarity: 'LEGEND',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 250,
    baseHp: 1760,
    baseDef: 86,
    attackRange: 64,
    attackSpeed: 1.26,
    moveSpeed: 124,
    skill: {
      name: '노룩 캐리어 스루패스',
      description: '정면만 응시한 채 눈길도 주지 않고 가장 약한 적 배후로 캐리어를 밀어 넣어 확정 치명타 격파',
      cooldownSec: 6.8,
      damageMultiplier: 3.7,
      vfx: 'MIGRATORY_BLINK',
      effectType: 'BLINK_GUARANTEED_CRIT',
    },
    visual: {
      skinTone: '#f2c79f',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#475569',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#14532d',
      tieColor: '#dc2626',
      accessory: 'NONE',
      weapon: 'BRIEFCASE',
      auraColor: '#22c55e',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.kim_ms,
  },
  {
    id: 'ahn_cs',
    name: '안철수',
    title: '백신 의사 · 아바타 토론왕',
    rarity: 'LEGEND',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    subFaction: 'CONSERVATIVE',
    baseAtk: 228,
    baseHp: 1580,
    baseDef: 78,
    attackRange: 185,
    attackSpeed: 1.2,
    moveSpeed: 116,
    skill: {
      name: '제가 MB 아바타입니까?!',
      description: '억울한 사자후와 함께 전장에 V3 홀로그램 아바타 분신 2기를 소환하여 합동 사격',
      cooldownSec: 8.0,
      damageMultiplier: 3.3,
      vfx: 'CLONE_SUMMON',
      effectType: 'SUMMON_CLONES',
    },
    visual: {
      skinTone: '#f9dac0',
      hairStyle: 'SHARP_PART',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#f8fafc',
      tieColor: '#f97316',
      accessory: 'HEADBAND_WHITE',
      weapon: 'NOTEBOOK',
      auraColor: '#fb923c',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.ahn_cs,
  },

  // ==================== [신규 v1.0] 에픽 컬트 밈 5종 ====================
  {
    id: 'kim_msu',
    name: '김문수',
    title: '119 관등성명 도지사',
    rarity: 'EPIC',
    role: 'RANGED',
    faction: 'CONSERVATIVE',
    baseAtk: 176,
    baseHp: 1280,
    baseDef: 66,
    attackRange: 186,
    attackSpeed: 1.18,
    moveSpeed: 106,
    skill: {
      name: '나 도지삽니다! 관등성명 레이저',
      description: '비상 수화기에 대고 불호령을 내려 전장을 일직선으로 관통하는 초음속 음파 레이저 발사',
      cooldownSec: 7.4,
      damageMultiplier: 2.8,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#f3c8a2',
      hairStyle: 'GLASSES_PART',
      hairColor: '#1f2937',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#eab308',
      tieColor: '#dc2626',
      accessory: 'GLASSES',
      weapon: 'MIC',
      auraColor: '#ef4444',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.kim_msu,
  },
  {
    id: 'lee_jh',
    name: '이정현',
    title: '펄펄 끓는 장독대 수호자',
    rarity: 'EPIC',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 126,
    baseHp: 2080,
    baseDef: 110,
    attackRange: 58,
    attackSpeed: 0.98,
    moveSpeed: 100,
    skill: {
      name: '내 손에 장을 지진다!',
      description: '펄펄 끓는 장독대 결의로 해로운 효과를 떨쳐내고 6초간 받는 피해 대폭 감소 및 도발·회복',
      cooldownSec: 8.4,
      damageMultiplier: 1.9,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#eec098',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#334155',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#b91c1c',
      tieColor: '#f97316',
      accessory: 'NONE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#f97316',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.lee_jh,
  },
  {
    id: 'sim_sj',
    name: '심상정',
    title: '1번·2번 말고 노란 사자후',
    rarity: 'EPIC',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    subFaction: 'THIRD_PARTY',
    baseAtk: 148,
    baseHp: 1460,
    baseDef: 74,
    attackRange: 168,
    attackSpeed: 1.12,
    moveSpeed: 106,
    skill: {
      name: '1번·2번 말고 노란 파동!',
      description: '강렬한 노란 확성기 음파 3연타로 적 전체를 기절시키고 아군 치명타 피해량 대폭 상승',
      cooldownSec: 8.2,
      damageMultiplier: 2.3,
      vfx: 'GUITAR_WAVE',
      effectType: 'AOE_STUN_CRIT_BUFF',
    },
    visual: {
      skinTone: '#fae0c7',
      hairStyle: 'BOB_BRIEFING',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#facc15',
      tieColor: '#eab308',
      accessory: 'NONE',
      weapon: 'MEGAPHONE',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.sim_sj,
  },
  {
    id: 'jeon_wc',
    name: '전원책',
    title: '올 단두대 호통 심판관',
    rarity: 'EPIC',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 182,
    baseHp: 1480,
    baseDef: 72,
    attackRange: 62,
    attackSpeed: 1.18,
    moveSpeed: 112,
    skill: {
      name: '모두 단두대로! 심판타',
      description: '호탕한 호통과 함께 황금 심판 의사봉을 내리꽂아 전방 적 다수에 강타 및 기절 부여',
      cooldownSec: 7.8,
      damageMultiplier: 2.9,
      vfx: 'GAVEL_SMASH',
      effectType: 'AOE_DISPEL_DEF_BUFF',
    },
    visual: {
      skinTone: '#f4cba6',
      hairStyle: 'PARTED_GRAY',
      hairColor: '#94a3b8',
      outfitType: 'SUIT',
      outfitColor: '#1e293b',
      tieColor: '#991b1b',
      accessory: 'ROUND_GLASSES',
      weapon: 'GAVEL',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.jeon_wc,
  },
  {
    id: 'son_hk',
    name: '손학규',
    title: '만덕산 도인 · 저녁이 있는 삶',
    rarity: 'EPIC',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    subFaction: 'PROGRESSIVE',
    baseAtk: 138,
    baseHp: 1520,
    baseDef: 78,
    attackRange: 165,
    attackSpeed: 1.06,
    moveSpeed: 98,
    skill: {
      name: '저녁이 있는 삶 · 강제 칼퇴근',
      description: '평온한 저녁 워라밸 선포로 적 전체에 3.2초 숙면 디버프를 걸고 아군 스킬 쿨타임 단축',
      cooldownSec: 8.6,
      damageMultiplier: 2.0,
      vfx: 'SLEEP_FILIBUSTER',
      effectType: 'AOE_SLEEP_CDR',
    },
    visual: {
      skinTone: '#eed0b3',
      hairStyle: 'NEAT_ELDER',
      hairColor: '#94a3b8',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#78716c',
      tieColor: '#f59e0b',
      accessory: 'ROUND_GLASSES',
      weapon: 'CANE',
      auraColor: '#a78bfa',
      facialHair: 'BEARD_KING',
    },
    defaultDialogues: packChars.son_hk,
  },

  // ==================== [신규 v1.0] 레어 여의도 잡캐 4종 ====================
  {
    id: 'assembly_guard',
    name: '국회 본회의장 경위',
    title: '동물국회 인간 바리케이드',
    rarity: 'RARE',
    role: 'TANK',
    faction: 'THIRD_PARTY',
    subFaction: 'HISTORICAL',
    baseAtk: 96,
    baseHp: 1520,
    baseDef: 82,
    attackRange: 56,
    attackSpeed: 0.96,
    moveSpeed: 96,
    skill: {
      name: '본회의장 인간 스크럼',
      description: '제헌국회부터 이어진 경위대 스크럼으로 상태이상을 풀고 6초간 피해 감소 및 도발·회복',
      cooldownSec: 8.0,
      damageMultiplier: 1.8,
      vfx: 'BULLETPROOF_DOME',
      effectType: 'SELF_DMG_REDUCE_TAUNT',
    },
    visual: {
      skinTone: '#f4cba4',
      hairStyle: 'SHORT_MILITARY',
      hairColor: '#0f172a',
      outfitType: 'VEST_ARMOR',
      outfitColor: '#1e293b',
      tieColor: '#eab308',
      accessory: 'NONE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#60a5fa',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.assembly_guard,
  },
  {
    id: 'scoop_reporter',
    name: '국회 출입 특종기자',
    title: '단독 속보 연사 스나이퍼',
    rarity: 'RARE',
    role: 'RANGED',
    faction: 'PROGRESSIVE',
    baseAtk: 134,
    baseHp: 940,
    baseDef: 48,
    attackRange: 190,
    attackSpeed: 1.24,
    moveSpeed: 110,
    skill: {
      name: '단독! 문자 화면 클로즈업',
      description: '대왕 망원 렌즈 플래시 레이저를 직선으로 쏘아 적 전체를 관통 타격',
      cooldownSec: 7.0,
      damageMultiplier: 2.6,
      vfx: 'HEARING_LASER',
      effectType: 'PIERCE_LASER_BLEED',
    },
    visual: {
      skinTone: '#f7d5b8',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#1e293b',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#d6d3d1',
      tieColor: '#2563eb',
      accessory: 'GLASSES',
      weapon: 'NOTEBOOK',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.scoop_reporter,
  },
  {
    id: 'stenographer_ace',
    name: '국회 수석 속기사',
    title: '분당 1,200타 신의 손가락',
    rarity: 'RARE',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 108,
    baseHp: 1140,
    baseDef: 58,
    attackRange: 165,
    attackSpeed: 1.15,
    moveSpeed: 104,
    skill: {
      name: '초고속 속기 회의록 박제',
      description: '분당 1,200타 속기 키보드 파동으로 아군 전원 공격력 상승 및 체력 회복',
      cooldownSec: 7.5,
      damageMultiplier: 1.9,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#fbe2ca',
      hairStyle: 'GLASSES_PART',
      hairColor: '#0f172a',
      outfitType: 'SUIT',
      outfitColor: '#334155',
      tieColor: '#14b8a6',
      accessory: 'GLASSES',
      weapon: 'LAW_BOOK',
      auraColor: '#2dd4bf',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.stenographer_ace,
  },
  {
    id: 'election_five_timer',
    name: '지방선거 낙선 5수생',
    title: '눈물의 큰절 광전사',
    rarity: 'RARE',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 142,
    baseHp: 1060,
    baseDef: 54,
    attackRange: 62,
    attackSpeed: 1.25,
    moveSpeed: 122,
    skill: {
      name: '사거리 빗속 삼보일배 폭주',
      description: '마지막 퇴직금(현재 체력 20%)을 불태워 8초간 공격력 300% 및 공격속도 폭주',
      cooldownSec: 8.5,
      damageMultiplier: 2.8,
      vfx: 'SHAVED_BERSERK',
      effectType: 'HP_COST_BERSERK',
    },
    visual: {
      skinTone: '#f2c39b',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#1f2937',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#dc2626',
      tieColor: '#f8fafc',
      accessory: 'HEADBAND_WHITE',
      weapon: 'BALLOT',
      auraColor: '#f87171',
      facialHair: 'MUSTACHE',
    },
    defaultDialogues: packChars.election_five_timer,
  },

  // ==================== [신규 v1.0] 노말 여의도 잡캐 7종 ====================
  {
    id: 'carnival_driver',
    name: '의전 카니발 베테랑 기사',
    title: '버스전용차로 돌파 방패',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'CONSERVATIVE',
    baseAtk: 74,
    baseHp: 1320,
    baseDef: 72,
    attackRange: 56,
    attackSpeed: 0.98,
    moveSpeed: 112,
    skill: {
      name: '검은 카니발 비상등 방어',
      description: '베테랑 방어 운전으로 모든 디버프를 즉시 해제하고 4초간 풀선팅 무적 보호막 전개',
      cooldownSec: 8.4,
      damageMultiplier: 1.6,
      vfx: 'AMNESIA_SHIELD',
      effectType: 'CLEANSE_INVINCIBLE',
    },
    visual: {
      skinTone: '#f3c9a3',
      hairStyle: 'SLEEK_BACK',
      hairColor: '#111827',
      outfitType: 'SUIT',
      outfitColor: '#090d16',
      tieColor: '#94a3b8',
      accessory: 'SUNGLASSES',
      weapon: 'SHIELD_BADGE',
      auraColor: '#94a3b8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.carnival_driver,
  },
  {
    id: 'intern_secretary',
    name: '9급 인턴 비서',
    title: '여의도 아아 8잔 셔틀',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'PROGRESSIVE',
    baseAtk: 80,
    baseHp: 920,
    baseDef: 50,
    attackRange: 158,
    attackSpeed: 1.12,
    moveSpeed: 116,
    skill: {
      name: '샷 추가 아아 긴급 수혈',
      description: '고카페인 아이스 아메리카노 8잔을 긴급 보급해 아군 공격력 증가 및 체력 회복',
      cooldownSec: 7.6,
      damageMultiplier: 1.5,
      vfx: 'BRIEFING_WAVE',
      effectType: 'TEAM_ATK_HEAL',
    },
    visual: {
      skinTone: '#f8dac0',
      hairStyle: 'SPIKY_ROOKIE',
      hairColor: '#1e293b',
      outfitType: 'SUIT',
      outfitColor: '#e2e8f0',
      tieColor: '#3b82f6',
      accessory: 'NONE',
      weapon: 'WATER_BOTTLE',
      auraColor: '#38bdf8',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.intern_secretary,
  },
  {
    id: 'cafeteria_auntie',
    name: '국회 구내식당 이모님',
    title: '초당파 국자 인심 힐러',
    rarity: 'NORMAL',
    role: 'SUPPORT',
    faction: 'THIRD_PARTY',
    baseAtk: 78,
    baseHp: 980,
    baseDef: 54,
    attackRange: 155,
    attackSpeed: 1.04,
    moveSpeed: 98,
    skill: {
      name: '특식 제육볶음 두 국자',
      description: '푸짐한 구내식당 특식 배식으로 아군 전원 체력 대폭 회복 및 든든한 밥심 보호막 부여',
      cooldownSec: 8.8,
      damageMultiplier: 1.6,
      vfx: 'SUNSHINE_BEAM',
      effectType: 'TEAM_HEAL_SHIELD',
    },
    visual: {
      skinTone: '#f7d4b6',
      hairStyle: 'UPDO_BUN',
      hairColor: '#334155',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#f8fafc',
      tieColor: '#22c55e',
      accessory: 'NONE',
      weapon: 'BRUSH',
      auraColor: '#fde047',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.cafeteria_auntie,
  },
  {
    id: 'ars_poll_bot',
    name: 'ARS 여론조사 전화기',
    title: '저녁밥 시간 스팸 폭격기',
    rarity: 'NORMAL',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 92,
    baseHp: 830,
    baseDef: 44,
    attackRange: 182,
    attackSpeed: 1.18,
    moveSpeed: 102,
    skill: {
      name: '02 발신 무제한 ARS 폭격',
      description: '저녁 식사 시간마다 초당파 무차별로 울리는 여론조사 착신 탄막을 퍼부어 광역 피해',
      cooldownSec: 7.2,
      damageMultiplier: 2.1,
      vfx: 'SUPERCHAT_RAIN',
      effectType: 'AOE_DOT_BARRAGE',
    },
    visual: {
      skinTone: '#e2e8f0',
      hairStyle: 'SHAVED_SHINY',
      hairColor: '#dc2626',
      outfitType: 'SUIT',
      outfitColor: '#334155',
      tieColor: '#f59e0b',
      accessory: 'HEADSET',
      weapon: 'MIC',
      auraColor: '#f59e0b',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.ars_poll_bot,
  },
  {
    id: 'district_councilor',
    name: '지역구 생활밀착 구의원',
    title: '불법 현수막 봉술 달인',
    rarity: 'NORMAL',
    role: 'MELEE',
    faction: 'CONSERVATIVE',
    baseAtk: 96,
    baseHp: 1010,
    baseDef: 56,
    attackRange: 62,
    attackSpeed: 1.15,
    moveSpeed: 114,
    skill: {
      name: '사거리 명당 현수막 강타',
      description: '둘둘 말린 대형 길거리 현수막 각목으로 전방 적들을 후려쳐 광역 피해 및 기절 부여',
      cooldownSec: 7.0,
      damageMultiplier: 2.2,
      vfx: 'GAVEL_SMASH',
      effectType: 'TRIPLE_STUN',
    },
    visual: {
      skinTone: '#f4c9a1',
      hairStyle: 'SHARP_PART',
      hairColor: '#1f2937',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#ef4444',
      tieColor: '#f8fafc',
      accessory: 'NONE',
      weapon: 'BATON',
      auraColor: '#f97316',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.district_councilor,
  },
  {
    id: 'picket_parttimer',
    name: '여의도 피켓 단기알바',
    title: '시급 만원 영혼 없는 방패',
    rarity: 'NORMAL',
    role: 'TANK',
    faction: 'PROGRESSIVE',
    baseAtk: 72,
    baseHp: 1280,
    baseDef: 70,
    attackRange: 55,
    attackSpeed: 0.94,
    moveSpeed: 94,
    skill: {
      name: '초대형 피켓 뒤에 숨기',
      description: '두꺼운 합판 피켓 뒤로 웅크려 6초간 받는 피해 대폭 감소 및 따뜻한 캔커피 자가 회복',
      cooldownSec: 8.6,
      damageMultiplier: 1.7,
      vfx: 'HUNGER_TENT',
      effectType: 'LOW_HP_TANK_HEAL',
    },
    visual: {
      skinTone: '#f5d5b8',
      hairStyle: 'WAVE_MODERN',
      hairColor: '#0f172a',
      outfitType: 'TENT_BLANKET',
      outfitColor: '#1e293b',
      tieColor: '#60a5fa',
      accessory: 'NONE',
      weapon: 'SHIELD_BADGE',
      auraColor: '#93c5fd',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.picket_parttimer,
  },
  {
    id: 'bungeoppang_vendor',
    name: '국회의사당역 붕어빵 사장님',
    title: '팥붕·슈붕 민심 계측기',
    rarity: 'NORMAL',
    role: 'RANGED',
    faction: 'THIRD_PARTY',
    baseAtk: 94,
    baseHp: 860,
    baseDef: 46,
    attackRange: 176,
    attackSpeed: 1.16,
    moveSpeed: 102,
    skill: {
      name: '갓 구운 팥붕·슈붕 연사',
      description: '입천장이 데일 만큼 뜨거운 붕어빵 봉투 5개를 연속 투척해 방어력을 무시하는 화상 타격',
      cooldownSec: 7.4,
      damageMultiplier: 2.1,
      vfx: 'WARRANT_BARRAGE',
      effectType: 'MULTI_TARGET_DEF_IGNORE',
    },
    visual: {
      skinTone: '#f4cca6',
      hairStyle: 'MESSY_HEADBAND',
      hairColor: '#78350f',
      outfitType: 'FIELD_JACKET',
      outfitColor: '#92400e',
      tieColor: '#facc15',
      accessory: 'NONE',
      weapon: 'WARRANT',
      auraColor: '#fbbf24',
      facialHair: 'NONE',
    },
    defaultDialogues: packChars.bungeoppang_vendor,
  },
```

---

### 4.3 `src/data/dialogues.json` 병합본 (실명 승격 2종 덮어쓰기 + 신규 22종 추가)

> `bulletproof_leader`(이재명)와 `prosecutor_boss`(윤석열)는 기존 키를 아래 실명 고증 대사로 업데이트하고, 나머지 22개 신규 키(`moon_ji`, `hong_jp` 포함)를 `"characters"` 객체에 추가한다.

```json
    "bulletproof_leader": {
      "battleLines": [
        "억강부약 대동세상! 최전방 탱킹은 내가 맡는다!",
        "이건 명백한 정치 탄압 딜입니다!"
      ],
      "proLines": [
        "이재명은 합니다! 공약 이행률 95%의 사이다 탱킹!",
        "기본사회 절대 방벽으로 아군 전원을 끝까지 지킵니다!",
        "먹사니즘 실용주의! 보스 패턴 따위 정면으로 돌파한다!"
      ],
      "antiLines": [
        "5겹 케블라 풀아머 착용! 체포동의안 전부 튕겨낸다!",
        "단식 중이지만 보온병엔 따끈한 사골... 아니 생수입니다!",
        "일산대교 통행료는 무료, 내 방탄막 유지비도 0원!"
      ],
      "ultLine": "기본사회 불체포 방탄막 전개! 어떤 극딜도 막아낸다!",
      "proUltLine": "이재명은 합니다! 민생 수호 기본사회 절대 방벽!",
      "antiUltLine": "5겹 케블라 풀아머 방탄막! 체포동의안 완전 반사!",
      "summonLine": "이재명 합류했습니다. 말로만 하지 않고 결과로 보여드리죠!"
    },
    "prosecutor_boss": {
      "battleLines": [
        "나는 사람에게 충성하지 않습니다. 보스만 팹니다!",
        "법과 원칙대로 방어 무시 5연타 들어갑니다!"
      ],
      "proLines": [
        "사람에게 충성하지 않는다! 성역 없는 특수부 정밀 타격!",
        "자유와 법치, 공정과 상식의 칼날로 전선을 돌파한다!",
        "어퍼컷 세리머니 발동! 아군 사기 최고조!"
      ],
      "antiLines": [
        "격노 어퍼컷!! 압수수색 파란 박스 300개 투하!!",
        "바이든이 아니라 날리면?! 청력 테스트 영장 발사!",
        "영장 한 장이 875원? 합리적인 가격이라 생각합니다!"
      ],
      "ultLine": "전방위 압수수색 어퍼컷! 방어력 따위 전부 무시한다!",
      "proUltLine": "공정과 상식의 심판! 방어 무시 5연타 영장 폭격!",
      "antiUltLine": "격노 어퍼컷 + 압수수색 파란 박스 300개 융단폭격!",
      "summonLine": "윤석열 출격합니다. 오늘 회식은 제가 김치찌개 끓이죠!"
    },
    "moon_ji": {
      "battleLines": [
        "사람이 먼저다... 아군 쿨타임부터 챙기겠습니다.",
        "운명처럼... 적들이 스르륵 잠들고 있군요."
      ],
      "proLines": [
        "기회는 평등하고 과정은 공정하며 결과는 힐링일 것입니다!",
        "도보다리의 평온한 발걸음으로 아군 호흡을 가다듬습니다.",
        "마루야, 곰이야~ 지친 아군들에게 평화의 기운을 전해주렴."
      ],
      "antiLines": [
        "잠시만요... 그 대사는 A4용지 14페이지에 적혀 있습니다...",
        "보스 방어력 문제, 제가 확실히 잡겠다고 자신 있게 말씀드립니다!",
        "A4 30장 무감정 낭독 시작합니다... 벌써 보스가 졸고 있군요..."
      ],
      "ultLine": "사람이 먼저다! 평온한 담화 낭독으로 적 전원 숙면!",
      "proUltLine": "도보다리 평화의 축복! 적 무장해제 및 아군 쿨타임 단축!",
      "antiUltLine": "A4용지 30장 정독 낭독회! 적 전원 강제 수면 모드!",
      "summonLine": "평산책방 문 닫고 잠시 여의도로 마실 나왔습니다."
    },
    "hong_jp": {
      "battleLines": [
        "그건 니 생각이고! 내 레이저나 받아라!",
        "답답하면 홍카콜라 한 잔 마시고 뚫어버려!"
      ],
      "proLines": [
        "모래시계 검사의 직격탄! 빙빙 돌리지 않고 정중앙을 쏜다!",
        "거침없는 사이다 화법으로 답답한 전선을 뻥 뚫어주지!",
        "계파 없이 오직 실력 하나로! 독고다이 캐리 간다!"
      ],
      "antiLines": [
        "보스가 안 죽는다고? 그건 니 생각이고! 맹랑하네!",
        "무야홍~!! 청년의꿈 세 글자 단답 레이저 발사!!",
        "그만하소! 탄산 게이지 폭발하기 전에 길 비키소!"
      ],
      "ultLine": "홍카콜라 사이다 직설포! 전장 끝까지 시원하게 관통!",
      "proUltLine": "모래시계 정의의 일격! 막힌 전선을 뚫는 사이다 직설포!",
      "antiUltLine": "그건 니 생각이고!! 무야홍 초고압 탄산 레이저 폭발!!",
      "summonLine": "무야홍~! 답답한 딜 미터기 뚫어주러 홍카콜라 왔다!"
    },
    "heo_ky": {
      "battleLines": [
        "내 눈을 바라봐~ 넌 행복해지고~!",
        "나라에 딜이 부족한 게 아니라 도둑놈이 많은 겁니다!",
        "무중력 축지법! 총알도 나를 피해 갑니다!",
        "국민배당금 매달 150만 원, 본좌가 쏩니다!"
      ],
      "proLines": [
        "시대를 앞서간 출산·배당 공약의 원조, 본좌 등장!",
        "내 눈을 바라봐~ 아군 전원의 건강과 치명타가 올라갑니다!",
        "유엔 본부를 여의도로! 우주적 스케일로 평정한다!"
      ],
      "antiLines": [
        "축지법! 공중부양! 백궁에서 콜센터 전화 왔습니다!",
        "내 눈을 바라봐~ 시험 치면 백 점 받고 보스는 삭제되고~!",
        "공중부양 회피 90%! 중력 따위 본좌에겐 통하지 않아!"
      ],
      "ultLine": "내 눈을 바라봐!! 무중력 축지법 백궁 에너지 폭격!",
      "proUltLine": "국민배당금 150만 원 전면 지급! 백궁의 축복 광탄!",
      "antiUltLine": "내 눈을 바라봐~!! 축지법 회피 90% 우주 최면 빔!!",
      "summonLine": "백궁에서 직통 호출 받아 축지법으로 1초 만에 왔습니다!"
    },
    "kang_kg": {
      "battleLines": [
        "농민의 한을 담아 하늘 끝까지 뛰어오른다!",
        "누가 내 발밑에 풀을 발랐나? 중력이 안 느껴진다!",
        "두루마기 휘날리며 본회의장 체공 시간 신기록!",
        "수염 한 올까지 기운을 모아 내려찍는다!"
      ],
      "proLines": [
        "농민과 서민의 목소리, 온몸을 던져 관철하겠습니다!",
        "하얀 두루마기 결기로 전장의 불의를 꾸짖는다!",
        "땅의 땀방울을 아는 자만이 하늘로 솟구칠 수 있소!"
      ],
      "antiLines": [
        "여의도 무중력 승룡권!! 강달프 공중부양 간다!!",
        "사무총장실 탁자 위 체공 시간 3.5초! 물리법칙 무시!",
        "수염 추진기 점화! 하늘에서 의사봉이 내려온다!"
      ],
      "ultLine": "국회 전설의 무중력 공중부양!! 천공 낙하 의사봉!",
      "proUltLine": "민생 결사 돌파! 하늘을 가르는 두루마기 일격!",
      "antiUltLine": "전설의 국회 공중부양 짤 재현!! 무중력 메테오 착지!!",
      "summonLine": "두루마기 고름 단단히 매고 공중부양으로 착륙했소!"
    },
    "kim_ms": {
      "battleLines": [
        "시선은 정면 고정, 손목 스냅만으로 캐리어 패스!",
        "보지 않고 밀어도 정확히 급소에 꽂히지.",
        "옥새는 영도다리 아래 잘 숨겨뒀다!",
        "이게 바로 월드클래스 김포공항 노룩 스루패스다."
      ],
      "proLines": [
        "큰 정치는 자고로 시야를 넓게 보고 패스하는 법!",
        "정면 승부의 품격, 군더더기 없는 노룩 카리스마!",
        "원칙 없는 공천엔 옥새 투쟁으로 맞선다!"
      ],
      "antiLines": [
        "눈길 1도 안 주고 스르륵~ 외신도 감탄한 노룩패스!",
        "옥새 들고 부산으로 나르샤! 도장은 못 찍어준다!",
        "캐리어 바퀴에 크리티컬 100% 기름칠 완료!"
      ],
      "ultLine": "시선은 정면! 김포공항 전설의 노룩 캐리어 스루패스!",
      "proUltLine": "거침없는 승부사! 전장을 가르는 노룩 결정타!",
      "antiUltLine": "눈도 안 마주치고 꽂는다! 노룩패스 & 옥새 런 기습!",
      "summonLine": "정면만 보고 걸어왔는데 소환진이 저절로 열리더군."
    },
    "ahn_cs": {
      "battleLines": [
        "제가 MB 아바타입니까?! 아니 누구 아바타입니까?!",
        "V3 백신 가동! 전장의 악성 버그를 치료합니다!",
        "마라톤 풀코스 체력으로 끝까지 딜 넣습니다!",
        "단일화요? 이번 스테이지는 끝까지 완주합니다!"
      ],
      "proLines": [
        "의사·개발자·경영자의 융합 시너지, V3 화력 가동!",
        "강철수의 마라톤 체력으로 지치지 않고 싸웁니다!",
        "과학기술 강국의 미래, 데이터로 증명하겠습니다!"
      ],
      "antiLines": [
        "제가 MB 아바타입니까?! 누굽니까!! 대답해 보세요!!",
        "창당과 합당, 철수와 완주의 양자역학 분신술!",
        "손가락 하트 발사! 아바타 1호기·2호기 동시 출격!"
      ],
      "ultLine": "제가 MB 아바타입니까?! V3 홀로그램 아바타 분신 소환!",
      "proUltLine": "V3 백신 방화벽 전개! 홀로그램 분신 합동 사격!",
      "antiUltLine": "누굽니까!! 제가 아바타입니까?! 진짜 아바타 2기 소환!!",
      "summonLine": "누굽니까? 저를 소환하신 분이 바로 국민입니까?"
    },
    "kim_msu": {
      "battleLines": [
        "나 도지삽니다! 김문수 도지삽니다!",
        "거기 이름이 뭐요?! 관등성명 똑바로 대세요!",
        "어디 근무하십니까? 지금 전화 끊지 마세요!",
        "비상벨 울렸으면 도지사가 직접 확인해야지!"
      ],
      "proLines": [
        "현장 행정 1번지! 도지사가 직접 발로 뛰며 챙깁니다!",
        "GTX 뚫듯 적진 한가운데를 시원하게 관통한다!",
        "24시간 비상 대기, 민생 현장에 즉시 응답합니다!"
      ],
      "antiLines": [
        "여보세요?! 나 김문수 도지삽니다!! 이름이 뭐요?!",
        "119 상황실 직통 수화기 레이저! 끊으면 또 건다!",
        "보스 너 몇 기야?! 당장 관등성명 복창해!!"
      ],
      "ultLine": "나 김문수 도지삽니다!! 관등성명 초음속 수화기 레이저!",
      "proUltLine": "도지사 직통 비상 출동! 전장 관통 행정 레이저!",
      "antiUltLine": "거기 이름이 뭐요?! 나 도지삽니다!! 무한 통화 폭격!",
      "summonLine": "여보세요? 소환실입니까? 나 김문수 도지삽니다!"
    },
    "lee_jh": {
      "battleLines": [
        "이 방패 뚫리면 내가 뜨거운 장에 손가락을 지진다!",
        "순천에서 올라온 강단으로 최전선을 지킨다!",
        "보글보글 끓는 된장·고추장 열기가 곧 내 방어력!",
        "한 번 뱉은 말은 뜨거워도 끝까지 버틴다!"
      ],
      "proLines": [
        "지역주의 벽을 넘은 진심 유세! 온몸으로 아군을 지킵니다!",
        "자전거 페달 밟듯 우직하게 최전방 탱킹!",
        "의리 하나로 버텨온 열혈 방패, 믿고 맡기시오!"
      ],
      "antiLines": [
        "내 손에 장을 지진다 했지 언제 지진다고 날짜 박았소?!",
        "춘장 찍어 양파 먹으면 그게 바로 손에 장 지지기지!",
        "장독대 온도 100도 돌파! 뜨거워서 적들도 못 건드린다!"
      ],
      "ultLine": "내 손에 장을 지진다!! 펄펄 끓는 옹기 장독대 철벽!",
      "proUltLine": "우직한 민생 뚝심! 장독대 열기 불굴의 방벽!",
      "antiUltLine": "뜨거운 장에 손가락 넣는다!! 보글보글 춘장 배리어!!",
      "summonLine": "내가 이 덱 못 지키면 내 손에 장을 지지겠습니다!"
    },
    "sim_sj": {
      "battleLines": [
        "1번·2번 말고! 기호 3번 노란 사자후 받아라!",
        "거대 양당 메타, 오늘 제가 확실히 흔들어 놓겠습니다!",
        "노동이 당당한 딜 미터기, 지금 보여드리죠!",
        "토론 시간 1분만 더 주십시오! 치명타 버프 들어갑니다!"
      ],
      "proLines": [
        "주5일제와 민생 정치를 외쳐온 노란 확성기의 힘!",
        "소수파여도 목소리만큼은 본회의장 최고 출력!",
        "지친 아군에게 희망의 노란 파동을 불어넣습니다!"
      ],
      "antiLines": [
        "단일화 없다! 이번 스테이지도 꿋꿋이 나 홀로 완주!",
        "1번도 스턴! 2번도 스턴! 노란 메가폰 3단 파동!",
        "2초 김고은 비주얼 버프? 반박 시 기절 2.2초!"
      ],
      "ultLine": "1번·2번 말고!! 여의도를 뒤흔드는 노란 확성기 파동!",
      "proUltLine": "모두를 위한 노란 함성! 적 기절 & 아군 치명타 폭발!",
      "antiUltLine": "양당 전부 기절해라!! 완주 본능 노란 사자후 3연타!",
      "summonLine": "1번·2번 말고 새로운 서포터 찾으셨죠? 심상정 합류!"
    },
    "jeon_wc": {
      "battleLines": [
        "허허허! 이 보스 녀석 하는 꼴 좀 보게!",
        "어허! 기본이 안 된 몬스터들은 전부 단두대행이야!",
        "내가 조강특위 시절 못 친 칼날, 오늘 여기서 다 쓴다!",
        "올 단두대! 자비란 없다, 허허허!"
      ],
      "proLines": [
        "동서고금 고전을 꿰뚫는 촌철살인 쾌도난마 심판!",
        "여야 가리지 않고 회초리를 드는 호탕한 쓴소리꾼!",
        "법과 상식의 의사봉으로 적의 기세를 꺾어주지!"
      ],
      "antiLines": [
        "모두 단두대로!! 저 녀석도, 요 녀석도 올 단두대!!",
        "해촉 문자는 반사다! 오늘은 내가 직접 집행한다!",
        "허허허! 혈압 오르기 전에 단두대 의사봉 한 방 먹어라!"
      ],
      "ultLine": "허허허! 변명은 필요 없다, 전원 올 단두대 심판!!",
      "proUltLine": "쾌도난마 일갈! 적군 기세를 꺾는 황금 심판타!",
      "antiUltLine": "모두 단두대로!! 자비 없는 올 단두대 쾅!!",
      "summonLine": "허허허! 여의도 기강 잡으러 단두대 하나 챙겨 왔네!"
    },
    "son_hk": {
      "battleLines": [
        "저녁이 있는 삶... 보스도 이제 퇴근하고 주무세요.",
        "만덕산 토굴에서 2년간 수련한 워라밸 기공이다!",
        "내가 궁극기 쓰니까 또 어디서 대형 속보 터졌나?!",
        "저녁 6시 지났습니다. 초과근무 딜은 금지입니다~"
      ],
      "proLines": [
        "국민 모두에게 저녁이 있는 삶, 전장에도 안식을 드립니다.",
        "만덕산의 깊은 성찰로 아군 스킬 호흡을 가다듬지요.",
        "통합과 중도의 지팡이로 흔들리는 전선을 다독입니다."
      ],
      "antiLines": [
        "오늘 중대 발표 합니다! ...어? 왜 또 우주선 발사 속보가?!",
        "이슈 블랙홀 패시브 발동! 적들도 날 못 보고 잠든다!",
        "만덕산 토굴 도인 강림! 전원 강제 칼퇴근 취침!"
      ],
      "ultLine": "저녁이 있는 삶 선포! 적 전원 강제 퇴근 숙면!",
      "proUltLine": "여유와 재충전의 저녁! 적 수면 & 아군 쿨타임 단축!",
      "antiUltLine": "만덕산 토굴 비기! 속보에 묻혀 적 전원 꿀잠 재우기!",
      "summonLine": "만덕산에서 막 내려왔습니다. 오늘은 속보 안 터지겠죠?"
    },
    "assembly_guard": {
      "battleLines": [
        "의원님! 밀지 마십시오! 문짝 떨어집니다!",
        "빠루 반입 금지! 소화기 분사 금지입니다!",
        "제헌국회 때부터 단 한 번도 뚫리지 않은 스크럼!",
        "본회의장 질서 유지는 경위대가 끝까지 책임진다!"
      ],
      "ultLine": "본회의장 인간 바리케이드 전개! 절대 진입 불가!",
      "summonLine": "국회 경위대 정위치! 어떤 난투극도 몸으로 막겠습니다!"
    },
    "scoop_reporter": {
      "battleLines": [
        "[단독] 보스 몬스터, 본회의장서 몰래 문자 포착!",
        "200배 망원 렌즈 앞에서는 스마트폰 각도도 소용없다!",
        "의원님! 방금 그 스킬 해명 한 말씀만 해주시죠!",
        "데스크에 속보 송고 완료! 클릭수 폭발한다!"
      ],
      "ultLine": "[단독 속보] 문자 화면 초정밀 클로즈업 플래시 레이저!",
      "summonLine": "출입기자단 카메라 세팅 완료! 1면 톱기사 건지러 왔습니다!"
    },
    "stenographer_ace": {
      "battleLines": [
        "분당 1,200타 가동... 욕설은 '(장내 소란)'으로 기록합니다.",
        "동시에 열 명이 떠들어도 토씨 하나 안 놓칩니다.",
        "회의록에 전부 박제 중이니 신중하게 맞으십시오.",
        "손가락 잔상 보이시나요? 이게 국가공인 1급 속기입니다."
      ],
      "ultLine": "초고속 속기 회의록 영구 박제! '(보스 비명)' 기록 완료!",
      "summonLine": "국회 수석 속기사 착석. 지금부터 모든 전투를 기록합니다."
    },
    "election_five_timer": {
      "battleLines": [
        "이번이 진짜 마지막 출마입니다! 한 표만 주십시오!",
        "지하철역 첫차부터 막차까지 20년째 90도 인사!",
        "퇴직금은 다 날렸지만 눈물의 투혼은 전설급이다!",
        "기호 8번 기억해 주세요! 무릎 닳도록 뛰겠습니다!"
      ],
      "ultLine": "마지막 퇴직금 영끌!! 사거리 빗속 눈물의 삼보일배 폭주!",
      "summonLine": "5전 6기의 신화! 이번 덱에서는 기필코 당선되겠습니다!"
    },
    "carnival_driver": {
      "battleLines": [
        "의원님, 꽉 잡으십시오! 버스전용차로 탑니다!",
        "올림픽대로 정체? 제 사전에 지각이란 없습니다!",
        "풀선팅 방어 운전으로 적 타겟팅 완벽 차단!",
        "비상등 세 번 깜빡이면 어떤 공격도 비켜갑니다."
      ],
      "ultLine": "검은 카니발 하이리무진 풀악셀! 4초 완전 무적 돌파!",
      "summonLine": "본청 정문 앞에 대기시켰습니다. 바로 출발하시죠!"
    },
    "intern_secretary": {
      "battleLines": [
        "아이스 아메리카노 샷 추가 8잔, 한 방울도 안 흘렸습니다!",
        "보도자료 오타 수정 17차 최종_진짜최종본 완료요!",
        "잠은 죽어서 자면 됩니다... 카페인이 곧 내 피통!",
        "수석 보좌관님! 저 올해는 정규직 전환되는 거죠?!"
      ],
      "ultLine": "고카페인 아아 8잔 긴급 수혈! 아군 전원 각성 회복!",
      "summonLine": "9급 인턴 비서 출근했습니다! 커피 주문부터 받을까요?"
    },
    "cafeteria_auntie": {
      "battleLines": [
        "싸우더라도 밥은 먹고 싸워야지, 자~ 많이 들어요!",
        "여당도 한 국자, 야당도 한 국자! 식당에선 다 똑같애~",
        "오늘 특식 제육볶음이라 줄이 본청까지 섰네!",
        "국은 식기 전에 마셔요, 보호막 든든하게 차오르게!"
      ],
      "ultLine": "구내식당 특식 제육 두 국자 듬뿍! 전원 만복 치유!",
      "summonLine": "오늘 메뉴 제육에 계란말이예요~ 식판 들고 줄 서세요!"
    },
    "ars_poll_bot": {
      "battleLines": [
        "안녕하십니까, 저녁 식사 중 죄송합니다만 여론조사입니다...",
        "선생님의 지지 딜러는 1번입니까, 2번입니까, 없음입니까...",
        "끊으셔도 다른 02 번호로 3분 뒤 다시 걸겠습니다...",
        "끝까지 응답해 주셔야 스팸 미사일이 멈춥니다..."
      ],
      "ultLine": "저녁 7시 반 02 발신 무제한 폭격! 응답 완료 전까지 못 끊어!",
      "summonLine": "삐— 안녕하십니까. 소환 만족도 조사를 시작하겠습니다."
    },
    "district_councilor": {
      "battleLines": [
        "조기축구회 인사드리고 부녀회 김장 버무리러 갑니다!",
        "우리 동네 보도블록이랑 가로등은 내가 다 갈았소!",
        "사거리 명당 자리에 내 얼굴 현수막 꽉 묶어라!",
        "경조사 참석률 120%! 부르면 3분 안에 달려갑니다!"
      ],
      "ultLine": "사거리 명당 현수막 각목 강타! 동네 민심 스턴!",
      "summonLine": "우리 동네 일꾼 구의원 왔습니다! 불편한 데 말씀만 하세요!"
    },
    "picket_parttimer": {
      "battleLines": [
        "저 당근 보고 시급 만 원에 나온 알바인데요...",
        "무슨 법안인진 몰라도 일단 피켓 뒤에 숨으면 안 맞네요.",
        "5시 칼퇴 맞죠? 연장 수당 주시면 10분 더 서 있을게요.",
        "손난로랑 따뜻한 캔커피 덕분에 탱킹 할 만합니다..."
      ],
      "ultLine": "초대형 합판 피켓 뒤 완전 엄폐! 영혼 없는 무념무상 방어!",
      "summonLine": "출석 체크 어디다 해요? 피켓은 이거 들고 서 있으면 되죠?"
    },
    "bungeoppang_vendor": {
      "battleLines": [
        "팥붕 세 마리 천 원? 여의도 물가에 요즘은 두 마리지~",
        "보좌관들 표정만 봐도 어느 당이 깨졌는지 다 알아요!",
        "갓 구운 슈크림은 용암보다 뜨거우니 입천장 조심!",
        "6번 출구 최고급 찌라시는 다 내 포장마차에서 나온다우~"
      ],
      "ultLine": "입천장 데이는 극열 팥붕·슈붕 5연발! 방어력 무시 화상!",
      "summonLine": "국회의사당역 6번 출구 붕어빵 오픈! 머리부터 드실래요?"
    }
```

---

## 5. `image-generator` 일괄 생성 배치 표 (총 24장 — 기존 `bulletproof_leader`/`prosecutor_boss` 4장은 이미 존재!)

| # | 파일 경로 (`public/assets/heroes/`) | 등급 | 이름 (폼) | 우측 시선 & 상징 소품 체크포인트 |
|---|---|---|---|---|
| 1 | `moon_ji_pro.png` | MYTHIC | 문재인 (✨지지) | 은발·둥근 안경·하늘색 넥타이, 평화의 책 + 발치의 하얀 풍산개 강아지 |
| 2 | `moon_ji_anti.png` | MYTHIC | 문재인 (🌶️풍자) | 평산책방 앞치마, 바닥까지 쏟아지는 A4용지 30장 뭉치 정독 + `Zzz` 수면 방울 |
| 3 | `hong_jp_pro.png` | LEGEND | 홍준표 (✨지지) | 진한 갈매기 눈썹·정장·빨간 넥타이, 황금 모래시계 + 사이다 마이크 음파 |
| 4 | `hong_jp_anti.png` | LEGEND | 홍준표 (🌶️풍자) | 선글라스·빨간 점퍼, 폭발하는 대형 홍카콜라 대포 발사 + 단답 태블릿 |
| 5 | `heo_ky.png` | LEGEND | 허경영 | 무중력 공중부양, 빨간 넥타이 정장, 최면 눈빛 링, 오만원권 오라 |
| 6 | `kang_kg.png` | LEGEND | 강기갑 | 흰 두루마기 한복, 가슴까지 긴 흰 수염, 공중 점프 의사봉 강타 |
| 7 | `kim_ms.png` | LEGEND | 김무성 | 정면 응시 무표정, 팔각모, 옆으로 미는 초록 캐리어 + 당대표 옥새 |
| 8 | `ahn_cs.png` | LEGEND | 안철수 | 걷어붙인 흰 셔츠, 마라톤 머리띠, V3 방패 + 미니 아바타 홀로그램 |
| 9 | `kim_msu.png` | EPIC | 김문수 | 노란 민방위 도지사 점퍼, 안경, 빨간 119 수화기 고함 음파 |
| 10 | `lee_jh.png` | EPIC | 이정현 | 빨간 유세 조끼, 등 뒤 밀짚모자, 펄펄 끓는 대형 옹기 장독대 방패 |
| 11 | `sim_sj.png` | EPIC | 심상정 | 단발머리, 노란 재킷, 노란 확성기 + 손가락 3번 황금 음파 |
| 12 | `jeon_wc.png` | EPIC | 전원책 | 은발 가르마, 둥근 안경, 호탕한 웃음, 단두대 모양 황금 의사봉 |
| 13 | `son_hk.png` | EPIC | 손학규 | 만덕산 등산복·수염·대나무 지팡이, 초승달 등불, 휘날리는 호외 신문 |
| 14 | `assembly_guard.png` | RARE | 국회 본회의장 경위 | 네이비 경위 정복, 금장 국회 배지, 흰 장갑 팔짱 스크럼 바리케이드 |
| 15 | `scoop_reporter.png` | RARE | 국회 출입 특종기자 | 트렌치코트, 프레스 목걸이, 대왕 백통 망원 DSLR 플래시 발사 |
| 16 | `stenographer_ace.png` | RARE | 국회 수석 속기사 | 빛 반사 안경, 포커페이스, 잔상 손가락 4개로 속기 키보드 연타 |
| 17 | `election_five_timer.png` | RARE | 지방선거 낙선 5수생 | 빨간 점퍼·어깨띠·머리띠·무릎보호대, 눈물의 돌진 유세 |
| 18 | `carnival_driver.png` | NORMAL | 의전 카니발 베테랑 기사 | 올블랙 정장·선글라스·블루투스 이어셋, 대형 고급 핸들 방패 |
| 19 | `intern_secretary.png` | NORMAL | 9급 인턴 비서 | 다크서클, 공무원증 목걸이, 양손 아이스 아메리카노 8잔 캐리어 질주 |
| 20 | `cafeteria_auntie.png` | NORMAL | 국회 구내식당 이모님 | 조리모·앞치마, 인자한 미소, 황금 대형 국자 + 김 나는 제육 식판 |
| 21 | `ars_poll_bot.png` | NORMAL | ARS 여론조사 전화기 | 미니 정장 입은 빨간 전화기 머리 로봇(`02-POLL`), 막대그래프 클립보드 |
| 22 | `district_councilor.png` | NORMAL | 지역구 생활밀착 구의원 | 조기축구 형광 조끼, 대형 명찰, 창처럼 쥔 둘둘 만 현수막 각목 |
| 23 | `picket_parttimer.png` | NORMAL | 여의도 피켓 단기알바 | 롱패딩 후드·마스크, 반쯤 감긴 눈, 시계 보며 거대 합판 피켓 방패 |
| 24 | `bungeoppang_vendor.png` | NORMAL | 국회의사당역 붕어빵 사장님 | 겨울 귀달이 모자·목도리, 무쇠 붕어빵 틀 + 김 나는 노란 종이봉투 |

---

## 6. Part 3 — 로스터 `22인 → 44인` 연동 수정 체크리스트 (전수 감사 완료)

### 6.1 업적 & 소환 문구 (`src/data/missions.ts` & `src/data/summonRates.ts`)
1. **`src/data/missions.ts:152-159` (`a_collect` — 인맥 부자 업적):**
   - `targets: [10, 16, 22]` → **`targets: [10, 18, 26, 35, 44]`**, `titleGrant: { step: 5, title: '인맥왕' }`, `reward: (step) => ({ dice: 4 + step })`.
2. **`src/data/missions.ts:161-167` (`a_stars` — 초월 장인 업적):**
   - `targets: [10, 30, 60, 120]` → **`targets: [15, 45, 100, 180, 300]`** (44인 최대 `440★` 반영).
3. **`src/data/summonRates.ts:53` (소환 Lv.6 해금 문구):**
   - 현행: `'신화 등급 6인(박정희·노무현·이명박·박근혜·김대중·김영삼) 해금!'`
   - 교체: **`'신화 등급 9인(역대 대통령·이재명·윤석열·문재인) 해금!'`**

### 6.2 하드코딩된 `"22인"` 텍스트 동적화 (`{CHARACTERS.length}인`) — 총 8개 파일

| 파일 | 라인 | 현행 문구 | 교체 문구 |
|---|---:|---|---|
| `src/portal/WikiPage.tsx` | L178 | `22인 정치인 위키` | `{CHARACTERS.length}인 정치인 위키` |
| `src/portal/WikiHeroDetail.tsx` | L337 | `subtitle="22인 전체 최댓값 대비 상대 지표"` | ``subtitle={`${CHARACTERS.length}인 전체 최댓값 대비 상대 지표`}`` |
| `src/portal/PortalLayout.tsx` | L102 | `22인 위키` | `{CHARACTERS.length}인 위키` |
| `src/portal/LandingPage.tsx` | L97 | `22인 정치인 수집 · 10인 군중 난투 · 여의도 방치형 RPG` | `{CHARACTERS.length}인 정치인 수집 · 10인 군중 난투 · 여의도 방치형 RPG` |
| `src/portal/LandingPage.tsx` | L238-239 | `title="22인 정치인 로스터"` / `subtitle="초월 1 · 신화 6 · 전설 6 · 에픽 4 · 레어 3 · 노말 2"` | `title={`${CHARACTERS.length}인 정치인 로스터`}` / `subtitle="초월 1 · 신화 9 · 전설 9 · 에픽 9 · 레어 7 · 노말 9"` |
| `src/portal/DownloadPage.tsx` | L150 | `'22인 정치인 수집 · 10인 군중 난투 방치형 RPG...'` | `` `${CHARACTERS.length}인 정치인 수집 · 10인 군중 난투 방치형 RPG...` `` |
| `src/components/AccessGate.tsx` | L126 | `22인 정치인 수집 · 10인 군중 방치형 RPG` | `{CHARACTERS.length}인 정치인 수집 · 10인 군중 방치형 RPG` |
| `src/components/SettingsModal.tsx` | L403 | `...APK 다운로드 · 22인 캐릭터 위키로 이동합니다.` | `...APK 다운로드 · {CHARACTERS.length}인 캐릭터 위키로 이동합니다.` |
| `src/data/patchNotes.ts` | L52-69 | `'포털 사이트 — 다운로드, 패치노트, 22인 캐릭터 위키.'` | v1.0.0 하이라이트에 `'44인 로스터 2배 대확장: 이재명·윤석열·문재인·홍준표 듀얼폼, 허경영·강기갑·김무성·안철수 등 컬트 밈 9인, 여의도 잡캐 11인 총집결!'` 추가 및 L68을 `44인 캐릭터 위키`로 갱신 *(v0.9.0 기록은 `22인` 유지)* |
| `docs/v1_master_design.md` | §2.3, §2.6.4, §3.5, §3.8 | 22인 로스터 표기 | 본 문서(`docs/roster_expansion_v1.md`) 기준 44인(`초월1·신화9·전설9·에픽9·레어7·노말9`, `a_collect` `[10,18,26,35,44]`) 반영 |
