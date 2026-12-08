# SPEC.md — 정치인 키우기: 여의도 무한대전 (v1.1.0 / Build 16)

> **Single Source of Truth** — 이후 모든 작업·밸런스 조정·QA 시 전체 코드를 스캔하기 전에 이 문서만 먼저 참조합니다.

---

## 1. 기술 스택 & 배포 구조
- **프론트/엔진**: Vite 6 + React 18 + TypeScript 5.7 + Tailwind CSS v3 + Phaser 3.87 WebGL (모바일 9:16 세로형, GPU 절전 DPR 캡 `1.5× / 절전 1.15×`, `antialiasGL: false`, `powerPreference: 'low-power'`, `256×256` 영웅 텍스처, 0-할당 BitmapFont+VFX 풀링)
- **네이티브/호스팅**: Capacitor 6 Android Debug APK (`public/downloads/politician-idle-v1.0.apk`, `com.yeouido.politicianidle`) + GitHub Pages 24/7 무료 정적 호스팅 (`https://kaao7628-del.github.io/politician-idle-rpg/`) + Google Apps Script 24/7 클라우드 서버(랭킹·결투장·클라우드 세이브 ID)
- **라우팅**: Hash SPA (`#/` 포털, `#/wiki` 117인 위키, `#/patch` 패치노트, `#/download` APK, `#/play` 및 `/?code=yeouido777` 자동 입장)
- **로컬 서버 규칙**: 평소 로컬 개발 서버는 **항상 종료 상태 유지** (QA/프리뷰 시 임시 구동 후 반드시 `finally`에서 종료).

---

## 2. 핵심 게임 루프 & 수식 불변식
1. **적 성장 & 20인 거물 정치인 보스 (`src/data/monsters.ts`, `src/data/politicianBosses.ts`)**
   - $\text{EnemyHP}(s) = \lfloor 380 \times 1.22^{s-1} \times (1 + 0.08s) \times \text{pacingFactor}(s) \rfloor$ (초중반 폭주 억제 보정 `St.12~28 ×2.20` → `St.52+ ×1.24`), $\text{EnemyATK}(s) = \lfloor 26 \times 1.16^{s-1} \rfloor$
   - **20인 정치인 보스 & 1시간 핵심 훅 (`v1.1.0`)**: 매 5층 마일스톤(5층 안철수 · 10층 이재명 · 15층 문재인 · 20층 윤석열 ··· 100층 세종대왕) & 무한의 탑 전 층에 실제 정치인이 풀바디 일러스트·고유 궁극기·보스 대사·경보 초상화와 함께 직접 보스로 출현. **5/10/15층 보스 초회 격파 시 안철수·이재명·문재인 직접 영입(미보유 시 영웅 지급+자동 편성, 보유 시 조각 +2)** 및 **생애 첫 소환 시 전설 정치인 1명 확정**, 상단 HUD에 **20개 캠페인 챕터 + 다음 보스 카운트다운** 표시.
   - **전투 인터랙션·기여도·패배 진단 (`v1.1.0`)**: 정치인 보스 필살기 예고 시 **"대국민 반박 (BREAK)"** 게이지 발동(수동 망치 연타 `+16%` / 수동 궁극기 `+38%` / 자동 궁극기 `+24%` → 100% 시 시전 취소 + 3.5초 기절 + **받는 피해 ×2배**), 전투 결과창 **TOP 5 DPS 미터 + MVP 배지**, 스테이지 보스 패배/타임아웃 시 무한 사망 루프 대신 **자동 안전 파밍 전환 + 패배 원인 진단 카드(강화/진형 바로가기)** 제공.
   - **무한 의정 가이드 & 원탭 성장 QoL (`v1.1.0`)**: 13개에서 멈추던 가이드 퀘스트를 **무한 확장 의정 경력(초선 의원 → 여의도 황제 10단계 직급 + 8슬롯 반복 루프)**으로 개편, 영지 강화 **`추천 강화`** 및 영웅 탭 **`덱 일괄 강화`** 원탭 버튼 추가.
   - **전투 가독성 & 시그니처 VFX (`v2.0.0`)**: 좌우 폭 +48px 확대, 3열 간격 + Y-레인 앵커 + 54px 분리력, 11px `[화자]` 말풍선, 4마리 웨이브 정돈, 평타 ×0.76 템포 / ×1.32 묵직한 단발 + 아군 궁극기 0.45초 순차 큐, 6종 시그니처 스프라이트 VFX(`vfx_gavel`, `vfx_warrant`, `vfx_shield_hex`, `vfx_mic_wave`, `vfx_bill_note`, `vfx_cross_slash`).
   - $\text{BaseGold}(s) = \lfloor 55 \times 1.20^{s-1} \rfloor$, $\text{BaseEXP}(s) = \lfloor 22 \times 1.17^{s-1} \rfloor$
