# 정치인 키우기 v1.0 — Master Design Spec (단일 기준 문서)

> 작성: ux-architect · 대상: Neon Extra 코딩 워커 전원
> 범위: ① UX/UI 감사 + 디자인 시스템 ② v1.0 엔드게임 시스템 6종 ③ 포털 사이트(랜딩/다운로드/패치노트/위키) + `/play` 통합
> 원칙: **이 문서에 적힌 수치·스키마·파일명이 정답이다.** 애매하면 이 문서를 고치고 나서 코드를 고친다.

---

## 0. TL;DR — 가장 중요한 결론 10개

1. **다이아(특활비) 경제는 이미 무한이다.** `claimSpecialActivityFund()`가 쿨타임 없이 +100,000을 준다. 따라서 v1.0 신규 시스템은 **다이아로 살 수 없는(또는 일일 상한이 있는) 전용 재화**로만 성장해야 의미가 생긴다: `pollDice`(여론조사 주사위), `partyPoints`(당원 포인트), `ingredients`(회식 재료). 0원 추경 버튼은 지인용 정체성이니 유지하되, 신규 재화로의 환전은 **일일 상한**을 건다.
2. **레이아웃 60/40 분할이 하단 UI를 망친다.** 812px 기준 하단 콘텐츠 영역이 ~200px라 스탯 3줄만 보이고 계속 스크롤. → 배틀 `clamp(320px, 50dvh, 460px)` + 스탯 강화 탭을 **2열×3행 무스크롤 타일**로.
3. **터치 타깃이 전부 작다.** HUD 버튼 ≈26px, 자동보스 ≈18px, AUTO 스킬 ≈16px, 서브탭 ≈24px. 최소 44px(아이콘 버튼은 시각 32px + 히트영역 44px)로 통일.
4. **폰트 7.5~9px 남발.** 한글은 10px 미만에서 판독 불가. 최소 10px(배지), 본문 12px, 수치 13px+.
5. **"AI 슬롭" 핵심 원인 3개:** (a) 모든 면이 `rounded-xl bg-slate-900/90 border-*-500/40` 동일 카드 → 위계 없음, (b) Tailwind 기본 팔레트 그라데이션(`from-amber-400 to-orange-500`) 범벅, (c) 이모지를 아이콘으로 사용(🪙💎📈🏛️⚔️🔥🚚💸👑) + 기능 설명형 마케팅 카피("현질 0원 · 지인 전용 무한 도파민").
6. **고유 아트 디렉션: "여의도 옻칠 + 금박 + 국회 돔 청동(파티나 그린)"**. 국회의사당 돔의 녹청색을 시그니처 컬러로 쓰면 다른 어떤 다크 대시보드와도 구분된다. 패널은 각진 모서리 + 금색 코너 브래킷, 버튼은 3D 베벨.
7. **성능 버그:** `bonuses` useMemo가 `[state]` 전체에 의존 → 골드가 0.4초마다 들어올 때마다 보너스 재계산 + `SYNC_STATE_TO_PHASER` 재발송. 의존성을 전투 관련 필드로 좁혀야 한다(§1.6).
8. **날짜 버그:** `todayKey()`가 `toISOString()`(UTC) → 한국 기준 **오전 9시에 일일 리셋**. 로컬 날짜로 교체(§2.0).
9. **포털 + 게임은 해시 라우팅 1개 앱**: `#/`, `#/download`, `#/patch`, `#/wiki`, `#/wiki/:id`, `#/play`. Phaser는 `#/play`에서만 lazy-load. GitHub Pages/Cloudflare Pages/Capacitor `file://` 모두 서버 리라이트 없이 동작.
10. **`HeroAvatar`는 `useGame()`에 의존** → 포털(Provider 밖)에서 쓰면 크래시. Provider 독립 `HeroPortrait`를 분리해야 위키가 가능(§3.4).

---

## 1. UX/UI 감사 & 디자인 시스템

### 1.1 실제 스마트폰 플레이어 관점의 불편 사항 (파일·라인 기준)

| # | 위치 | 문제 | 수정 |
|---|---|---|---|
| U1 | `App.tsx:42` `h-[60%]` | 배틀 60%인데 상단 ~90px는 HUD, 하단 ~80px는 스킬 독이 덮음 → 실제 전장 노출은 절반. 반면 하단 40%는 스크롤 지옥 | 배틀 `h-[clamp(320px,50dvh,460px)]`, 하단 `flex-1` |
| U2 | `TopHud.tsx:56-88` | 아이콘 버튼 `p-1.5 + w-3.5` ≈ 26px, 서로 4px 간격 → 오터치 | 아이콘 버튼 `size-11`(44px) 히트영역, 시각 32px 원형 |
| U3 | `TopHud.tsx:57` 풍자모드 토글 | **원터치로 `heroVariants: {}` 초기화**(gameStore:965) → 영웅별 커스텀 폼 설정이 실수 한 번에 날아감. 게다가 HUD 1등석 자리를 차지 | HUD에서 제거 → 메뉴 시트 상단 세그먼트 + "개별 설정 초기화됨" 확인 다이얼로그 |
| U4 | `TopHud.tsx:76` SFX 토글 | 거의 안 쓰는 기능이 HUD 상주 | 설정/메뉴 시트로 이동 |
| U5 | `TopHud.tsx:40` `flex-wrap` | 재화 값이 커지면(예: 1.23Qa) 줄바꿈 → HUD 높이 변동 → `top-[94px]`로 하드코딩된 콤보/트럭/컷인 위치(`BattleOverlays.tsx:35,50,74`)가 HUD와 겹침 | 재화 칩 고정폭 + `--hud-h` CSS 변수로 오버레이 위치 계산 |
| U6 | `TopHud.tsx:106-122` 자동보스/보스 버튼 | `text-[10px] py-0.5` ≈ 18px 높이 | 배틀 우측 레일 44px 원형 버튼 2개로 이동 |
| U7 | `BattleOverlays.tsx:130` AUTO 스킬 | 9px 텍스트 알약 ≈ 16px | 스킬 독 좌측 44px 토글 (세나키식 "AUTO" 원형 버튼) |
| U8 | `BattleOverlays.tsx:168` "궁극기!" | `text-[7.5px]` | 준비 완료는 글자 대신 **테두리 회전광 + 아이콘 살짝 확대**로 표현 |
| U9 | `UpgradeTab.tsx:146,188` | **x10/x100 선택해도 버튼에 1레벨 비용만 표시** → 거짓 정보. 또 길게 누르기(홀드 연속 강화)가 없음 — 방치형 RPG의 핵심 손맛 부재 | 묶음 총비용 표시 + `x1 / x10 / MAX` + `useHoldRepeat` 훅(§1.5.6) |
| U10 | 전 탭 | 강화/레벨업/승급 후 **피드백이 소리뿐**. 전투력 변화, 스탯 증가량 팝업 없음 | 전투력 델타 티커(`▲ +12,345` 초록, 1.2초) + 수치 펀치 애니메이션 |
| U11 | `DeckTab.tsx:65` | 덱 슬롯 탭 = 즉시 해제, 확인/되돌리기 없음 → 오터치로 주력 빠짐 | 슬롯 탭 → 선택 상태(테두리 강조) → 두 번째 탭 또는 "해제" 버튼. 하단 스낵바 "되돌리기" 3초 |
| U12 | `DeckTab.tsx:116-143` | 시너지 8개를 항상 전개 → 스크롤 길어짐. "발동/미발동"만 있고 **진행도(보수 2/3)** 없음 | 시너지는 진행도 칩 1줄(가로 스크롤) + 탭 시 상세 팝오버 |
| U13 | `DungeonTab.tsx:52` | 세그먼트 라벨 "⚔️ 서열 랭킹 · 10v10 결투장" → 360px에서 넘침 | 라벨 ≤ 4자: `던전` `결투장` `월드보스` `파견` |
| U14 | 던전/탑/결투 종료 | 보상이 **조용히** 재화에 더해짐(Phaser 배너 1.4초뿐). 무엇을 얼마나 얻었는지 모름 | 공통 `ResultModal`(VICTORY/DEFEAT 플레이트 + 보상 카운트업 + [확인][재도전]) |
| U15 | 전 탭 | 서브탭 상태가 각 탭 로컬 `useState` → 탭 이동 시 초기화, 스크롤 위치 소실 | 서브탭/스크롤을 `GameShell` 상위 상태로 승격 |
| U16 | 모달 전반 | `fixed inset-0`(HeroesTab:252, SummonModal:82, Offline:234, Toast:225) → 데스크톱에서 460px 프레임 밖 전체 창을 덮음 | 프레임 내부 `absolute inset-0` + 공통 `Overlay` 컴포넌트 |
| U17 | 안드로이드 뒤로가기 | 모달이 열려 있어도 뒤로가기 = 앱 종료/페이지 이탈 | 오버레이 스택 + `history.pushState` / Capacitor `backButton` (§1.5.8) |
| U18 | `index.html` `viewport-fit=cover` + `black-translucent` | **safe-area 패딩이 없음** → PWA 설치 시 HUD가 노치 밑, 하단 탭이 홈 인디케이터 밑 | `env(safe-area-inset-*)` 적용 (§1.5.1) |
| U19 | `index.html` body `overflow-hidden select-none` | 포털 페이지 스크롤 불가, 입력창(AccessGate 닉네임) 텍스트 선택 불가 | body에서 제거 → `.game-root`에만 적용, `input`은 `select-text` |
| U20 | `BottomNav.tsx:34` | 소환 탭 배지 `diamonds >= 2700` → 다이아 무한이라 **영원히 켜진 빨간 점** = 배지 피로 | 배지는 "수령 가능한 것"에만: 무료 보상/완료 파견/승급 가능/미션 완료 |
| U21 | 애니메이션 | `animate-pulse/bounce/ping`이 퀘스트·피버·트럭·승급점·배지에 동시 작동 → 화면 전체가 꿈틀 | 규칙: **화면 영역당 주의 애니메이션 1개**, 배지는 정적 점 |
| U22 | `hover:` 클래스 | 모바일에서 무의미, 유일한 피드백이 `active:scale-95` | 눌림 = `translateY(2px)` + 베벨 그림자 축소 + 8ms 햅틱 |
| U23 | `HeroesTab.tsx:284-318` | 상세 모달에 같은 초상화가 3번(PRO/ANTI 썸네일 2 + 대형 1) | 대형 초상화 1개 + 그 아래 `지지 / 풍자` 세그먼트 |
| U24 | `HeroesTab.tsx` 상세 | 현재 실제 공격력/체력(계산값) 미표시, 다음 ★ 효과 미리보기 없음, 영웅 간 좌우 이동 불가 | 계산 스탯 표시, `★n → ★n+1: 공/체 +45%` 프리뷰, 좌우 스와이프/화살표 |
| U25 | `SummonModal.tsx:176` | 30개 카드를 5열, 이름 8.5px | 6열 아이콘 전용(이름 숨김) + 상위 등급만 이름 표시, 등급 오름차순 순차 공개 + [전체 공개] |
| U26 | `AccessGate.tsx:94,110,130` | 암호를 화면에 3번 노출 → 게이트가 의미 없음 | 초대 링크 `#/play?code=…` 자동 입장 + 화면에는 코드 비노출 (§3.2) |
| U27 | `tailwind.config.js` `Pretendard` | 폰트 스택 1순위인데 **로드하지 않음** → 실제로는 Noto Sans KR | Pretendard 자가호스팅(APK 오프라인 대비) |
| U28 | `summonRates.ts:53` | "신화(박정희·노무현·김대중·김영삼) 해금" — 실제 신화는 6명(이명박·박근혜 누락) | "신화 등급 6인 해금!"으로 수정 |

### 1.2 왜 "양산형 AI 게임 / Tailwind 다크 어드민"으로 보이는가

1. **카드 수프(Card soup).** 화면의 모든 요소가 `rounded-xl/2xl + bg-slate-900/90 + border 1px 반투명 컬러`. 주요 액션·정보·장식이 같은 시각 무게라 눈이 갈 곳이 없다. 한국 모바일 RPG는 **프레임 계층**이 명확하다: 바탕(질감) → 섹션 프레임(금테 코너) → 콘텐츠 슬롯(오목한 inset) → 액션 버튼(볼록한 베벨).
2. **기본 팔레트 그라데이션.** `amber-400→orange-500`, `rose-600→orange-500`, `sky-500→indigo-500`, `emerald-300→yellow-300→amber-300` — Tailwind 문서 예제 그대로. 브랜드 컬러가 없다.
3. **이모지 아이콘 + lucide 아이콘 혼용.** 두 개의 아이콘 언어, OS마다 이모지가 다르게 렌더(삼성/애플/윈도우). "프로토타입" 신호의 1순위.
4. **마케팅 카피가 UI 라벨에 박혀 있음.** "현질 0원 · 지인 전용 무한 도파민", "10인 군중 난투 · 도트 스튜디오 탑재", "(+100,000 다이아 즉시 수급!)", "Seven Knights Idle 5-Tab" 주석 수준의 문구가 라벨화. 실제 게임 UI는 **이름만** 말한다: `긴급 추경`, `소환`, `강화`.
5. **괄호 병기 라벨.** "언변력 (공격력)", "이슈 선점 (치명타 확률)" → 길고 시끄럽다. 1차 라벨은 세계관 이름(언변력), 2차 정보는 회색 작은 글씨 또는 길게 누르기 툴팁.
6. **영어 필러.** "WARNING · EMERGENCY AUDIT", "HITS!", "FEVER!" 혼재. 허용 영어: `Lv`, `AUTO`, `x2`, `MAX`, `FEVER`(게임 고유명사)만.
7. **위계 없는 타이포.** 거의 모든 텍스트가 `font-black`. 굵기가 의미를 잃음. 숫자도 비례폭이라 증가할 때 흔들림.
8. **장식의 부재.** 타이틀 리본, 코너 브래킷, 금속 베벨, 오목 슬롯, 인그레이빙 숫자, 등급별 초상화 프레임, 배경 질감(한지/옻칠) — 한국 RPG의 "손맛" 요소가 전무.
9. **모든 것이 둥글다.** `rounded-3xl` 모달까지. RPG는 **각진 + 모따기(chamfer)** 가 기본 문법이다.

### 1.3 아트 디렉션: 「여의도 옻칠 금박」

- **바탕:** 칠흑 남색 옻칠 `#0a0d16` + 미세 노이즈/세로 결.
- **시그니처:** 국회 돔 **청동 녹청(Patina)** `#3fa08a` — 진행/긍정/활성 상태.
- **위계 색:** 금박 `#e9c46a` — 주요 액션, 프레임 트림, 보상.
- **위험/보스:** 단청 주홍 `#c0392b` — 보스, 경고, 매운맛.
- **보조:** 한지 `#efe6d2` — 큰 제목의 밝은 텍스트, 패치노트/위키 본문 카드 강조.
- **형태:** 4~6px 반경 또는 8px 모따기. 원형은 아바타/원형 게이지/아이콘 버튼에만.

