/**
 * Generates Android launcher icons (mipmap-*) and dark splash screens (drawable-*)
 * from public/icon.svg using sharp, replacing Capacitor's default blue placeholder art.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = path.resolve(import.meta.dirname, '..');
const pngPath = path.join(rootDir, 'public', 'icon.png');
const svgPath = path.join(rootDir, 'public', 'icon.svg');
const resDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');

const mipmapSizes = [
  { dir: 'mipmap-mdpi', launcher: 48, foreground: 108 },
  { dir: 'mipmap-hdpi', launcher: 72, foreground: 162 },
  { dir: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
  { dir: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
  { dir: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 },
];

const splashTargets = [
  { dir: 'drawable', w: 480, h: 800 },
  { dir: 'drawable-port-mdpi', w: 320, h: 480 },
  { dir: 'drawable-port-hdpi', w: 480, h: 800 },
  { dir: 'drawable-port-xhdpi', w: 720, h: 1280 },
  { dir: 'drawable-port-xxhdpi', w: 960, h: 1600 },
  { dir: 'drawable-port-xxxhdpi', w: 1280, h: 1920 },
  { dir: 'drawable-land-mdpi', w: 480, h: 320 },
  { dir: 'drawable-land-hdpi', w: 800, h: 480 },
  { dir: 'drawable-land-xhdpi', w: 1280, h: 720 },
  { dir: 'drawable-land-xxhdpi', w: 1600, h: 960 },
  { dir: 'drawable-land-xxxhdpi', w: 1920, h: 1280 },
];

let hasPng = false;
try {
  await fs.access(pngPath);
  hasPng = true;
} catch {}
const iconBuf = await fs.readFile(hasPng ? pngPath : svgPath);
const sharpOpts = hasPng ? {} : sharpOpts;
const bgColor = { r: 11, g: 14, b: 23, alpha: 1 }; // #0b0e17

for (const { dir, launcher, foreground } of mipmapSizes) {
  const outDir = path.join(resDir, dir);
  await fs.mkdir(outDir, { recursive: true });

  // Square launcher icon
  await sharp(iconBuf, sharpOpts)
    .resize(launcher, launcher)
    .png()
    .toFile(path.join(outDir, 'ic_launcher.png'));

  // Circular round launcher icon
  const circleMask = Buffer.from(
    `<svg width="${launcher}" height="${launcher}"><circle cx="${launcher / 2}" cy="${launcher / 2}" r="${launcher / 2}" fill="#fff"/></svg>`
  );
  await sharp(iconBuf, sharpOpts)
    .resize(launcher, launcher)
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toFile(path.join(outDir, 'ic_launcher_round.png'));

  // Adaptive icon foreground (centered with safe zone padding ~66%)
  const inner = Math.round(foreground * 0.66);
  const iconInner = await sharp(iconBuf, sharpOpts)
    .resize(inner, inner)
    .png()
    .toBuffer();
  await sharp({
    create: { width: foreground, height: foreground, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: iconInner, gravity: 'centre' }])
    .png()
    .toFile(path.join(outDir, 'ic_launcher_foreground.png'));
}

// Update adaptive icon background color to #0b0e17
const bgXmlPath = path.join(resDir, 'values', 'ic_launcher_background.xml');
await fs.writeFile(
  bgXmlPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B0E17</color>\n</resources>\n`,
  'utf8'
);

// Generate dark splash screens with centered emblem
for (const { dir, w, h } of splashTargets) {
  const outDir = path.join(resDir, dir);
  await fs.mkdir(outDir, { recursive: true });
  const emblemSize = Math.round(Math.min(w, h) * 0.42);
  const emblem = await sharp(iconBuf, sharpOpts)
    .resize(emblemSize, emblemSize)
    .png()
    .toBuffer();
  await sharp({
    create: { width: w, height: h, channels: 4, background: bgColor },
  })
    .composite([{ input: emblem, gravity: 'centre' }])
    .png()
    .toFile(path.join(outDir, 'splash.png'));
}

console.log('Generated Android launcher icons and dark splash screens from public/icon.svg');