2. **아군 지수 돌파 성장 (`src/systems/rewards.ts`, `src/state/gameStore.tsx`)**
   - **계정 영지 강화**: `Lv.1~99` 선형 (`atk +22%/lv`, `hp +24%/lv`), `Lv.100+`부터 **25레벨 단위 지수 승급** (`atk ×4.55`, `hp ×1.90`)
   - **영웅 레벨**: `Lv.1~59` 선형 (`+18%/lv`), `Lv.60+`부터 **10레벨 단위 지수 돌파** (`×2.75`) → Stage 1,500+까지 무한 등반 가능
   - **성급/각성 & 공천 인장**: ★1~5 노란별 → ★6~10 붉은별 → 🌙1~5 달 각성(`stars 11~15`) → 초월 돌파(`+1~+30`, 단계당 +30%). **일괄 정산 시 전설~초월 🌙1~🌙5 각성 조각은 자동 보호**되며 노말~에픽 `★10+` 및 전설~초월 `🌙5` 달성 초과분만 안전 정산 (`MIN_SALVAGE_STARS = 10`)
   - **잠재력 개방 (`src/systems/potential.ts`)**: 기본 ★1/★3/★5 (1/2/3줄) + **신화 ★0부터 1줄 · 초월 ★0부터 2줄 즉시 개방**
3. **경제 & 30일 장기 페이싱 불변식 (`src/data/cashPackages.ts`, `src/data/summonRates.ts`)**
   - **일일 접속 가상 캐시**: `DAILY_CASH_STIPEND_WON = ₩150,000` (매일 자정 1회 지급). 일일 긴급 특활비 무료 보급은 일 3회 `600~1,500` 다이아, 캐시 상점 서류가방은 일 1회 `2,500` 다이아, 중후반 일일 소모처 `일일 국고 탕진 럭키박스(₩100K, 25% ×1.5 대박)` & `일일 전력 보급 트럭(₩150K)` 제공, 초월 황제 트럭 `₩900,000` = 6일 적금 목표
   - **30일 소환 레벨 페이싱 (`v1.8.1`)**: **Lv.5 전설(200뽑 · 1일차) · Lv.8 신화(600뽑 · 3~4일차) · Lv.12 초월(1,200뽑 · 6~8일차) · Lv.30 MAX(25,000뽑 · 30일 목표)**
   - **장기·친구 협동 3대 기둥 (`v1.7.0`)**:
     - **주간 로테이션 픽업 + 150뽑 천장 (`weeklyEvents.ts`)**: 매주 월요일 초월 1 + 신화 2 + 전설 3 픽업(50% 확률업) & 주간 국회 의제 메타 버프 로테이션
     - **30일 국회 정기회 시즌 패스 (`seasonPass.ts`, `SeasonPassSheet.tsx`)**: 월간 30티어(무료 + ₩99K 골든 본회의 트랙, 10/20/30티어 전설·신화·초월 확정)
     - **친구 방 주간 협동 총공세 (`partyRaid.ts`)**: 같은 `roomCode` 친구 합산 스테이지·월드보스 딜 5단계 협동 상자 + 주간 MVP
   - **출석부**: `src/data/missions.ts` ↔ `AttendanceSheet.tsx` 100% 단일 원천 일치 (1일차 `2,000` / 5일차 `6,000` / 7일차 신화·세종 조각)

---

## 3. 핵심 콘텐츠 & 전술/매력 시스템
- **117인 로스터 & 상위 52인 실제 전투 듀얼 폼 + 신화/초월 26인 고유 전장 오라 (`src/data/characters.ts`, `src/data/dualFormCombat.ts`, `src/data/heroPassives.ts`)**
  - 초월 5(세종대왕·박정희·노무현·이순신·신창섭) · 신화 21(안성재·트럼프·일론머스크·이재용·김성근 포함) · 전설 26(슈카월드·문상훈·전한길 포함) 전원 `PRO ✨ ↔ ANTI 🌶️` 전환 시 실제 스킬·계수·VFX·역할 변환
  - **신화/초월 26인 고유 팀 패시브(전장 오라)**: 명함(`★0`) 덱 편성 즉시 10인 팀 전체에 발동, 승급(`★3/★6/🌙1/🌙5`)에 따라 최대 `×2.4배` 스케일링
  - **등급 전투 계수(`RARITY_COMBAT_MULT`) & 국회 공명(자동 레벨 동기화)**: 에픽 `×1.35` · 전설 `×1.80` · 신화 `×2.75` · 초월 `×4.20` 실전 적용 + 상위 4인 레벨 자동 동기화로 갓 뽑은 ★0 Lv.1 신화/초월이 자동편성 10인에 즉시 선발됨
  - **정직한 영웅 수 표기 원칙**: 변신 폼 이미지 파일 수를 캐릭터 수로 합산 과장 표기 금지(`117명 영웅 · 상위 52명 듀얼 폼` 분리 표기)
