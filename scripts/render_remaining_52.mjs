import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { renderChibiSvg } from './chibi/engine.mjs';
import { renderYeouidoCatSvg, renderShredderBotSvg } from './chibi/mascots.mjs';
import { PROPS } from './chibi/props.mjs';
import { ROSTER_52 } from './chibi/roster52.mjs';

const HERO_DIR = path.join(process.cwd(), 'public', 'assets', 'heroes');

const SLICED_12_IDS = [
  'yi_ss', 'han_dh', 'lee_js', 'cho_gk',
  'yoo_sm', 'kim_gu', 'gwanggaeto', 'chun_dh',
  'choo_ma', 'oh_sh', 'na_kw', 'yoo_sm2',
];

async function renderSvgToSprite(svgStr, outputPath, targetSize = 310) {
  // Rasterize 620x620 master SVG into raw RGBA buffer
  const { data, info } = await sharp(Buffer.from(svgStr))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // Tight-trim on solid silhouette pixels (alpha > 32), matching process_dual_forms.mjs framing
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * channels + 3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX > maxX || minY > maxY) {
    throw new Error(`Empty raster output for ${outputPath}`);
  }

  // Generous 18px pad on 620px canvas (= ~9px on 310px output) so outer glows & thick strokes breathe cleanly
  const pad = 18;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.min(width - left, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - top, maxY - minY + 1 + pad * 2);

  // Softly feather any stray low-alpha glow near crop edges to 0 so corners are 100% pure alpha=0
  const buf = Buffer.from(data);
  for (let y = top; y < top + cropH; y++) {
    for (let x = left; x < left + cropW; x++) {
      const dx = Math.min(x - left, left + cropW - 1 - x);
      const dy = Math.min(y - top, top + cropH - 1 - y);
      const edgeDist = Math.min(dx, dy);
      if (edgeDist < 6) {
        const idx = (y * width + x) * channels + 3;
        buf[idx] = Math.round(buf[idx] * (edgeDist / 6));
      }
    }
  }

  await sharp(buf, { raw: { width, height, channels } })
    .extract({ left, top, width: cropW, height: cropH })
    .resize(targetSize, targetSize, {
      fit: 'contain',
      kernel: 'lanczos3',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function verifyPng(filePath) {
  const stat = fs.statSync(filePath);
  const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
  const totalPx = info.width * info.height;
  let transparentPx = 0;
  let opaquePx = 0;
  for (let p = 0; p < totalPx; p++) {
    const a = data[p * info.channels + 3];
    if (a === 0) transparentPx++;
    else if (a > 200) opaquePx++;
  }
  const corners = [
    [0, 0],
    [info.width - 1, 0],
    [0, info.height - 1],
    [info.width - 1, info.height - 1],
  ];
  let cornerTransparent = 0;
  for (const [cx, cy] of corners) {
    if (data[(cy * info.width + cx) * info.channels + 3] === 0) cornerTransparent++;
  }
  return {
    bytes: stat.size,
    width: info.width,
    height: info.height,
    channels: info.channels,
    transparentPct: ((transparentPx / totalPx) * 100).toFixed(1),
    opaquePct: ((opaquePx / totalPx) * 100).toFixed(1),
    cornerTransparent,
  };
}

async function main() {
  fs.mkdirSync(HERO_DIR, { recursive: true });
  let warnings = 0;

  console.log(`=== RENDERING ${ROSTER_52.length} HIGH-CRAFT CEL-SHADED HERO PNGs ===`);
  for (const cfg of ROSTER_52) {
    let svg;
    if (cfg.mascot === 'yeouido_cat') {
      svg = renderYeouidoCatSvg();
    } else if (cfg.mascot === 'shredder_bot') {
      svg = renderShredderBotSvg();
    } else {
      const propFn = PROPS[cfg.id];
      if (!propFn) {
        throw new Error(`Missing bespoke prop renderer for ${cfg.id}`);
      }
      svg = renderChibiSvg(cfg, propFn);
    }

    const outPath = path.join(HERO_DIR, `${cfg.id}.png`);
    await renderSvgToSprite(svg, outPath, 310);
    const stats = await verifyPng(outPath);
    const ok =
      stats.bytes > 10000 &&
      stats.width === 310 &&
      stats.height === 310 &&
      stats.channels === 4 &&
      stats.cornerTransparent === 4;
    if (!ok) warnings++;
    console.log(
      `${ok ? 'OK  ' : 'WARN'} ${(cfg.id + '.png').padEnd(24)} ${String(stats.bytes).padStart(7)}B  ${stats.width}x${stats.height}x${stats.channels}  alpha0=${stats.transparentPct.padStart(5)}%  opaque=${stats.opaquePct.padStart(5)}%  corners=${stats.cornerTransparent}/4`
    );
  }

  // Final unified verification across ALL 64 new hero PNGs (12 AI-sliced + 52 cel-shaded)
  const all64 = [...SLICED_12_IDS, ...ROSTER_52.map((r) => r.id)];
  let verifiedOk = 0;
  let minBytes = Infinity;
  let maxBytes = 0;
  for (const id of all64) {
    const p = path.join(HERO_DIR, `${id}.png`);
    if (!fs.existsSync(p)) {
      console.error(`MISSING: ${id}.png`);
      warnings++;
      continue;
    }
    const s = await verifyPng(p);
    if (s.bytes < minBytes) minBytes = s.bytes;
    if (s.bytes > maxBytes) maxBytes = s.bytes;
    if (s.bytes > 10000 && s.width === 310 && s.height === 310 && s.channels === 4 && s.cornerTransparent === 4) {
      verifiedOk++;
    } else {
      console.error(`FAILED CHECK: ${id}.png`, s);
      warnings++;
    }
  }

  console.log(`\n=== SUMMARY: ${verifiedOk}/${all64.length} NEW HERO PNGs VERIFIED (310x310 RGBA, ${minBytes}B..${maxBytes}B, warnings=${warnings}) ===`);
  if (warnings > 0 || verifiedOk !== 64) {
    process.exitCode = 2;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
