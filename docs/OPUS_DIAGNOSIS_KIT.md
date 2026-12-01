# 🏛️ 정치인 키우기: 여의도 무한대전 (v1.5.0) — OPUS 종합 진단 키트

> **문서 목적**: 외부 AI 모델(Claude Opus — 코딩 에이전트형 및 일반 웹 채팅형 모두 대응)이나 게임 밸런스·UX 리뷰어가 **URL만으로는 볼 수 없는 내부 수식·경제 구조·108인/43듀얼폼 전투 데이터·후반부(Stage 88+) 플레이 상태**를 한 번에 파악하고 심층 진단을 수행할 수 있도록 제작된 올인원 진단 패키지입니다.

---

## 0. 핵심 FAQ: "그냥 배포 주소 4개만 주면 OPUS가 진단할 수 있나요?"

**결론부터 말씀드리면, 일반 웹 채팅(`claude.ai`)에 주소 4개만 주면 제대로 진단할 수 없습니다.** 이유는 다음 2가지입니다.

1. **SPA 해시 라우팅(`#/...`) + WebGL 캔버스 렌더링 장벽**
   - 일반 웹 채팅의 URL 읽기 도구는 정적 `index.html`(`<div id="root"></div>`)만 가져오며, JavaScript 번들 실행이나 **Phaser 3 WebGL 60FPS 전투 화면** 렌더링을 수행하지 못합니다.
   - 또한 `#/play`, `#/wiki`, `#/patch`, `#/download`처럼 `#`(해시) 뒤에 붙는 경로는 서버 요청 시 생략되므로 4개 주소가 모두 똑같은 빈 HTML로 보입니다.
2. **초대 코드 게이트 & 초반 스테이지(Stage 1) 잠금**
   - 브라우저 도구가 있는 에이전트라도 기본 `#/play`는 초대 코드 입력창에 막히며(`?code=yeouido777` 자동 입장 링크 필요), 새로 시작하면 **스테이지 1**이라 잠재력(St.10)·당헌 특성(St.12)·회식(St.15)·월드보스(St.20)·달(🌙) 성급·초월 돌파(+30)·인장 상점 등 중후반부 핵심 시스템을 전혀 검증할 수 없습니다.

### ✅ OPUS 유형별 최적 전달 방법

| 구분 | 전달할 자료 | 기대 진단 수준 |
| :--- | :--- | :--- |
| **유형 A. 코딩 에이전트형 OPUS**<br>(Claude Code, Cursor, 브라우저/터미널 보유) | 아래 **[1-A. 에이전트형 OPUS 프롬프트]** 그대로 복사·전달<br>*(공개 GitHub 저장소 + 자동 입장 URL + 클라우드 세이브 ID `opus-diag` 포함)* | 소스 코드 정적 분석 + 수식 검증 + 실제 브라우저 Stage 88 플레이 테스트까지 **100% 완전자동 진단** |
| **유형 B. 일반 웹 채팅 OPUS**<br>(`claude.ai` 웹 / 모바일 앱) | 채팅창에 **① 이 파일(`docs/OPUS_DIAGNOSIS_KIT.md`)** + **② `docs/opus_screenshots/` 내 캡처 6장** 첨부 후 아래 **[1-B. 웹 채팅 OPUS 프롬프트]** 붙여넣기 | 전체 전투·경제 수식 시뮬레이션 + UI/UX 밀도 검수 + 풍자/로스터/메타 밸런스 **심층 진단 가능** |

---

## 1. 복사·붙여넣기용 OPUS 진단 요청 프롬프트

### 1-A. 코딩 에이전트형 OPUS용 프롬프트 (Claude Code 등 터미널·브라우저 사용 가능 환경)

```text
내가 개발 중인 웹/안드로이드 하이브리드 방치형 RPG 『정치인 키우기: 여의도 무한대전 (v1.5.0)』의 현재 게임 완성도와 밸런스·UX·아키텍처를 냉정하고 심층적으로 진단해 줘.

[접속 및 소스 코드 정보]
1. 공개 GitHub 저장소 (전체 소스 & docs/OPUS_DIAGNOSIS_KIT.md 포함):
   https://github.com/kaao7628-del/politician-idle-rpg
2. 실서버 포털 메인:
   https://kaao7628-del.github.io/politician-idle-rpg/
3. 실서버 본게임 (초대 코드 자동 통과 직행 링크 — 둘 다 지원):
   https://kaao7628-del.github.io/politician-idle-rpg/?code=yeouido777
   https://kaao7628-del.github.io/politician-idle-rpg/#/play?code=yeouido777
4. 108인 캐릭터 위키 (전설 이상 43인 지지/풍자 3D 카드 전환):
   https://kaao7628-del.github.io/politician-idle-rpg/#/wiki
5. 패치노트 / APK 다운로드:
   https://kaao7628-del.github.io/politician-idle-rpg/#/patch
   https://kaao7628-del.github.io/politician-idle-rpg/#/download

[후반부(Stage 88) 즉시 진입 방법 — 전 해금 시스템 & 43인 듀얼 폼 보유 세이브]
- 게임 입장 후 우측 상단 [≡] → 상단 [프로필] 탭 → [☁️ 24/7 클라우드 세이브] 칸에 클라우드 ID `opus-diag` 입력 후 [클라우드 불러오기] 클릭!
  (또는 같은 [프로필] 탭 하단 [세이브 코드 불러오기] 입력란에 docs/OPUS_DIAGNOSIS_KIT.md 4번 섹션의 오프라인 세이브 코드 붙여넣기)

[중점 진단 요청 항목 6가지]
1. 지수 성장·전투 수식 및 Stage 1~1,500+ 밸런스 곡선:
   - src/data/monsters.ts, src/systems/rewards.ts, src/state/gameStore.tsx 수식을 기반으로 Stage 1 → 60 → 120 → 500 → 1,500 구간의 적 HP(1.22^s)·ATK(1.16^s) 성장률 대비 계정 강화(Lv.100+ 25Lv ×4.55 / ×1.90) + 영웅 레벨(Lv.60+ 10Lv ×2.75) 지수 돌파 곡선에 데드존이나 인플레이션이 없는지 수치로 시뮬레이션해 줘.
2. 6종 재화 경제 및 일일 ₩150,000 패키지·진행도 잠금 루프:
   - 세비(골드)·지지율(EXP)·특활비(다이아)·정치 후원금(일일 ₩150,000 무과금 지급)·주사위·공천 인장 간의 수급처/소모처 균형과 소환 Lv.1~30 해금 페이싱(Lv.5 360뽑 전설, Lv.8 1,400뽑 신화, Lv.12 5,000뽑 초월, Lv.30 147,000뽑) 및 패키지 진행도 잠금(신화 Lv.8&St.15 / 초월 Lv.12&St.35)이 적절한지 평가해 줘.
3. 10인 군중 전투 · 43인 듀얼 폼 실제 전투 스왑 · 12종 시너지 스마트 자동편성:
   - src/data/dualFormCombat.ts의 43인 PRO↔ANTI 스킬·VFX·역할 전환(예: 김구 서폿↔킬구 원딜)과 src/systems/autoDeck.ts 스마트 자동편성이 메타 다양성을 살리는지 검토해 줘.
4. 일일 던전 3종 기믹 차별화 & 1초 즉시 소탕:
   - 세비 금고(20마리 떼거지 광역), 지지율 유세(40타/30타 타수 실드 파괴), 국정감사 레이드(7초 충격파 & 광폭화)의 기믹 완성도와 즉시/일괄 소탕 보상 100% 정합성을 점검해 줘.
5. 모바일 UI/UX, 폰트 가독성, VFX & Web Audio 리미터:
   - SideRail 여백, 15px 미만 숫자/뱃지 폰트, 슬림 말풍선, 마스터 컴프레서 + 14보이스 리미터(src/utils/sound.ts)의 완성도를 평가해 줘.
6. 코드 품질·성능·다음 업데이트(v1.6.0) 최우선 과제 Top 5:
   - v1.5.0에서 추가된 3×3 전술 진형, 여의도 장착품 5세트(+0~+12), 여의도 의사당 광장, 인연 도감 14종, 공정 10v10 PvP(일일 5티켓·CP 대칭 스케일링), 무한의 탑 자동등반·5층 규칙을 평가하고 다음 개선 과제를 제안해 줘.
```

