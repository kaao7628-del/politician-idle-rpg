import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:\\Users\\kaao7\\.gemini\\antigravity\\brain\\03dbd923-9dfd-4e59-89fa-8db107137d3b';
const HERO_DIR = path.join(process.cwd(), 'public', 'assets', 'heroes');

const DUAL_SPRITES = [
  ['roh_mh_pro_1796009468531.jpg', 'roh_mh_pro.png'],
  ['roh_mh_anti_1796009477200.jpg', 'roh_mh_anti.png'],
  ['park_gh_pro_1796009489704.jpg', 'park_gh_pro.png'],
  ['park_gh_anti_1796009497962.jpg', 'park_gh_anti.png'],
  ['lee_mb_pro_1796009504471.jpg', 'lee_mb_pro.png'],
  ['lee_mb_anti_1796009514123.jpg', 'lee_mb_anti.png'],
  ['park_jh_pro_v3_1796009565871.jpg', 'park_jh_pro.png'],
  ['park_jh_anti_1796009476780.jpg', 'park_jh_anti.png'],
  ['kim_dj_pro_1796009485508.jpg', 'kim_dj_pro.png'],
  ['kim_dj_anti_v3_1796009575176.jpg', 'kim_dj_anti.png'],
  ['kim_ys_pro_1796009501850.jpg', 'kim_ys_pro.png'],
  ['kim_ys_anti_v3_1796009588147.jpg', 'kim_ys_anti.png'],
  ['yong_hi_pro_v2_1796009522025.jpg', 'yong_hi_pro.png'],
  ['yong_hi_anti_1796009503559.jpg', 'yong_hi_anti.png'],
  ['bulletproof_leader_pro_1796009466701.jpg', 'bulletproof_leader_pro.png'],
  ['bulletproof_leader_anti_1796009475255.jpg', 'bulletproof_leader_anti.png'],
  ['prosecutor_boss_pro_1796009489709.jpg', 'prosecutor_boss_pro.png'],
  ['prosecutor_boss_anti_1796009497187.jpg', 'prosecutor_boss_anti.png'],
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
}

async function main() {
  fs.mkdirSync(HERO_DIR, { recursive: true });
  for (const [srcName, dstName] of DUAL_SPRITES) {
    await processSprite(path.join(ARTIFACT_DIR, srcName), path.join(HERO_DIR, dstName), 310);
    console.log(`DUAL OK: ${dstName}`);
  }
  console.log('=== ALL 18 DUAL-FORM CARICATURE SPRITES INSTALLED! ===');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
