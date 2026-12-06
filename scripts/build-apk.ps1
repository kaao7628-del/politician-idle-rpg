<#
.SYNOPSIS
  Builds the web bundle, syncs Capacitor Android, compiles a real debug APK,
  and copies it to public/downloads/politician-idle-v1.0.apk (and dist/downloads/).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1
  powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1 -Version "1.0" -SkipWebBuild
#>
param(
  [string]$Version = "1.0",
  [switch]$SkipWebBuild
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AndroidDir = Join-Path $ProjectRoot "android"
$SdkPath = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "C:\Users\kaao7\AppData\Local\Android\Sdk" }
$JdkPath = if ($env:JAVA_HOME) { $env:JAVA_HOME } else { "C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot" }

if (-not (Test-Path $SdkPath)) {
  throw "Android SDK not found at: $SdkPath"
}
if (-not (Test-Path (Join-Path $JdkPath "bin\java.exe"))) {
  throw "JDK 17 not found at: $JdkPath"
}

$env:ANDROID_HOME = $SdkPath
$env:ANDROID_SDK_ROOT = $SdkPath
$env:JAVA_HOME = $JdkPath
$env:PATH = "$JdkPath\bin;$SdkPath\platform-tools;$env:PATH"

Push-Location $ProjectRoot
try {
  if (-not $SkipWebBuild) {
    Write-Host "[1/4] Building web assets (npm run build)..." -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed (exit $LASTEXITCODE)" }
  } else {
    Write-Host "[1/4] Skipping web build (-SkipWebBuild)." -ForegroundColor Yellow
  }

  Write-Host "[2/4] Syncing Capacitor Android project (npx cap sync android)..." -ForegroundColor Cyan
  npx cap sync android
  if ($LASTEXITCODE -ne 0) { throw "npx cap sync android failed (exit $LASTEXITCODE)" }

  # Prevent recursive APK-inside-APK bundling if an older APK already sits in public/downloads/
  $BundledDownloads = Join-Path $AndroidDir "app\src\main\assets\public\downloads"
  if (Test-Path $BundledDownloads) {
    Write-Host "      Stripping assets/public/downloads to prevent recursive APK bloat..." -ForegroundColor DarkGray
    Remove-Item -Recurse -Force $BundledDownloads
  }

  Write-Host "[3/4] Compiling Android Debug APK (./gradlew.bat assembleDebug)..." -ForegroundColor Cyan
  Push-Location $AndroidDir
  try {
    .\gradlew.bat assembleDebug --no-daemon
    if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed (exit $LASTEXITCODE)" }
  } finally {
    Pop-Location
  }

  $BuiltApk = Join-Path $AndroidDir "app\build\outputs\apk\debug\app-debug.apk"
  if (-not (Test-Path $BuiltApk)) {
    throw "Expected APK not found at: $BuiltApk"
  }

  $TargetName = "politician-idle-v$Version.apk"
  $PublicDownloadsDir = Join-Path $ProjectRoot "public\downloads"
  New-Item -ItemType Directory -Force -Path $PublicDownloadsDir | Out-Null
  $PublicApk = Join-Path $PublicDownloadsDir $TargetName
  Copy-Item -Force $BuiltApk $PublicApk

  # Also mirror into dist/downloads/ so immediate `dist` deploys serve the fresh APK
  $DistDir = Join-Path $ProjectRoot "dist"
  if (Test-Path $DistDir) {
    $DistDownloadsDir = Join-Path $DistDir "downloads"
    New-Item -ItemType Directory -Force -Path $DistDownloadsDir | Out-Null
    Copy-Item -Force $BuiltApk (Join-Path $DistDownloadsDir $TargetName)
  }

  $FileInfo = Get-Item $PublicApk
  $SizeBytes = [int64]$FileInfo.Length
  $SizeMB = [Math]::Round($SizeBytes / 1MB, 2)
  $Sha256 = (Get-FileHash -Algorithm SHA256 $PublicApk).Hash.ToLowerInvariant()
  $BuiltAt = $FileInfo.LastWriteTimeUtc.ToString("yyyy-MM-ddTHH:mm:ssZ")

  # Read display APP_VERSION & APP_BUILD_NUMBER from src/version.ts (monotonic buildNumber for AutoUpdate!)
  $VersionTsPath = Join-Path $ProjectRoot "src\version.ts"
  $DisplayVer = $Version
  $BuildNumber = 15
  if (Test-Path $VersionTsPath) {
    $VerSrc = Get-Content -Raw $VersionTsPath
    if ($VerSrc -match "APP_VERSION\s*=\s*'([^']+)'") { $DisplayVer = $Matches[1] }
    if ($VerSrc -match "APP_BUILD_NUMBER\s*=\s*(\d+)") { $BuildNumber = [int]$Matches[1] }
  }

  $MetadataJson = ([ordered]@{
    version     = $DisplayVer
    buildNumber = $BuildNumber
    file        = "/downloads/$TargetName"
    sizeBytes   = $SizeBytes
    sha256      = $Sha256
    builtAt     = $BuiltAt
  } | ConvertTo-Json -Depth 2) + "`n"

  $Utf8NoBom = [System.Text.UTF8Encoding]::new($false)
  $PublicLatestJson = Join-Path $PublicDownloadsDir "latest.json"
  [System.IO.File]::WriteAllText($PublicLatestJson, $MetadataJson, $Utf8NoBom)

  if (Test-Path $DistDir) {
    $DistDownloadsDir = Join-Path $DistDir "downloads"
    New-Item -ItemType Directory -Force -Path $DistDownloadsDir | Out-Null
    $DistLatestJson = Join-Path $DistDownloadsDir "latest.json"
    [System.IO.File]::WriteAllText($DistLatestJson, $MetadataJson, $Utf8NoBom)
  }

  Write-Host ""
  Write-Host "[4/4] APK build succeeded!" -ForegroundColor Green
  Write-Host "  Source   : $BuiltApk"
  Write-Host "  Output   : $PublicApk"
  Write-Host "  Metadata : $PublicLatestJson"
  Write-Host "  Version  : $DisplayVer (build $BuildNumber)"
  Write-Host "  Size     : $SizeMB MB ($SizeBytes bytes)"
  Write-Host "  SHA256   : $Sha256"
  Write-Host "  BuiltAt  : $BuiltAt"
} finally {
  Pop-Location
}
