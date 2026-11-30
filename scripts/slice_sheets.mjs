import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:\\Users\\kaao7\\.gemini\\antigravity\\brain\\03dbd923-9dfd-4e59-89fa-8db107137d3b';
const HERO_DIR = path.join(process.cwd(), 'public', 'assets', 'heroes');

// Exact 2x2 sheet definitions.
// Default inset = 10px from center seams (strips white divider lines on sheet_01).
// On sheet_05 (no white divider), choo_ma's sword tip extends to x=521 while oh_sh starts past x=560,
// so we shift the top-row seam to x=540 to preserve the full sword tip without clipping.
const SHEETS = [
  {
    file: 'sheet_01_1796016532683.jpg',
    inset: 10,
    quads: {
      TL: 'yi_ss.png',
      TR: 'han_dh.png',
      BL: 'lee_js.png',
      BR: 'cho_gk.png',
    },
  },
  {
    file: 'sheet_02_1796018840472.jpg',
    inset: 10,
    quads: {
      TL: 'yoo_sm.png',
      TR: 'kim_gu.png',
      BL: 'gwanggaeto.png',
      BR: 'chun_dh.png',
    },
  },
  {
    file: 'sheet_05_1796016533267.jpg',
    inset: 10,
    quads: {
      TL: 'choo_ma.png',
      TR: 'oh_sh.png',
      BL: 'na_kw.png',
      BR: 'yoo_sm2.png',
    },
    customBoxes: {
      TL: { left: 0, top: 0, width: 540, height: 502 },
      TR: { left: 540, top: 0, width: 484, height: 502 },
    },
  },
];

// Exact #FF00FF BFS flood-fill + despill + tight-trim logic from scripts/process_dual_forms.mjs
function isMagentaBg(r, g, b, strictness = 0) {
  const magScore = Math.min(r, b) - g;
  const rbDiff = Math.abs(r - b);
  if (strictness === 0) {
    return magScore > 50 && r > 130 && b > 130 && g < 150 && rbDiff < 105;
  }
  return magScore > 16 && r > 90 && b > 90 && g < 175 && rbDiff < 125;
}

async function processExtractedBuffer(extractedBuf, width, height, channels, outputPath, targetSize = 310) {
  const buf = Buffer.from(extractedBuf);
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  const samplePts = [
    [4, 4],
    [width - 5, 4],
    [4, height - 5],
    [width - 5, height - 5],
    [Math.floor(width / 2), 4],
    [4, Math.floor(height / 2)],
    [width - 5, Math.floor(height / 2)],
  ];
  let sumR = 0, sumG = 0, sumB = 0;
  for (const [cx, cy] of samplePts) {
    const idx = (cy * width + cx) * channels;
    sumR += buf[idx];
    sumG += buf[idx + 1];
    sumB += buf[idx + 2];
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

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  // Catch enclosed pure-magenta holes (e.g. between arms/legs/props)
  for (let p = 0; p < width * height; p++) {
    if (isBg[p]) continue;
    const idx = p * channels;
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    if (Math.min(r, b) - g > 85 && r > 170 && b > 170 && g < 95 && Math.abs(r - b) < 60) {
      isBg[p] = 1;
    }
  }

  // Apply alpha + 5x5 neighborhood magenta edge despill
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

  // Tight-trim bounding box with 10px padding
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
    throw new Error(`No foreground pixels detected for ${outputPath}`);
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

  const outStats = fs.statSync(outputPath);
  const outImg = await sharp(outputPath).raw().toBuffer({ resolveWithObject: true });
  const totalPx = outImg.info.width * outImg.info.height;
  let transparentPx = 0;
  let opaquePx = 0;
  for (let p = 0; p < totalPx; p++) {
    const a = outImg.data[p * outImg.info.channels + 3];
    if (a === 0) transparentPx++;
    else if (a > 200) opaquePx++;
  }
  const corners = [
    [0, 0],
    [outImg.info.width - 1, 0],
    [0, outImg.info.height - 1],
    [outImg.info.width - 1, outImg.info.height - 1],
  ];
  let cornerTransparent = 0;
  for (const [cx, cy] of corners) {
    if (outImg.data[(cy * outImg.info.width + cx) * outImg.info.channels + 3] === 0) {
      cornerTransparent++;
    }
  }
  return {
    bytes: outStats.size,
    width: outImg.info.width,
    height: outImg.info.height,
    channels: outImg.info.channels,
    transparentPct: ((transparentPx / totalPx) * 100).toFixed(1),
    opaquePct: ((opaquePx / totalPx) * 100).toFixed(1),
    cornerTransparent,
  };
}

async function main() {
  fs.mkdirSync(HERO_DIR, { recursive: true });
  let count = 0;
  let warnings = 0;

  for (const sheet of SHEETS) {
    const sheetPath = path.join(ARTIFACT_DIR, sheet.file);
    const meta = await sharp(sheetPath).metadata();
    const W = meta.width;
    const H = meta.height;
    const halfW = Math.floor(W / 2);
    const halfH = Math.floor(H / 2);
    const inset = sheet.inset ?? 10;

    const defaultBoxes = {
      TL: { left: 0, top: 0, width: halfW - inset, height: halfH - inset },
      TR: { left: halfW + inset, top: 0, width: W - (halfW + inset), height: halfH - inset },
      BL: { left: 0, top: halfH + inset, width: halfW - inset, height: H - (halfH + inset) },
      BR: { left: halfW + inset, top: halfH + inset, width: W - (halfW + inset), height: H - (halfH + inset) },
    };

    for (const [quadKey, dstName] of Object.entries(sheet.quads)) {
      const box = sheet.customBoxes?.[quadKey] || defaultBoxes[quadKey];
      const { data, info } = await sharp(sheetPath)
        .extract(box)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const dstPath = path.join(HERO_DIR, dstName);
      const stats = await processExtractedBuffer(data, info.width, info.height, info.channels, dstPath, 310);
      const ok =
        stats.bytes > 10000 &&
        stats.width === 310 &&
        stats.height === 310 &&
        stats.channels === 4 &&
        stats.cornerTransparent === 4;
      if (!ok) warnings++;
      count++;
      console.log(
        `${ok ? 'OK  ' : 'WARN'} ${dstName.padEnd(18)} ${String(stats.bytes).padStart(7)}B  ${stats.width}x${stats.height}x${stats.channels}  alpha0=${stats.transparentPct.padStart(5)}%  opaque=${stats.opaquePct.padStart(5)}%  corners=${stats.cornerTransparent}/4`
      );
    }
  }

  console.log(`=== SLICED ${count} AI SPRITES (warnings=${warnings}) ===`);
  if (warnings > 0) process.exitCode = 2;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