### 1.4 디자인 토큰 (copy-paste)

#### 1.4.1 `src/styles/tokens.css` (신규) — `index.css` 최상단에서 `@import './styles/tokens.css';`

```css
:root {
  /* ---- Ink (옻칠 바탕) ---- */
  --ink-950: #07090f;
  --ink-900: #0d111c;
  --ink-850: #111726;
  --ink-800: #161d2f;
  --ink-700: #202a42;
  --ink-600: #2c3856;

  /* ---- Gold leaf (금박) ---- */
  --gold-100: #fff6d6;
  --gold-200: #f7e2a1;
  --gold-300: #f0d17a;
  --gold-400: #e9c46a;
  --gold-500: #c9a227;
  --gold-600: #9c7a17;
  --gold-700: #6b520c;
  --gold-900: #2a1f05;

  /* ---- Patina (국회 돔 청동) ---- */
  --patina-200: #b9eadd;
  --patina-300: #7fd1bd;
  --patina-400: #56b8a1;
  --patina-500: #3fa08a;
  --patina-600: #2c7d6b;
  --patina-700: #1d5c50;
  --patina-900: #0c2a24;

  /* ---- Dancheong red (단청 주홍) ---- */
  --red-300: #f19a8e;
  --red-400: #e3604f;
  --red-500: #c0392b;
  --red-700: #7e1d14;

  /* ---- Hanji (한지) ---- */
  --paper-100: #f7f1e3;
  --paper-200: #efe6d2;
  --paper-400: #cbbd9c;

  /* ---- Text ---- */
  --tx-hi: #f4f1e8;
  --tx-md: #b9bfcc;
  --tx-lo: #7c8597;
  --tx-dim: #525b6e;

  /* ---- Faction ---- */
  --fc-con: #d0342c;
  --fc-prog: #2f6fd6;
  --fc-third: #e3a21a;
  --fc-hist: #e9c46a;

  /* ---- Rarity (프레임 색) ---- */
  --rr-normal: #8a94a6;
  --rr-rare: #4aa3df;
  --rr-epic: #9b6bdf;
  --rr-legend: #e9b949;
  --rr-mythic: #e2543a;
  --rr-trans: #fff3b0; /* + 프리즘 conic 테두리 */

  /* ---- Currency ---- */
  --cur-gold: #f2c94c;   /* 세비 */
  --cur-dia: #6fd3f5;    /* 특활비 */
  --cur-exp: #7fd1bd;    /* 지지율 */
  --cur-dice: #f7e2a1;   /* 여론조사 주사위 */

  /* ---- Shape / spacing ---- */
  --r-xs: 3px;
  --r-sm: 5px;
  --r-md: 8px;
  --chamfer: 8px;
  --tap: 44px;

  /* ---- Layout ---- */
  --safe-t: env(safe-area-inset-top, 0px);
  --safe-b: env(safe-area-inset-bottom, 0px);
  --hud-h: 72px;           /* HUD 실제 높이 (JS 측정값으로 덮어씀) */
  --nav-h: 58px;

  /* ---- Type ---- */
  --font-ui: 'Pretendard Variable', Pretendard, 'Noto Sans KR', system-ui, sans-serif;
  --font-display: 'Black Han Sans', 'Pretendard Variable', sans-serif;
  --font-num: 'Black Han Sans', 'Pretendard Variable', sans-serif;

  /* ---- Motion ---- */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-snap: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

#### 1.4.2 `tailwind.config.js` 교체

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', '"Noto Sans KR"', 'system-ui', 'sans-serif'],
        display: ['"Black Han Sans"', '"Pretendard Variable"', 'sans-serif'],
        num: ['"Black Han Sans"', '"Pretendard Variable"', 'sans-serif'],
      },
      colors: {
        ink: { 950: '#07090f', 900: '#0d111c', 850: '#111726', 800: '#161d2f', 700: '#202a42', 600: '#2c3856' },
        gold: { 100: '#fff6d6', 200: '#f7e2a1', 300: '#f0d17a', 400: '#e9c46a', 500: '#c9a227', 600: '#9c7a17', 700: '#6b520c', 900: '#2a1f05' },
        patina: { 200: '#b9eadd', 300: '#7fd1bd', 400: '#56b8a1', 500: '#3fa08a', 600: '#2c7d6b', 700: '#1d5c50', 900: '#0c2a24' },
        dan: { 300: '#f19a8e', 400: '#e3604f', 500: '#c0392b', 700: '#7e1d14' },
        paper: { 100: '#f7f1e3', 200: '#efe6d2', 400: '#cbbd9c' },
        tx: { hi: '#f4f1e8', md: '#b9bfcc', lo: '#7c8597', dim: '#525b6e' },
        fc: { con: '#d0342c', prog: '#2f6fd6', third: '#e3a21a', hist: '#e9c46a' },
        rr: { normal: '#8a94a6', rare: '#4aa3df', epic: '#9b6bdf', legend: '#e9b949', mythic: '#e2543a', trans: '#fff3b0' },
        // 레거시 호환 (점진 제거)
        assembly: { 950: '#0b0e17', 900: '#121826', 800: '#1b2438', 700: '#26324d' },
      },
      fontSize: {
        // 한글 가독 최소치. 10px 미만 금지.
        badge: ['10px', { lineHeight: '12px', fontWeight: '800' }],
        cap: ['11px', { lineHeight: '14px' }],
        body: ['12px', { lineHeight: '16px' }],
        label: ['13px', { lineHeight: '16px', fontWeight: '700' }],
        title: ['15px', { lineHeight: '18px' }],
        h2: ['18px', { lineHeight: '22px' }],
        h1: ['24px', { lineHeight: '28px' }],
      },
      borderRadius: { xs: '3px', sm: '5px', md: '8px' },
      spacing: { tap: '44px', 'safe-t': 'env(safe-area-inset-top)', 'safe-b': 'env(safe-area-inset-bottom)' },
      boxShadow: {
        bevel: 'inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25), 0 3px 0 var(--btn-edge, #6b520c), 0 5px 10px rgba(0,0,0,.45)',
        'bevel-pressed': 'inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.25), 0 1px 0 var(--btn-edge, #6b520c), 0 2px 4px rgba(0,0,0,.4)',
        slot: 'inset 0 2px 6px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.6), 0 1px 0 rgba(247,226,161,.10)',
        frame: 'inset 0 0 0 1px rgba(0,0,0,.55), inset 0 1px 0 rgba(247,226,161,.14), 0 2px 0 rgba(0,0,0,.55)',
      },
      keyframes: {
        'cp-rise': { '0%': { opacity: 0, transform: 'translateY(6px)' }, '15%': { opacity: 1, transform: 'translateY(0)' }, '80%': { opacity: 1 }, '100%': { opacity: 0, transform: 'translateY(-10px)' } },
        punch: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.18)' }, '100%': { transform: 'scale(1)' } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
      },
      animation: {
        'cp-rise': 'cp-rise 1.2s var(--ease-out) forwards',
        punch: 'punch .22s var(--ease-snap)',
        'sheet-up': 'sheet-up .24s var(--ease-out)',
      },
    },
  },
  plugins: [],
};
```

#### 1.4.3 `src/styles/ui.css` (신규, `index.css`에서 `@import`) — 핵심 컴포넌트 클래스

```css
@layer components {
  /* ===== 게임 루트 (포털과 분리) ===== */
  .game-root {
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    font-family: var(--font-ui);
    color: var(--tx-hi);
    background:
      radial-gradient(120% 60% at 50% -10%, rgba(63,160,138,.10), transparent 60%),
      repeating-linear-gradient(90deg, rgba(255,255,255,.012) 0 1px, transparent 1px 3px),
      var(--ink-950);
  }
  .game-root input, .game-root textarea { user-select: text; -webkit-user-select: text; }

  /* ===== 프레임 (섹션 컨테이너) ===== */
  .ui-frame {
    position: relative;
    background:
      linear-gradient(180deg, rgba(255,255,255,.045) 0%, transparent 38%),
      var(--ink-900);
    border: 1px solid var(--gold-700);
    border-radius: var(--r-sm);
    box-shadow:
      inset 0 0 0 1px rgba(0,0,0,.55),
      inset 0 1px 0 rgba(247,226,161,.14),
      0 2px 0 rgba(0,0,0,.55);
  }
  /* 금색 코너 브래킷 (이 하나로 "RPG 프레임" 느낌이 난다) */
  .ui-frame--ornate::after {
    content: '';
    position: absolute;
    inset: -2px;
    pointer-events: none;
    --c: var(--gold-400);
    --l: 12px;
    --t: 2px;
    background:
      linear-gradient(var(--c) 0 0) top left / var(--l) var(--t),
      linear-gradient(var(--c) 0 0) top left / var(--t) var(--l),
      linear-gradient(var(--c) 0 0) top right / var(--l) var(--t),
      linear-gradient(var(--c) 0 0) top right / var(--t) var(--l),
      linear-gradient(var(--c) 0 0) bottom left / var(--l) var(--t),
      linear-gradient(var(--c) 0 0) bottom left / var(--t) var(--l),
      linear-gradient(var(--c) 0 0) bottom right / var(--l) var(--t),
      linear-gradient(var(--c) 0 0) bottom right / var(--t) var(--l);
    background-repeat: no-repeat;
  }
  .ui-frame--patina { border-color: var(--patina-700); }
  .ui-frame--patina.ui-frame--ornate::after { --c: var(--patina-400); }
  .ui-frame--danger { border-color: var(--red-700); }
  .ui-frame--danger.ui-frame--ornate::after { --c: var(--red-400); }

  /* ===== 오목 슬롯 (값/아이템이 "박혀 있는" 자리) ===== */
  .ui-slot {
    background: var(--ink-950);
    border-radius: var(--r-xs);
    box-shadow: inset 0 2px 6px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.6), 0 1px 0 rgba(247,226,161,.10);
  }

  /* ===== 모따기 ===== */
  .chamfer {
    clip-path: polygon(var(--chamfer) 0, calc(100% - var(--chamfer)) 0, 100% var(--chamfer),
      100% calc(100% - var(--chamfer)), calc(100% - var(--chamfer)) 100%, var(--chamfer) 100%,
      0 calc(100% - var(--chamfer)), 0 var(--chamfer));
  }

  /* ===== 버튼 (3D 베벨) ===== */
  .btn {
    --btn-edge: var(--gold-700);
    position: relative;
    display: inline-flex; align-items: center; justify-content: center; gap: 4px;
    min-height: var(--tap);
    padding: 0 14px;
    border-radius: var(--r-sm);
    font-weight: 800; font-size: 13px; letter-spacing: -0.01em;
    transition: transform 60ms linear, box-shadow 60ms linear, filter 120ms;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25),
      0 3px 0 var(--btn-edge), 0 5px 10px rgba(0,0,0,.45);
    -webkit-tap-highlight-color: transparent;
  }
  .btn:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.25),
      0 1px 0 var(--btn-edge), 0 2px 4px rgba(0,0,0,.4);
  }
  .btn:disabled { filter: grayscale(.9) brightness(.55); cursor: not-allowed; }
  .btn-sm { min-height: 36px; padding: 0 10px; font-size: 12px; } /* 히트영역은 부모 padding으로 44px 확보 */

  .btn-gold {
    --btn-edge: #6b4a07;
    color: #2a1a00;
    background: linear-gradient(180deg, #fff1b8 0%, #f2c94c 46%, #d19a1c 54%, #b7820f 100%);
    text-shadow: 0 1px 0 rgba(255,255,255,.45);
  }
  .btn-patina {
    --btn-edge: #0f3f35;
    color: #f2fffb;
    background: linear-gradient(180deg, #8fe0cb 0%, #3fa08a 48%, #2c7d6b 54%, #1d5c50 100%);
    text-shadow: 0 1px 0 rgba(0,0,0,.35);
  }
  .btn-red {
    --btn-edge: #4d0f0a;
    color: #fff4f1;
    background: linear-gradient(180deg, #f3907f 0%, #c0392b 48%, #a12d21 54%, #7e1d14 100%);
    text-shadow: 0 1px 0 rgba(0,0,0,.35);
  }
  .btn-ink {
    --btn-edge: #03050a;
    color: var(--tx-md);
    background: linear-gradient(180deg, #2c3856 0%, #1a2236 55%, #121929 100%);
    border: 1px solid rgba(233,196,106,.25);
  }

  /* ===== 원형 아이콘 버튼 (HUD/레일) ===== */
  .icon-btn {
    width: var(--tap); height: var(--tap);
    display: grid; place-items: center;
    -webkit-tap-highlight-color: transparent;
  }
  .icon-btn > .disc {
    width: 34px; height: 34px; border-radius: 9999px;
    display: grid; place-items: center;
    background: radial-gradient(circle at 50% 30%, #2c3856, #0d111c 70%);
    border: 1.5px solid var(--gold-600);
    box-shadow: 0 2px 0 rgba(0,0,0,.6), inset 0 1px 0 rgba(247,226,161,.25);
    color: var(--gold-200);
    transition: transform 60ms;
  }
  .icon-btn:active > .disc { transform: scale(.92); }

  /* ===== 타이틀 리본 플레이트 ===== */
  .title-plate { display: inline-block; padding: 1px; background: linear-gradient(90deg, var(--gold-700), var(--gold-400), var(--gold-700));
    clip-path: polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%); }
  .title-plate > span { display: block; padding: 3px 18px; font-family: var(--font-display); font-size: 14px; color: var(--gold-200);
    background: linear-gradient(180deg, #2a1d0a, #120c04);
    clip-path: polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%); }

  /* ===== 숫자 ===== */
  .num { font-family: var(--font-num); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
  .num-outline { text-shadow: 0 2px 0 #140c02, 1px 1px 0 #140c02, -1px 1px 0 #140c02, 1px -1px 0 #140c02, -1px -1px 0 #140c02; }
  .num-gold { color: var(--gold-200); background: linear-gradient(180deg, #fff6d6 0%, #f0d17a 55%, #c9a227 100%);
    -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 2px 0 #2a1f05); }

  /* ===== 등급 초상화 프레임 ===== */
  .rarity-frame { --rc: var(--rr-normal); position: relative; border: 2px solid var(--rc); border-radius: var(--r-sm);
    background: radial-gradient(90% 70% at 50% 20%, color-mix(in srgb, var(--rc) 28%, transparent), transparent 70%), var(--ink-850);
    box-shadow: inset 0 0 10px color-mix(in srgb, var(--rc) 40%, transparent), 0 0 0 1px #000; }
  .rarity-frame[data-rarity='RARE'] { --rc: var(--rr-rare); }
  .rarity-frame[data-rarity='EPIC'] { --rc: var(--rr-epic); }
  .rarity-frame[data-rarity='LEGEND'] { --rc: var(--rr-legend); }
  .rarity-frame[data-rarity='MYTHIC'] { --rc: var(--rr-mythic); }
  .rarity-frame[data-rarity='TRANSCENDENT'] {
    --rc: var(--rr-trans);
    border-color: transparent;
    background:
      radial-gradient(90% 70% at 50% 20%, rgba(255,243,176,.25), transparent 70%) padding-box,
      linear-gradient(var(--ink-850), var(--ink-850)) padding-box,
      conic-gradient(from var(--spin, 0deg), #fff3b0, #7fd1bd, #9b6bdf, #ff8fa3, #fff3b0) border-box;
    animation: prism-spin 4s linear infinite;
  }

  /* ===== 배지 ===== */
  .dot { position: absolute; top: 4px; right: 4px; width: 8px; height: 8px; border-radius: 9999px; background: var(--red-400); box-shadow: 0 0 0 2px var(--ink-950); }
  .count-badge { position: absolute; top: 0; right: 0; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 9999px; background: var(--red-500);
    color: #fff; font-size: 10px; font-weight: 800; line-height: 16px; text-align: center; box-shadow: 0 0 0 2px var(--ink-950); }

  /* ===== 세그먼트 탭 ===== */
  .seg { display: flex; height: 40px; border-bottom: 1px solid var(--gold-700); }
  .seg > button { flex: 1; position: relative; font-size: 13px; font-weight: 700; color: var(--tx-lo); }
  .seg > button[aria-selected='true'] { color: var(--gold-200); }
  .seg > button[aria-selected='true']::after { content: ''; position: absolute; left: 20%; right: 20%; bottom: -1px; height: 3px;
    background: linear-gradient(90deg, transparent, var(--gold-400), transparent); }
}

@property --spin { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes prism-spin { to { --spin: 360deg; } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
```

