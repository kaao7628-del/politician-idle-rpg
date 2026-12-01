import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const ASSET_DIRS = ['heroes', 'mobs', 'relics', 'bg'];

async function run() {
  let oldBytes = 0;
  let newBytes = 0;
  let converted = 0;

  for (const sub of ASSET_DIRS) {
    const dir = path.join(ROOT, 'public', 'assets', sub);
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f));

    for (const file of files) {
      const srcPath = path.join(dir, file);
      const base = file.replace(/\.(png|jpe?g)$/i, '');
      const dstPath = path.join(dir, `${base}.webp`);
      const isBg = sub === 'bg';

      const srcStat = fs.statSync(srcPath);
      oldBytes += srcStat.size;

      await sharp(srcPath)
        .webp({
          quality: isBg ? 82 : 86,
          alphaQuality: 92,
          effort: 5,
        })
        .toFile(dstPath);

      const dstStat = fs.statSync(dstPath);
      newBytes += dstStat.size;
      fs.unlinkSync(srcPath);
      converted += 1;
    }
  }

  // Update all source references from .png/.jpg -> .webp inside /assets/(heroes|mobs|relics|bg)/
  const srcFilesToScan = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
        srcFilesToScan.push(full);
      }
    }
  };
  walk(path.join(ROOT, 'src'));

  let updatedFiles = 0;
  const rx = /(\/assets\/(?:heroes|mobs|relics|bg)\/[^'"`\s)]+?)\.(?:png|jpe?g)/gi;
  for (const filePath of srcFilesToScan) {
    const orig = fs.readFileSync(filePath, 'utf8');
    const next = orig.replace(rx, '$1.webp');
    if (next !== orig) {
      fs.writeFileSync(filePath, next, 'utf8');
      updatedFiles += 1;
    }
  }

  const oldMb = (oldBytes / (1024 * 1024)).toFixed(2);
  const newMb = (newBytes / (1024 * 1024)).toFixed(2);
  const pct = oldBytes > 0 ? (((oldBytes - newBytes) / oldBytes) * 100).toFixed(1) : '0.0';
  console.log(
    `Converted ${converted} assets to WebP: ${oldMb} MB -> ${newMb} MB (-${pct}%), updated ${updatedFiles} source files.`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