---

### 1-B. 일반 웹 채팅(`claude.ai`) OPUS용 프롬프트 *(이 MD 파일 + `docs/opus_screenshots/` 이미지 첨부 필수)*

```text
내가 개발 중인 모바일/웹 방치형 RPG 『정치인 키우기: 여의도 무한대전 (v1.5.0)』의 현재 상태를 종합 진단받고 싶어.
웹 채팅에서는 SPA 해시 라우팅(#/play)과 Phaser 3 WebGL 캔버스를 직접 실행할 수 없어서, 실제 v1.5.0 코드베이스에서 추출한 **아키텍처·전체 밸런스 수식·경제 테이블·43인 듀얼 폼 전투 명세서(OPUS_DIAGNOSIS_KIT.md)**와 **실제 플레이 화면 캡처본**을 함께 첨부했어.

첨부한 문서의 실제 수식과 스크린샷을 바탕으로, 아래 5가지 관점에서 냉정하고 구체적으로(칭찬보다는 실제 문제점·수치적 병목·개선안 위주로) 진단해 줘:

1. [수치 밸런스 시뮬레이션] 적 성장률(HP 1.22^s, ATK 1.16^s) vs v1.4.0 지수 돌파 공식(계정 강화 Lv.100+ 25Lv ×4.55 / ×1.90, 영웅 Lv.60+ 10Lv ×2.75, ★1~10→🌙1~5→돌파+30)에서 Stage 1 → 100 → 500 → 1,500 구간에 병목이나 급격한 인플레이션이 없는지 계산해 줘.
2. [재화 & 무과금 ₩150,000 패키지 경제] 일일 후원금(₩150,000) 기반 8종 패키지와 진행도 잠금(신화 Lv.8&St.15, 초월 Lv.12&St.35)이 소환 천장(Lv.5 360뽑 / Lv.8 1,400뽑 / Lv.12 5,000뽑)과 잘 맞물리는지 분석해 줘.
3. [전투 · 43인 듀얼 폼 & 3종 던전 기믹] 43인 PRO↔ANTI 실제 전투 변환(역할 전환 7인 포함), 12종 시너지 스마트 자동편성, 일일 던전 3종 기믹 & 1초 소탕의 완성도를 평가해 줘.
4. [모바일 UI/UX 시인성] 폰트·사이드 레일·말풍선·오디오 리미터 개선 사항과 위키/포털 완성도를 점검해 줘.
5. [v1.5.0 로드맵 제안] 지인 공유용 풍자 방치형 RPG로서 리텐션과 재미를 가장 크게 끌어올릴 다음 핵심 업데이트 Top 5를 우선순위별로 제안해 줘.
```

---

## 2. 시스템 아키텍처 & 실제 밸런스 수식 명세 (v1.5.0 코드 기준)

### 2.1 기술 스택 및 런타임 구조
- **프론트엔드 / UI**: React 18.3 + TypeScript 5.7 + Vite 6 + Tailwind CSS (`여의도 옻칠 금박` 디자인 시스템 — 15px 미만 숫자/뱃지 Pretendard Bold/ExtraBold 가독성 가드, 컴팩트 `SideRail` 알약 바, 생이모지 0건 SVG 아이콘 통일, `saveVersion: 5`)
- **전투 엔진**: Phaser 3.87 WebGL (`devicePixelRatio` 최대 3x 레티나 Hi-DPI, `512x512` POT 캔버스 텍스처 합성, `React <-> EventBus` 단방향 저부하 동기화, 3×3 전술 진형 좌표 실반영, 2중 바닥 그림자 & 수평 오라, 초월/신화 시그니처 VFX 24종)
- **오디오 엔진**: Web Audio API 신스 + `[bgmBus | sfxBus → 6.8kHz lowpass] → DynamicsCompressorNode(-14dB, 10:1) → masterGain` 마스터 컴프레서 및 우선순위별 동시 발음 수 리미터(`LOW 6 / NORMAL 9 / HIGH 14` + suspended 컨텍스트 보이스 누수 차단)로 3배속 10v10 클리핑 방지
- **아트 파이프라인**: 108인 전 캐릭터 + 상위 43인 듀얼 폼(총 **195종** `310x310` 100% 풀바디 머리~신발 투명 PNG) + **유물 12종** `256x256` 커스텀 스티커(총 **207종** 마젠타 프린지·코너 누수 0건) + 보스 4종 전용 스프라이트 + 5챕터 순환 배경 바이옴
- **크로스 플랫폼 & 서버**:
  - 웹(GitHub Pages PWA) + Android 네이티브 앱(Capacitor 6 Debug APK 자동 빌드, `versionCode 8 / v1.5.0`)
  - Google Apps Script 24/7 클라우드 서버(기본 내장) + 선택적 Supabase 연동 → **실시간 지인 랭킹 · 10v10 비동기 결투장(일 5티켓 · CP 대칭 스케일링) · 클라우드 세이브 ID 백업** 지원
- **v1.5.0 핵심 확장 시스템**:
  - **3×3 전술 진형 (`src/systems/formation.ts`)**: 후열 3칸(치명+8%, 사거리+24) / 중열 4칸(공격+10%) / 전열 3칸(방어+15%) 자유 배치 및 특수 전투 중 진형 잠금.
  - **여의도 장착품 / 토핑 (`src/data/gear.ts`, `src/systems/gear.ts`)**: 5대 풍자 세트(방탄조끼·대포폰·황금 의사봉·핀마이크·황금 법카) × 4슬롯 × `+0~+12` 강화(+6/+9/+12 돌파) · 2/4세트 효과 · 1탭 최적 일괄 장착 · 개별/일괄 분해.
  - **여의도 의사당 광장 & 인연 도감 14종 (`YeouidoTownPanel.tsx`, `src/data/bonds.ts`)**: 벚꽃 석양 미니타운 산책·포차 회식·한지 말풍선 터치 보상 + 14종 4컷 풍자 단막극 영구 버프.
  - **무한의 탑 자동 연속 등반 & 5층 본회의 규칙 (`src/systems/tower.ts`)**: 7종 5층 순환 규칙 실제 전투 적용 + 패배 시까지 무중단 자동 등반.