#### 1.4.4 폰트 로딩 (`index.html`)

- Pretendard Variable **자가호스팅**: `public/fonts/PretendardVariable.woff2` (APK 오프라인에서도 동작해야 함). `src/styles/fonts.css`:
```css
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: swap;
  src: url('/fonts/PretendardVariable.woff2') format('woff2-variations'); }
```
- Black Han Sans는 기존 Google Fonts 유지 + 실패 시 Pretendard 900으로 폴백. `Jua` 로드는 제거(미사용 → 용량 절감).
- `<body>`에서 `overflow-hidden select-none` 제거. `#root`에 클래스 없음. 게임은 `.game-root` 래퍼가 담당.

### 1.5 구성 요소 재설계 (레이아웃 스펙)

기준 기기: 360×740(갤럭시 A), 390×844(아이폰 13~15), 412×915(갤럭시 S/울트라). 모든 화면 이 3종에서 **가로 스크롤 0, 탭당 세로 스크롤 최소화**.

#### 1.5.1 셸 (`src/GameApp.tsx`, 기존 `App.tsx`의 GameShell 이동)

```
┌──────────── 460px max ────────────┐
│ [safe-top]                         │
│ HUD row1 (40px)                    │ ← 프로필/전투력 · 세비 · 특활비 · 배속 · ≡
│ HUD row2 (28px)                    │ ← 스테이지 리본 + 웨이브 세그먼트 / 보스 HP
│ ┃레일┃      PHASER 전장       ┃레일┃│ ← 좌: 임무·출석·파견·회식 / 우: 자동보스·보스도전
│ [버프칩] [CP 델타 티커]             │
│ ── 스킬 독 (56px) ───────────────── │ ← AUTO · 영웅5 · FEVER 원형
├────────────────────────────────────┤ ← 배틀 높이 clamp(320px, 50dvh, 460px)
│ 가이드 퀘스트 바 (32px)             │
│ 탭 콘텐츠 (flex-1, 내부 스크롤)      │
│ 하단 내비 (58px)                   │
│ [safe-bottom]                      │
└────────────────────────────────────┘
```

```tsx
// GameApp.tsx 골격
<div className="game-root w-full h-[100dvh] flex justify-center">
  <div className="relative w-full max-w-[460px] h-full flex flex-col overflow-hidden border-x border-gold-700/40">
    <section className="relative shrink-0 h-[clamp(320px,50dvh,460px)] overflow-hidden" style={{ paddingTop: 'var(--safe-t)' }}>
      <PhaserGame />
      <TopHud />            {/* absolute top, ResizeObserver로 --hud-h 갱신 */}
      <SideRailLeft />      {/* absolute left-1 top-[calc(var(--hud-h)+var(--safe-t)+8px)] */}
      <SideRailRight />
      <BuffChips />         {/* 회식 버프 남은시간 */}
      <CpDeltaTicker />
      <BattleOverlays />    {/* 콤보/트럭/컷인 → top: calc(var(--hud-h) + var(--safe-t) + 4px) */}
      <SkillDock />         {/* absolute bottom-0 */}
    </section>
    <GuideQuestBar />
    <main className="flex-1 min-h-0 overflow-hidden">{/* 탭 */}</main>
    <BottomNav />           {/* paddingBottom: var(--safe-b) */}
    <OverlayHost />         {/* 모든 모달/시트: absolute inset-0 z-50 (fixed 금지) */}
  </div>
</div>
```

#### 1.5.2 TopHud 재설계

- **Row1 (40px):**
  - 좌: `프로필 칩` — 닉네임 첫 글자 원형(28px) + `전투력` 라벨 10px + 수치 `.num num-gold` 15px. 탭하면 프로필/칭호 시트.
  - 중: 재화 칩 2개 고정폭 88px: `[CoinIcon] 1.23억` `[DiaIcon] 4.5만`. 지지율(EXP)은 HUD에서 제거 → 영웅 탭 상단에 표시(쓰는 곳에서 보여준다). 주사위는 잠재력 화면 상단에.
  - 우: `배속 x1/x2/x3` 44px 칩, `≡` 메뉴 아이콘 버튼(→ 메뉴 시트: 지지/풍자 모드, 효과음, 설정, 세이브 코드, 포털로 나가기).
- **Row2 (28px):** 중앙 `.title-plate` 리본 `여의도 12` (모드별: `세비 금고`, `유세전`, `국정감사`, `본회의장 7층`, `결투장 vs 닉`, `월드보스`). 리본 아래 웨이브는 **8칸 세그먼트 바**(연속 바보다 RPG 문법), 보스 중엔 보스 HP 바(두께 8px, 단청 주홍 + 노란 잔상 바 `transition: width .6s` 지연 감소 연출).
- 배경: `linear-gradient(180deg, rgba(7,9,15,.92), rgba(7,9,15,.6) 70%, transparent)`.

#### 1.5.3 사이드 레일 (신규 `SideRail.tsx`)

- 좌측 세로 4개 `icon-btn` (44px 히트, 34px 디스크): `임무`(ScrollText), `출석`(CalendarCheck), `파견`(MapPinned), `회식`(UtensilsCrossed). 아이콘 아래 10px 라벨. 배지: 완료 수 `count-badge`.
- 우측 세로 2개: `자동` 보스 토글(ON = patina 링), `보스` 도전(단청 링, 보스 중 숨김).
- Phaser 탭 판정(`BattleScene.ts:174` 상단 25% 무시)은 유지하되, 레일이 DOM 위에 있으므로 자연스럽게 가려짐.

#### 1.5.4 스킬 독 (`SkillDock.tsx`, BattleOverlays에서 분리)

- 높이 56px, 배경 `ui-frame` 반투명(`bg-ink-950/80 backdrop-blur-sm`), 좌→우: `AUTO`(44px 원형, ON 시 patina 회전 링) · 영웅 슬롯 5개(48px 정사각 `rarity-frame`) · `FEVER` 원형 게이지(52px, `conic-gradient` 진행 링).
- 쿨다운: 위에서 아래로 내려가는 어둠 커튼 대신 **시계방향 conic 마스크**(`background: conic-gradient(rgba(0,0,0,.65) calc(var(--p)*1%), transparent 0)`). 준비 완료: 금색 테두리 + 0.6초 1회 펀치 → 이후 정지(무한 펄스 금지).
- 시너지 알약은 전장에서 제거(편성 탭에서 확인).

#### 1.5.5 하단 내비 (`BottomNav.tsx`)

- 탭 재편(신규 시스템 수용):

| id | 라벨 | 아이콘 | 내용(세그먼트) |
|---|---|---|---|
| `GROW` | 성장 | Flame | `강화` · `당헌` (특성 트리) |
| `HEROES` | 영웅 | Users | `영웅` · `도감` · `유물` (상세 시트 안에 `잠재력`) |
| `DECK` | 편성 | Shield | 덱 + 시너지 진행도 |
| `ADVENTURE` | 모험 | Swords | `던전` · `월드보스` · `결투장` · `파견` |
| `SUMMON` | 소환 | Sparkles | 영웅/유물 소환 + 긴급 추경 |

- 시각: 높이 58px + safe-bottom, 배경 `ink-950` + 상단 금선 1px. 활성 탭은 **아이콘이 6px 위로 튀어나온 금색 원형 메달**(36px) + 라벨 금색, 비활성은 `tx-lo`. 라벨 11px.
- 배지 규칙(`selectBadges(state)` 단일 함수, §2.8): 숫자 배지는 수령 가능 개수, 점 배지는 "할 수 있는 성장"(승급 가능 등). 다이아 잔액 기반 배지 금지.

#### 1.5.6 성장 › 강화 (`UpgradeTab.tsx`) — 무스크롤 2×3 타일

```
┌ 강화 ─────────────── [x1][x10][MAX] ┐
│ ┌──────────┐ ┌──────────┐            │
│ │🔥 언변력   │ │♥ 맷집     │  각 타일 84px │
│ │Lv.124     │ │Lv.118     │            │
│ │+2,706%    │ │+2,808%    │            │
│ │[● 1.2억 ] │ │[● 9,870만]│ ← 비용 슬롯(.ui-slot), 타일 전체가 버튼
│ └──────────┘ └──────────┘            │
│ … 이슈선점 / 팩폭 / 의사진행 / 세비효율  │
└──────────────────────────────────────┘
```

- 타일 전체가 버튼(`.ui-frame` + `active:translate-y-[2px]`). 구매 불가 시 비용 텍스트 `dan-300`, 타일 밝기 0.7.
- **홀드 연속 강화** `src/hooks/useHoldRepeat.ts`:
```ts
export function useHoldRepeat(onTick: () => boolean, opts = { delay: 320, start: 140, min: 35, accel: 0.86 }) {
  // pointerdown: onTick() 즉시 1회 → delay 후 interval 시작, 매 tick마다 interval *= accel (min까지)
  // onTick()이 false 반환(구매 불가) 시 즉시 정지
  // pointerup / pointercancel / pointerleave / visibilitychange 시 정지
  // 5 tick마다 navigator.vibrate?.(6)
  // 반환: { onPointerDown, onPointerUp, onPointerLeave, onPointerCancel, onContextMenu: e => e.preventDefault() }
}
```
- 묶음 버튼: `x1 / x10 / MAX`. 비용 표시는 **실제 구매될 레벨 수의 총합**(`getBulkUpgradeCost(stat, lv, n, gold)` 신규 순수함수 → `{levels, cost}`), MAX는 보유 세비로 가능한 최대.
- 타일 길게 누르기 0.5초 이상 + 이동 없음 → (옵션) 상세 툴팁: 원어 스탯명, 다음 레벨 효과.
- 수치 갱신 시 `animate-punch`, 전투력 델타 티커 트리거(§1.5.10).
- 가이드 퀘스트는 이 탭에서 제거 → 전역 `GuideQuestBar`.

#### 1.5.7 영웅 (`HeroesTab.tsx`)

- 그리드 **4열**(카드 폭 ~80px): 정사각 `rarity-frame` 초상화 + 좌상단 `Lv` 플레이트, 하단 별 줄(★ 10px, 5개 단위 금/적 색 전환: ★1-5 금, ★6-10 붉은 금), 우상단 역할 아이콘(lucide: Shield/Sword/Crosshair/HeartHandshake), 이름은 카드 아래 11px 1줄. 미보유는 실루엣(`brightness(0) opacity(.35)`) — grayscale+opacity보다 수집욕 자극.
- 상단 고정 필터 칩 행(가로 스크롤): `전체 · 보유 · 승급가능 · 탱커 · 근딜 · 원딜 · 서폿 · 보수 · 진보 · 제3 · 역사`.
- 상단 우측: 지지율(EXP) 잔액 + `일괄 승급`.
- **상세 = 전체 높이 바텀시트**(배틀 영역까지 덮는 `absolute inset-0`), 내부 세그먼트 `정보 · 성장 · 잠재력`:
  - 헤더: 대형 초상화 160px + 이름(h1 display) + 칭호 + 등급/진영/역할 배지 + 하단 `지지 | 풍자` 세그먼트(이 영웅만 적용).
  - 정보: 계산 스탯(공격/체력/방어 실제값, `bonuses.deckConfigs` 또는 동일 공식 재사용), 궁극기 카드, 대사.
  - 성장: 레벨업(x1 / x10, 홀드 지원, 실제 비용 합산 표시), 승급 바(조각 n/m) + 다음 ★ 프리뷰 `공·체 ×1.45 → ×1.90`, 덱 편성 토글.
  - 잠재력: §2.1 UI.
  - 좌우 화살표 + 가로 스와이프(>60px)로 이전/다음 영웅(현재 필터 순서).

#### 1.5.8 오버레이 & 뒤로가기 (`src/ui/OverlayHost.tsx`, `useOverlay`)

- 모든 모달/시트는 `OverlayHost` 스택으로만 연다: `openOverlay({ id, render })`, `closeTop()`.
- 열 때 `history.pushState({ overlay: id }, '')`, `popstate` 시 `closeTop()`. 닫기 버튼은 `history.back()` 호출(스택 일관성).
- Capacitor 빌드: `@capacitor/app`의 `backButton` 리스너 → 스택이 있으면 `history.back()`, 없으면 "종료하시겠습니까?" 확인(apk-infra와 협의).
- 공통 시트 문법: 상단 핸들(36×4px), 제목 `.title-plate`, 우상단 닫기 44px, 배경 탭 닫기, 진입 `animate-sheet-up`.

#### 1.5.9 결과 모달 (`ResultModal.tsx`, 신규)

- 트리거: `MODE_COMPLETE` (던전/탑/레이드/결투장/월드보스).
- 구성: 상단 `VICTORY`/`DEFEAT` 대신 한국어 플레이트 **`의결 통과`**(승) / **`부결`**(패) — 세계관 문법. 그 아래 보상 아이콘 슬롯들이 0.08초 간격으로 순차 등장 + 수치 카운트업(600ms). 월드보스는 누적 피해량 대형 숫자 + 등급 도장(§2.5). 버튼 `[확인]`(ink) `[재도전]`(gold, 입장권/횟수 남을 때).
- 자동 닫힘 없음. 단, 자동 반복 옵션(던전 소탕)은 v1.1.

#### 1.5.10 피드백 레이어

