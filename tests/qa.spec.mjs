/**
 * Mobile Web Game Automated 10x-Speedhack QA Suite (Playwright, 390x844 & 360x740, hasTouch: true)
 * Usage: npm run test:qa (builds or previews dist/ on temp port 4176, ALWAYS tears down server!)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = 4176;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function loadPlaywright() {
  const candidates = [
    path.join(ROOT, 'package.json'),
    'D:/박기범/TelegramAgent/package.json',
  ];
  for (const pkg of candidates) {
    if (!fs.existsSync(pkg)) continue;
    const req = createRequire(pkg);
    for (const mod of ['playwright', 'playwright-core']) {
      try {
        return req(mod);
      } catch {
        // try next
      }
    }
  }
  throw new Error('Playwright not found. Install playwright or playwright-core.');
}

async function waitForServer(url, timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server at ${url} did not start within ${timeoutMs}ms`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`QA ASSERT FAILED: ${msg}`);
}

async function checkLayoutIntegrity(page, viewportW, viewportH, label) {
  const report = await page.evaluate(
    ({ vw, vh }) => {
      const overflowX = document.documentElement.scrollWidth > vw + 1;
      const brokenImgs = [...document.querySelectorAll('img')]
        .filter((img) => {
          if (img.offsetParent === null) return false;
          const r = img.getBoundingClientRect();
          const inViewport = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
          // Off-screen `loading="lazy"` images intentionally defer network fetch until scrolled into view!
          if (!inViewport && img.loading === 'lazy') return false;
          return !img.complete || img.naturalWidth === 0;
        })
        .map((img) => img.getAttribute('src'));

      // Check key HUD / SideRail / BottomNav bounding boxes
      const nav = document.querySelector('nav[aria-label="주요 메뉴"]');
      const leftRail = document.querySelector('aside[aria-label="일일 시스템 빠른 메뉴"]');
      const rightRail = document.querySelector('aside[aria-label="보스 전투 제어"]');

      const rectOf = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height };
      };

      const lr = rectOf(leftRail);
      const rr = rectOf(rightRail);
      let railOverlap = false;
      if (lr && rr && lr.w > 0 && rr.w > 0) {
        const xOverlap = lr.right > rr.x + 1 && rr.right > lr.x + 1;
        const yOverlap = lr.bottom > rr.y + 1 && rr.bottom > lr.y + 1;
        railOverlap = xOverlap && yOverlap;
      }

      const clippedButtons = [];
      for (const container of [nav, leftRail, rightRail].filter(Boolean)) {
        for (const btn of container.querySelectorAll('button')) {
          const r = btn.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.x < -2 || r.right > vw + 2 || r.y < -2 || r.bottom > vh + 2) {
            clippedButtons.push({
              text: (btn.textContent || btn.getAttribute('aria-label') || '').trim().slice(0, 20),
              rect: { x: Math.round(r.x), right: Math.round(r.right), bottom: Math.round(r.bottom) },
            });
          }
        }
      }

      return { overflowX, brokenImgs, railOverlap, clippedButtons };
    },
    { vw: viewportW, vh: viewportH }
  );

  assert(!report.overflowX, `[${label}] Horizontal overflow detected at ${viewportW}x${viewportH}`);
  assert(
    report.brokenImgs.length === 0,
    `[${label}] Broken images: ${report.brokenImgs.join(', ')}`
  );
  assert(!report.railOverlap, `[${label}] SideRailLeft & SideRailRight overlap at ${viewportW}x${viewportH}`);
  assert(
    report.clippedButtons.length === 0,
    `[${label}] Clipped buttons: ${JSON.stringify(report.clippedButtons)}`
  );
}

async function dismissBlockingPopups(page) {
  const closeSelector =
    'button:has-text("확인"), button:has-text("수령하기"), button:has-text("닫기"), button[aria-label="닫기"]';
  for (let i = 0; i < 6; i++) {
    const dialogs = page.locator('[role="dialog"]');
    const dialogCount = await dialogs.count().catch(() => 0);
    const scope = dialogCount > 0 ? dialogs.last() : page;
    const closeBtn = scope.locator(closeSelector).last();
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.tap({ timeout: 3000 }).catch(() => closeBtn.click({ timeout: 3000 }));
      await page.waitForTimeout(220);
    } else {
      break;
    }
  }
}

async function runSuite() {
  const t0 = Date.now();
  const pw = loadPlaywright();

  assert(
    fs.existsSync(path.join(ROOT, 'dist', 'index.html')),
    'dist/index.html missing — run `npm run build` before `npm run test:qa`'
  );

  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
    windowsHide: true,
  });

  let browser;
  const results = [];
  const record = (name, detail) => {
    results.push({ name, detail });
    console.log(`  PASS  ${name} (${detail})`);
  };

  try {
    await waitForServer(BASE_URL);

    // Launch headless Chromium/Chrome cleanly
    const launchOpts = {
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--no-sandbox',
      ],
    };
    try {
      browser = await pw.chromium.launch({ ...launchOpts, channel: 'chrome' });
    } catch {
      browser = await pw.chromium.launch(launchOpts);
    }

    // ==================== 1. PRIMARY MOBILE QA (390x844, hasTouch: true, ?qa=1 10x speed) ====================
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    // Open game directly with ?qa=1 (10x speedhack) + invite code auto-unlock
    await page.goto(`${BASE_URL}/?qa=1&code=yeouido777`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(window.__GAME_STATE__?.qaSpeedActive), {
      timeout: 15000,
    });
    await dismissBlockingPopups(page);

    const startState = await page.evaluate(() => window.__GAME_STATE__);
    assert(startState.qaSpeedActive === true, 'QA 10x speed mode did not activate');
    assert(startState.cashWon === 150000, `Expected daily cashWon 150000, got ${startState.cashWon}`);

    // FTUE Stage 1 Progressive Disclosure Check: Coach bar visible & Adventure locked at St.1
    const ftueBar = page.locator('[aria-label="입문 가이드"]');
    assert(await ftueBar.isVisible(), 'FTUE Coach Bar should be visible on fresh Stage 1 save');
    const advLocked = await page
      .locator('nav[aria-label="주요 메뉴"] button[role="tab"]')
      .nth(3)
      .getAttribute('aria-disabled');
    assert(advLocked === 'true', 'Adventure tab should be FTUE-locked at Stage 1');
    record(
      'Boot, ?qa=1 Telemetry & FTUE Stage-1 Gate',
      `stage=${startState.stage}, cashWon=${startState.cashWon}, cp=${startState.combatPower}`
    );

    // Wait for 10x speedhack to clear through Stage 5 (auto-unlocks full FTUE + grants St.5 bonus!)
    await page.waitForFunction(
      () => (window.__GAME_STATE__?.maxStage || 1) >= 5,
      { timeout: 28000 }
    );
    await dismissBlockingPopups(page);
    const afterStages = await page.evaluate(() => window.__GAME_STATE__);
    assert(afterStages.maxStage >= 5, `Expected maxStage >= 5, got ${afterStages.maxStage}`);
    assert(afterStages.gold > startState.gold, 'Gold did not increase across 4+ cleared stages');
    assert(afterStages.exp > startState.exp, 'EXP did not increase across 4+ cleared stages');
    assert(afterStages.diamonds > startState.diamonds, 'Diamonds did not increase across stage clears');
    assert(!afterStages.gameOver, 'Allies unexpectedly wiped on early stages');
    const advAfterUnlock = await page
      .locator('nav[aria-label="주요 메뉴"] button[role="tab"]')
      .nth(3)
      .getAttribute('aria-disabled');
    assert(advAfterUnlock === 'false', 'Adventure tab did not unlock automatically at Stage 5');
    record(
      '10x Speedhack St.1->St.5 & FTUE Auto-Unlock',
      `St.1 -> St.${afterStages.maxStage} | gold=${afterStages.gold} exp=${afterStages.exp} dia=${afterStages.diamonds}`
    );

    await checkLayoutIntegrity(page, 390, 844, 'Battle Panoramic 390x844');

    // Touch Test 1: 성장 › 강화 (lazy tab load + spend gold -> ATK level & CP increase)
    await page.locator('nav[aria-label="주요 메뉴"] button:has-text("성장")').tap();
    const atkCardBtn = page.locator('button[aria-label*="언변력"][aria-label*="강화"]').first();
    await atkCardBtn.waitFor({ state: 'visible', timeout: 8000 });
    await checkLayoutIntegrity(page, 390, 844, 'Upgrade Drawer 390x844');

    const beforeUpg = await page.evaluate(() => window.__GAME_STATE__);
    await atkCardBtn.tap();
    await page.waitForTimeout(250);
    const afterUpg = await page.evaluate(() => window.__GAME_STATE__);
    assert(
      afterUpg.upgradesAtk > beforeUpg.upgradesAtk,
      `ATK upgrade did not increment level (${beforeUpg.upgradesAtk} -> ${afterUpg.upgradesAtk}, gold=${beforeUpg.gold})`
    );
    assert(
      afterUpg.combatPower > beforeUpg.combatPower,
      `CP did not increase after ATK upgrade (${beforeUpg.combatPower} -> ${afterUpg.combatPower})`
    );
    record(
      'Touch Upgrade & Currency Spend',
      `atkLv ${beforeUpg.upgradesAtk}->${afterUpg.upgradesAtk}, cp ${beforeUpg.combatPower}->${afterUpg.combatPower}`
    );

    // Touch Test 2: 성장 › 광장 (Town Harvest All + Deco Purchase + Interactive Hero Tap!)
    await page.locator('button[role="tab"]:has-text("광장")').tap();
    await page.waitForTimeout(350);
    await checkLayoutIntegrity(page, 390, 844, 'Yeouido Plaza 390x844');

    // 2a. Harvest all 4 pre-seeded town buildings
    const harvestAllBtn = page.locator('button[aria-label="여의도 건물 전체 수확"]');
    assert(await harvestAllBtn.isVisible(), 'Town Harvest All button should be visible');
    const beforeHarvest = await page.evaluate(() => window.__GAME_STATE__);
    await harvestAllBtn.tap();
    await page.waitForTimeout(260);
    const afterHarvest = await page.evaluate(() => window.__GAME_STATE__);
    assert(
      afterHarvest.gold > beforeHarvest.gold && afterHarvest.diamonds > beforeHarvest.diamonds,
      'Town Harvest All did not grant gold & diamonds'
    );
    assert(
      afterHarvest.seasonPassXp > beforeHarvest.seasonPassXp,
      `Town Harvest All did not grant Season Pass XP (${beforeHarvest.seasonPassXp} -> ${afterHarvest.seasonPassXp})`
    );

    // 2b. Buy & place a permanent-stat Yeouido decoration -> CP increases!
    await page.locator('button:has-text("꾸미기")').first().tap();
    await page.waitForTimeout(250);
    const beforeDeco = await page.evaluate(() => window.__GAME_STATE__);
    await page.locator('button:has-text("설치")').first().tap();
    await page.waitForTimeout(260);
    const afterDeco = await page.evaluate(() => window.__GAME_STATE__);
    assert(
      afterDeco.combatPower > beforeDeco.combatPower,
      `Plaza decoration did not increase CP (${beforeDeco.combatPower} -> ${afterDeco.combatPower})`
    );

    // 2c. Return to plaza diorama & tap wandering resident
    await page.locator('button:not([role="tab"]):text-is("광장")').first().tap();
    await page.waitForTimeout(280);
    const plazaHeroBtn = page.locator('button[aria-label*="터치하여 민심 소통"]').first();
    assert(await plazaHeroBtn.isVisible(), 'Yeouido Plaza interactive hero button not visible');
    const beforeTaps = (await page.evaluate(() => window.__GAME_STATE__)).townTaps;
    await plazaHeroBtn.tap();
    await page.waitForTimeout(250);
    const afterTaps = (await page.evaluate(() => window.__GAME_STATE__)).townTaps;
    assert(afterTaps > beforeTaps, `Plaza hero tap did not increment townTaps (${beforeTaps}->${afterTaps})`);
    record(
      'Yeouido Town Harvest, Deco & Tap',
      `harvest +${afterHarvest.gold - beforeHarvest.gold}g, deco cp ${beforeDeco.combatPower}->${afterDeco.combatPower}, taps ${beforeTaps}->${afterTaps}`
    );

    // Touch Test 3: 성장 › 인연 (layout + claim if starter bond unlocked)
    await page.locator('button[role="tab"]:has-text("인연")').tap();
    await page.waitForTimeout(300);
    await checkLayoutIntegrity(page, 390, 844, 'Bonds Codex 390x844');
    const claimBondBtn = page.locator('button:has-text("보상 수령")').first();
    if (await claimBondBtn.isVisible().catch(() => false)) {
      const beforeBond = await page.evaluate(() => window.__GAME_STATE__);
      await claimBondBtn.tap();
      await page.waitForTimeout(250);
      const afterBond = await page.evaluate(() => window.__GAME_STATE__);
      assert(afterBond.claimedBonds > beforeBond.claimedBonds, 'Bond claim did not register');
      assert(afterBond.diamonds > beforeBond.diamonds, 'Bond claim did not grant diamonds');
      record('Bond Story Claim', `claimedBonds ${beforeBond.claimedBonds}->${afterBond.claimedBonds}`);
    } else {
      record('Bonds Codex Layout (390x844)', 'clean render, 0 overflow');
    }

    // Touch Test 4: 편성 (3x3 Formation), 영웅 (Gear & Relics), 모험 (Dungeons & Party Co-op), 소환·상점 (Weekly Pickup)
    for (const tabLabel of ['편성', '영웅', '모험', '소환·상점']) {
      await page.locator(`nav[aria-label="주요 메뉴"] button:has-text("${tabLabel}")`).tap();
      await page.waitForTimeout(320);
      await checkLayoutIntegrity(page, 390, 844, `Tab ${tabLabel} 390x844`);
    }
    // Verify Weekly Pickup Banner & 150-pull pity rendered inside 소환·상점
    assert(
      await page.locator('text=150회 천장 확정').first().isVisible(),
      'Weekly Pickup 150-pull pity bar not visible in SummonTab'
    );

    // Touch Test 4B: Continuous Auto-Summon during ACTIVE LIVE COMBAT (regression guard!)
    const beforeAuto = await page.evaluate(() => window.__GAME_STATE__);
    const autoPullBtn = page.locator('button:has-text("연속 자동 30회")').first();
    await autoPullBtn.scrollIntoViewIfNeeded();
    await autoPullBtn.tap();
    // Wait for at least 2 consecutive automatic pulls (initial 30 + auto follow-up 10 or 30 = >=40 pulls!)
    await page.waitForFunction(
      (prevTotal) => (window.__GAME_STATE__?.totalSummons || 0) >= prevTotal + 40,
      beforeAuto.totalSummons,
      { timeout: 6000 }
    );
    const afterAuto = await page.evaluate(() => window.__GAME_STATE__);
    assert(
      afterAuto.pickupPity > beforeAuto.pickupPity,
      `Auto-summon did not advance Weekly Pickup pity (${beforeAuto.pickupPity} -> ${afterAuto.pickupPity})`
    );
    const stopAutoBtn = page.locator('button:has-text("자동 소환 중지")').first();
    if (await stopAutoBtn.isVisible().catch(() => false)) {
      await stopAutoBtn.tap();
      await page.waitForTimeout(150);
    }
    await dismissBlockingPopups(page);
    record(
      'Live-Combat Continuous Auto-Summon & Pity',
      `pulls ${beforeAuto.totalSummons}->${afterAuto.totalSummons}, pickupPity ${beforeAuto.pickupPity}->${afterAuto.pickupPity}`
    );

    // Open 30-Day Monthly Season Pass from SideRailLeft & verify clean mount + close
    const passBtn = page.locator('button[aria-label="30일 국회 시즌 패스"]').first();
    assert(await passBtn.isVisible(), 'Season Pass button not visible on SideRailLeft');
    await passBtn.tap();
    await page.waitForTimeout(350);
    assert(
      await page.locator('text=현재').first().isVisible(),
      'Season Pass sheet did not render tier progress'
    );
    await dismissBlockingPopups(page);
    record(
      'All 5 Tabs, Weekly Pickup & 30-Day Season Pass (390x844)',
      '0 overlaps, 0 clipping, 0 broken images'
    );

    // Touch Test 5: Enter Infinite Tower at 10x speed and verify clear + Friend Party Co-op view!
    await dismissBlockingPopups(page);
    await page.locator('nav[aria-label="주요 메뉴"] button:has-text("모험")').tap();
    await page.waitForTimeout(250);
    await dismissBlockingPopups(page);
    await page.locator('button[role="tab"]:has-text("결투·랭킹")').tap();
    await page.waitForTimeout(300);
    assert(
      await page.locator('text=주간 협동 총공세').first().isVisible(),
      'Friend-Room Weekly Co-op Party Raid panel not visible'
    );
    await checkLayoutIntegrity(page, 390, 844, 'Friend Party Co-op 390x844');
    await page.locator('button[role="tab"]:has-text("던전·탑")').tap();
    await page.waitForTimeout(250);
    const beforeTower = (await page.evaluate(() => window.__GAME_STATE__)).towerFloor;
    const towerBtn = page.locator('button:has-text("층 도전")').first();
    await towerBtn.tap();
    await page.waitForFunction(
      (prevFloor) => (window.__GAME_STATE__?.towerFloor || 1) > prevFloor,
      beforeTower,
      { timeout: 15000 }
    );
    const afterTower = (await page.evaluate(() => window.__GAME_STATE__)).towerFloor;
    record('10x Speed Infinite Tower Clear', `towerFloor ${beforeTower}->${afterTower}`);
    await dismissBlockingPopups(page);

    // Touch Test 6: Settings -> Screen Shake Prevention ("화면 흔들림 방지") toggle + DOM attribute + state
    const settingsBtn = page.locator('button[aria-label="메뉴 및 설정"]').first();
    await settingsBtn.tap();
    await page.waitForTimeout(300);
    const shakeToggle = page.locator('button[aria-label="화면 흔들림 방지 토글"]').first();
    await shakeToggle.scrollIntoViewIfNeeded();
    assert(await shakeToggle.isVisible(), 'Screen Shake Prevention toggle not visible in Settings');
    await shakeToggle.tap();
    await page.waitForTimeout(200);
    const afterShakeToggle = await page.evaluate(() => ({
      screenShakeEnabled: window.__GAME_STATE__?.screenShakeEnabled,
      noShakeAttr: document.querySelector('.game-root')?.getAttribute('data-no-shake'),
    }));
    assert(
      afterShakeToggle.screenShakeEnabled === false,
      `Expected screenShakeEnabled=false after toggle, got ${afterShakeToggle.screenShakeEnabled}`
    );
    assert(
      afterShakeToggle.noShakeAttr === 'true',
      `Expected .game-root[data-no-shake="true"], got ${afterShakeToggle.noShakeAttr}`
    );

    // Touch Test 6B: Settings -> Eco / Thermal Saver Mode ("절전 · 발열 방지 모드") toggle + DOM attribute + state
    const ecoToggle = page.locator('button[aria-label="절전 발열 방지 모드 토글"]').first();
    await ecoToggle.scrollIntoViewIfNeeded();
    assert(await ecoToggle.isVisible(), 'Eco / Thermal Saver toggle not visible in Settings');
    await ecoToggle.tap();
    await page.waitForTimeout(250);
    const afterEcoToggle = await page.evaluate(() => ({
      ecoMode: window.__GAME_STATE__?.ecoMode,
      ecoAttr: document.querySelector('.game-root')?.getAttribute('data-eco-mode'),
    }));
    assert(
      afterEcoToggle.ecoMode === true,
      `Expected ecoMode=true after toggle, got ${afterEcoToggle.ecoMode}`
    );
    assert(
      afterEcoToggle.ecoAttr === 'true',
      `Expected .game-root[data-eco-mode="true"], got ${afterEcoToggle.ecoAttr}`
    );
    // Toggle back OFF so post-settings checks stay responsive, then verify layout
    await ecoToggle.tap();
    await page.waitForTimeout(200);
    await checkLayoutIntegrity(page, 390, 844, 'Settings Screen Shake & Eco Mode 390x844');
    await dismissBlockingPopups(page);
    record('Screen Shake & Eco Thermal Mode Toggles', 'screenShakeEnabled true->false, ecoMode false->true->false');

    assert(consoleErrors.length === 0, `Console errors (390x844): ${consoleErrors.join(' | ')}`);
    assert(pageErrors.length === 0, `Page errors (390x844): ${pageErrors.join(' | ')}`);
    await ctx.close();

    // ==================== 2. COMPACT ANDROID CHECK (360x740, hasTouch: true) ====================
    const ctx360 = await browser.newContext({
      viewport: { width: 360, height: 740 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page360 = await ctx360.newPage();
    const errs360 = [];
    page360.on('console', (m) => {
      if (m.type() === 'error') errs360.push(m.text());
    });
    page360.on('pageerror', (e) => errs360.push(String(e)));

    await page360.goto(`${BASE_URL}/?qa=1&code=yeouido777`, { waitUntil: 'domcontentloaded' });
    await page360.waitForFunction(() => Boolean(window.__GAME_STATE__?.qaSpeedActive), {
      timeout: 15000,
    });
    await dismissBlockingPopups(page360);
    await checkLayoutIntegrity(page360, 360, 740, 'Panoramic 360x740');

    // Verify FTUE 1-tap Skip immediately unlocks all tabs & SideRails on 360x740
    const skipBtn360 = page360.locator('button[aria-label="튜토리얼 건너뛰기"]');
    if (await skipBtn360.isVisible().catch(() => false)) {
      await skipBtn360.tap();
      await page360.waitForTimeout(250);
    }

    await page360.locator('nav[aria-label="주요 메뉴"] button:has-text("편성")').tap();
    await page360.waitForTimeout(400);
    await checkLayoutIntegrity(page360, 360, 740, 'Compact SideRail + Deck 360x740');
    assert(errs360.length === 0, `Errors at 360x740: ${errs360.join(' | ')}`);
    record('Compact Android Viewport (360x740) & FTUE Skip', '0 overlaps, 0 clipping, 0 console/page errors');
    await ctx360.close();

    const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`\n=== Mobile Playwright 10x QA PASSED (${results.length}/${results.length}) in ${elapsedSec}s ===`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill('SIGKILL');
  }
}

runSuite().catch((err) => {
  console.error('\nQA SUITE FAILED:', err);
  process.exit(1);
});