### 2.2 적(몬스터·보스) 성장 수식 & 일일 던전 3종 기믹 (`src/data/monsters.ts`, `src/systems/dungeonRewards.ts`)
스테이지 $s \ge 1$ 기준 기본 적 능력치 및 처치 보상:
- $\text{EnemyHP}(s) = \lfloor 380 \times 1.22^{s-1} \times (1 + 0.08s) \rfloor$
- $\text{EnemyATK}(s) = \lfloor 26 \times 1.16^{s-1} \rfloor$
- $\text{BaseGold}(s) = \lfloor 55 \times 1.20^{s-1} \rfloor$
- $\text{BaseEXP}(s) = \lfloor 22 \times 1.17^{s-1} \rfloor$
- **스테이지 보스 3종**: HP $\times 8.5 \sim \times 10.0$, ATK $\times 2.1 \sim \times 2.3$
- **일일 던전 3종 (일일 티켓 각 3장+ · 1회 클리어 시 1초 `[즉시 소탕]` 및 `[전체 소탕]` 해금, 당헌 보너스 100% 동일)**:
  - **세비 금고 (`DUNGEON_GOLD`)**: 황금 금고 괴수 **20마리 떼거지 연속 돌진 + 마지막 금고지기** (광역 딜러 유리) · 보상: `BaseGold × 95 × (1+세비%)` + `특활비 3,000`
  - **지지율 유세 (`DUNGEON_EXP`)**: **40타 타수 실드** (+ HP 50% 시 30타 2차 실드, 유지 중 피해 -85% / 파괴 시 4.5초 기절 & 6초 피해 2배!) · 보상: `BaseEXP × 110 × (1+지지율%)` + `특활비 3,000`
  - **국정감사 레이드 (`DUNGEON_RAID`)**: 단일 초거대 심판룡 (**7초 전군 충격파 예고 + 15초/HP 50% 광폭화 ATK ×1.45 · 공속 ×1.35**) · 보상: `BaseGold × 65` + `BaseEXP × 65` + `특활비 12,000`

### 2.3 아군 전투력 및 지수 돌파 수식 (`src/state/gameStore.tsx`, `src/systems/rewards.ts`)
v1.4.0에서 **초중반 선형 페이싱 + 중후반 지수 돌파** 공식을 도입해 Stage 105~120 영구 벽을 완전히 제거했습니다.
*(점근 성장률: 공격 `1.218^s` vs 적 체력 `1.220^s`, 체력 `1.160^s` vs 적 공격 `1.160^s` → Stage 1 ~ 1,500+까지 보스 교전 2~15초 균형 유지)*

1. **영웅 개별 성장 배율 (`getHeroLevelMultiplier`)**
   - Lv.1~59: $\text{levelMult}(L) = 1 + 0.18(L - 1)$
   - **Lv.60+ (10레벨 돌파)**: $t = \lfloor (L - 60) / 10 \rfloor$, $r = (L - 60) \bmod 10$ 기준
     $$\text{levelMult}(L) = 15 \times 2.75^{t} \times (1 + 0.12 r)$$
   - 레벨업 지지율(EXP) 비용: $\lfloor 45 \times 1.16^{L-1} \rfloor$
   - $\text{starMult}(S, B) = \text{StarBase}(S) \times (1 + 0.30 \times B)$
     - **노란별 (★1~★5)**: $1 + 0.45S$ (★5 = $\times 3.25$) / 누적 30조각
     - **붉은별 (★6~★10)**: $1 + 0.45S$ (★10 = $\times 5.50$) / 누적 140조각
     - **달 각성 (🌙1~🌙5)**: $5.50 + 0.90(S - 10)$ (🌙5 = $\times 10.00$) / 총 540조각
     - **초월 돌파 ($B = 1..30$)**: 단계당 $+30\%$ ($B=30$ 시 $\times 10.0$, 최종 $\text{starMult} = 100.0\times$) / 추가 1,485조각

2. **계정 공용 스탯 강화 (`getUpgradeAtkMultiplier`, `getUpgradeHpMultiplier`, 세비 소모)**
   - `atk` (초기 40, `1.13^lv`, 무제한): Lv.1~99는 $1 + 0.22(L-1)$, **Lv.100+는 25레벨 단위 승급** ($t = \lfloor (L-100)/25 \rfloor, r = (L-100)\bmod 25$):
     $$\text{upgAtkMult}(L) = 28 \times 4.55^{t} \times (1 + 0.095 r)$$
   - `hp` (초기 35, `1.12^lv`, 무제한): Lv.1~99는 $1 + 0.24(L-1)$, **Lv.100+는 25레벨 단위 승급**:
     $$\text{upgHpMult}(L) = 28 \times 1.90^{t} \times (1 + 0.028 r)$$
   - `critRate` (초기 85, `1.16^lv`, 최대 Lv.120): 기본 $12\%$ + 레벨당 $+0.5\%$p (상한 $95\%$)
   - `critDmg` (초기 65, `1.14^lv`, 무제한): 기본 $160\%$ + 레벨당 $+8\%$p
   - `aspd` (초기 110, `1.18^lv`, 최대 Lv.100): 레벨당 $+1\%$
   - `goldGain` (초기 90, `1.15^lv`, 무제한): 레벨당 $+12\%$

3. **정계 인맥 도감(수집 영구 보너스) & 유물 12종 (최대 Lv.999)**
   - 보유한 모든 영웅마다 등급 가중치(`powerMult`)와 성급·돌파 수에 비례해 계정 전체 `codexAtkPct`, `codexHpPct` 영구 누적
   - 유물 12종(초월 `훈민정음 해례본` ~ 노말 `밤샘 국감 믹스커피`): 승급 요구 조각 $\min(30, 2 + \lfloor \text{lv}/3 \rfloor)$, 최대 Lv.999까지 합연산 누적

4. **최종 영웅 스탯 산출식 (듀얼 폼 스탯 성향 반영)**
   - 상위 43인은 `resolveHeroCombatForm(def, variant)`를 거쳐 `PRO`/`ANTI`별 실제 `role`, `baseAtk`, `baseHp`, `baseDef`, `attackRange`, `attackSpeed`, `skill`이 전투 및 시너지 평가에 실시간 적용됩니다.
   - $\text{GlobalATK} = \text{upgAtkMult} \times \left(1 + \frac{\text{codexAtk} + \text{relicAtk} + \text{synAtk}}{100}\right) \times \left(1 + \frac{\text{traitAtk}}{100}\right) \times \text{dishAtkMult}$
   - $\text{HeroATK} = \lfloor \text{formBaseAtk} \times \text{levelMult} \times \text{starMult} \times \text{GlobalATK} \times (1 + \text{potAtk}/100) \rfloor$
   - $\text{HeroHP} = \lfloor \text{formBaseHp} \times \text{levelMult} \times \text{starMult} \times \text{GlobalHP} \times 2.2 \times (1 + \text{potHp}/100) \rfloor$
   - $\text{FinalDmgMult} = (1 + \text{synFinal}/100) \times (1 + \text{potFinal}/100) \times \text{dishFinalMult} \times \text{pkgFinalMult}$
   - 쿨타임 감소 상한 $\text{CDR} \le 55\%$ / 치명타 확률 상한 $\text{CritRate} \le 95\%$

### 2.4 6대 재화 경제 & 공천 소환 Lv.1~30 (`src/data/summonRates.ts`, `src/data/cashPackages.ts`)
- **특활비(다이아) 소모처**:
  - 영웅 소환 10회 `1,000` / 30회 `2,700` (1뽑당 90~100 특활비)
  - 유물 소환 10회 `1,500`
  - 여론조사 주사위 구매 개당 `5,000` (일 최대 30개 = 150,000 특활비)
  - 월드보스 추가 입장 `10,000` (일 1회) / 당헌 특성 초기화 `50,000`
- **공천 소환 레벨 해금 테이블 (코드·문서 100% 일치)**:
  - `Lv.1~4`: 노말·레어·에픽만 출현
  - `Lv.5` (누적 **360뽑** 도달): **전설(LEGEND) 23인 해금** (`0.60%` 시작 → Lv.30 `18.0%`)
  - `Lv.8` (누적 **1,400뽑** 도달): **신화(MYTHIC) 16인 해금** (`0.08%` 시작 → Lv.30 `2.50%`)
  - `Lv.12` (누적 **5,000뽑** 도달): **초월(TRANSCENDENT) 4인 해금** (`0.02%` 시작 → Lv.20 `0.20%` → Lv.30 `0.50%`, Lv.30 MAX 도달 누적 **147,000뽑**)