- **전투력 델타 티커:** `bonuses.combatPower` 변화 감지(이전값 ref) → 전장 좌하단에 `전투력 ▲ +12,345`(patina-300) / `▼`(dan-300) 1.2초 `animate-cp-rise`. 0.3초 내 연속 변화는 합산.
- **햅틱 표준:** 탭 6ms, 강화 성공 8ms, 승급/SSS 획득 `[30, 40, 60]`, 실패/불가 `[12, 30, 12]`. `navigator.vibrate`가 없으면 무시.
- **토스트:** 프레임 내부 `absolute`, 위치 `top: calc(var(--hud-h) + var(--safe-t) + 8px)`, 최대 2개 스택, 2.2초. 이모지 접두 금지.

#### 1.5.11 소환 (`SummonTab.tsx` / `SummonModal.tsx`)

- 소환 탭: 상단 배너 프레임(배경 `bg_plenary.jpg` + 어두운 그라데이션) 안에 소환 Lv 리본 + 진행 바 + `확률` 링크. 버튼 2개만 크게: `10회 · 1,000` (ink) / `30회 · 2,700` (gold). "연속 자동"은 30회 버튼 아래 **체크박스형 토글**("결과 후 자동 반복")로 강등 — 버튼 3개 병렬은 선택 피로.
- 결과 연출: 0.45초 회전 Sparkles 제거 → **봉투(공천장) 개봉** 연출: 최고 등급 색으로 봉투 실링(밀랍 도장)이 빛나고 탭 시 개봉. 카드 6열, 낮은 등급부터 40ms 간격 뒤집기, 전설+ 카드는 뒤집힐 때 0.25초 정지 + 등급 색 플래시(번개 아이콘 오버레이 제거). `[전체 공개]` 버튼.
- 긴급 추경 박스: 라벨은 `긴급 추경` + 부제 `특활비 +100,000`. "현질 0원 · 지인 전용 무한 도파민" 문구 삭제. VIP 패스도 `무료 VIP 패스` 토글 1줄.

#### 1.5.12 편성 (`DeckTab.tsx`)

- 상단: 10 슬롯 2행×5(슬롯 64px, `rarity-frame` + Lv/★ 오버레이). 빈 슬롯은 점선 `+`.
- 시너지 진행도 칩 1줄: `보수 2/3`, `진보 3/3 ✓`, `원딜 4/4 ✓`, `역사 1/3`, `10인 9/10` … 발동 칩은 patina 테두리 + 체크.
- 하단: 보유 영웅 4열 그리드(필터 칩 공유), 출전 중은 체크 + 어둡게, 파견 중은 `파견중` 리본 + 선택 불가.
- `최강 자동편성` 버튼은 우상단 gold btn-sm.

#### 1.5.13 모험 (`AdventureTab.tsx`, 기존 DungeonTab 대체)

- 콘텐츠를 **와이드 배너 카드(높이 88px)** 목록으로: 배경 이미지(`bg_vault.jpg`=세비 금고, `bg_plenary.jpg`=탑/국감, `bg_arena.jpg`=결투장, `bg_yeouido.jpg`=유세) + 좌측 어두운 그라데이션 + 제목(display 16px) + 부제 1줄 + 우측 `입장` 버튼 + 좌상단 남은 횟수 배지 `2/3`.
- 세그먼트: `던전`(탑·세비·유세·국감) · `월드보스` · `결투장` · `파견`.
- 전투 중엔 전체 배너 비활성 + 상단 띠 `전투 진행 중 — [포기]`(포기 = `RETURN_IDLE` emit, 입장권 반환 없음, 확인 다이얼로그).

#### 1.5.14 카피 규칙 (모든 워커 필수)

1. 1차 라벨 ≤ 6자. 기능을 **설명**하지 말고 **이름**을 쓴다.
2. 이모지 금지(예외: 위키/포털의 `✨ 지지 / 🌶️ 풍자` 모드 표기, 캐릭터 대사 본문).
3. 재화는 항상 SVG 아이콘 + 숫자. `💎 1,000` → `<DiaIcon/> 1,000`.
4. 숫자는 `formatNum` + `.num` 클래스. 한국식 단위(만/억/조/경) 유지.
5. 느낌표는 화면당 1개 이하.

#### 1.5.15 아이콘 (`src/ui/icons/CurrencyIcons.tsx`, 신규)

인라인 SVG 4종(16/20/24px), 단색 + 하이라이트 1개 원칙:
- `CoinIcon`(세비): 금색 원판 + 가운데 사각 구멍(엽전) — 한국적 + 정치 "세비" 패러디.
- `DiaIcon`(특활비): 청록 마름모 보석 + 내부 "특" 대신 단순 패싯 2개(작은 크기 가독).
- `ExpIcon`(지지율): 패티나 투표함 + 위로 꽂히는 용지.
- `DiceIcon`(여론조사 주사위): 한지색 정육면체, 윗면에 막대그래프 3개.
- 재료 4종 `SojuIcon` `PorkIcon` `KimbapIcon` `HanwooIcon`도 같은 문법.

### 1.6 엔지니어링 퀵윈 (UI 작업 전에 먼저)

| # | 변경 | 위치 |
|---|---|---|
| Q1 | `bonuses` useMemo 의존성을 `[state.deck, state.ownedHeroes, state.ownedRelics, state.upgrades, state.vipPassActive, state.heroVariants, state.satireMode, state.traits, state.activeBuffs, nowMinuteTick]`로 축소. gold/exp/diamonds 변화로 재계산 금지 | `gameStore.tsx:339-456` |
| Q2 | `todayKey()` → 로컬 날짜 `const d = new Date(); return \`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}\`` | `gameStore.tsx:40` |
| Q3 | 일일 리셋을 앱 시작 시 1회 → **포커스/1분 틱마다 `rolloverDaily()`** (자정 넘겨 켜두는 경우) | gameStore |
| Q4 | 모든 `fixed` 오버레이 → `absolute` (프레임 `relative`) | 각 컴포넌트 |
| Q5 | `summonRates.ts:53` 신화 해금 문구 수정 | data |
| Q6 | `TopHud` 풍자 토글 제거 → 메뉴 시트(확인 다이얼로그 포함) | TopHud |
| Q7 | 세이브에 `saveVersion` 추가 + `migrateSave()` (§2.9) | storageAdapter |

---

## 2. v1.0 엔드게임 시스템 스펙

### 2.0 설계 원칙 & 경제 기준선

- **기준 함수:** `S(s) = getStageEnemyStats(s)` (`monsters.ts`). `G = S(maxStage).goldReward = floor(55·1.2^(s-1))`, `E = S(maxStage).expReward = floor(22·1.17^(s-1))`.
- **현재 수입 기준:** 방치 1분 ≈ `0.75 kills/s × 60 = 45 kills` → 분당 세비 ≈ `45·G·(1+goldBonus)`. 모든 부가 시스템 보상은 이 기준의 **10~30% 수준**으로 설계(방치 본체가 주인공).
- **배율 버킷(중요):** 기존 공격력 % 합산 버킷(도감+유물+시너지)은 중반에 이미 +300~500%라 추가 +25%는 체감 5%뿐. 그래서 v1.0 신규 효과는 **각각 별도 곱연산 버킷**:
  - `A` 기존 합산 버킷(도감/유물/시너지) — 변경 없음
  - `T` 당헌 배율(특성) — 계정 전체
  - `D` 회식 배율(요리 버프) — 계정 전체, 시간제
  - `P` 잠재력 배율 — **영웅 개별**
- **신규 재화는 다이아로 무제한 구매 불가.** 다이아→주사위 환전은 일일 30개 상한.
- **일일 리셋:** 로컬 자정, `rolloverDaily(state, todayKey())` 한 함수에서 입장권/미션/월드보스/환전 카운터 전부 처리.

#### 2.0.1 최종 전투 수치 공식 (gameStore `bonuses` 재작성 기준)

```ts
// 계정 공통
const upgAtkMult = 1 + (up.atk - 1) * 0.22;                       // 기존
const addAtkPct  = codexAtkPct + relicAtkPct + syn.atkPct;          // 기존 A 버킷
const T = traitBonuses;   // computeTraitBonuses(state.traits)
const D = dishBonuses;    // computeDishBonuses(state.activeBuffs, now)

const globalAtkMult = upgAtkMult * (1 + addAtkPct / 100) * (1 + T.atkPct / 100) * D.atkMult;
const globalHpMult  = upgHpMult  * (1 + addHpPct  / 100) * (1 + T.hpPct  / 100) * D.hpMult;
const globalDefMult = (1 + syn.defPct / 100) * (1 + T.defPct / 100);

// 영웅 개별 (P 버킷)
const P = computePotentialBonuses(owned.potential);   // 해당 영웅만
atk     = floor(def.baseAtk * levelMult * starMult * globalAtkMult * (1 + P.atkPct / 100));
maxHp   = floor(def.baseHp  * levelMult * starMult * globalHpMult  * 2.2 * (1 + P.hpPct / 100));
critRate = min(95, 12 + (up.critRate - 1) * 0.5 + syn.critRatePct + relicCritRate + P.critRatePct);
critDmg  = 160 + (up.critDmg - 1) * 8 + syn.critDmgPct + relicCritDmg + T.critDmgPct + D.critDmgPct + P.critDmgPct;
aspdMult = (1 + ((up.aspd - 1) + syn.aspdPct + relicAspdPct + P.aspdPct) / 100) * D.aspdMult;
skillDmgMult = (1 + (syn.skillDmgPct + relicSkillDmgPct + P.skillDmgPct) / 100) * (1 + T.skillDmgPct / 100);
finalDmgMult = (1 + syn.finalDmgPct / 100) * (1 + P.finalDmgPct / 100) * D.finalMult;
cdrPct   = min(50, syn.cdrPct + P.cdrPct);
// 신규 CombatHeroConfig 필드
bossDmgMult  = 1 + T.bossDmgPct / 100;
dmgTakenMult = 1 - T.dmgReducePct / 100;

// 경제 (BattleScene는 기존 goldBonusPct/expBonusPct 필드만 읽으므로 곱연산 결과를 %로 환산해 전달)
const goldMult = (1 + totalGoldBonusPct / 100) * (1 + T.goldPct / 100) * D.goldMult;
const expMult  = (1 + totalExpBonusPct  / 100) * (1 + T.expPct  / 100) * D.expMult;
effectiveGoldBonusPct = (goldMult - 1) * 100;
effectiveExpBonusPct  = (expMult  - 1) * 100;
```

`CombatHeroConfig`(EventBus.ts)에 `bossDmgMult: number; dmgTakenMult: number;` 추가. `BattleSyncPayload`에 `bossTimerBonusSec: number; feverBonusSec: number; feverFinalDmgPct: number; reviveOnce: boolean;` 추가.

---

### 2.1 여론조사 잠재력 (Hero Potential Dice Reroll)

**판타지:** "여론조사를 다시 돌려 지지율 수치를 조작한다." 3줄 옵션, C~SSS, 잠금 리롤.

#### 2.1.1 규칙
- 해금: 계정 `maxStage ≥ 10`. 영웅별 슬롯: ★1 → 1줄, ★3 → 2줄, ★5 → 3줄 (승급의 가치 상승).
- 리롤 비용(주사위): 잠금 0개 = 1, 1개 = 2, 2개 = 4. 3줄 모두 잠금 불가.
- **결과 선택형:** 리롤 결과는 `pending`에 저장 → `[변경]` / `[유지]` 선택. `pending`이 있는 동안 다른 리롤 불가(새로고침 악용 방지 위해 state에 저장).
- 각 줄 독립 추첨: 등급 → 스탯 → 값(고정값).
- **결집 게이지(천장):** 리롤 1회당 `dicePity += 1`. 150 도달 시 다음 리롤에서 잠기지 않은 줄 중 **첫 줄이 최소 SS**, 게이지 0으로. SSS가 자연 등장해도 0으로 리셋.

#### 2.1.2 확률표

| 등급 | C | B | A | S | SS | SSS |
|---|---|---|---|---|---|---|
| 확률 | 40% | 30% | 18% | 8.4% | 3% | 0.6% |
| 색 | `#8a94a6` | `#4aa3df` | `#56b8a1` | `#9b6bdf` | `#e9b949` | 프리즘 |

#### 2.1.3 옵션 값표 (해당 영웅에만 적용, `P` 버킷)

| stat | 이름(UI) | C | B | A | S | SS | SSS | 가중치 |
|---|---|---|---|---|---|---|---|---|
| `ATK_PCT` | 공격력 | 3 | 6 | 10 | 16 | 25 | 40 | 20 |
| `HP_PCT` | 체력 | 4 | 8 | 13 | 20 | 30 | 48 | 18 |
| `CRIT_RATE` | 치명 확률 | 1 | 2 | 3.5 | 5 | 7.5 | 12 | 14 |
| `CRIT_DMG` | 치명 피해 | 5 | 10 | 18 | 30 | 45 | 70 | 14 |
| `ASPD_PCT` | 공격 속도 | 2 | 4 | 6 | 9 | 13 | 20 | 12 |
| `SKILL_DMG` | 궁극기 피해 | 4 | 8 | 14 | 22 | 34 | 55 | 12 |
| `CDR_PCT` | 쿨타임 감소 | 1 | 2 | 3 | 5 | 7 | 10 | 6 |
| `FINAL_DMG` | 최종 피해 | — | — | 4 | 7 | 11 | 18 | 4 (A 이상에서만 추첨 풀에 포함) |

단위는 모두 %(치명 확률은 %p). 3줄 SSS 공격력 = 해당 영웅 공격 ×2.2 → 강력하지만 영웅 1명 한정이라 붕괴 없음.

#### 2.1.4 주사위 수급 (일일 기대치: 초반 ~15, 중반 ~35, 후반 ~60)

| 출처 | 양 |
|---|---|
| 스테이지 첫 돌파 (maxStage 갱신) 중 `stage % 3 === 0` | +1 |
| 무한의 탑 5층마다 첫 돌파 | +3 |
| 일일 미션 | §2.6 |
| 출석 | §2.6 |
| 월드보스 | §2.5 |
| 파견(판교) | §2.3 |
| 업적 | §2.6 |
| 다이아 환전 | 5,000 다이아 = 1개, **일 30개 상한** (`daily.diceBought`) |

#### 2.1.5 스키마
```ts
export type PotentialGrade = 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
export type PotentialStat = 'ATK_PCT' | 'HP_PCT' | 'CRIT_RATE' | 'CRIT_DMG' | 'ASPD_PCT' | 'SKILL_DMG' | 'CDR_PCT' | 'FINAL_DMG';
export interface PotentialLine { stat: PotentialStat; grade: PotentialGrade; value: number; locked: boolean; }
export interface HeroPotential {
  lines: Array<PotentialLine | null>;          // 길이 3, 미해금 줄은 null
  pending?: Array<PotentialLine | null>;       // 리롤 결과 대기
}
// OwnedHero 확장
export interface OwnedHero { id: string; level: number; stars: number; copies: number; potential?: HeroPotential; }
// GameState: pollDice: number; dicePity: number;
```

