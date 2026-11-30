import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:\\Users\\kaao7\\.gemini\\antigravity\\brain\\03dbd923-9dfd-4e59-89fa-8db107137d3b';
const HERO_DIR = path.join(process.cwd(), 'public', 'assets', 'heroes');

const EXPANSION_SPRITES = [
  ['moon_ji_pro_1796014483856.jpg', 'moon_ji_pro.png'],
  ['moon_ji_anti_1796014493121.jpg', 'moon_ji_anti.png'],
  ['hong_jp_pro_1796014500720.jpg', 'hong_jp_pro.png'],
  ['hong_jp_anti_1796014510022.jpg', 'hong_jp_anti.png'],
  ['kang_kg_1796014517051.jpg', 'kang_kg.png'],
  ['heo_ky_clean_1796014545201.jpg', 'heo_ky.png'],
  ['kim_ms_1796014559497.jpg', 'kim_ms.png'],
  ['ahn_cs_1796014569700.jpg', 'ahn_cs.png'],
  ['kim_msu_1796014579791.jpg', 'kim_msu.png'],
  ['lee_jh_1796014587594.jpg', 'lee_jh.png'],
  ['sim_sj_1796014594602.jpg', 'sim_sj.png'],
  ['jeon_wc_1796014604716.jpg', 'jeon_wc.png'],
  ['son_hk_1796014614037.jpg', 'son_hk.png'],
  ['assembly_guard_1796014556861.jpg', 'assembly_guard.png'],
  ['scoop_reporter_v3_1796014633631.jpg', 'scoop_reporter.png'],
  ['stenographer_ace_1796014575146.jpg', 'stenographer_ace.png'],
  ['election_five_timer_v2_1796014648535.jpg', 'election_five_timer.png'],
  ['carnival_driver_final_1796014737946.jpg', 'carnival_driver.png'],
  ['intern_secretary_v2_1796014664457.jpg', 'intern_secretary.png'],
  ['cafeteria_auntie_1796014552699.jpg', 'cafeteria_auntie.png'],
  ['ars_poll_bot_1796014560661.jpg', 'ars_poll_bot.png'],
  ['district_councilor_1796014568627.jpg', 'district_councilor.png'],
  ['picket_parttimer_v2_1796014603897.jpg', 'picket_parttimer.png'],
  ['bungeoppang_vendor_1796014584865.jpg', 'bungeoppang_vendor.png'],
];

function isMagentaBg(r, g, b, strictness = 0) {
  const magScore = Math.min(r, b) - g;
  const rbDiff = Math.abs(r - b);
  if (strictness === 0) {
    return magScore > 50 && r > 130 && b > 130 && g < 150 && rbDiff < 105;
  }
  return magScore > 16 && r > 90 && b > 90 && g < 175 && rbDiff < 125;
}

