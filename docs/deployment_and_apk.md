# 《정치인 키우기: 여의도 무한대전》 24/7 무중단 무료 배포 & Android APK 빌드 가이드

> 이 문서는 Windows PC를 **완전히 꺼두어도(24/7)** 웹 포털 + 플레이어블 게임 + 실시간 랭킹/결투장(Supabase) + Android APK 다운로드가 **$0(완전 무료)**로 돌아가도록 구성한 인프라 & 빌드 파이프라인 레퍼런스입니다.

---

## 1. 로컬 환경 검증 결과

| 항목 | 상태 | 상세 |
|---|---|---|
| Git 저장소 (`politician-idle-rpg`) | 미초기화 | `.git` / 원격 저장소 없음 (`.gitignore` 준비 완료, 사용자 승인 후 `git init` 및 푸시) |
| GitHub CLI (`gh`) | 로그인됨 | 계정 `kaao7628-del` (`https`, scopes: `gist, read:org, repo, workflow`) |
| Node / npm | 정상 | `Node v24.14.0`, `npm 11.9.0` |
| JDK | 정상 | `C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot` (OpenJDK 17.0.21 LTS) |
| Android SDK | 정상 | `C:\Users\kaao7\AppData\Local\Android\Sdk` (`platforms`: 35/36/37, `build-tools`: 34.0.0/36.0.0/37.0.0, `cmdline-tools/latest`, `platform-tools`, 라이선스 승인 완료) |
| Capacitor Android | 구성 & 빌드 성공 | `@capacitor/core@^6.2.4`, `@capacitor/cli@^6.2.4`, `@capacitor/android@^6.2.4` (JDK 17 네이티브 호환, AGP 8.7.3 + Gradle 8.11.1 + compileSdk/targetSdk 35) |
| 실제 APK 산출물 | 서명·패키징 검증 완료 | `public/downloads/politician-idle-v1.0.apk` (~10.35 MB, `com.yeouido.politicianidle`, `apksigner` v1+v2 서명 검증 통과) |

---

## 2. PC 종료 상태 24/7 $0 무중단 호스팅 아키텍처

게임 본체 + 포털 사이트 + APK 다운로드는 **100% 정적 SPA(`dist/`)**이며, 백엔드(지인 5인 실시간 랭킹 & 10v10 비동기 PvP 결투장)는 **Supabase Free Tier**로 동작합니다. 즉, **로컬 PC가 꺼져 있어도 365일 24시간 무료로 서비스됩니다.**

### 프론트엔드 + APK 다운로드 호스팅 비교

| 플랫폼 | 비용 | 프라이빗 GitHub 연동 | 루트 경로(`/`) 호환 | 대역폭 | 권장 여부 |
|---|---|---|---|---|---|
| **Cloudflare Pages** | **$0** | **가능 (무료)** | **완벽 (`*.pages.dev`)** | **무제한** | **★ 1순위 최우선 추천** |
| **Vercel Hobby** | **$0** | **가능 (개인 계정 무료)** | **완벽 (`*.vercel.app`)** | 100GB/월 | **2순위 추천** |
| **GitHub Pages** | $0 | 무료 플랜은 Public 저장소 필요 | ⚠️ 서브경로(`/repo/`) 주의* | 100GB/월 | 커스텀 도메인 또는 루트 레포(`kaao7628-del.github.io`)일 때만 권장 |

> \* **중요 기술 메모**: `src/` 내 스프라이트 및 정적 에셋이 `/assets/heroes/*.png`, `/downloads/politician-idle-v1.0.apk` 같은 **루트 절대경로(`/`)**를 사용합니다.
> - **Cloudflare Pages**(`https://politician-idle-rpg.pages.dev`)와 **Vercel**(`https://politician-idle-rpg.vercel.app`)은 루트(`/`)에서 서빙하므로 코드 수정 없이 100% 즉시 정상 동작하며, **GitHub 저장소를 Private으로 유지**할 수 있어 지인 전용 게임에 최적입니다.
> - **GitHub Pages**의 일반 프로젝트 URL(`https://kaao7628-del.github.io/politician-idle-rpg/`)은 서브경로(`/politician-idle-rpg/`)에서 서빙되므로 루트 경로 에셋이 깨집니다. GitHub Pages를 쓸 경우 커스텀 도메인을 연결하거나 `kaao7628-del.github.io` 루트 저장소에 배포해야 합니다.

### 준비된 배포 설정 파일 (1-Step Ready)

- [`public/_redirects`](../public/_redirects): Cloudflare Pages SPA 라우팅 폴백 (`/* /index.html 200`, 정적 파일/APK 우선 서빙)
- [`public/_headers`](../public/_headers): 검색엔진 차단(`X-Robots-Tag: noindex, nofollow`), `.apk` 올바른 MIME(`application/vnd.android.package-archive`) + 다운로드 헤더, `/assets/*` 장기 캐시
- [`vercel.json`](../vercel.json): Vercel SPA Rewrite + `noindex` + `.apk` 다운로드 헤더
- [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml): GitHub Pages 자동 빌드·배포 워크플로우 (`VITE_SUPABASE_*` 시크릿 주입 + `404.html` SPA 폴백)
- [`.github/workflows/supabase-keepalive.yml`](../.github/workflows/supabase-keepalive.yml): 4일마다 Supabase REST API를 가볍게 핑하여 **Supabase Free Tier 7일 미사용 자동 일시정지(Auto-Pause)를 영구 방지**
- [`.gitignore`](../.gitignore): `node_modules`, `dist`, `.env`, Android/Gradle 캐시 제외 (`public/downloads/*.apk`는 정적 호스팅 서빙을 위해 추적 가능)