순수 함수 `src/systems/potential.ts`:
```ts
export const POTENTIAL_GRADE_RATES: Record<PotentialGrade, number>;
export const POTENTIAL_VALUES: Record<PotentialStat, Partial<Record<PotentialGrade, number>>>;
export function unlockedLineCount(stars: number): 0 | 1 | 2 | 3;   // ★1→1, ★3→2, ★5→3
export function rerollCost(lines: HeroPotential['lines']): number;  // 1/2/4
export function rollPotential(cur: HeroPotential, stars: number, pity: number, rng = Math.random): { pending: HeroPotential['pending']; nextPity: number };
export function computePotentialBonuses(p?: HeroPotential): { atkPct; hpPct; critRatePct; critDmgPct; aspdPct; skillDmgPct; cdrPct; finalDmgPct };
```
스토어 액션: `rerollPotential(heroId)`, `confirmPotential(heroId, accept: boolean)`, `togglePotentialLock(heroId, lineIdx)`, `buyDiceWithDia(n)`.

#### 2.1.6 UI (영웅 상세 › `잠재력`)
- 상단: `<DiceIcon/> 37` + 결집 게이지 바(150칸 기준 %) + `환전` 링크.
- 3줄 카드: 좌측 등급 도장(원형 28px, 등급색, display 폰트 "SSS"), 스탯명 + 값, 우측 자물쇠 44px 토글. 미해금 줄: `★3 승급 시 해금` 회색.
- 하단 대형 버튼 `여론조사 실시 · <DiceIcon/> 2` (gold).
- 결과: 기존(좌) vs 신규(우) 2열 비교, 상승 줄은 patina 화살표 ▲, 하락 줄 dan ▼. `[유지]`(ink) `[변경]`(gold). S 이상 등장 시 해당 줄 플래시, SSS는 프리즘 + 햅틱 `[30,40,60]` + 토스트 없이 화면 중앙 도장 "SSS" 0.8초.

---

### 2.2 당헌·당규 특성 트리 (Account Trait Tree)

**판타지:** 계정 노선 선택. 강경파(딜) / 방탄파(생존) / 특활비파(경제).

#### 2.2.1 당원 포인트
- 획득: `maxStage` 첫 갱신마다 +1, 탑 층 첫 돌파마다 +1, 업적 보상.
- 저장: `partyPointsEarned`(누적). 사용 가능 = `earned - spent(traits)`.
- **마이그레이션:** 기존 세이브는 `earned = (maxStage - 1) + (towerFloor - 1)` 소급 지급.
- 초기화: 첫 1회 무료, 이후 50,000 다이아(다이아가 무한이어도 "노선 변경" 의식이 있는 게 좋다).

#### 2.2.2 트리 구조 (가지당 5노드, 전체 150포인트)

티어 해금 조건 = 해당 가지에 투자한 누적 포인트: T2 ≥ 10, T3 ≥ 20, T4 ≥ 35.

| 가지 | 노드 id | 이름 | 티어 | 최대Lv | Lv당 비용 | Lv당 효과 | 만렙 효과 |
|---|---|---|---|---|---|---|---|
| **강경파** (단청) | `hard_atk` | 날선 질의 | T1 | 10 | 1 | 공격력 +2% (T 버킷) | +20% |
| | `hard_critdmg` | 팩트 폭격 | T1 | 10 | 1 | 치명 피해 +6%p | +60%p |
| | `hard_skill` | 필살 질의서 | T2 | 5 | 2 | 궁극기 피해 +6% | +30% |
| | `hard_boss` | 보스 저격 특위 | T3 | 5 | 3 | 보스 대상 피해 +6% | +30% |
| | `hard_cap` | 끝장 토론 | T4 | 1 | 5 | FEVER 지속 +3초, FEVER 중 최종 피해 +30% | — |
| **방탄파** (청동) | `tank_hp` | 두꺼운 낯짝 | T1 | 10 | 1 | 체력 +3% | +30% |
| | `tank_def` | 불체포 특권 | T1 | 10 | 1 | 방어력 +4% | +40% |
| | `tank_timer` | 회기 연장 | T2 | 5 | 2 | 보스/던전 제한시간 +2초 | +10초 |
| | `tank_dr` | 단일대오 | T3 | 5 | 3 | 받는 피해 -3% | -15% |
| | `tank_cap` | 재공천 | T4 | 1 | 5 | 전투(모드 시작)당 1회, 첫 아군 사망 시 HP 50%로 부활 | — |
| **특활비파** (금박) | `fund_gold` | 쌈짓돈 | T1 | 10 | 1 | 세비 획득 +6% | +60% |
| | `fund_exp` | 여론 관리 | T1 | 10 | 1 | 지지율 획득 +6% | +60% |
| | `fund_offline` | 의원회관 숙직 | T2 | 5 | 2 | 오프라인 보상 최대 +1시간 | 12h → 17h |
| | `fund_discount` | 영수증 생략 | T3 | 5 | 3 | 스탯 강화 세비 비용 -3% | -15% |
| | `fund_cap` | 특활비 세탁 | T4 | 1 | 5 | 일일 던전 보상 +30%, 던전별 무료 입장 +1/일 | — |

가지당 비용 10+10+10+15+5 = 50. 월드보스 피해(§2.5)는 `hard_boss` 적용 대상(보스).

#### 2.2.3 스키마 & 함수
```ts
export type TraitBranch = 'HARD' | 'TANK' | 'FUND';
export interface TraitNodeDef { id: string; branch: TraitBranch; tier: 1 | 2 | 3 | 4; name: string; maxLv: number; costPerLv: number; desc: (lv: number) => string; }
// GameState: partyPointsEarned: number; traits: Record<string, number>; traitResetsUsed: number;
```
`src/data/traits.ts`(정의), `src/systems/traits.ts`:
```ts
export function traitSpent(traits): number;
export function branchSpent(traits, branch): number;
export function canLevelTrait(state, nodeId): { ok: boolean; reason?: '포인트 부족' | '선행 티어 미달' | '최대 레벨' };
export function computeTraitBonuses(traits): {
  atkPct; critDmgPct; skillDmgPct; bossDmgPct; feverBonusSec; feverFinalDmgPct;
  hpPct; defPct; bossTimerBonusSec; dmgReducePct; reviveOnce: boolean;
  goldPct; expPct; offlineCapBonusH; upgradeDiscountPct; dungeonRewardPct; dungeonTicketBonus;
};
```
연동 지점: `getUpgradeCost()` 호출부에서 `× (1 - discount/100)`, `calculateOfflineRewards(state, gold, exp, capHours = 12 + offlineCapBonusH)`, `rolloverDaily`의 입장권 3 → `3 + dungeonTicketBonus`, `MODE_COMPLETE` 던전 보상 `× (1 + dungeonRewardPct/100)`.

BattleScene 연동: `modeTimerSec = base + bossTimerBonusSec`(스테이지 보스 35, 던전/탑 30, PvP 제외), `igniteFeverMode`의 지속 + `feverBonusSec`, FEVER 중 피해 × `(1 + feverFinalDmgPct/100)`, `applyDamage`에서 대상 `isBoss`면 × `bossDmgMult`, 아군 피격 시 × `dmgTakenMult`, `killUnit`에서 아군 & `reviveOnce && !this.reviveUsed` → hp = maxHp×0.5, 상태태그 `재공천!`, `reviveUsed = true` (모드 시작/`rebuildAllies` 시 false).

#### 2.2.4 UI (성장 › `당헌`)
- 3열 세로 트리(가지별 컬럼, 컬럼 상단 가지 엠블럼 + 투자 포인트). 노드 = 56px 육각 또는 모따기 사각, 잠김 노드는 자물쇠 + 반투명, 티어 사이 연결선은 해금 시 해당 가지 색으로 채워짐.
- 노드 탭 → 하단 고정 상세 패널(이름, Lv n/max, 현재/다음 효과, `[투자 · 1P]` gold 버튼, 홀드 연속 투자 지원).
- 상단: `당원 포인트 12` + `노선 초기화`.

---

### 2.3 지역구 파견 (Bench Hero Expedition)

**판타지:** 덱에 못 든 정치인을 지역구로 보내 민심을 챙긴다. 22명 중 덱 10명 → 벤치 12명 활용.

#### 2.3.1 규칙
- 슬롯 3개: 1번 기본, 2번 `maxStage ≥ 15`, 3번 `towerFloor ≥ 10`.
- 슬롯당 영웅 1~3명(지역별 최소 인원). **덱 편성 중 영웅 불가**, 파견 중 영웅은 덱 편성 불가(`toggleDeckHero`, `autoBuildBestDeck`, 소환 자동 편성에서 제외).
- 실시간 타이머(`endsAt` 타임스탬프) → 오프라인에도 진행. 완료 후 수령해야 재파견.
- 즉시 완료: 남은 10분당 1,000 다이아, **일 3회** 상한(`daily.instantExpeditions`).
- 수령 시 보상 계산은 **출발 시점 스냅샷**(`rewardSnapshot`)으로 고정 → 진행 중 성장/덱 변경과 무관, 악용 없음.

#### 2.3.2 팀 계수
```ts
teamPower  = Σ RARITY_META[r].powerMult × (1 + stars × 0.1)   // 파견 영웅들
teamFactor = 1 + teamPower / 10                                  // 예: 전설★2 ×3 ≈ 2.22
bonus      = 지역 조건 충족 시 1.5 else 1.0
```

#### 2.3.3 지역 표 (G, E = 출발 시점 maxStage 기준)

| id | 지역 | 시간 | 최소 인원 | 기본 보상 | 조건 보너스(×1.5) |
|---|---|---|---|---|---|
| `jongno` | 종로 골목 민심 | 30분 | 1 | 세비 `G×30×6×teamFactor`, 삼겹살 1 | 제3지대 1명+ |
| `gangnam` | 강남 후원회의 밤 | 60분 | 2 | 세비 `G×60×8×teamFactor`, 다이아 3,000 | 보수 2명+ |
| `seomun` | 대구 서문시장 유세 | 120분 | 2 | 지지율 `E×120×6×teamFactor`, 소주 2, 삼겹살 2 | 보수 2명+ |
| `yangdong` | 광주 양동시장 유세 | 120분 | 2 | 지지율 `E×120×6×teamFactor`, 김밥 2, 소주 2 | 진보 2명+ |
| `pangyo` | 판교 테크노밸리 표심 | 240분 | 3 | 주사위 `2 + floor(teamFactor)`, 김밥 2 | 원딜 2명+ |
| `jeju` | 제주 국회 연수원 | 480분 | 3 | 한우 1, 무작위 재료 4, 영웅 조각 1(파견 영웅 중 최고 등급 이하의 보유 영웅 무작위 `copies +1`) | 역사 1명+ (한우 +1) |

보너스는 세비/지지율/재료 수량(반올림)에 곱. 주사위·조각은 보너스 미적용(제주 한우 예외). 30분 종로 세비는 방치 30분 수입의 ~25% → 보조 수입 적정.

#### 2.3.4 스키마
```ts
export interface ExpeditionSlot {
  index: 0 | 1 | 2;
  regionId: string | null;
  heroIds: string[];
  startedAt: number;
  endsAt: number;
  rewardSnapshot?: RewardBundle;
}
export interface RewardBundle {
  gold?: number; exp?: number; dia?: number; dice?: number;
  ingredients?: Partial<Record<IngredientId, number>>;
  heroCopies?: Array<{ heroId: string; n: number }>;  // 제주는 수령 시점에 추첨해 확정
  partyPoints?: number;
}
// GameState: expeditions: ExpeditionSlot[];
```
`RewardBundle`은 미션/출석/업적/월드보스/파견 **모든 보상의 공통 타입**. 스토어에 `grantRewards(bundle, sourceLabel)` 단일 함수(+ ResultModal/토스트 표시).

#### 2.3.5 UI (모험 › `파견` + 좌측 레일 `파견`)
- 슬롯 3개 카드(세로): 비어 있음 → `[지역 선택]`; 진행 중 → 지역명 + 영웅 초상화 3개 + 남은 시간(`mm:ss`, 1초 갱신은 이 화면이 보일 때만) + 진행 바 + `즉시 완료`; 완료 → 카드 전체 금빛 + `[수령]`.
- 지역 선택 시트: 6개 지역 리스트(보상 아이콘 미리보기, 조건 칩) → 영웅 선택 그리드(벤치만, 조건 충족 시 칩 patina) → `[파견]`.
- `전체 수령` 버튼(완료 ≥ 2).

---

### 2.4 여의도 회식 (Dish Buffs)

**판타지:** 파견/미션에서 얻은 재료로 회식을 열어 시간제 버프. 세나키류 "요리 버프"의 정치 패러디.

#### 2.4.1 재료
`IngredientId = 'soju' | 'pork' | 'kimbap' | 'hanwoo'` — 소주 / 삼겹살 / 김밥 / 한우(희귀).

#### 2.4.2 레시피 (D 버킷, 모두 곱연산)

| id | 이름 | 재료 | 효과 | 지속 |
|---|---|---|---|---|
| `kimbap_roll` | 국회 앞 꼬마김밥 | 김밥 3 | 공격력 ×1.15 | 30분 |
| `pork_dinner` | 삼겹살 회식 | 삼겹살 3, 소주 2 | 공격력 ×1.20, 체력 ×1.20 | 30분 |
| `bomb_shot` | 폭탄주 원샷 | 소주 4, 김밥 1 | 치명 피해 +80%p | 20분 |
| `sundae_soup` | 여의도 순댓국 해장 | 삼겹살 2, 김밥 2 | 세비 ×1.5 | 60분 |
| `hanwoo_course` | 한우 코스 (1인 2.9만원 영수증) | 한우 1, 소주 2 | 세비 ×1.3, 지지율 ×1.5 | 60분 |
| `audit_chicken` | 국감 야식 치킨 | 삼겹살 3, 소주 3, 김밥 3 | 최종 피해 ×1.2, 공격 속도 ×1.15 | 30분 |

- 동시 활성 **최대 2종**(서로 다른 레시피). 같은 레시피 재요리 = 남은 시간에 지속 시간 추가, 최대 3시간.
- 3번째 종류 요리 시 "가장 먼저 끝나는 버프를 교체할까요?" 확인.
- 실시간 만료(`endsAt`). **오프라인 보상**: 세비/지지율 버프는 `min(elapsed, remaining)/elapsed` 비율만큼 적용:
  `offlineGold *= 1 + (goldMult - 1) × overlapRatio`.

#### 2.4.3 스키마
```ts
export type IngredientId = 'soju' | 'pork' | 'kimbap' | 'hanwoo';
export interface DishRecipeDef { id: string; name: string; cost: Partial<Record<IngredientId, number>>; durationMin: number;
  effects: { atkMult?: number; hpMult?: number; critDmgPct?: number; goldMult?: number; expMult?: number; finalMult?: number; aspdMult?: number }; flavor: string; }
export interface ActiveDishBuff { recipeId: string; endsAt: number; }
// GameState: ingredients: Record<IngredientId, number>; activeBuffs: ActiveDishBuff[];
```
`src/systems/dishes.ts`: `computeDishBonuses(activeBuffs, now)` → `{ atkMult, hpMult, critDmgPct, goldMult, expMult, finalMult, aspdMult }`(기본값 1/0). 만료 감시: 스토어의 1분 틱(`nowMinuteTick`)에서 만료 버프 제거 → `bonuses` 재계산 → Phaser 재동기화. (초 단위 표시는 BuffChips 컴포넌트 로컬 타이머.)