- **무과금 정치 후원금(`₩`) 및 진행도 잠금 패키지 상점 (v1.4.0 원상복구)**:
  - 매일 첫 접속 시 **`+₩150,000`** 자동 충전 (실제 결제 없음, 100% 인게임 풍자 경제)
  - 영구 패스 4종: 광고제거·3배속(`₩19,000`, 즉시 해금), 24h 자동사냥 마스터(`₩29,000`, 골드·EXP `×1.5`, CDR `+10%`, 즉시 해금), 사이다 데미지 `×1.2`(`₩49,000`, **St.5 해금**), 학살자 데미지 `×2.0`(`₩199,000`, 보스 추뎀 `+35%`, **St.20 해금**)
  - 반복/진행도 잠금 패키지: 30일 월정액(`₩33,000`, 특활비 10,000 + 주사위 12), 신화 스타터(`₩129,000`, 계정 3회, **소환 Lv.8 & St.15 해금**), **초월 황제 트럭(`₩450,000`, 3일 적금 목표, 일 1회 — 소환 Lv.12 & St.35 해금, 초월 1명 확정 + 특활비 60,000 + 주사위 60)**, 상시 특활비 가방(`₩30,000`, 특활비 12,000 + 주사위 8)
- **중후반 보조 성장 4종**:
  - **여론조사 잠재력 (St.10)**: ★1/★3/★5에서 1~3슬롯 해금, 등급 확률 `C 40% / B 30% / A 18% / S 8.4% / SS 3.0% / SSS 0.6%`, 잠금 0/1/2줄 비용 주사위 `1/2/4`, 천장 150회(SS 이상 확정)
  - **당헌·당규 특성 트리 (St.12)**: 강경파(화력)·방탄파(생존)·특활비파(경제) 3노선 15노드, 스테이지·탑 최초 클리어마다 당원P `+1`
  - **여의도 회식 & 지역구 파견 (St.15)**: 6개 지역 파견(식재료·주사위·영웅 조각 수급) → 6종 회식 요리 조리(동시 최대 2종 활성, 최대 180분 누적)
  - **월드보스 「거대 언론 카르텔 메카」 (St.20)**: 60초 딜체크, 4페이즈(32~37초 피해감소 70% 방어막 → 45~60초 받는 피해 +50% 폭주), $\text{Tier} = \lfloor \log_3(\text{Dmg}/100,000) \rfloor + 1$ (최대 25티어)

### 2.5 12종 덱 시너지 (`src/data/synergies.ts`)
1. **여야 대연정** (보수 2+ & 진보 2+): 최종 피해 +35%, 공격력 +15%
2. **시대를 초월한 정상회담** (세종대왕 + 대통령 1+): CDR +20%, 스킬 피해 +40%
3. **청문회 올스타** (원딜 4+): 치명 확률 +20%p, 치명 피해 +55%p
4. **국회 본회의 과반 의결** (10인 풀 편성): 공격력 +25%, 체력 +25%
5. **헌정사 올스타** (역사 3+): 공격력 +45%, 치명 피해 +60%p
6. **보수 원팀 결집** (보수 3+): 공격력 +25%, 방어력 +20%
7. **진보 스크럼 연대** (진보 3+): 공속 +20%, 스킬 피해 +25%
8. **제3지대 캐스팅보트** (제3지대 2+): 골드 +35%, 회피 +15%
9. **축구협회 개혁 특위** (홍명보·클린스만·정몽규 중 2+): 회피 +25%, CDR +18%, 골드 +40%
10. **인터넷 밈 어벤져스** (밈 스타 16인 중 3+): 공속 +25%, 치명 확률 +18%p, 치명 피해 +50%p
11. **여의도 4대 초월** (초월 3+): 최종 피해 +45%, 공격력 +35%, 스킬 피해 +45%
12. **여의도 잡캐 총파업** (노말/레어 4+): 최종 피해 +40%, 공속 +30%, 골드 +50%

---

## 3. 상위 43인(초월 4 · 신화 16 · 전설 23) 100% 듀얼 폼 실제 전투 스왑 명세표

v1.4.0 기준 전설 등급 이상 **43인 전원**이 지지(`PRO ✨`) / 풍자(`ANTI 🌶️`) 전용 일러스트·칭호·대사뿐 아니라 **`src/data/dualFormCombat.ts` 기반 실제 전투 스킬 효과·계수·쿨타임·VFX·스탯 성향까지 변환**됩니다. 특히 **7인**은 역할군 자체가 전환됩니다(`김구` 서폿↔원딜, `이순신` 탱커↔근딜, `김대중` 서폿↔원딜, `김영삼` 탱커↔근딜, `이승만` 서폿↔원딜, `안철수` 서폿↔원딜, `럭키비키` 서폿↔원딜). (전체 로스터 **108인**)