- **3열 전술 진형 3-4-3 (`DeckTab.tsx`, `formation.ts`, `BattleScene.ts`)**
  - 전열 3칸(방어+15%·체력+12%) / 중열 4칸(공격+10%·스킬+8%) / 후열 3칸(치확+8%·피감8%·사거리+24) — 원거리 주력 딜러 우선 후·중열 배치(`TANK → RANGED → MELEE → SUPPORT`), 자동편성에 장착품·진형 보너스 완전 반영, 특수 전투 중 변경 잠금
- **여의도 장착품 / 토핑 (`src/data/gear.ts`, `src/systems/gear.ts`)**
  - 5세트(`황금 의사봉`, `5겹 방탄조끼`, `대포폰`, `청문회 핀마이크`, `황금 법카`) × 4슬롯 × `+0~+12` 강화, 2/4세트 효과, 인벤토리 `300칸`, 1탭 최적 장착, 개별 & `레어/에픽(+0)` 분해
- **공정 10v10 PvP & 무한의 탑 & 일일 던전 소탕 & 배속 공정성 (`v1.8.1`)**
  - **배속 공정성**: `2×/3×` 배속 시 `subSteps` 분할로 30FPS 클램프 딜 손실 제거 + 제한시간/보스기믹/피버 모두 배속 동기화(`simDt`)로 300% 타이머 꼼수 차단 + 평타 잔여 타이머 이월
  - PvP: 일일 5티켓(+1회 `1,800` 다이아 충전), 상한 해제 실전투력 CP 대칭 스케일링, FEVER/탭 망치 비활성, 타임아웃 시 양 팀 잔여 HP 비율(`sumHp/sumMaxHp`) 비교 공정 판정
  - 일일 던전 3종: 세비 금고(20마리 광역 떼거지) · 지지율 유세(40/30타 실드) · 국감 레이드(7초 충격파 & 광폭화) + 클리어 시 1초 `[즉시 소탕]` / `[전체 소탕]`
  - 무한의 탑: `자동 연속 등반` + 5층 단위 7종 본회의 제약 규칙
- **초반 3분 FTUE 단계별 해금 (`src/systems/ftue.ts`, `FtueCoachBar.tsx`)**
  - St.1(성장·강화) → St.2(소환·상점) → St.3(3×3 진형·영웅/장비) → St.4(여의도 광장·인연·좌측 메뉴) → St.5(모험 전면 해금 + 완료 보상 특활비 3,000 & 주사위 3). 기존 유저(`maxStage >= 5`) 자동 완료, 언제든 1탭 `건너뛰기` 지원.
- **여의도 광장 타운 경영 · 14종 정치 인연 도감 · 풀스크린 가챠 컷신**
  - `src/systems/town.ts`, `YeouidoTownPanel.tsx`: 4종 업그레이드 가능 생산 건물(국밥 포차·방송국·후원회관·장비 공방, Lv.1~10, 원터치 전체 수확) + 담당 영웅 배치(+15~65% 생산속도) + 6종 구매/배치 꾸미기(영구 계정 스탯 버프 & 광장 상호작용) + 터치 민심 보상(일 20회)
  - `src/data/bonds.ts`: 14종 4컷 풍자 단막극 + 영구 계정 버프
  - `SummonModal.tsx`: 신화·초월·신규 전설+ 국회 본회의장 황금 대문 폭발 → 실루엣 → 공천 확정 스탬프 (스킵/자동반복 지원)
- **전투 애니메이션 & 오디오/한국어 성우 보이스 (`BattleScene.ts`, `sound.ts`, `voice.ts`)**
  - 동적 그림자 깊이, 발걸음 흙먼지, 선딜→돌진→잔상 공격, 직군별 시그니처 궁극기 연출(방탄 돔/의사봉 X-슬래시/청문회 스포트라이트/총동원 파동), 승리 세리머니, 전설+ 만화 스피드라인 컷신
  - 4테마 멀티악기 스튜디오 그루브 BGM(스테레오 홀 리버브 + 로즈 코드 + 핑거 베이스 + 어쿠스틱 드럼 + 브라스 리드, 광장 전용 보사노바) + **26종 한국어 뉴럴 성우 보이스(`.mp3`)**