async function processSprite(inputPath, outputPath, targetSize = 310) {
  const { data, info } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  const samplePts = [
    [4, 4], [width - 5, 4], [4, height - 5], [width - 5, height - 5],
    [Math.floor(width / 2), 4], [4, Math.floor(height / 2)], [width - 5, Math.floor(height / 2)],
  ];
  let sumR = 0, sumG = 0, sumB = 0;
  for (const [cx, cy] of samplePts) {
    const idx = (cy * width + cx) * channels;
    sumR += buf[idx]; sumG += buf[idx + 1]; sumB += buf[idx + 2];
  }
  const refR = sumR / samplePts.length;
  const refG = sumG / samplePts.length;
  const refB = sumB / samplePts.length;

  const matchesBg = (r, g, b) => {
    const dist = Math.hypot(r - refR, g - refG, b - refB);
    return dist < 110 || isMagentaBg(r, g, b, 0);
  };

  const queue = new Int32Array(width * height);
  let qHead = 0, qTail = 0;
  const enqueue = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * channels;
    if (matchesBg(buf[idx], buf[idx + 1], buf[idx + 2])) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[qTail++] = p;
    }
  };

  for (let x = 0; x < width; x++) { enqueue(x, 0); enqueue(x, height - 1); }
  for (let y = 0; y < height; y++) { enqueue(0, y); enqueue(width - 1, y); }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  for (let p = 0; p < width * height; p++) {
    if (isBg[p]) continue;
    const idx = p * channels;
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    if (Math.min(r, b) - g > 85 && r > 170 && b > 170 && g < 95 && Math.abs(r - b) < 60) {
      isBg[p] = 1;
    }
  }

  for (let p = 0; p < width * height; p++) {
    const idx = p * channels;
    if (isBg[p]) {
      buf[idx + 3] = 0;
      continue;
    }
    const x = p % width;
    const y = (p - x) / width;
    let bgNeighbors = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && isBg[ny * width + nx]) {
          bgNeighbors++;
        }
      }
    }
    if (bgNeighbors > 0) {
      const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
      if (isMagentaBg(r, g, b, 1)) {
        const mag = Math.max(0, Math.min(r, b) - g);
        buf[idx] = Math.max(0, Math.round(r - mag * 0.85));
        buf[idx + 2] = Math.max(0, Math.round(b - mag * 0.85));
        if (bgNeighbors >= 6) {
          buf[idx + 3] = Math.max(0, Math.min(255, Math.round(255 - mag * 2.1)));
        }
      }
    }
  }

  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (buf[(y * width + x) * channels + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX > maxX || minY > maxY) {
    throw new Error(`No foreground pixels detected for ${inputPath}`);
  }

  const pad = 10;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.min(width - left, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - top, maxY - minY + 1 + pad * 2);

  await sharp(buf, { raw: { width, height, channels } })
    .extract({ left, top, width: cropW, height: cropH })
    .resize(targetSize, targetSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  // Verify output PNG dimensions, size, and alpha cleanliness
  const outStats = fs.statSync(outputPath);
  const outImg = await sharp(outputPath).raw().toBuffer({ resolveWithObject: true });
  const totalPx = outImg.info.width * outImg.info.height;
  let transparentPx = 0;
  let opaquePx = 0;
  let cornerTransparent = 0;
  const corners = [
    [0, 0],
    [outImg.info.width - 1, 0],
    [0, outImg.info.height - 1],
    [outImg.info.width - 1, outImg.info.height - 1],
  ];
  for (let p = 0; p < totalPx; p++) {
    const a = outImg.data[p * outImg.info.channels + 3];
    if (a === 0) transparentPx++;
    else if (a > 200) opaquePx++;
  }
  for (const [cx, cy] of corners) {
    const a = outImg.data[(cy * outImg.info.width + cx) * outImg.info.channels + 3];
    if (a === 0) cornerTransparent++;
  }
  return {
    bytes: outStats.size,
    width: outImg.info.width,
    height: outImg.info.height,
    channels: outImg.info.channels,
    transparentPct: ((transparentPx / totalPx) * 100).toFixed(1),
    opaquePct: ((opaquePx / totalPx) * 100).toFixed(1),
    cornerTransparent,
    refRgb: `${Math.round(refR)},${Math.round(refG)},${Math.round(refB)}`,
  };
}

async function main() {
  fs.mkdirSync(HERO_DIR, { recursive: true });
  let warnings = 0;
  for (const [srcName, dstName] of EXPANSION_SPRITES) {
    const srcPath = path.join(ARTIFACT_DIR, srcName);
    const dstPath = path.join(HERO_DIR, dstName);
    const stats = await processSprite(srcPath, dstPath, 310);
    const ok =
      stats.bytes > 10000 &&
      stats.width === 310 &&
      stats.height === 310 &&
      stats.channels === 4 &&
      Number(stats.transparentPct) >= 15 &&
      Number(stats.opaquePct) >= 15 &&
      stats.cornerTransparent === 4;
    if (!ok) warnings++;
    console.log(
      `${ok ? 'OK  ' : 'WARN'} ${dstName.padEnd(26)} ${String(stats.bytes).padStart(7)}B  ${stats.width}x${stats.height}x${stats.channels}  alpha0=${stats.transparentPct.padStart(5)}%  opaque=${stats.opaquePct.padStart(5)}%  corners=${stats.cornerTransparent}/4  bgRGB=(${stats.refRgb})`
    );
  }
  console.log(`=== DONE: ${EXPANSION_SPRITES.length} sprites processed (warnings=${warnings}) ===`);
  if (warnings > 0) process.exitCode = 2;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