| # | ID | 이름 | 등급 | 역할 | 진영 | 기본 ATK/HP | ✨ 지지(PRO) 칭호 | 🌶️ 풍자(ANTI) 칭호 |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| 1 | `sejong` | **세종대왕** | 초월 | 원딜 | 역사 | 420/2100 | 초월 · 애민정신 성군 세종 | 초월 · 집현전 블랙기업 야근대왕 |
| 2 | `park_jh` | **박정희** | 초월 | 근딜 | 역사 | 410/3150 | 초월 · 경제개발 야전사령관 | 초월 · 임자 밀어붙여 불도저 |
| 3 | `roh_mh` | **노무현** | 초월 | 원딜 | 역사 | 425/2250 | 초월 · 사람 사는 세상 통기타 | 초월 · 매운맛 코알라 사자후 |
| 4 | `yi_ss` | **이순신** | 초월 | 탱커 | 역사 | 365/3850 | 초월 · 필사즉생 구국의 성웅 | 초월 · 12척 통나무 원맨캐리 가장 |
| 5 | `lee_mb` | **이명박** | 신화 | 근딜 | 역사 | 330/2250 | 내가 해봐서 아는데 CEO | 다스는 누구 겁니까? |
| 6 | `park_gh` | **박근혜** | 신화 | 원딜 | 역사 | 315/1920 | 원칙과 신뢰의 선거의 여왕 | 간절히 원하면 우주가 도와줘 |
| 7 | `kim_dj` | **김대중** | 신화 | 서폿 | 역사 | 255/2250 | 행동하는 양심 외교관 | 초고출력 해바라기 광선 |
| 8 | `kim_ys` | **김영삼** | 신화 | 탱커 | 역사 | 270/2950 | 금융실명제 개혁 투사 | 닭의 목을 비틀어도 카이! |
| 9 | `moon_ji` | **문재인** | 신화 | 서폿 | 역사 | 260/2320 | 사람이 먼저다 · 운명의 동반자 | A4 없인 못 읽는 평산책방지기 |
| 10 | `bulletproof_leader` | **이재명** | 신화 | 탱커 | 진보 | 265/2880 | 억강부약 실용주의 행정가 | 체포동의안 반사 5겹 방탄맨 |
| 11 | `prosecutor_boss` | **윤석열** | 신화 | 근딜 | 보수 | 335/2280 | 사람에 충성하지 않는 법치의 검 | 격노 어퍼컷 · 대파 875원 |
| 12 | `han_dh` | **한동훈** | 신화 | 원딜 | 보수 | 332/1980 | 상식과 논리의 동료시민 기수 | 제가 뭐 틀린 말 했습니까 반문왕 |
| 13 | `lee_js` | **이준석** | 신화 | 원딜 | 제3지대 | 328/1940 | 헌정 최연소 세대교체 기수 | 양두구육 새벽 3시 장문 저격수 |
| 14 | `cho_gk` | **조국** | 신화 | 서폿 | 진보 | 264/2290 | 거침없는 검찰개혁 쇄빙선 지휘관 | 동양대 프린터 풀가동 죽창 지휘관 |
| 15 | `yoo_sm` | **유시민** | 신화 | 원딜 | 진보 | 326/1960 | 시대를 꿰뚫는 지식 소매상 작가 | 백바지 핏 어용 지식인 뼈때리기 |
| 16 | `kim_gu` | **김구** | 신화 | 서폿 | 역사 | 262/2360 | 높은 문화의 힘 · 백범 선생 | 치하포의 무신 · 특무단장 '킬구' |
| 17 | `gwanggaeto` | **광개토대왕** | 신화 | 근딜 | 역사 | 342/2380 | 대륙을 호령한 고구려 태왕 | 만주벌판 알박기 · 능비 뚝배기왕 |
| 18 | `chun_dh` | **전두환** | 신화 | 탱커 | 역사 | 268/2920 | 88 서울올림픽 유치 철통 경호 | 왜 나만 갖고 그래 29만원 방패 |
| 19 | `syngman_rhee` | **이승만** | 신화 | 서폿 | 역사 | 258/2280 | 자유 대한민국 초대 건국 대통령 | 서울 사수 녹음방송 · 사사오입 주판 |
| 20 | `min_hj` | **민희진** | 신화 | 근딜 | 제3지대 | 340/2220 | 트렌드를 창조하는 K팝 아트 여제 | 개저씨 맞다이 2시간 무대본 여제 |
| 21 | `yong_hi` | **용혜인** | 전설 | 서폿 | 진보 | 215/1780 | 기본소득당 30대 기수 | 우주 최강 비례 위성 환승러 |
| 22 | `hong_jp` | **홍준표** | 전설 | 원딜 | 보수 | 248/1540 | 모래시계 · 홍카콜라 사이다 | 그건 니 생각이고 · 독고다이 무야홍 |
| 23 | `heo_ky` | **허경영** | 전설 | 원딜 | 제3지대 | 242/1560 | 출산·배당 공약 원조 총재 | 하늘궁 UFO 무중력 축지법 우주인 |
| 24 | `kang_kg` | **강기갑** | 전설 | 근딜 | 진보 | 248/1840 | 두루마기 농민 정통 대변인 | 체공시간 3.5초 국회 공중부양 도사 |
| 25 | `kim_ms` | **김무성** | 전설 | 근딜 | 보수 | 250/1760 | 통 큰 정면승부 보수 대장 | 시선 고정 김포공항 노룩패스 장인 |
| 26 | `ahn_cs` | **안철수** | 전설 | 원딜 | 제3지대 | 228/1580 | 의사·개발자 V3 백신 수호자 | 누굽니까! MB아바타 로봇 마라토너 |
| 27 | `hearing_sniper` | **청문회 호통왕** | 전설 | 원딜 | 진보 | 235/1450 | 국정감사 3관왕 에이스 검증위원 | 대답하지 마세요! 자료제출 호통포 |
| 28 | `filibuster_king` | **필리버스터 마라토너** | 전설 | 서폿 | 보수 | 170/1850 | 소수당 저지선 불굴의 대연설가 | 나무위키까지 읽는 12시간 무수면러 |
| 29 | `hunger_striker` | **단식 투쟁 19일차** | 전설 | 탱커 | 진보 | 165/2680 | 서릿발 결기 본청 촛불 수호자 | 19일차인데 살찌는 보온병 농성가 |
| 30 | `hong_mb` | **홍명보 감독** | 전설 | 서폿 | 제3지대 | 205/1820 | 2002 월드컵 4강 캡틴 리베로 | 빵집 단팥빵 프리패스 의리축구장 |
| 31 | `klinsmann` | **클린스만 감독** | 전설 | 원딜 | 제3지대 | 244/1550 | 월드컵 트로피 골든보머 스트라이커 | 캘리포니아 재택근무 해줘축구 감독 |
| 32 | `chung_mg` | **정몽규 회장** | 전설 | 탱커 | 보수 | 178/2660 | 묵직한 외풍 차단 축구협회 수장 | 청문회 포화 흡수 4선 철옹성 회장 |
| 33 | `gwajeup_sy` | **과즙세연** | 전설 | 서폿 | 제3지대 | 216/1740 | 과즙미 팡팡 대세 스트리머 여신 | 베벌리힐스 우연한 횡단보도 런웨이 |
| 34 | `lucky_vicky` | **럭키비키 원영적 사고** | 전설 | 서폿 | 제3지대 | 212/1800 | 행운을 부르는 초긍정 요정 비키 | 전장이 불타도 오히려 좋아 행복회로 |
| 35 | `oh_ey` | **오은영 박사** | 전설 | 서폿 | 제3지대 | 204/1860 | 마음을 치유하는 국민 멘토 박사 | 잠깐만요 스톱! 여의도 금쪽이 조련사 |
| 36 | `choo_ma` | **추미애** | 전설 | 근딜 | 진보 | 250/1810 | 타협 없는 6선 개혁 여장부 | 소설책을 두 동강 내는 추다르크 |
| 37 | `oh_sh` | **오세훈** | 전설 | 원딜 | 보수 | 244/1580 | 글로벌 메가시티 서울 4선 행정가 | 손수건 눈물 & 한강버스 시장 |
| 38 | `na_kw` | **나경원** | 전설 | 근딜 | 보수 | 252/1790 | 법복과 저울의 정통 보수 원내대표 | 패스트트랙 전설의 붉은 빠루 전사 |
| 39 | `yoo_sm2` | **유승민** | 전설 | 원딜 | 보수 | 242/1560 | 따뜻한 개혁보수 정통 경제학 박사 | 증세 없는 복지는 허구! 소신 팩폭기 |
| 40 | `jung_cr` | **정청래** | 전설 | 근딜 | 진보 | 254/1800 | 막힌 법안 뚫는 4선 사이다 위원장 | 끼어들면 레드카드! 10분 퇴장 심판관 |
| 41 | `park_jw` | **박지원** | 전설 | 서폿 | 진보 | 206/1840 | 여야 협상 조율하는 정치 9단 지략가 | 내가 정보 입수해봤는데~ 방송 수다왕 |
| 42 | `baek_jw` | **백종원 대표** | 전설 | 서폿 | 제3지대 | 218/1850 | 골목식당 살리는 따뜻한 국민 셰프 | 설탕 한 포대 콸콸 혈당 솔루션 장인 |
| 43 | `faker_goat` | **대상혁** | 전설 | 원딜 | 역사 | 258/1620 | 모든 길은 나를 통한다 불사대마왕 | 팀원 통나무 짊어진 소년가장 대상혁 |

---

## 4. 엔드게임 진단용 세이브 코드 (v1.5.0 자동 마이그레이션 · Stage 88 · 상위 43인 전원 보유 · 소탕 해금)