#### 2.4.4 UI
- 좌측 레일 `회식` → 시트: 상단 재료 4종 보유량, 레시피 카드 6개(재료 아이콘 + 보유/필요, 부족 재료 dan 색), `[회식 열기]`. 연출: 잔 부딪히는 1.0초 + "건배!" 도장 + 햅틱.
- 전장 좌상단(HUD 아래) `BuffChips`: 활성 버프 아이콘 28px + 남은 시간 `24:13`(10px .num). 탭 → 회식 시트.

---

### 2.5 월드보스: 거대 언론 카르텔 메카 (60초 누적딜)

**판타지:** 죽지 않는 거대 메카에게 60초 동안 최대한 딜을 박는다. 수동 궁극기/FEVER 타이밍이 의미 있는 유일한 콘텐츠.

#### 2.5.1 규칙
- 해금: `maxStage ≥ 20`. 일일 도전 2회(`worldBoss.attemptsLeft`), 로컬 자정 리셋. 추가 도전: 10,000 다이아, 일 1회.
- 신규 `BattleMode = 'WORLD_BOSS'`. 제한시간 60초(특성 `회기 연장` **미적용** — 공정한 DPS 체크). 보스는 사망하지 않음.
- 아군 전멸 시 즉시 종료(누적딜 인정).
- **페이즈** (경과 시간 기준, HUD에 표시):

| 구간 | 이름 | 효과 | 플레이어 학습 |
|---|---|---|---|
| 0~15s | 찌라시 살포 | 일반 공격 | — |
| 15~30s | 단독 보도 미사일 | 3초마다 아군 전체 광역(보스 공격력 ×1.5) | 탱커/힐 가치 |
| 30~45s | 프레임 씌우기 | 32~37초 보스 **받는 피해 ×0.3** 방어막(파란 돔) | 궁극기 아껴두기 |
| 45~60s | 속보 폭주 | 보스 **받는 피해 ×1.5** (붉은 오라) | 여기서 FEVER + 궁극기 몰아치기 |

- 보스 스탯: `atk = S(maxStage).atk × 2.4`, hp 표시용 `1e18`(실제 감소는 누적만 기록, `hp`는 절대 maxHp의 1% 아래로 내려가지 않게 clamp).

#### 2.5.2 등급 & 보상 (시도마다 지급, 도달 최고 tier 기준)
- `tier(d) = d < 100,000 ? 0 : floor(log(d / 100,000) / log(3)) + 1`, 상한 25. (100K, 300K, 900K, 2.7M, 8.1M … ×3)
- 등급 도장: tier 0 `—`, 1-3 `C`, 4-6 `B`, 7-9 `A`, 10-13 `S`, 14-17 `SS`, 18+ `SSS`.

| 보상 | 공식 |
|---|---|
| 세비 | `G × 25 × tier` |
| 다이아 | `2,000 × tier` |
| 주사위 | `1 + ceil(tier / 2)` (tier ≥ 1) |
| 재료 | 소주·삼겹살·김밥 각 `floor(tier / 3) + 1`, tier ≥ 8 한우 1, tier ≥ 14 한우 2 |
| 신기록 보너스 | `bestTier` 갱신 시 갱신한 tier 수 × 주사위 2 (최초 1회성) |

- 피해량 감각 검증: 초반(스테이지 20 전후) 10인 덱 60초 ≈ 10만~100만 → tier 1~3. 후반 강화 Lv200+ & 도감 만렙 ≈ 10억~1조 → tier 10~16. 개방형.

#### 2.5.3 스키마 & 이벤트
```ts
// types/game.ts
export type BattleMode = ... | 'WORLD_BOSS';
export interface WorldBossState { date: string; attemptsLeft: number; extraBought: number; bestDamage: number; bestTier: number; lastDamage: number; }
// EventBus
EVT.START_WORLD_BOSS = 'START_WORLD_BOSS';
BattleHudUpdate += { wbDamage?: number; wbPhase?: 0 | 1 | 2 | 3 };
BattleModeCompleteEvent += { damageDealt?: number };
// monsters.ts
export const WORLD_BOSS: MonsterTemplate = { id: 'press_cartel_mecha', name: '거대 언론 카르텔 메카', kind: 'GOLEM',
  color: 0x334155, accent: 0xf43f5e, isBoss: true, hpMult: 1, atkMult: 2.4, scale: 2.05, taunt: '단독! 속보! 충격! 경악!' };
```
- **보상 계산은 스토어 책임**: BattleScene은 `MODE_COMPLETE{ mode:'WORLD_BOSS', victory:true, goldReward:0, expReward:0, diaReward:0, damageDealt }`만 보내고, 스토어가 `computeWorldBossRewards(damage, G, prevBestTier)` → `grantRewards`.
- 결과 모달: 누적 피해 대형 숫자 카운트업(1.2초, `num-gold num-outline` 36px) → 등급 도장 쾅(scale 2→1, 햅틱) → 보상 슬롯 → `신기록` 리본.
- 랭킹: `RankingEntry`에 `world_boss_best?: number` 추가(Supabase 컬럼 없으면 로컬만 표시, 실패 무시). 결투장 리스트에 `월드보스 1.2조` 서브라인.

#### 2.5.4 HUD (월드보스 중)
- Row2 리본 `월드보스 · 프레임 씌우기 0:23`, 그 아래 HP바 대신 **누적 피해 카운터**(중앙 22px `.num-gold`) + 4칸 페이즈 세그먼트.
- 30~37초 방어막 중 스킬 슬롯 위에 작은 경고 `방어막 — 궁극기 대기`(10px dan), 45초 진입 시 FEVER 버튼 링 펄스 1회.

---

### 2.6 보상 도파민 루프: 일일 미션 · 7일 출석 · 업적

#### 2.6.1 카운터 계측 (필수 선행)
- `REWARD_GAINED` 페이로드에 `kills: number` 추가 (BattleScene `killUnit`에서 `pendingKills++`, 플러시 시 포함).
- 계측 지점: `upgradeStat`(bought), `summonHeroes`(count), `MODE_COMPLETE`(던전 3종 승리, 탑 승리, 결투장 참여, 월드보스), `claimExpedition`, `cookDish`, `rerollPotential`.
- 동일 이벤트가 `daily.counters`와 `stats`(평생) 양쪽을 증가.

```ts
export interface DailyCounters { kills: number; upgrades: number; summons: number; dungeonClears: number; worldBoss: number; expeditionClaims: number; dishes: number; rerolls: number; }
export interface DailyState { date: string; counters: DailyCounters; claimed: string[]; allClearClaimed: boolean; diceBought: number; instantExpeditions: number; }
export interface LifetimeStats extends DailyCounters { pvpBattles: number; }
export interface AttendanceState { cycle: number; day: number; lastClaimDate: string; }   // day: 0~7 (수령 완료 일수)
// GameState: daily: DailyState; stats: LifetimeStats; attendance: AttendanceState; achievements: Record<string, number>; equippedTitle: string | null;
```

#### 2.6.2 일일 미션 (6개 + 올클리어)

| id | 미션 | 목표 | 보상 |
|---|---|---|---|
| `d_kill` | 몬스터 처치 | 300 | 다이아 3,000 · 주사위 1 |
| `d_upgrade` | 스탯 강화 | 20회 | 세비 `G × 300` |
| `d_summon` | 영웅 소환 | 30회 | 주사위 1 |
| `d_dungeon` | 던전 클리어 | 3회 | 삼겹살 2 · 소주 2 |
| `d_worldboss` | 월드보스 도전 | 1회 | 주사위 2 · 김밥 2 |
| `d_dispatch` | 파견 보상 수령 | 2회 | 지지율 `E × 300` · 김밥 1 |
| `d_all` | **올클리어** | 6/6 | 주사위 3 · 한우 1 · 다이아 10,000 |

- 월드보스 미해금(maxStage < 20)이면 `d_worldboss` 대신 `d_tower`(탑 도전 1회). 파견 미해금 없음(1슬롯 기본).
- `[모두 받기]` 버튼 필수.

#### 2.6.3 7일 출석 (사이클 반복, 하루 1칸, 연속 아님 — 놓쳐도 다음 칸)

| 일차 | 보상 |
|---|---|
| 1 | 다이아 10,000 |
| 2 | 주사위 3 |
| 3 | 소주 3 · 삼겹살 3 · 김밥 3 |
| 4 | 주사위 5 |
| 5 | 세비 `G × 600` · 다이아 30,000 |
| 6 | 한우 2 · 주사위 5 |
| 7 | **무작위 신화 영웅 조각 ×3** (미보유면 영웅 획득) · 주사위 10 · 당원 포인트 2 |

- 사이클 2부터 7일차 보상: 신화 조각 ×3 **또는**(사이클 짝수) 세종대왕 조각 ×1.
- 앱 진입 시 미수령이면 출석 시트 자동 1회 오픈(그날 처음만). 7칸 가로 스탬프판, 오늘 칸 금빛 + `[출석]`, 수령 시 붉은 "참석" 도장 쾅.

#### 2.6.4 업적 (단계형, 영구)

| id | 업적 | 단계 목표 | 단계별 보상 |
|---|---|---|---|
| `a_stage` | 여의도 정복 | maxStage 10/25/50/100/200 | 당원 P 3 · 다이아 20,000×단계 |
| `a_tower` | 본회의장 등반 | towerFloor 10/25/50/100 | 당원 P 3 · 주사위 5 |
| `a_summon` | 공천 중독 | 총 소환 100/500/2,000/10,000 | 주사위 3×단계 |
| `a_collect` | 인맥 부자 | 보유 영웅 10/16/22 | 주사위 5 · 칭호(3단계) |
| `a_stars` | 초월 장인 | 총 ★ 10/30/60/120 | 다이아 30,000 · 주사위 3 |
| `a_pvp` | 결투장 승리 | 5/20/50/100 | 다이아 20,000 · 칭호(4단계) |
| `a_wb` | 언론 카르텔 격파 | 최고 tier 5/10/15/20 | 주사위 5×단계 · 한우 1 |
| `a_sss` | 여론 조작단 | SSS 줄 보유 수 1/3/10 | 주사위 10 · 칭호(3단계) |
| `a_dispatch` | 지역구 관리 | 파견 수령 10/50/200 | 재료 세트 |
| `a_dish` | 회식 부장 | 회식 10/50/200 | 한우 2 |

칭호(닉네임 앞 표시, 랭킹/결투장 노출): `여의도 터줏대감`(a_stage 5), `인맥왕`(a_collect 3), `결투장의 제왕`(a_pvp 4), `SSS 여론조작단`(a_sss 3), `카르텔 파괴자`(a_wb 4). 진행도는 `stats`와 state에서 **계산**하므로 소급 적용 자동.

#### 2.6.5 UI — 좌측 레일 `임무` 시트
세그먼트 `일일 · 업적 · 가이드`. 일일: 상단 올클리어 진행(6칸 도장), 미션 행(진행 바 + 보상 아이콘 + `[받기]`/`이동`). `이동` = 해당 탭으로 점프(딥링크 핸들러 `navigateTo('GROW'|'ADVENTURE:worldboss'|…)`). 업적: 단계 표시 점 5개 + `[받기]`.

---

### 2.7 시스템 해금 순서 (온보딩 흐름)

| 조건 | 해금 | 연출 |
|---|---|---|
| 시작 | 강화, 영웅, 편성, 던전, 소환, 일일미션, 출석, 파견 1슬롯 | — |
| maxStage 10 | 잠재력 | 중앙 해금 배너 + 레일/탭 점 배지 |
| maxStage 12 | 당헌 특성 | 〃 |
| maxStage 15 | 파견 2슬롯, 회식 | 〃 (+ 재료 세트 1회 지급: 각 3) |
| maxStage 20 | 월드보스 | 〃 (+ 주사위 5) |
| towerFloor 10 | 파견 3슬롯 | 〃 |

`GUIDE_QUESTS`에 10~13번 추가: `잠재력 리롤 1회`, `당헌 특성 1포인트 투자`, `회식 1회`, `월드보스 1회 도전`.

### 2.8 배지 셀렉터 (`src/systems/badges.ts`)
```ts
export function selectBadges(s: GameState, now: number): {
  nav: Record<'GROW' | 'HEROES' | 'DECK' | 'ADVENTURE' | 'SUMMON', number | 'dot' | null>;
  rail: { missions: number; attendance: number; dispatch: number; dish: 'dot' | null };
};
// GROW: 구매 가능한 강화 존재 → dot, 사용 가능한 당원P > 0 → 숫자
// HEROES: 승급 가능 수
// DECK: 빈 슬롯 & 벤치 영웅 존재 → dot
// ADVENTURE: 남은 무료 입장권 + 월드보스 남은 횟수
// SUMMON: null (무료 보상이 생기기 전까지)
// rail.missions: 받을 수 있는 일일+업적 수, attendance: 오늘 미수령 1, dispatch: 완료 슬롯 수, dish: 재료로 만들 수 있는 레시피 有 & 활성 버프 < 2
```

### 2.9 세이브 마이그레이션 (`storageAdapter.ts`)
```ts
export const SAVE_VERSION = 2;
export function migrateSave(raw: Partial<GameState>, def: GameState): GameState {
  const s = { ...def, ...raw } as GameState;
  if (!raw.saveVersion || raw.saveVersion < 2) {
    s.pollDice = 10;                                           // 런칭 선물
    s.dicePity = 0;
    s.partyPointsEarned = Math.max(0, (s.maxStage - 1) + (s.towerFloor - 1));
    s.traits = {}; s.traitResetsUsed = 0;
    s.expeditions = [0, 1, 2].map(i => ({ index: i, regionId: null, heroIds: [], startedAt: 0, endsAt: 0 }));
    s.ingredients = { soju: 3, pork: 3, kimbap: 3, hanwoo: 0 };
    s.activeBuffs = [];
    s.worldBoss = { date: '', attemptsLeft: 2, extraBought: 0, bestDamage: 0, bestTier: 0, lastDamage: 0 };
    s.daily = makeEmptyDaily('');                             // rolloverDaily가 즉시 오늘로 채움
    s.stats = { kills: 0, upgrades: 0, summons: s.totalSummons, dungeonClears: 0, worldBoss: 0, expeditionClaims: 0, dishes: 0, rerolls: 0, pvpBattles: s.arenaWins + s.arenaLosses };
    s.attendance = { cycle: 1, day: 0, lastClaimDate: '' };
    s.achievements = {}; s.equippedTitle = null;
  }
  s.saveVersion = SAVE_VERSION;
  return s;
}
```
- `gameStore` 초기화의 수동 병합 로직을 `migrateSave()` + 기존 park_gh 마이그레이션 + `rolloverDaily()`로 정리.
- **세이브 코드 내보내기/불러오기**(메뉴 시트): `btoa(encodeURIComponent(JSON.stringify(state)))` + 앞 6자 체크섬. APK ↔ 웹 간 진행 이전 필수(서로 다른 localStorage). 불러오기 전 확인 다이얼로그.
- 용량: 신규 필드 합계 < 6KB. 2.5초 자동 저장 유지.