- **모바일 최적화 & 발열·렉 방지 (`v1.9.0`)**:
  - 전 226개 이미지 `.webp` 경량화(`22.69MB → 4.78MB`, `-78.9%`), 라우트·5대 탭·모달 `React.lazy` 코드 스플리팅(`index.js 363kB → 61kB`), `loading="lazy" decoding="async"`.
  - **WebGL/VFX 풀링**: `PhaserGame.tsx` `antialiasGL: false` + `powerPreference: 'low-power'` + `visibilitychange` 자동 `sleep/wake` + `sdRenderer.ts` `256×256` 텍스처 & DPR 캡(`1.5×` 모바일 / `1.15×` 절전). `BattleScene.ts` `RetroFont` BitmapFont(`dmg_font`) + 5종 0-할당 풀(`dmgPool`/`sparkPool`/`ringPool`/`coinPool`/`hitFxPool`).
  - **React 4중 컨텍스트 분리**: `gameStore.tsx`를 `GameContext` + `HeroVisualContext` + `BattleModeContext` + 독립 `<BattleHudProvider>`로 분리, `HeroAvatar` `React.memo`, WebGL 상단 `backdrop-blur-sm` 전면 제거, 8초 더티체크 자동저장.
  - **오디오/광장 절전**: `sound.ts` FFT `ConvolverNode` 제거(경량 `DelayNode` 리버브) + 백그라운드 자동 suspend, `YeouidoTownPanel.tsx` 비표시/백그라운드 rAF 정지 및 10Hz 스로틀링.
  - **절전 · 발열 방지 모드 (`state.ecoMode`)**: `SettingsModal` › `절전 · 발열 방지 모드` 토글 시 씬 재시작 없이 즉시 30FPS·1.15× DPR·경량 VFX·`data-eco-mode="true"` CSS 루프 정지.

---

## 4. 아트 · UI · 오디오 절대 규칙 (위반 금지)
1. **이미지 생성**: 반드시 **Google Flow (`https://labs.google/fx/tools/flow`)** 사용 (`C:\Users\kaao7\.gemini\config\rules\flow-image-generation.md`). 코드 도형(SVG/Canvas 인형) 대체 금지.
2. **스프라이트 품질**: `public/assets/heroes/` 195종 전원 **머리~신발 전신 SD** (`310×310` RGBA, `#fcfbf7` 다이컷 테두리, 코너 알파 0, 핑크 프린지 0) + `public/assets/relics/` 12종(`256×256`).
3. **Tailwind v3 가드**: 무효 투명도 수식어(`/98`, `/92`, `/88`, `/18` 등) 사용 금지 (`90`/`95` 또는 100% 단색만 사용 — `test:core`에서 자동 검사).
4. **모바일 레이아웃**: `360×740` & `390×844` 기준 가로 오버플로우 0, `15px` 미만 텍스트에 `Black Han Sans` 금지(`Pretendard` 사용), UI 생이모지 0, 컴팩트 `SideRail` 좌/우 비충돌 유지.
5. **오디오**: `src/utils/sound.ts` 마스터 컴프레서 + 6.8kHz 로우패스 + 우선순위 보이스 캡(`6 / 9 / 14`) 및 `suspended` 자동전투 SFX 무시 유지.
6. **화면 흔들림 방지 (`v1.7.2`)**: `state.screenShakeEnabled` (`SettingsModal` › `화면 흔들림 방지`, 기본 흔들림 ON / `방지 ON` 시 `false`). `BattleScene.ts`의 모든 카메라 진동·섬광은 `shakeCamera`/`flashCamera` 헬퍼로 게이트되며 `GameApp.tsx`의 `data-no-shake="true"`로 가챠 문 흔들림·사이렌 점멸·섬광까지 일괄 차단.

---

## 5. 빌드 & 자동 QA 명령어
- `npm run test:core` — 코어 수식·경제·전투·세이브 v5·Tailwind 회귀 단위 테스트 (24+ assertions)
- `npm run test:qa` — **Playwright 모바일(`390×844` & `360×740`, `hasTouch: true`) `?qa=1` 10× 스피드핵 자동 QA** (`tests/qa.spec.mjs`, 콘솔/예외/이미지/레이아웃 겹침/3+스테이지 자동 클리어/재화·광장·인연·장착품·던전 전수 검증)
- `npm run build` — `tsc && vite build` 프로덕션 번들
- `npm run build:apk` — 웹 빌드 + Capacitor sync + Gradle APK 빌드 & `latest.json` 갱신