아래 세이브는 불러오기 시 **v1.5.0 (`saveVersion: 5`, 3×3 전술 진형 & 스타터 장착품 4종 자동 마이그레이션)**으로 전환되며, **스테이지 88 / 무한의 탑 45층 / 공천 소환 Lv.15 / 일일 던전 3종 소탕 해금 / 후원금 ₩300,000 / 상위 43인 듀얼 폼(김구 '킬구'·세종 '야근대왕'·대상혁 '소년가장' 활성) 전원 보유 / 유물 12종 전원 보유 / 잠재력·당헌·회식·파견·월드보스·달(🌙) 각성·초월 돌파(+30)·조각 인장 정산**을 설치 직후 1초 만에 모두 테스트할 수 있도록 세팅된 검증 완료 진단 데이터입니다.

### 방법 1 — 클라우드 ID 9글자로 원터치 로드 (권장)
1. [본게임 자동 입장 링크](https://kaao7628-del.github.io/politician-idle-rpg/#/play?code=yeouido777) 접속
2. 우측 상단 **`≡` (메뉴·설정)** 클릭 → 상단 **`[프로필]`** 탭 선택
3. **`☁️ 24/7 클라우드 세이브`** 입력란에 **`opus-diag`** 입력 후 **`[클라우드 불러오기]`** 클릭!

### 방법 2 — 오프라인 세이브 코드 직접 붙여넣기
우측 상단 **`≡` (메뉴·설정)** → 상단 **`[프로필]`** 탭 → 하단 **`전달받은 세이브 코드를 여기에 붙여넣기...`** 입력창에 아래 문자열 전체를 복사해 붙여넣고 **`[세이브 코드 불러오기]`** 후 확인을 누르세요:

```text
1JBO0TJTdCJTIybmlja25hbWUlMjIlM0ElMjJPUFVTJUVDJUE3JTg0JUVCJThCJUE4JUVBJUI0JTgwJTIyJTJDJTIyYWNjZXNzR3JhbnRlZCUyMiUzQXRydWUlMkMlMjJnb2xkJTIyJTNBMjUwMDAwMDAwJTJDJTIyZGlhbW9uZHMlMjIlM0ExODAwMDAlMkMlMjJleHAlMjIlM0E4NTAwMDAwMCUyQyUyMmNhc2hXb24lMjIlM0EzMDAwMDAlMkMlMjJzb3VsU3RvbmVzJTIyJTNBNDIwJTJDJTIycG9sbERpY2UlMjIlM0ExODAlMkMlMjJzdGFnZSUyMiUzQTg4JTJDJTIybWF4U3RhZ2UlMjIlM0E4OCUyQyUyMnRvd2VyRmxvb3IlMjIlM0E0NSUyQyUyMnF1ZXN0U3RlcCUyMiUzQTEzJTJDJTIyYXJlbmFTY29yZSUyMiUzQTE1NDAlMkMlMjJhcmVuYVdpbnMlMjIlM0EyNCUyQyUyMmFyZW5hTG9zc2VzJTIyJTNBMyUyQyUyMnNhdGlyZU1vZGUlMjIlM0ElMjJBTlRJJTIyJTJDJTIyZ2FtZVNwZWVkJTIyJTNBMiUyQyUyMnZpcFBhc3NBY3RpdmUlMjIlM0F0cnVlJTJDJTIyb3duZWRQYWNrYWdlcyUyMiUzQSU3QiUyMnBrZ19hZF9yZW1vdmVfdmlwJTIyJTNBMSUyQyUyMnBrZ19hdXRvX2h1bnRfbWFzdGVyJTIyJTNBMSUyQyUyMnBrZ19kbWdfMTJ4JTIyJTNBMSU3RCUyQyUyMm1vbnRobHlQYXNzRGF5c0xlZnQlMjIlM0EyNSUyQyUyMnN1bW1vbkxldmVsJTIyJTNBMTUlMkMlMjJ0b3RhbFN1bW1vbnMlMjIlM0ExMTIwMCUyQyUyMnVwZ3JhZGVzJTIyJTNBJTdCJTIyYXRrJTIyJTNBOTUlMkMlMjJocCUyMiUzQTkwJTJDJTIyY3JpdFJhdGUlMjIlM0E2NSUyQyUyMmNyaXREbWclMjIlM0E4MCUyQyUyMmFzcGQlMjIlM0E0NSUyQyUyMmdvbGRHYWluJTIyJTNBNzUlN0QlMkMlMjJvd25lZEhlcm9lcyUyMiUzQSU3QiUyMnNlam9uZyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyc2Vqb25nJTIyJTJDJTIybGV2ZWwlMjIlM0E4NSUyQyUyMnN0YXJzJTIyJTNBMTIlMkMlMjJjb3BpZXMlMjIlM0E5MCUyQyUyMmJyZWFrdGhyb3VnaCUyMiUzQTYlMkMlMjJwb3RlbnRpYWwlMjIlM0ElN0IlMjJsaW5lcyUyMiUzQSU1QiU3QiUyMnN0YXQlMjIlM0ElMjJGSU5BTF9ETUclMjIlMkMlMjJncmFkZSUyMiUzQSUyMlNTUyUyMiUyQyUyMnZhbHVlJTIyJTNBMTglMkMlMjJsb2NrZWQlMjIlM0F0cnVlJTdEJTJDJTdCJTIyc3RhdCUyMiUzQSUyMlNLSUxMX0RNRyUyMiUyQyUyMmdyYWRlJTIyJTNBJTIyU1NTJTIyJTJDJTIydmFsdWUlMjIlM0E1NSUyQyUyMmxvY2tlZCUyMiUzQXRydWUlN0QlMkMlN0IlMjJzdGF0JTIyJTNBJTIyQVRLX1BDVCUyMiUyQyUyMmdyYWRlJTIyJTNBJTIyU1MlMjIlMkMlMjJ2YWx1ZSUyMiUzQTI1JTJDJTIybG9ja2VkJTIyJTNBZmFsc2UlN0QlNUQlN0QlN0QlMkMlMjJwYXJrX2poJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJwYXJrX2poJTIyJTJDJTIybGV2ZWwlMjIlM0E4MCUyQyUyMnN0YXJzJTIyJTNBMTAlMkMlMjJjb3BpZXMlMjIlM0E2NSUyQyUyMmJyZWFrdGhyb3VnaCUyMiUzQTMlN0QlMkMlMjJyb2hfbWglMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnJvaF9taCUyMiUyQyUyMmxldmVsJTIyJTNBODAlMkMlMjJzdGFycyUyMiUzQTEwJTJDJTIyY29waWVzJTIyJTNBNjUlMkMlMjJicmVha3Rocm91Z2glMjIlM0EzJTdEJTJDJTIyeWlfc3MlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnlpX3NzJTIyJTJDJTIybGV2ZWwlMjIlM0E4MiUyQyUyMnN0YXJzJTIyJTNBMTUlMkMlMjJjb3BpZXMlMjIlM0E0NSUyQyUyMmJyZWFrdGhyb3VnaCUyMiUzQTUlN0QlMkMlMjJsZWVfbWIlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmxlZV9tYiUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMnBhcmtfZ2glMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnBhcmtfZ2glMjIlMkMlMjJsZXZlbCUyMiUzQTY4JTJDJTIyc3RhcnMlMjIlM0E4JTJDJTIyY29waWVzJTIyJTNBMzIlN0QlMkMlMjJraW1fZGolMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmtpbV9kaiUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMmtpbV95cyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIya2ltX3lzJTIyJTJDJTIybGV2ZWwlMjIlM0E2OCUyQyUyMnN0YXJzJTIyJTNBOCUyQyUyMmNvcGllcyUyMiUzQTMyJTdEJTJDJTIybW9vbl9qaSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIybW9vbl9qaSUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMmJ1bGxldHByb29mX2xlYWRlciUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyYnVsbGV0cHJvb2ZfbGVhZGVyJTIyJTJDJTIybGV2ZWwlMjIlM0E2OCUyQyUyMnN0YXJzJTIyJTNBOCUyQyUyMmNvcGllcyUyMiUzQTMyJTdEJTJDJTIycHJvc2VjdXRvcl9ib3NzJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJwcm9zZWN1dG9yX2Jvc3MlMjIlMkMlMjJsZXZlbCUyMiUzQTY4JTJDJTIyc3RhcnMlMjIlM0E4JTJDJTIyY29waWVzJTIyJTNBMzIlN0QlMkMlMjJoYW5fZGglMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmhhbl9kaCUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMmxlZV9qcyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIybGVlX2pzJTIyJTJDJTIybGV2ZWwlMjIlM0E2OCUyQyUyMnN0YXJzJTIyJTNBOCUyQyUyMmNvcGllcyUyMiUzQTMyJTdEJTJDJTIyY2hvX2drJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJjaG9fZ2slMjIlMkMlMjJsZXZlbCUyMiUzQTY4JTJDJTIyc3RhcnMlMjIlM0E4JTJDJTIyY29waWVzJTIyJTNBMzIlN0QlMkMlMjJ5b29fc20lMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnlvb19zbSUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMmtpbV9ndSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIya2ltX2d1JTIyJTJDJTIybGV2ZWwlMjIlM0E4MCUyQyUyMnN0YXJzJTIyJTNBMTElMkMlMjJjb3BpZXMlMjIlM0E3MCUyQyUyMmJyZWFrdGhyb3VnaCUyMiUzQTQlN0QlMkMlMjJnd2FuZ2dhZXRvJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJnd2FuZ2dhZXRvJTIyJTJDJTIybGV2ZWwlMjIlM0E2OCUyQyUyMnN0YXJzJTIyJTNBOCUyQyUyMmNvcGllcyUyMiUzQTMyJTdEJTJDJTIyY2h1bl9kaCUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyY2h1bl9kaCUyMiUyQyUyMmxldmVsJTIyJTNBNjglMkMlMjJzdGFycyUyMiUzQTglMkMlMjJjb3BpZXMlMjIlM0EzMiU3RCUyQyUyMnN5bmdtYW5fcmhlZSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyc3luZ21hbl9yaGVlJTIyJTJDJTIybGV2ZWwlMjIlM0E2OCUyQyUyMnN0YXJzJTIyJTNBOCUyQyUyMmNvcGllcyUyMiUzQTMyJTdEJTJDJTIybWluX2hqJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJtaW5faGolMjIlMkMlMjJsZXZlbCUyMiUzQTY4JTJDJTIyc3RhcnMlMjIlM0E4JTJDJTIyY29waWVzJTIyJTNBMzIlN0QlMkMlMjJ5b25nX2hpJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJ5b25nX2hpJTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIyaG9uZ19qcCUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyaG9uZ19qcCUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmhlb19reSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyaGVvX2t5JTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIya2FuZ19rZyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIya2FuZ19rZyUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmtpbV9tcyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIya2ltX21zJTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIyYWhuX2NzJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJhaG5fY3MlMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJoZWFyaW5nX3NuaXBlciUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyaGVhcmluZ19zbmlwZXIlMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJmaWxpYnVzdGVyX2tpbmclMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmZpbGlidXN0ZXJfa2luZyUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmh1bmdlcl9zdHJpa2VyJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJodW5nZXJfc3RyaWtlciUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmhvbmdfbWIlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmhvbmdfbWIlMjIlMkMlMjJsZXZlbCUyMiUzQTc1JTJDJTIyc3RhcnMlMjIlM0ExNSUyQyUyMmNvcGllcyUyMiUzQTI0JTJDJTIyYnJlYWt0aHJvdWdoJTIyJTNBMzAlN0QlMkMlMjJrbGluc21hbm4lMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmtsaW5zbWFubiUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmNodW5nX21nJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJjaHVuZ19tZyUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmd3YWpldXBfc3klMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmd3YWpldXBfc3klMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJsdWNreV92aWNreSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIybHVja3lfdmlja3klMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJvaF9leSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyb2hfZXklMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJjaG9vX21hJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJjaG9vX21hJTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIyb2hfc2glMjIlM0ElN0IlMjJpZCUyMiUzQSUyMm9oX3NoJTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIybmFfa3clMjIlM0ElN0IlMjJpZCUyMiUzQSUyMm5hX2t3JTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIyeW9vX3NtMiUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyeW9vX3NtMiUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmp1bmdfY3IlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmp1bmdfY3IlMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJwYXJrX2p3JTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJwYXJrX2p3JTIyJTJDJTIybGV2ZWwlMjIlM0E2MCUyQyUyMnN0YXJzJTIyJTNBNyUyQyUyMmNvcGllcyUyMiUzQTI4JTdEJTJDJTIyYmFla19qdyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyYmFla19qdyUyMiUyQyUyMmxldmVsJTIyJTNBNjAlMkMlMjJzdGFycyUyMiUzQTclMkMlMjJjb3BpZXMlMjIlM0EyOCU3RCUyQyUyMmZha2VyX2dvYXQlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmZha2VyX2dvYXQlMjIlMkMlMjJsZXZlbCUyMiUzQTYwJTJDJTIyc3RhcnMlMjIlM0E3JTJDJTIyY29waWVzJTIyJTNBMjglN0QlMkMlMjJyYWxvX2NvaW4lMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnJhbG9fY29pbiUyMiUyQyUyMmxldmVsJTIyJTNBNTAlMkMlMjJzdGFycyUyMiUzQTYlMkMlMjJjb3BpZXMlMjIlM0EyNSU3RCUyQyUyMmNoaW1jaGFrbWFuJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJjaGltY2hha21hbiUyMiUyQyUyMmxldmVsJTIyJTNBNTAlMkMlMjJzdGFycyUyMiUzQTYlMkMlMjJjb3BpZXMlMjIlM0EyNSU3RCUyQyUyMnllb3VpZG9fY2F0JTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJ5ZW91aWRvX2NhdCUyMiUyQyUyMmxldmVsJTIyJTNBNTAlMkMlMjJzdGFycyUyMiUzQTYlMkMlMjJjb3BpZXMlMjIlM0EyNSU3RCU3RCUyQyUyMmRlY2slMjIlM0ElNUIlMjJzZWpvbmclMjIlMkMlMjJ5aV9zcyUyMiUyQyUyMnBhcmtfamglMjIlMkMlMjJyb2hfbWglMjIlMkMlMjJraW1fZ3UlMjIlMkMlMjJtaW5faGolMjIlMkMlMjJoYW5fZGglMjIlMkMlMjJsZWVfanMlMjIlMkMlMjJmYWtlcl9nb2F0JTIyJTJDJTIybHVja3lfdmlja3klMjIlNUQlMkMlMjJvd25lZFJlbGljcyUyMiUzQSU3QiUyMmh1bm1pbl9lZGl0aW9uJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJodW5taW5fZWRpdGlvbiUyMiUyQyUyMmxldmVsJTIyJTNBMjUlMkMlMjJjb3BpZXMlMjIlM0E0MCU3RCUyQyUyMnByZXNpZGVudGlhbF9zZWFsJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJwcmVzaWRlbnRpYWxfc2VhbCUyMiUyQyUyMmxldmVsJTIyJTNBMjUlMkMlMjJjb3BpZXMlMjIlM0E0MCU3RCUyQyUyMnNlY3JldF9yZWNvcmRpbmclMjIlM0ElN0IlMjJpZCUyMiUzQSUyMnNlY3JldF9yZWNvcmRpbmclMjIlMkMlMjJsZXZlbCUyMiUzQTI1JTJDJTIyY29waWVzJTIyJTNBNDAlN0QlMkMlMjJpbW11bml0eV9jbGF1c2UlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmltbXVuaXR5X2NsYXVzZSUyMiUyQyUyMmxldmVsJTIyJTNBMjUlMkMlMjJjb3BpZXMlMjIlM0E0MCU3RCUyQyUyMmdvbGRlbl9jb3JwX2NhcmQlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmdvbGRlbl9jb3JwX2NhcmQlMjIlMkMlMjJsZXZlbCUyMiUzQTI1JTJDJTIyY29waWVzJTIyJTNBNDAlN0QlMkMlMjJhY2VfYWlkZSUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyYWNlX2FpZGUlMjIlMkMlMjJsZXZlbCUyMiUzQTI1JTJDJTIyY29waWVzJTIyJTNBNDAlN0QlMkMlMjJhc3NlbWJseV9nYXZlbCUyMiUzQSU3QiUyMmlkJTIyJTNBJTIyYXNzZW1ibHlfZ2F2ZWwlMjIlMkMlMjJsZXZlbCUyMiUzQTI1JTJDJTIyY29waWVzJTIyJTNBNDAlN0QlMkMlMjJwb2xsX21hbmlwdWxhdG9yJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJwb2xsX21hbmlwdWxhdG9yJTIyJTJDJTIybGV2ZWwlMjIlM0EyNSUyQyUyMmNvcGllcyUyMiUzQTQwJTdEJTJDJTIyZXh0cmFfYnVkZ2V0X2JpbGwlMjIlM0ElN0IlMjJpZCUyMiUzQSUyMmV4dHJhX2J1ZGdldF9iaWxsJTIyJTJDJTIybGV2ZWwlMjIlM0EyNSUyQyUyMmNvcGllcyUyMiUzQTQwJTdEJTJDJTIyd2hpc3RsZWJsb3dlcl9ib3glMjIlM0ElN0IlMjJpZCUyMiUzQSUyMndoaXN0bGVibG93ZXJfYm94JTIyJTJDJTIybGV2ZWwlMjIlM0EyNSUyQyUyMmNvcGllcyUyMiUzQTQwJTdEJTJDJTIycHJlc3NfcGFzcyUyMiUzQSU3QiUyMmlkJTIyJTNBJTIycHJlc3NfcGFzcyUyMiUyQyUyMmxldmVsJTIyJTNBMjUlMkMlMjJjb3BpZXMlMjIlM0E0MCU3RCUyQyUyMmluc3RhbnRfY29mZmVlJTIyJTNBJTdCJTIyaWQlMjIlM0ElMjJpbnN0YW50X2NvZmZlZSUyMiUyQyUyMmxldmVsJTIyJTNBMjUlMkMlMjJjb3BpZXMlMjIlM0E0MCU3RCU3RCUyQyUyMnBhcnR5UG9pbnRzRWFybmVkJTIyJTNBMTMxJTJDJTIydHJhaXRzJTIyJTNBJTdCJTIyaGFyZF9hdGslMjIlM0ExMCUyQyUyMmhhcmRfY3JpdGRtZyUyMiUzQTEwJTJDJTIyaGFyZF9za2lsbCUyMiUzQTUlMkMlMjJoYXJkX2Jvc3MlMjIlM0EzJTJDJTIyZnVuZF9nb2xkJTIyJTNBNiU3RCUyQyUyMmluZ3JlZGllbnRzJTIyJTNBJTdCJTIyc29qdSUyMiUzQTI1JTJDJTIycG9yayUyMiUzQTI1JTJDJTIya2ltYmFwJTIyJTNBMjUlMkMlMjJoYW53b28lMjIlM0ExMCU3RCUyQyUyMndvcmxkQm9zcyUyMiUzQSU3QiUyMmRhdGUlMjIlM0ElMjIlMjIlMkMlMjJhdHRlbXB0c0xlZnQlMjIlM0EyJTJDJTIyZXh0cmFCb3VnaHQlMjIlM0EwJTJDJTIyYmVzdERhbWFnZSUyMiUzQTI4NTAwMDAwJTJDJTIyYmVzdFRpZXIlMjIlM0E2JTJDJTIybGFzdERhbWFnZSUyMiUzQTI4NTAwMDAwJTdEJTJDJTIyZXF1aXBwZWRUaXRsZSUyMiUzQSUyMiVFQyU5NyVBQyVFQyU5RCU5OCVFQiU4RiU4NCUyMCVFRCU4NCVCMCVFQyVBNCU4RiVFQiU4QyU4MCVFQSVCMCU5MCUyMiUyQyUyMnVubG9ja2VkTWlsZXN0b25lcyUyMiUzQSU1QiUyMnN0YWdlXzEwJTIyJTJDJTIyc3RhZ2VfMTIlMjIlMkMlMjJzdGFnZV8xNSUyMiUyQyUyMnN0YWdlXzIwJTIyJTJDJTIydG93ZXJfMTAlMjIlNUQlMkMlMjJzYXZlVmVyc2lvbiUyMiUzQTQlMkMlMjJsYXN0U2F2ZWRBdCUyMiUzQTE3OTYxMTA0Mzg0OTQlMkMlMjJzdW1tb25FeHAlMjIlM0E1MDAlMkMlMjJkdW5nZW9uQ2xlYXJzJTIyJTNBJTdCJTIyZ29sZCUyMiUzQTg4JTJDJTIyZXhwJTIyJTNBODglMkMlMjJyYWlkJTIyJTNBODglN0QlMkMlMjJoZXJvVmFyaWFudHMlMjIlM0ElN0IlMjJraW1fZ3UlMjIlM0ElMjJBTlRJJTIyJTJDJTIyc2Vqb25nJTIyJTNBJTIyQU5USSUyMiUyQyUyMnlpX3NzJTIyJTNBJTIyUFJPJTIyJTJDJTIyZmFrZXJfZ29hdCUyMiUzQSUyMkFOVEklMjIlN0QlN0Q=
```

---

## 5. 웹 채팅 OPUS 첨부용 주요 화면 캡처본 안내 (`docs/opus_screenshots/`)

일반 웹 채팅(`claude.ai`)에서 진단받을 때 이 문서와 함께 첨부하면 좋은 참고 화면 캡처 파일 목록입니다(v1.3.0 아카이브 기준):
1. `docs/opus_screenshots/01_portal_landing_v130.png` — 포털 메인 & 백범↔킬구 실시간 듀얼 폼 데모
2. `docs/opus_screenshots/02_wiki_43_dualforms.png` — 108인 위키 (전설 이상 43인 지지/풍자 전환)
3. `docs/opus_screenshots/03_battle_fullfield_stage88.png` — 본게임 Stage 88 풀필드 10인 전투 & 만화 말풍선·5×2 스킬독
4. `docs/opus_screenshots/04_hero_dualform_killgu.png` — 영웅 상세 모달 (`김구` 지지 폼 ↔ `'킬구'` 풍자 폼 & 달 각성/돌파)
5. `docs/opus_screenshots/05_endgame_systems_adventure.png` — 내정·도전 탭 (잠재력·당헌·회식·파견·월드보스 해금 상태)
6. `docs/opus_screenshots/06_dual_32_new_pairs_sheet.jpg` — v1.3.0 신규 추가 32인 PRO ↔ ANTI 스프라이트 전수 비교표