### 2.10 신규/변경 파일 목록 (시스템)

| 파일 | 내용 |
|---|---|
| `src/types/game.ts` | §2.1~2.6 타입 전부, `BattleMode` 확장, `GameState` 확장 |
| `src/data/potentials.ts` | 확률/값표 |
| `src/data/traits.ts` | 15노드 정의 |
| `src/data/expeditions.ts` | 6지역 |
| `src/data/dishes.ts` | 6레시피, 재료 메타 |
| `src/data/missions.ts` | 일일/출석/업적 정의 |
| `src/systems/{potential,traits,expedition,dishes,worldBoss,missions,badges,daily,rewards}.ts` | **순수 함수**(테스트 가능, 스토어 비대화 방지) |
| `src/state/gameStore.tsx` | 액션 연결만: `rerollPotential, confirmPotential, togglePotentialLock, buyDiceWithDia, levelTrait, resetTraits, startExpedition, claimExpedition, instantExpedition, cookDish, enterWorldBoss, claimMission, claimAllMissions, claimAttendance, claimAchievement, equipTitle, exportSave, importSave` |
| `src/game/EventBus.ts` | `START_WORLD_BOSS`, 페이로드 확장 |
| `src/game/scenes/BattleScene.ts` | WORLD_BOSS 모드, kills 계측, bossDmg/dmgTaken/revive/fever/timer 연동 |
| `src/data/monsters.ts` | `WORLD_BOSS` 템플릿 |
| `src/services/storageAdapter.ts` | `migrateSave`, 오프라인 cap 파라미터, 회식 오프라인 비율 |

---

## 3. 친구 공유 포털 + `/play` 통합

### 3.1 아키텍처 — 하나의 Vite 앱, 해시 라우팅

| 라우트 | 화면 | 번들 |
|---|---|---|
| `#/` | 랜딩 | portal chunk (Phaser 미포함) |
| `#/download` | APK 다운로드 + PWA 설치 가이드 | portal |
| `#/patch` · `#/patch/1.0.0` | 패치노트 목록/상세 | portal |
| `#/wiki` · `#/wiki/:heroId?form=pro\|anti` | 캐릭터 위키 | portal |
| `#/play` · `#/play?code=XXXX` | 게임 전체화면 | `React.lazy(() => import('./GameApp'))` → phaser chunk |

- **해시 라우팅 이유:** GitHub Pages/Cloudflare Pages에서 SPA 리라이트 불필요, Capacitor `file://`/`https://localhost`에서도 동일 동작.
- **APK/설치형 PWA는 바로 게임:** `main.tsx`에서 `(window as any).Capacitor?.isNativePlatform?.()` 또는 `matchMedia('(display-mode: standalone)').matches`이고 해시가 비어 있으면 `location.replace('#/play')`. `public/manifest.json`의 `start_url`을 `"./#/play"`로.
- **게임 → 포털 이동:** 메뉴 시트 `포털로 나가기` → `#/`. `GameApp` 언마운트 시 Phaser `game.destroy(true)`(PhaserGame 이미 처리) + 자동 저장 1회 즉시 실행.

#### 3.1.1 파일 구조
```
src/
  main.tsx                 // <Root/>
  Root.tsx                 // useHashRoute() → PortalLayout | <Suspense><GameApp/></Suspense>
  router.ts                // 의존성 없는 해시 라우터
  GameApp.tsx              // 기존 App.tsx GameShell + GameProvider (default export)
  portal/
    PortalLayout.tsx       // 헤더/푸터, 스크롤 가능한 문서 레이아웃
    LandingPage.tsx
    DownloadPage.tsx
    PatchNotesPage.tsx
    WikiPage.tsx
    WikiHeroDetail.tsx
    usePwaInstall.ts       // beforeinstallprompt 캡처
  components/HeroPortrait.tsx  // Provider 독립 초상화 (위키/게임 공용)
  data/patchNotes.ts
```

#### 3.1.2 `router.ts`
```ts
export type Route =
  | { name: 'landing' } | { name: 'download' } | { name: 'patch'; version?: string }
  | { name: 'wiki'; heroId?: string; form?: 'pro' | 'anti' } | { name: 'play'; code?: string };

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const q = new URLSearchParams(query);
  const seg = path.split('/').filter(Boolean);
  switch (seg[0]) {
    case 'download': return { name: 'download' };
    case 'patch': return { name: 'patch', version: seg[1] };
    case 'wiki': return { name: 'wiki', heroId: seg[1], form: (q.get('form') as 'pro' | 'anti') || undefined };
    case 'play': return { name: 'play', code: q.get('code') || undefined };
    default: return { name: 'landing' };
  }
}
export function useHashRoute(): Route { /* useSyncExternalStore로 hashchange 구독 */ }
export function go(to: string) { location.hash = to; }   // go('/wiki/sejong?form=pro')
```
- 라우트 변경 시 `document.title` 갱신(`위키 · 세종대왕 — 정치인 키우기`), 포털은 `window.scrollTo(0,0)`.
- `#/play?code=`가 있으면 `unlockAccess(code, savedNickname)` 자동 시도 후 해시에서 `code` 제거(`history.replaceState`).

### 3.2 AccessGate 정책
- 포털은 공개(단 `noindex` 메타 유지 — 지인 공유용). 게임 진입 시 게이트 유지.
- 게이트 화면에서 **코드 노출 제거**(`기본값: …`, 에러 메시지 내 코드, "원터치 바로 시작 (코드)" 버튼 텍스트).
- 대신 랜딩/다운로드의 `[웹에서 바로 플레이]` 버튼이 `#/play?code=${VITE_ACCESS_CODE}`로 연결 → 친구는 링크 하나로 입장. (코드는 번들에 이미 있으므로 보안이 아니라 "초대장 문법"일 뿐임을 문서화.)
- 게이트 디자인: 닉네임 입력 1개 + `[입장]` gold 버튼. 코드 입력은 `초대 코드가 있나요?` 접힘 링크 안으로.

### 3.3 포털 비주얼
- 같은 토큰(§1.4) 사용. 포털은 **문서형**: 최대폭 960px, 모바일 1열 / 데스크톱 2~3열. 배경 `ink-950` + 상단 히어로 영역만 `bg_yeouido.jpg` 키아트.
- 헤더(56px, sticky, 블러): 좌 로고 워드마크 `정치인 키우기`(display 20px, 금박 그라데이션) · 우 내비 `다운로드 · 패치노트 · 위키` + `[플레이]` gold btn-sm. 모바일은 내비 3개 아이콘+라벨 하단 고정 바.
- 푸터: 고지문 — "본 게임은 비상업적 지인 공유용 풍자·패러디 창작물이며, 등장 인물의 실제 언행·견해와 무관합니다. 캐릭터 이미지는 캐리커처입니다." + 버전/빌드일.

### 3.4 `HeroPortrait` (Provider 독립)
```tsx
// components/HeroPortrait.tsx — useGame() 사용 금지
export const HeroPortrait: React.FC<{ heroId: string; variant: HeroVariant; className?: string; customFaceUrl?: string | null }>
// 내부: getHeroAssetPath(def.id, variant) + onError → generateFallbackSvgDataUrl(def)
```
- 기존 `HeroAvatar`는 `HeroPortrait`를 감싸서 `useGame()`의 variant/skin만 주입하도록 리팩터.
- 위키는 커스텀 스킨 미표시(공식 위키는 공식 이미지).
- 위키 이름은 `hero.name`/`dualForm` 원본(커스텀 이름 skinService 미사용).

### 3.5 랜딩 (`#/`)
1. **히어로 섹션**(100svh 모바일 / 560px 데스크톱): 키아트 배경 + 하단 페이드, 기존 AccessGate의 5인 라인업(`park_jh_anti`, `roh_mh_anti`, `park_gh_anti`(중앙 확대·float), `lee_mb_anti`, `yong_hi_anti`) — 스크롤 시 패럴랙스 0.3. 로고 h1(display 44px 금박) + 서브카피 `여의도 무한대전 · v1.0`. CTA 2개 세로 스택(모바일)/가로(데스크톱): `[웹에서 바로 플레이]` gold 52px → `#/play?code=…` · `[안드로이드 APK]` ink → `#/download`. 그 아래 작은 링크 `아이폰은 홈 화면에 추가 →`.
2. **특징 3카드**(`ui-frame ui-frame--ornate`): `10인 난투` — 10명이 동시에 싸우는 방치형 전투 · `지지 ✨ / 풍자 🌶️` — 모든 정치인 두 가지 폼(카드 안에서 탭하면 이미지가 즉시 전환되는 미니 데모: 세종/노무현) · `친구 랭킹` — 친구 덱과 10:10 결투, 월드보스 딜 경쟁.
3. **로스터 띠:** 22인 초상화 가로 자동 스크롤 마키(등급 프레임, 호버/탭 정지) → `전체 위키 보기`.
4. **최신 패치 카드:** `v1.0 대형 업데이트` 날짜 + 하이라이트 4줄 + `패치노트 전체 →`.
5. **설치 안내 요약:** 안드로이드 / 아이폰 / PC 3칸 아이콘 + 한 줄 → `#/download`.
6. 푸터.

### 3.6 다운로드 (`#/download`)
- **APK 카드:** 앱 아이콘 64px · `정치인 키우기 v1.0.0` · 크기/빌드일/SHA-256(빌드 스크립트가 `public/downloads/latest.json`에 기록: `{ version, file, sizeBytes, sha256, builtAt }` — 페이지는 이 JSON을 fetch해 표시, 없으면 카드에 "준비 중") · `[APK 다운로드]` gold → `/downloads/politician-idle-v1.0.apk` (`download` 속성). 데스크톱에서는 옆에 QR(경량 `qrcode` 패키지를 이 페이지에서만 동적 import; 외부 QR API 사용 금지 — URL 유출 방지).
- **안드로이드 설치 4단계**(번호 원형 + 짧은 문장 + 스크린샷 자리 `public/guide/android-*.webp`):
  1. 버튼을 눌러 APK 받기 → 2. 다운로드 알림 탭 → 3. "출처를 알 수 없는 앱" 허용(Chrome/내 파일) → 4. Play 프로텍트 경고가 뜨면 `세부정보 → 무시하고 설치`(서명되지 않은 지인 배포 앱이라 정상).
- **PWA 설치:**
  - 안드로이드 Chrome: `usePwaInstall()`이 `beforeinstallprompt`를 잡으면 `[앱으로 설치]` 원탭 버튼 노출, 아니면 `⋮ → 홈 화면에 추가`.
  - 아이폰 Safari: `공유 버튼(□↑) → 홈 화면에 추가 → 추가` 3단계 그림. (iOS는 APK 불가, PWA가 유일한 설치 경로임을 명시.) Safari가 아닌 인앱 브라우저(카카오톡 등)면 "Safari로 열기" 안내 배너 — UA에 `KAKAOTALK` 포함 시.
  - PC: 그냥 `#/play` 링크 + Chrome 주소창 설치 아이콘 안내.
- **진행 이전 안내:** "APK와 웹은 저장 공간이 분리됩니다. 게임 ≡ 메뉴 › 세이브 코드로 옮기세요."
- **FAQ 3개:** 업데이트 방법(새 APK 덮어 설치, 진행 유지) · 데이터 삭제 시 진행 손실(세이브 코드 백업 권장) · 아이폰 APK 불가.

### 3.7 패치노트 (`#/patch`)

#### 3.7.1 데이터 스키마 `src/data/patchNotes.ts`
```ts
export type PatchTag = 'NEW' | 'IMPROVED' | 'BALANCE' | 'FIX';
export interface PatchNote {
  version: string; date: string; title: string; heroImage?: string;
  highlights: string[];
  sections: Array<{ tag: PatchTag; items: string[] }>;
}
export const PATCH_NOTES: PatchNote[] = [ /* 최신순 */ ];
```
- 목록: 버전 카드(날짜 · 제목 · 하이라이트 2줄). 상세: 상단 하이라이트 배너 + 태그별 섹션(`신규` patina, `개선` gold, `밸런스` epic 보라, `수정` ink). 앵커 링크 `#/patch/1.0.0`.
- 게임 내: 버전이 바뀐 첫 실행 시 `새 소식` 시트로 하이라이트 표시(`lastSeenPatch` localStorage 별도 키).

#### 3.7.2 v1.0.0 패치노트 본문 (그대로 사용)

**v1.0.0 — 「여의도 대개편」** (날짜: 배포일)

하이라이트
- 여론조사 잠재력: 주사위로 영웅마다 3줄 옵션을 돌려라. C부터 SSS까지, 잠금 리롤 지원.
- 당헌·당규: 강경파·방탄파·특활비파 — 계정 노선을 정하는 특성 트리.
- 월드보스 「거대 언론 카르텔 메카」: 60초 누적딜로 등급 도장을 받아라.
- 지역구 파견 & 여의도 회식: 벤치 정치인을 보내 재료를 모으고 회식 버프를 켜라.

신규
- 여론조사 잠재력 (해금: 스테이지 10) — 영웅 ★1/★3/★5에서 1~3줄 해금, 결집 게이지 150 천장.
- 당헌·당규 특성 트리 (해금: 스테이지 12) — 15개 노드, 당원 포인트는 스테이지·탑 첫 돌파로 획득. 기존 진행분 소급 지급.
- 지역구 파견 — 6개 지역, 최대 3슬롯, 진영 조건 보너스. 오프라인에도 진행.
- 여의도 회식 (해금: 스테이지 15) — 6가지 메뉴, 동시 2개 버프.
- 월드보스 (해금: 스테이지 20) — 하루 2회, 4단계 페이즈, 친구 랭킹에 최고 딜 표시.
- 일일 미션 6종 + 올클리어 보상, 7일 출석부, 업적 10종과 칭호.
- 세이브 코드 내보내기/불러오기 — APK와 웹 사이 진행 이전.
- 포털 사이트 — 다운로드, 패치노트, 캐릭터 위키.

개선
- 전투 화면 비율 조정 — 성장 화면이 스크롤 없이 한눈에.
- 스탯 강화 길게 누르기 연속 강화, x10/MAX 실제 총비용 표시.
- 전투력 변화 표시, 던전·탑·결투장 결과 화면 추가.
- 모든 버튼 터치 영역 확대, 글자 크기 최소 10px.
- 안드로이드 뒤로가기로 창 닫기.
- 노치/홈 인디케이터 영역 대응.
- 지지·풍자 전체 전환을 메뉴로 이동(실수로 영웅별 설정이 초기화되던 문제 방지).
- 새 UI 테마 「여의도 옻칠 금박」.