### 배포 실행 방법 (사용자 승인 후 1단계 실행)

#### 방법 A: Cloudflare Pages (가장 추천, PC 꺼도 24/7 + 무제한 대역폭 + Private 저장소)
1. Git 초기화 및 Private GitHub 저장소 푸시 (사용자 승인 후 실행):
   ```powershell
   cd d:\박기범\politician-idle-rpg
   git init -b main
   git add .
   git commit -m "v1.0: Politician Idle RPG + Portal + Android APK"
   gh repo create politician-idle-rpg --private --source=. --push
   ```
2. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → `kaao7628-del/politician-idle-rpg` 선택
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables** (선택, 실시간 5인 랭킹 활성화 시):
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_ACCESS_CODE` (기본값 `yeouido777`)
3. *(GitHub 없이 초고속 CLI 직접 배포도 가능)*:
   ```powershell
   npx wrangler pages deploy dist --project-name=politician-idle-rpg
   ```

#### 방법 B: Vercel Hobby (1명령 배포)
```powershell
cd d:\박기범\politician-idle-rpg
npx vercel --prod
```

#### 백엔드: Supabase Free Tier 24/7 연결 (선택 사항)
- Supabase 미연결 시에도 `localStorage` + 내장 지인 라이벌 AI 4명 모드로 100% 플레이 가능.
- 실시간 5인 랭킹 & 10v10 비동기 PvP를 켜려면:
  1. [Supabase](https://supabase.com/)에서 무료 프로젝트 생성 (`Seoul` 리전 권장)
  2. **SQL Editor**에 [`supabase/schema.sql`](../supabase/schema.sql) 전체를 붙여넣고 **Run**
  3. **Project Settings → API**에서 `Project URL`과 `anon public key`를 복사해 Cloudflare Pages/Vercel 환경변수 (및 GitHub Secrets)에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`로 등록
  4. GitHub Secrets 등록 시 `.github/workflows/supabase-keepalive.yml`이 4일마다 자동 핑해 무료 티어 슬립 방지!

---

## 3. Android APK 빌드 파이프라인 (Capacitor 6 + Gradle 8.11.1 + JDK 17)

### 적용된 Android 설정
- **패키지 ID**: `com.yeouido.politicianidle`
- **앱 이름**: `정치인 키우기`
- **버전**: `versionCode 1`, `versionName "1.0.0"`
- **SDK**: `minSdk 22` (Android 5.1+), `compileSdk 35`, `targetSdk 35`
- **화면 방향**: 세로 고정 (`android:screenOrientation="portrait"` in `AndroidManifest.xml`)
- **아이콘 & 스플래시**: `public/icon.svg` 기반 커스텀 런처 아이콘(`mipmap-*`) 및 다크 스플래시(`#0B0E17`, `scripts/generate-android-icons.mjs`)
- **한글 경로 지원**: `android/gradle.properties`에 `android.overridePathCheck=true` 적용 (`D:\박기범\...` 경로에서 Gradle 정상 빌드)
- **APK 재귀 번들링 방지**: `android/app/build.gradle` `ignoreAssetsPattern`에 `!*.apk:!downloads` 추가 + `scripts/build-apk.ps1`에서 `assets/public/downloads` 자동 제거 → 여러 번 재빌드해도 APK 크기가 2배로 불어나지 않음!

### v1.0 코드 변경 완료 후 APK 재빌드 & 배포 복사 명령 (1줄 실행)

```powershell
cd d:\박기범\politician-idle-rpg
npm run build:apk
```

위 1줄 명령은 [`scripts/build-apk.ps1`](../scripts/build-apk.ps1)을 실행하여 다음 4단계를 자동으로 수행합니다:
1. `npm run build` (`tsc && vite build`)
2. `npx cap sync android` + `android/app/src/main/assets/public/downloads` 제거 (재귀 번들 방지)
3. `ANDROID_HOME` & `JAVA_HOME` 명시 설정 후 `android\gradlew.bat assembleDebug --no-daemon` 실행
4. 생성된 `android\app\build\outputs\apk\debug\app-debug.apk`를:
   - `public\downloads\politician-idle-v1.0.apk`
   - `dist\downloads\politician-idle-v1.0.apk`
   두 위치에 자동 복사하고, 포털 다운로드 페이지용 메타데이터(`public\downloads\latest.json`, `dist\downloads\latest.json`: `version`, `file`, `sizeBytes`, `sha256`, `builtAt`)를 함께 기록합니다.

#### 수동 단계별 실행 명령 (참고용)
```powershell
$env:ANDROID_HOME = "C:\Users\kaao7\AppData\Local\Android\Sdk"
$env:JAVA_HOME    = "C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot"
$env:PATH         = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

cd d:\박기범\politician-idle-rpg
npm run build
npx cap sync android
Remove-Item -Recurse -Force android\app\src\main\assets\public\downloads -ErrorAction SilentlyContinue
cd android
.\gradlew.bat assembleDebug --no-daemon
cd ..
New-Item -ItemType Directory -Force -Path public\downloads | Out-Null
Copy-Item -Force android\app\build\outputs\apk\debug\app-debug.apk public\downloads\politician-idle-v1.0.apk
```

> **아이콘/스플래시 변경 시**: `public/icon.svg` 수정 후 `npm run android:icons` 실행 뒤 `npm run build:apk` 실행.
