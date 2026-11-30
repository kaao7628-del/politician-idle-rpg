import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:\\Users\\kaao7\\.gemini\\antigravity\\brain\\03dbd923-9dfd-4e59-89fa-8db107137d3b';
const PUBLIC_ASSETS = path.join(process.cwd(), 'public', 'assets');

const BACKGROUNDS = [
  ['bg_yeouido_1796008577297.jpg', 'bg_yeouido.jpg'],
  ['bg_plenary_1796008586760.jpg', 'bg_plenary.jpg'],
  ['bg_vault_1796008596038.jpg', 'bg_vault.jpg'],
  ['bg_arena_1796008606744.jpg', 'bg_arena.jpg'],
];

const HEROES = [
  ['sejong_1796008580778.jpg', 'sejong.png', false],
  ['park_jh_1796008589411.jpg', 'park_jh.png', true], // Flip horizontally to face RIGHT!
  ['roh_mh_1796008597829.jpg', 'roh_mh.png', false],
  ['kim_dj_1796008606880.jpg', 'kim_dj.png', false],
  ['kim_ys_1796008644706.jpg', 'kim_ys.png', false],
  ['bulletproof_leader_1796008648092.jpg', 'bulletproof_leader.png', false],
  ['prosecutor_boss_1796008657891.jpg', 'prosecutor_boss.png', false],
  ['hearing_sniper_1796008601233.jpg', 'hearing_sniper.png', false],
  ['filibuster_king_1796008667283.jpg', 'filibuster_king.png', false],
  ['astral_speaker_1796008619368.jpg', 'astral_speaker.png', false],
  ['hunger_striker_1796008628319.jpg', 'hunger_striker.png', false],
  ['big_tent_architect_1796008695117.jpg', 'big_tent_architect.png', false],
  ['amnesia_witness_1796008639667.jpg', 'amnesia_witness.png', false],
  ['shaved_head_warrior_1796008649963.jpg', 'shaved_head_warrior.png', false],
  ['satellite_cloner_1796008659689.jpg', 'satellite_cloner.png', false],
  ['migratory_politician_1796008668724.jpg', 'migratory_politician.png', false],
  ['youtube_pundit_1796008705510.jpg', 'youtube_pundit.png', false],
  ['chief_spokesperson_1796008714540.jpg', 'chief_spokesperson.png', false],
  ['special_fund_clerk_1796008752551.jpg', 'special_fund_clerk.png', false],
  ['rookie_mp_1796008762815.jpg', 'rookie_mp.png', false],
];

const MOBS = [
  ['fake_news_slime_1796008631362.jpg', 'fake_news_slime.png', false],
  ['petition_bomb_1796008639637.jpg', 'petition_bomb.png', false],
  ['budget_cut_golem_1796008649311.jpg', 'budget_cut_golem.png', false],
  ['comment_troll_1796008660797.jpg', 'comment_troll.png', false],
  ['filibuster_dragon_1796008722428.jpg', 'filibuster_dragon.png', false],
  ['audit_overlord_1796008679664.jpg', 'audit_overlord.png', false],
  ['golden_treasury_1796008689694.jpg', 'golden_treasury.png', false],
];

function isMagentaBg(r, g, b, strictness = 0) {
  const magScore = Math.min(r, b) - g;
  const rbDiff = Math.abs(r - b);
  if (strictness === 0) {
    return magScore > 50 && r > 130 && b > 130 && g < 150 && rbDiff < 105;
  }
  return magScore > 16 && r > 90 && b > 90 && g < 175 && rbDiff < 125;
}

async function processSprite(inputPath, outputPath, targetSize = 320, flipX = false) {
  let pipeline = sharp(inputPath);
  if (flipX) pipeline = pipeline.flop();

  const { data, info } = await pipeline.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  // Sample border reference color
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

  // BFS Flood-fill from all 4 borders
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

  // Clear interior enclosed neon-magenta pockets (between legs, handles, arms!)
  for (let p = 0; p < width * height; p++) {
    if (isBg[p]) continue;
    const idx = p * channels;
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    if (Math.min(r, b) - g > 85 && r > 170 && b > 170 && g < 95 && Math.abs(r - b) < 60) {
      isBg[p] = 1;
    }
  }

  // Remove background & run 2-pixel magenta despill + smooth anti-aliased alpha edge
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
        // Despill magenta fringe cleanly into dark ink outline
        buf[idx] = Math.max(0, Math.round(r - mag * 0.85));
        buf[idx + 2] = Math.max(0, Math.round(b - mag * 0.85));
        if (bgNeighbors >= 6) {
          buf[idx + 3] = Math.max(0, Math.min(255, Math.round(255 - mag * 2.1)));
        }
      }
    }
  }

  // Trim to tight character bounding box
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
  const bgDir = path.join(PUBLIC_ASSETS, 'bg');
  const heroDir = path.join(PUBLIC_ASSETS, 'heroes');
  const mobDir = path.join(PUBLIC_ASSETS, 'mobs');
  fs.mkdirSync(bgDir, { recursive: true });
  fs.mkdirSync(heroDir, { recursive: true });
  fs.mkdirSync(mobDir, { recursive: true });

  // 1. Optimize & save 4 lush painted battlefields
  for (const [srcName, dstName] of BACKGROUNDS) {
    const src = path.join(ARTIFACT_DIR, srcName);
    const dst = path.join(bgDir, dstName);
    await sharp(src).resize(1024, 576, { fit: 'cover' }).jpeg({ quality: 86 }).toFile(dst);
    console.log(`BG OK: ${dstName}`);
  }

  // 2. Chroma-key cut out & trim ALL 20 heroes
  for (const [srcName, dstName, flipX] of HEROES) {
    const src = path.join(ARTIFACT_DIR, srcName);
    const dst = path.join(heroDir, dstName);
    await processSprite(src, dst, 300, flipX);
    console.log(`HERO OK: ${dstName}${flipX ? ' (flipped right)' : ''}`);
  }

  // 3. Chroma-key cut out & trim ALL 7 monsters & bosses
  for (const [srcName, dstName, flipX] of MOBS) {
    const src = path.join(ARTIFACT_DIR, srcName);
    const dst = path.join(mobDir, dstName);
    await processSprite(src, dst, 320, flipX);
    console.log(`MOB OK: ${dstName}`);
  }

  console.log('=== ALL 31 COMMERCIAL GAME ASSETS INSTALLED! ===');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