밸런스
- 신규 성장 요소는 전용 재화(주사위·당원 포인트·재료)를 사용. 특활비→주사위 교환은 하루 30개까지.

수정
- 일일 초기화가 오전 9시에 되던 문제 → 자정으로 수정.
- 소환 Lv.6 안내 문구의 신화 영웅 목록 누락 수정.
- 강화 버튼이 x10/x100 선택 시에도 1회 비용을 표시하던 문제 수정.
- 데스크톱에서 팝업이 게임 프레임 밖까지 덮던 문제 수정.
- 재화 획득 시마다 전투 데이터를 재전송하던 성능 문제 수정.

### 3.8 캐릭터 위키 (`#/wiki`)

#### 3.8.1 목록 화면
- 상단 **전역 폼 토글**(대형 세그먼트 2칸, 52px): `✨ 지지` / `🌶️ 풍자` — 모든 카드의 초상화·이름·칭호 즉시 전환(200ms 크로스페이드). 상태는 쿼리 `?form=` + localStorage `wiki_form`.
- 필터(칩, 다중 선택, 같은 그룹 내 OR · 그룹 간 AND):
  - 등급: `초월 · 신화 · 전설 · 에픽 · 레어 · 노말`
  - 진영: `보수 · 진보 · 제3지대 · 역사` (서브 진영 포함 매칭: `faction === f || subFaction === f`)
  - 역할: `탱커 · 근딜 · 원딜 · 서폿`
  - 검색: 이름/칭호 부분 일치(초성 검색은 v1.1).
  - 정렬: `등급순(기본) · 이름순 · 공격력순`.
- 결과 수 `18 / 22명` + `필터 초기화`.
- 그리드: 모바일 3열 / 태블릿 4열 / 데스크톱 6열. 카드 = `rarity-frame` 정사각 초상화 + 이름 + 칭호(1줄 말줄임) + 하단 배지(진영 색 점 + 역할 아이콘). 카드 우상단 작은 순환 아이콘 탭 = **이 카드만** 폼 뒤집기(3D flip 300ms, 앞=지지, 뒤=풍자).

#### 3.8.2 상세 (`#/wiki/:heroId`)
- 모바일 전체 페이지 / 데스크톱 2열(좌 초상화, 우 정보).
- 상단: 대형 초상화(최대 320px) + 그 아래 `✨ 지지 | 🌶️ 풍자` 세그먼트(라벨에 `dualForm.proLabel` / `antiLabel` 표시) — `?form=` 동기화.
- 이름(h1 display) · 폼별 칭호(`proTitle`/`antiTitle`) · 배지(등급/진영(+서브)/역할) · 획득: `소환 Lv.N부터 등장`(노말/레어/에픽=1, 전설=3, 신화=6, 초월=8).
- **기본 능력치 막대:** 공격 / 체력 / 방어 / 사거리 / 공격 속도 — 22명 중 최댓값 대비 % 막대(patina), 수치 병기.
- **궁극기 카드:** 폼별 궁극기 이름(`proUltName`/`antiUltName` → 없으면 `skill.name`), 쿨타임, 설명, 효과 태그(`effectType` → 한국어 매핑 표 `EFFECT_LABEL`), 배율 `×{damageMultiplier}`.
- **대사:** 폼별 `proLines`/`antiLines`(없으면 `battleLines`), 궁극기 대사, 소환 대사 — 말풍선 리스트.
- **관련 시너지:** `SYNERGIES` 중 이 영웅이 조건 기여 가능한 것(진영/역할/isPresident/isSejong 기반 정적 판정 함수 `heroContributesTo(syn, hero)`) 칩 목록 + 조건/효과.
- 하단: `이전 / 다음` 영웅 + `게임에서 만나기 →` (`#/play`).

#### 3.8.3 22인 로스터 (위키/QA 기준표, 데이터 원본은 `src/data/characters.ts`)

| # | id | 이름 | 등급 | 역할 | 진영(서브) | 궁극기(기본) | 쿨 |
|---|---|---|---|---|---|---|---|
| 1 | `sejong` | 세종대왕 | 초월 | 원딜 | 역사 | 훈민정음 창제 폭격 | 7.5 |
| 2 | `park_jh` | 박정희 | 신화 | 근딜 | 역사(보수) | 새마을 불도저 돌격 | 8.5 |
| 3 | `roh_mh` | 노무현 | 신화 | 원딜 | 역사(진보) | 야 기분 좋다! 사자후 | 8.0 |
| 4 | `lee_mb` | 이명박 | 신화 | 근딜 | 역사(보수) | 4대강 녹조 불도저 | 8.0 |
| 5 | `park_gh` | 박근혜 | 신화 | 원딜 | 역사(보수) | 유체이탈 우주 폭격 | 7.6 |
| 6 | `kim_dj` | 김대중 | 신화 | 서폿 | 역사(진보) | 햇볕 포용 광선 | 9.0 |
| 7 | `kim_ys` | 김영삼 | 신화 | 탱커 | 역사(보수) | 닭의 목을 비틀어도 | 8.5 |
| 8 | `yong_hi` | 용혜인 | 전설 | 서폿 | 진보(제3) | 기본소득 코인 폭격 & 비례 환승 | 7.4 |
| 9 | `bulletproof_leader` | 방탄 대표 | 전설 | 탱커 | 진보 | 무제한 불체포 방탄막 | 8.5 |
| 10 | `prosecutor_boss` | 검사 출신 당대표 | 전설 | 근딜 | 보수 | 전방위 압수수색 연타 | 7.5 |
| 11 | `hearing_sniper` | 청문회 호통왕 | 전설 | 원딜 | 진보 | 자료 제출 안 합니까?! | 7.2 |
| 12 | `filibuster_king` | 필리버스터 마라토너 | 전설 | 서폿 | 보수 | 무제한 필리버스터 | 9.0 |
| 13 | `hunger_striker` | 단식 투쟁 19일차 | 전설 | 탱커 | 진보 | 결사 단식 텐트 농성 | 8.8 |
| 14 | `big_tent_architect` | 빅텐트 설계자 | 에픽 | 서폿 | 제3지대 | 양당 심판 빅텐트 | 8.5 |
| 15 | `amnesia_witness` | 선택적 기억상실 증인 | 에픽 | 탱커 | 제3지대 | 기억이 나지 않습니다 | 8.2 |
| 16 | `shaved_head_warrior` | 삭발 결사대장 | 에픽 | 근딜 | 보수 | 눈물의 삭발 결의 | 9.0 |
| 17 | `satellite_cloner` | 위성정당 복제술사 | 에픽 | 원딜 | 진보 | 비례 위성정당 분신술 | 8.5 |
| 18 | `migratory_politician` | 4선 철새 정치인 | 레어 | 근딜 | 제3지대 | 당적 갈아타기 순보 | 6.5 |
| 19 | `youtube_pundit` | 강성 유튜브 논객 | 레어 | 원딜 | 보수 | 슈퍼챗 팩폭 폭격 | 7.0 |
| 20 | `chief_spokesperson` | 여의도 수석 대변인 | 레어 | 서폿 | 진보 | 강력 유감 논평 | 7.8 |
| 21 | `special_fund_clerk` | 특활비 보급관 | 노말 | 서폿 | 제3지대 | 영수증 없는 긴급 보급 | 7.5 |
| 22 | `rookie_mp` | 초선 의원 인턴 | 노말 | 근딜 | 진보 | 열정의 의사봉 3타 | 6.8 |

분포: 초월 1 · 신화 6 · 전설 6 · 에픽 4 · 레어 3 · 노말 2 = 22.

#### 3.8.4 `EFFECT_LABEL` (위키·영웅 상세 공용, `src/data/effectLabels.ts`)
`AOE_SILENCE: 광역 침묵`, `TEAM_ATK_ASPD_DEF_SHRED: 아군 공·공속↑ 적 방깎`, `AOE_STUN_CRIT_BUFF: 광역 기절·치명↑`, `TEAM_HEAL_SHIELD: 아군 회복·보호막`, `AOE_DISPEL_DEF_BUFF: 광역 해제·방어↑`, `SELF_DMG_REDUCE_TAUNT: 피해감소·도발`, `MULTI_TARGET_DEF_IGNORE: 다중 방어무시`, `PIERCE_LASER_BLEED: 관통 레이저·출혈`, `AOE_SLEEP_CDR: 광역 수면·쿨감`, `EVASION_MISSILES: 회피·유도탄`, `LOW_HP_TANK_HEAL: 저체력 탱커 회복`, `FACTION_DIVERSITY_BUFF: 진영 다양성 버프`, `CLEANSE_INVINCIBLE: 정화·무적`, `HP_COST_BERSERK: 체력 소모 광폭`, `SUMMON_CLONES: 분신 소환`, `BLINK_GUARANTEED_CRIT: 순간이동·확정 치명`, `AOE_DOT_BARRAGE: 광역 지속 피해`, `TEAM_ATK_HEAL: 아군 공격↑·회복`, `TEAM_HEAL_GOLD: 아군 회복·세비`, `TRIPLE_STUN: 3연속 기절`.

### 3.9 배포 메모 (apk-infra와 인터페이스)
- 빌드 산출 `dist/` 하나가 포털 + 게임 + `downloads/` 모두 포함. Vite `base: './'`(GitHub Pages 하위경로 + Capacitor 대응) — apk-infra가 확정.
- APK 빌드 시에도 같은 `dist` 사용 → 앱은 §3.1 규칙으로 `#/play` 직행. APK 안에 `downloads/*.apk`가 들어가지 않도록 Capacitor 복사 전 제외(용량 2배 방지).
- `public/downloads/latest.json`은 APK 빌드 스크립트가 생성.

---

## 4. 작업 분할 (워커별 파일 소유권 — 충돌 방지)

| WP | 소유 파일 | 선행 | 완료 기준 |
|---|---|---|---|
| **WP1 디자인 시스템** | `tailwind.config.js`, `src/index.css`, `src/styles/*`, `src/ui/*`(Overlay, BottomSheet, Button 래퍼, TitlePlate, icons/*), `src/hooks/useHoldRepeat.ts`, `index.html`, `public/fonts/*` | 없음 | 토큰/클래스 적용, body 클래스 제거, 폰트 로드, 데모 없이 빌드 통과 |
| **WP2 타입·시스템 코어** | `src/types/game.ts`, `src/data/{potentials,traits,expeditions,dishes,missions,effectLabels}.ts`, `src/systems/*`, `src/services/storageAdapter.ts`, `src/state/gameStore.tsx` | 없음(§2 스키마가 계약) | 모든 액션 동작, 마이그레이션, Q1~Q3/Q7, 순수함수 단위 확인 |
| **WP3 전투** | `src/game/EventBus.ts`, `src/game/scenes/BattleScene.ts`, `src/data/monsters.ts` | WP2 타입 | WORLD_BOSS 4페이즈, kills 계측, 특성 연동(보스딜/피감/부활/피버/타이머) |
| **WP4 셸·HUD** | `src/GameApp.tsx`, `src/App.tsx`(삭제 또는 re-export), `TopHud`, `BottomNav`, `BattleOverlays`, `SideRail`, `SkillDock`, `BuffChips`, `CpDeltaTicker`, `GuideQuestBar`, `ResultModal`, `AccessGate`, `SettingsModal`(메뉴 시트 항목 추가) | WP1, WP2 | §1.5.1~1.5.5, 1.5.8~1.5.10 |
| **WP5 탭 리디자인** | `tabs/UpgradeTab`, `tabs/HeroesTab`, `tabs/DeckTab`, `tabs/AdventureTab`(신규, DungeonTab 대체), `tabs/SummonTab`, `SummonModal`, `HeroAvatar`/`HeroPortrait` | WP1, WP2 | §1.5.6~1.5.7, 1.5.11~1.5.13 |
| **WP6 시스템 UI** | `src/components/systems/{PotentialPanel,TraitTree,ExpeditionPanel,DishSheet,MissionSheet,AttendanceSheet,WorldBossCard}.tsx` | WP1, WP2 | §2.1.6, 2.2.4, 2.3.5, 2.4.4, 2.5.4, 2.6.5 |
| **WP7 포털** | `src/main.tsx`, `src/Root.tsx`, `src/router.ts`, `src/portal/*`, `src/data/patchNotes.ts`, `public/manifest.json` | WP5의 `HeroPortrait`(없으면 WP7이 먼저 만들고 WP5가 사용) | §3 전체, 포털 번들에 phaser 미포함(빌드 청크 확인) |

**통합 순서:** WP1 ∥ WP2 → WP3 ∥ WP4 ∥ WP5 ∥ WP6 ∥ WP7 → 통합 QA.

## 5. QA 체크리스트

- [ ] 360×740 / 390×844 / 412×915에서 가로 스크롤 0, 강화 탭 세로 스크롤 0.
- [ ] 모든 인터랙티브 요소 히트영역 ≥ 44×44 (DevTools 측정).
- [ ] `font-size < 10px` 0건: `rg "text-\[(7|8|9)" src` 결과 없음.
- [ ] 이모지 UI 라벨 0건(위키 폼 토글·대사 제외): `rg "[🪙💎📈🏛️⚔️🔥🚚💸👑🎁]" src/components` 결과 없음.
- [ ] `fixed inset-0` 0건(포털 제외).
- [ ] 안드로이드 뒤로가기: 시트 열림 → 닫힘, 아무것도 없을 때만 종료 확인.
- [ ] PWA standalone에서 HUD가 노치 아래, 내비가 홈 인디케이터 위.
- [ ] 골드 획득 중 `SYNC_STATE_TO_PHASER` 발생 빈도 = 0 (덱/강화 변경 시에만).
- [ ] 로컬 자정에 일일 리셋(시스템 시계 변경 테스트).
- [ ] v0 세이브 로드 → 마이그레이션 후 당원 포인트 소급, 기존 영웅/덱 보존.
- [ ] 세이브 코드 내보내기 → 다른 브라우저 불러오기 → 동일 상태.
- [ ] 월드보스: 32~37초 피해 감소, 45초 이후 피해 증가가 누적딜 그래프에 반영. 재시도 횟수 차감/리셋.
- [ ] 파견 중 영웅 덱 편성 불가, 자동 편성에서 제외.
- [ ] 회식 버프 만료 1분 내 전투력 반영 해제.
- [ ] `npm run build` 후 portal 진입 시 `phaser-*.js` 미요청(네트워크 탭).
- [ ] `#/wiki/sejong?form=pro` 딥링크가 지지 폼으로 열림, 필터 조합 22명 전원 노출 가능.
- [ ] `#/play?code=…` 자동 입장 후 URL에서 code 제거.

## 6. 범위 밖 (v1.1+ 후보)
장비/세트, 길드, 펫, 던전 소탕(자동 반복), 초성 검색, 시즌제 월드보스 랭킹 보상, 클라우드 세이브(Supabase PIN), 푸시 알림(파견 완료).
